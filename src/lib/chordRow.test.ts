import { describe, expect, it } from 'vitest';
import {
    nearestGridChordRow as nearestGridChordRowAgainst,
    ratioChordRow as ratioChordRowAgainst,
    scaleChordRow as scaleChordRowAgainst,
} from './chordRow';
import { nearestGridChord } from './nearestGridChord';
import { centsToHz } from './cents';
import { drawnChordOfRepresentation as drawnChordOfRepresentationAgainst } from './drawnChord';
import { findChordRatios, type Candidate } from './findChordRatios';
import { fitChordInScale, type ScaleFit } from './scaleFit';

/** What the note name A4 stands at while these tests read and write note names. */
const CONCERT_PITCH_HZ = 440;

const ratioChordRow = (
    candidate: Candidate,
    noteCents: number[],
    referenceHz: number,
    standsOnYourNote: string | null,
) => ratioChordRowAgainst(candidate, noteCents, referenceHz, CONCERT_PITCH_HZ, standsOnYourNote);
const scaleChordRow = (fit: ScaleFit, referenceHz: number, baseNote: string) =>
    scaleChordRowAgainst(fit, referenceHz, CONCERT_PITCH_HZ, baseNote);
const drawnChordOfRepresentation = (representation: string, referenceHz: number) =>
    drawnChordOfRepresentationAgainst(representation, referenceHz, CONCERT_PITCH_HZ);

/** The chord of the nearest pitches of a grid, as the table lists it. */
const nearestGridChordRow = (noteCents: number[], grid: 12 | 24, referenceHz: number) =>
    nearestGridChordRowAgainst(
        nearestGridChord(
            noteCents.map((cents) => centsToHz(cents, referenceHz)),
            grid,
            CONCERT_PITCH_HZ,
        )!,
        grid === 12 ? 'nearestSemitone' : 'nearestQuarterTone',
        referenceHz,
        CONCERT_PITCH_HZ,
    );


const C4 = 261.6255653005986;
const JUST_TRIAD = [0, 386.31, 701.96];

const bestRatioChord = () =>
    findChordRatios(JUST_TRIAD, {
        lowestNumberLimit: 16,
        limitAtMost: null,
        heldRatios: null,
        toleranceCents: 5,
        referenceHz: C4,
        resultCount: 1,
        rankBy: 'deviation',
        anchorNote: null,
    }).candidates[0];

describe('a row of the results table', () => {
    it('says what a ratio chord is built from and how far it reaches', () => {
        const row = ratioChordRow(bestRatioChord(), JUST_TRIAD, C4, null);
        expect(row.kind).toBe('ratio');
        expect(row.complexity).toBe(9);
        expect(row.cycleOctaves).toBeCloseTo(5.91, 2);
        expect(row.limit).toBe(5);
        expect(row.chord.representation).toMatch(/^4:5:6@\d/);
    });

    it('has nothing to say about the whole numbers of a chord played on a scale', () => {
        const [fit] = fitChordInScale(JUST_TRIAD, 19, C4);
        const row = scaleChordRow(fit, C4, 'C4');
        expect(row.kind).toBe('onTheTabsScale');
        expect(row.complexity).toBeNull();
        expect(row.cycleOctaves).toBeNull();
        expect(row.limit).toBeNull();
        expect(row.chord.representation).toBe('19(0 6 11)@C4');
    });
});

describe('a row listing the chord of the nearest named pitches', () => {
    it('has nothing to say about whole numbers, being built from none', () => {
        const row = nearestGridChordRow(JUST_TRIAD, 12, C4)!;

        expect(row.kind).toBe('nearestSemitone');
        expect(row.complexity).toBeNull();
        expect(row.cycleOctaves).toBeNull();
        expect(row.limit).toBeNull();
        expect(row.chord.representation).toBe('C4 E4 G4');
    });

    it('says how far each of your notes stands from the name it took', () => {
        const { deviation } = nearestGridChordRow(JUST_TRIAD, 12, C4)!;

        expect(deviation.lowest).toBeCloseTo(-1.96, 2);
        expect(deviation.highest).toBeCloseTo(13.69, 2);
    });

    it('reads both of two notes taking one name, the chord itself naming one pitch', () => {
        const row = nearestGridChordRow([0, 30], 12, C4)!;

        expect(row.kind).toBe('nearestSemitone');
        expect(row.chord.representation).toBe('C4 C4');
        expect(row.chord.frequencies).toHaveLength(1);
        expect(row.deviation.lowest).toBeCloseTo(-30, 2);
        expect(row.deviation.highest).toBeCloseTo(0, 6);
    });
});

