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

describe('candidateChordText', () => {
    it('writes a ratio chord as the cent values its notes land on', () => {
        const notes = [100, 150, 500, 1200];
        const best = search(notes).candidates[0];
        const text = candidateChordText(best, notes);

        const values = parseChordInput(text).notes!;
        expect(values).toHaveLength(notes.length);
        values.forEach((value, index) => {
            expect(value).toBeCloseTo(notes[index] - best.residualsCents[index], 2);
        });
    });

    it('matches with almost no error when fed back in', () => {
        const notes = [100, 150, 500, 1200];
        const best = search(notes).candidates[0];

        const reanalysed = search(parseChordInput(candidateChordText(best, notes)).notes!);
        expect(reanalysed.candidates[0].integers).toEqual(best.integers);
        expect(reanalysed.candidates[0].rmsCents).toBeLessThan(0.01);
    });

    it('leaves whole cent values without a decimal point', () => {
        const exactFit = {
            integers: [4, 5, 6],
            offsetCents: 0,
            residualsCents: [0, 0, 0],
            rmsCents: 0,
            largestInteger: 6,
            fundamentalHz: 100,
        };
        expect(candidateChordText(exactFit, [0, 400, 700])).toBe('0, 400, 700');
    });

    it('writes a note landing dead on as plain zero', () => {
        const justUnder = {
            integers: [4, 5, 6],
            offsetCents: 0,
            residualsCents: [1e-13, 0, 0],
            rmsCents: 0,
            largestInteger: 6,
            fundamentalHz: 100,
        };
        expect(candidateChordText(justUnder, [0, 400, 700])).toBe('0, 400, 700');
    });
});
