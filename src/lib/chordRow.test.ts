import { describe, expect, it } from 'vitest';
import { ratioChordRow, scaleChordRow } from './chordRow';
import { findChordRatios } from './findChordRatios';
import { fitChordInScale } from './scaleFit';

const C4 = 261.6255653005986;
const JUST_TRIAD = [0, 386.31, 701.96];

const bestRatioChord = () =>
    findChordRatios(JUST_TRIAD, {
        integerLimit: 16,
        toleranceCents: 5,
        referenceHz: C4,
        maxResults: 1,
    }).candidates[0];

describe('a row of the results table', () => {
    it('says what a ratio chord slid by, and what it is built from', () => {
        const row = ratioChordRow(bestRatioChord(), JUST_TRIAD);
        expect(row.chord.name).toBe('4:5:6');
        expect(row.complexity).toBe(14);
        expect(row.offsetCents).toBeTypeOf('number');
        expect(row.chord.fieldText).toMatch(/^4:5:6@\d/);
    });

    it('has nothing to say about the slide or the integers of a chord played on a scale', () => {
        const [fit] = fitChordInScale(JUST_TRIAD, 19, C4);
        const row = scaleChordRow(fit, C4);
        expect(row.chord.name).toBe('0 6 11 19-EDO');
        expect(row.offsetCents).toBeNull();
        expect(row.complexity).toBeNull();
        expect(row.fundamentalHz).toBeCloseTo(C4, 9);
        expect(row.chord.fieldText).toBe('19@261.625565Hz(0 6 11)');
    });
});
