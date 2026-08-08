import { describe, expect, it } from 'vitest';
import {
    frequenciesOfRepresentation,
    ratioChordRepresentation,
    readChordRepresentation,
    scaleChordRepresentation,
    YOUR_CHORD,
} from './chordRepresentation';
import { findChordRatios } from './findChordRatios';
import { parseChordInput } from './parseChordInput';

const REFERENCE_HZ = 261.6256;

const search = (notes: number[], integerLimit = 96) =>
    findChordRatios(notes, {
        integerLimit,
        toleranceCents: 25,
        referenceHz: REFERENCE_HZ,
        maxResults: 5,
    });

describe('writing a chord out in full', () => {
    it('writes a chord of whole numbers on the pitch its lowest note sounds at', () => {
        expect(ratioChordRepresentation([4, 5, 6], 400)).toBe('4:5:6@400Hz');
    });

    it('holds a pitch that is not a whole number to six decimals', () => {
        expect(ratioChordRepresentation([4, 5, 6], 24.8849382712)).toBe('4:5:6@24.884938Hz');
    });

    it('writes a chord on a scale so no chord of whole numbers can be mistaken for it', () => {
        expect(scaleChordRepresentation(19, [0, 6, 11], REFERENCE_HZ)).toBe('19@261.6256Hz(0 6 11)');
        expect(scaleChordRepresentation(12, [-12, 0], 440)).toBe('12@440Hz(-12 0)');
    });

    it('reads back into the chord field as the same chord at the same pitch', () => {
        const notes = [100, 150, 500, 1200];
        const best = search(notes).candidates[0];
        const written = ratioChordRepresentation(
            best.integers,
            best.fundamentalHz * best.integers[0],
        );

        const readBack = parseChordInput(written, REFERENCE_HZ).notes!;
        expect(readBack).toHaveLength(notes.length);
        readBack.forEach((cents, index) => {
            expect(cents).toBeCloseTo(notes[index] - best.residualsCents[index], 4);
        });
    });

    it('matches itself with no error when fed back into the search', () => {
        const notes = [100, 150, 500, 1200];
        const best = search(notes).candidates[0];
        const written = ratioChordRepresentation(
            best.integers,
            best.fundamentalHz * best.integers[0],
        );

        const reanalysed = search(parseChordInput(written, REFERENCE_HZ).notes!);
        expect(reanalysed.candidates[0].integers).toEqual(best.integers);
        expect(reanalysed.candidates[0].rmsCents).toBeLessThan(1e-9);
    });
});

describe('reading a chord written out in full', () => {
    it('knows the chord field by the stand-in that points at it', () => {
        expect(readChordRepresentation(YOUR_CHORD)).toEqual({ kind: 'yours' });
    });

    it('reads a chord of whole numbers with the pitch it stands on', () => {
        expect(readChordRepresentation('4:5:6@262.217374Hz')).toEqual({
            kind: 'ratio',
            integers: [4, 5, 6],
            baseHz: 262.217374,
        });
    });

    it('reads a chord of one whole number with the pitch it stands on', () => {
        expect(readChordRepresentation('1@209.300452Hz')).toEqual({
            kind: 'ratio',
            integers: [1],
            baseHz: 209.300452,
        });
        expect(frequenciesOfRepresentation('1@209.300452Hz')).toEqual([209.300452]);
    });

    it('reads the scale, the steps, and the pitch of a chord on a scale', () => {
        expect(readChordRepresentation('19@261.6256Hz(0 6 11)')).toEqual({
            kind: 'scale',
            divisions: 19,
            degrees: [0, 6, 11],
            baseHz: 261.6256,
        });
    });

    it('reads a chord written with commas as the chord it is', () => {
        expect(readChordRepresentation('19@261.6256Hz(0, 6, 11)')).toEqual(
            readChordRepresentation('19@261.6256Hz(0 6 11)'),
        );
    });

    it('names no chord for text naming no chord this app writes', () => {
        for (const written of [
            '4:5:6',
            '19edo:0,6,11',
            '4:five:6@440Hz',
            '4:0:6@440Hz',
            '0@440Hz(1)',
            '4:5:6@0Hz',
            'nonsense',
        ]) {
            expect(readChordRepresentation(written).kind).toBe('other');
        }
    });
});

describe('where a chord written out in full sounds', () => {
    it('sounds a chord of whole numbers at its own pitch times each whole number', () => {
        expect(frequenciesOfRepresentation('4:5:6@400Hz')).toEqual([400, 500, 600]);
    });

    it('sounds a chord on a scale on the steps it stands on, counted from its own pitch', () => {
        const frequencies = frequenciesOfRepresentation('12@440Hz(-12 0 12)')!;
        expect(frequencies[0]).toBeCloseTo(220, 9);
        expect(frequencies[1]).toBeCloseTo(440, 9);
        expect(frequencies[2]).toBeCloseTo(880, 9);
    });

    it('sounds nothing for the chord field stand-in, or for text naming no chord', () => {
        expect(frequenciesOfRepresentation(YOUR_CHORD)).toBeNull();
        expect(frequenciesOfRepresentation('4:5:6')).toBeNull();
    });
});
