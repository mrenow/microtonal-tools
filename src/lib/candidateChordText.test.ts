import { describe, expect, it } from 'vitest';
import { candidateChordText } from './candidateChordText';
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

const EXACT_FIT = {
    integers: [4, 5, 6],
    offsetCents: 0,
    residualsCents: [0, 0, 0],
    rmsCents: 0,
    complexity: 14,
    primeLimit: 5,
    fundamentalHz: 100,
};

describe('candidateChordText', () => {
    it('writes the chord as its own whole numbers, on the pitch its lowest note sounds', () => {
        expect(candidateChordText(EXACT_FIT)).toBe('4:5:6@400Hz');
    });

    it('holds a fundamental that is not a whole number to six decimals', () => {
        expect(candidateChordText({ ...EXACT_FIT, fundamentalHz: 6.2212345678 })).toBe(
            '4:5:6@24.884938Hz',
        );
    });

    it('reads back as the same chord at the same pitch', () => {
        const notes = [100, 150, 500, 1200];
        const best = search(notes).candidates[0];

        const readBack = parseChordInput(candidateChordText(best), REFERENCE_HZ).notes!;
        expect(readBack).toHaveLength(notes.length);
        readBack.forEach((cents, index) => {
            expect(cents).toBeCloseTo(notes[index] - best.residualsCents[index], 4);
        });
    });

    it('matches itself with no error when fed back in', () => {
        const notes = [100, 150, 500, 1200];
        const best = search(notes).candidates[0];

        const readBack = parseChordInput(candidateChordText(best), REFERENCE_HZ).notes!;
        const reanalysed = search(readBack);
        expect(reanalysed.candidates[0].integers).toEqual(best.integers);
        expect(reanalysed.candidates[0].rmsCents).toBeLessThan(1e-9);
    });
});
