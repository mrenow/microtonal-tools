import { describe, expect, it } from 'vitest';
import { ratioToCents } from './cents';
import { findChordRatios, type SearchOptions } from './findChordRatios';
import { centsOfNotes, notesInPitchOrder, parseChordInput } from './parseChordInput';

const REFERENCE_HZ = 261.6256;

const defaults: SearchOptions = {
    integerLimit: 64,
    toleranceCents: 25,
    referenceHz: REFERENCE_HZ,
    maxResults: 30,
};

const search = (notes: number[], options: Partial<SearchOptions> = {}) =>
    findChordRatios(notes, { ...defaults, ...options });

const chordOf = (integers: number[]) => integers.join(':');

/** A justly tuned major triad, exact to the last decimal the platform can hold. */
const MAJOR_TRIAD_CENTS = [0, ratioToCents(5 / 4), ratioToCents(3 / 2)];

describe('findChordRatios', () => {
    it('puts the exact major triad first with no error', () => {
        const { candidates } = search(MAJOR_TRIAD_CENTS);
        const best = candidates[0];

        expect(chordOf(best.integers)).toBe('4:5:6');
        expect(best.rmsCents).toBeCloseTo(0, 6);
        expect(best.offsetCents).toBeCloseTo(-2400, 6);
        // The fundamental sits two octaves below the note at 0 cents.
        expect(best.fundamentalHz).toBeCloseTo(REFERENCE_HZ / 4, 6);
    });

    it('answers one note with the single whole number 1, on that note', () => {
        const noteCents = ratioToCents(4 / 5);
        const { candidates, totalFound } = search([noteCents]);

        expect(totalFound).toBe(1);
        expect(chordOf(candidates[0].integers)).toBe('1');
        expect(candidates[0].rmsCents).toBeCloseTo(0, 9);
        expect(candidates[0].fundamentalHz).toBeCloseTo(REFERENCE_HZ * 0.8, 6);
    });

    it('finds ratio chords for the four-note example', () => {
        const { candidates, totalFound, truncated } = search([100, 150, 500, 1200]);

        expect(truncated).toBe(false);
        expect(totalFound).toBeGreaterThan(0);
        expect(candidates.length).toBeGreaterThan(0);

        for (const candidate of candidates) {
            expect(candidate.integers.length).toBe(4);
            expect(candidate.integers[candidate.integers.length - 1]).toBeLessThanOrEqual(64);
            for (const residual of candidate.residualsCents) {
                expect(Math.abs(residual)).toBeLessThanOrEqual(25);
            }
        }
    });

    it('needs room in the integer limit for closely spaced notes', () => {
        // Notes 100 and 150 sit 50 cents apart, an interval no pair of integers
        // up to 32 can span.
        expect(search([100, 150, 500, 1200], { integerLimit: 32 }).totalFound).toBe(0);
        expect(search([100, 150, 500, 1200], { integerLimit: 96 }).candidates[0].integers)
            .toEqual([35, 36, 44, 66]);
    });

    it('ranks by rising error', () => {
        const { candidates } = search([100, 150, 500, 1200]);
        const errors = candidates.map((candidate) => candidate.rmsCents);
        expect(errors).toEqual([...errors].sort((a, b) => a - b));
    });

    it('gives the same answer whatever order the notes are typed in', () => {
        const typed = centsOfNotes(notesInPitchOrder(parseChordInput('1200, 100, 500', REFERENCE_HZ).notes!));
        const sorted = centsOfNotes(notesInPitchOrder(parseChordInput('100, 500, 1200', REFERENCE_HZ).notes!));
        expect(typed).toEqual(sorted);

        const fromTyped = search(typed).candidates.map((c) => chordOf(c.integers));
        const fromSorted = search(sorted).candidates.map((c) => chordOf(c.integers));
        expect(fromTyped).toEqual(fromSorted);
    });

    it('treats a repeated cent value as one note', () => {
        const repeated = centsOfNotes(parseChordInput('0, 702, 702', REFERENCE_HZ).notes!);
        expect(repeated).toEqual([0, 702]);

        const fromRepeated = search(repeated).candidates.map((c) => chordOf(c.integers));
        const fromOnce = search([0, 702]).candidates.map((c) => chordOf(c.integers));
        expect(fromRepeated).toEqual(fromOnce);
    });

    it('collapses doubled integers onto the simplest chord', () => {
        const { candidates } = search(MAJOR_TRIAD_CENTS);
        const chords = candidates.map((c) => chordOf(c.integers));
        expect(chords).toContain('4:5:6');
        expect(chords).not.toContain('8:10:12');
        expect(chords).not.toContain('12:15:18');
    });

    it('returns nothing for a detuned chord at zero tolerance', () => {
        const { candidates, totalFound } = search([0, 350, 650], { toleranceCents: 0 });
        expect(candidates).toEqual([]);
        expect(totalFound).toBe(0);
    });

    it('reports a single note as the fundamental itself', () => {
        const { candidates, totalFound } = search([432]);
        expect(totalFound).toBe(1);
        expect(chordOf(candidates[0].integers)).toBe('1');
        expect(candidates[0].offsetCents).toBeCloseTo(432, 6);
        expect(candidates[0].rmsCents).toBeCloseTo(0, 6);
    });

    // Reaching the work limit means examining two million ratio chords, which takes seconds of real
    // work on a busy machine.
    it(
        'reports truncation rather than searching forever',
        () => {
            const { truncated } = search([0, 200, 400, 600, 800, 1000], {
                integerLimit: 300,
                toleranceCents: 100,
            });
            expect(truncated).toBe(true);
        },
        30_000,
    );

    it('offers no chord that would put two notes at the same pitch', () => {
        const { candidates } = search([0, 10]);
        for (const candidate of candidates) {
            expect(candidate.integers[0]).toBeLessThan(candidate.integers[1]);
        }
    });
});