describe('how far a chord lands either side of the notes', () => {
    it('gives the nearest miss and the furthest, a note above reading positive', () => {
        const [fit] = fitChordInScale(JUST_TRIAD, 12, C4);
        const { deviation } = scaleChordRow(fit, C4, 'C4');

        // Twelve-tone equal temperament puts the third sharp of just and the fifth flat of it.
        expect(deviation.lowest).toBeCloseTo(-1.96, 2);
        expect(deviation.highest).toBeCloseTo(13.69, 2);
    });

    it('gives a range of nothing to a chord that lands on every note', () => {
        const [fit] = fitChordInScale([0, 400, 700], 12, C4);
        const { deviation } = scaleChordRow(fit, C4, 'C4');

        expect(deviation.lowest).toBeCloseTo(0, 9);
        expect(deviation.highest).toBeCloseTo(0, 9);
    });

    it('reads the same range for a ratio chord as the plot draws for it', () => {
        const row = ratioChordRow(bestRatioChord(), JUST_TRIAD, C4, null);
        const drawn = row.chord.centsPerNote.map((cents, note) => cents - JUST_TRIAD[note]);

        expect(row.deviation.lowest).toBeCloseTo(Math.min(...drawn), 9);
        expect(row.deviation.highest).toBeCloseTo(Math.max(...drawn), 9);
    });

    it('pairs a chord written on your top note against your notes by pitch', () => {
        const heldOnTop = findChordRatios(JUST_TRIAD, {
            lowestNumberLimit: 16,
            limitAtMost: null,
            heldRatios: null,
            toleranceCents: 5,
            referenceHz: C4,
            resultCount: 1,
            rankBy: 'deviation',
            anchorNote: 2,
        }).candidates[0];

        const written = ratioChordRow(heldOnTop, JUST_TRIAD, C4, '701.96@C4');
        expect(written.chord.representation).toBe('6:4:5@701.96@C4');

        const inPitchOrder = ratioChordRow(heldOnTop, JUST_TRIAD, C4, null);
        expect(written.deviation.lowest).toBeCloseTo(inPitchOrder.deviation.lowest, 4);
        expect(written.deviation.highest).toBeCloseTo(inPitchOrder.deviation.highest, 4);
        expect(heldOnTop.residualsCents[2]).toBeCloseTo(0, 9);
    });
});

describe('how far a row of the table misses at its worst', () => {
    it('carries what the search or the scale fit said it missed by', () => {
        const candidate = bestRatioChord();
        const { deviation } = ratioChordRow(candidate, JUST_TRIAD, C4, null);
        expect(Math.max(Math.abs(deviation.lowest), Math.abs(deviation.highest)))
            .toBeCloseTo(candidate.worstCents, 5);

        const [fit] = fitChordInScale(JUST_TRIAD, 12, C4);
        const onTheScale = scaleChordRow(fit, C4, 'C4').deviation;
        const missed = fit.residualsCents.map((miss) => -miss);
        expect(onTheScale.lowest).toBeCloseTo(Math.min(...missed), 9);
        expect(onTheScale.highest).toBeCloseTo(Math.max(...missed), 9);
    });
});

describe('every answer the search gives', () => {
    const SIX_NOTES = [0, 386.31, 701.96, 968.83, 1200, 1586.31];

    it('is written out and read back as the same chord, from one note up to six', () => {
        for (let noteCount = 1; noteCount <= SIX_NOTES.length; noteCount++) {
            const noteCents = SIX_NOTES.slice(0, noteCount);
            const { candidates } = findChordRatios(noteCents, {
                lowestNumberLimit: 32,
                limitAtMost: null,
                heldRatios: null,
                toleranceCents: 15,
                referenceHz: C4,
                resultCount: 5,
                rankBy: 'deviation',
                anchorNote: null,
            });
            expect(candidates.length).toBeGreaterThan(0);

            const rows = [
                ...candidates.map((candidate) => ratioChordRow(candidate, noteCents, C4, null)),
                ...fitChordInScale(noteCents, 12, C4).map((fit) => scaleChordRow(fit, C4, 'C4')),
            ];
            expect(rows.length).toBeGreaterThan(candidates.length);

            for (const { chord } of rows) {
                expect(chord.frequencies).toHaveLength(noteCount);
                expect(drawnChordOfRepresentation(chord.representation, C4)).toEqual(chord);
            }
        }
    });
});
