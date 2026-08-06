import { describe, expect, it } from 'vitest';
import { parseChordInput } from './parseChordInput';
import { fitChordInScale, scaleChordKey, scaleChordName, scaleChordText } from './scaleFit';

const C4 = 261.6255653005986;

describe('fitting a chord onto a scale', () => {
    it('puts each note on the step nearest it', () => {
        const [fit] = fitChordInScale([0, 400, 700], 12, C4);
        expect(fit.degrees).toEqual([0, 4, 7]);
        expect(fit.rmsCents).toBeCloseTo(0, 9);
        expect(fit.exact).toBe(true);
    });

    it('reports how far each note misses its step', () => {
        const [fit] = fitChordInScale([0, 386.31, 701.96], 12, C4);
        expect(fit.degrees).toEqual([0, 4, 7]);
        expect(fit.residualsCents[1]).toBeCloseTo(-13.69, 2);
        expect(fit.residualsCents[2]).toBeCloseTo(1.96, 2);
        expect(fit.rmsCents).toBeGreaterThan(0);
        expect(fit.exact).toBe(false);
    });

    it('places a just third better on nineteen than on twelve', () => {
        const [twelve] = fitChordInScale([0, 386.31, 701.96], 12, C4);
        const [nineteen] = fitChordInScale([0, 386.31, 701.96], 19, C4);
        expect(nineteen.degrees).toEqual([0, 6, 11]);
        expect(nineteen.rmsCents).toBeLessThan(twelve.rmsCents);
    });

    it('counts steps past the octave, and below the reference pitch', () => {
        const [fit] = fitChordInScale([-1200, 0, 1900], 12, C4);
        expect(fit.degrees).toEqual([-12, 0, 19]);
    });

    it('sounds each step at the pitch the scale puts it on', () => {
        const [fit] = fitChordInScale([0, 1200], 12, C4);
        expect(fit.frequencies[0]).toBeCloseTo(C4, 9);
        expect(fit.frequencies[1]).toBeCloseTo(C4 * 2, 9);
    });

    it('offers both steps when a note sits halfway between them', () => {
        const halfway = fitChordInScale([50], 12, C4);
        expect(halfway.map((fit) => fit.degrees)).toEqual([[0], [1]]);
        expect(halfway[0].rmsCents).toBeCloseTo(halfway[1].rmsCents, 9);
    });

    it('offers every choice when more than one note sits between steps', () => {
        expect(fitChordInScale([50, 750], 12, C4).map((fit) => fit.degrees)).toEqual([
            [0, 7],
            [0, 8],
            [1, 7],
            [1, 8],
        ]);
    });

    it('offers one realization when every note has a nearest step', () => {
        expect(fitChordInScale([0, 380, 700], 12, C4)).toHaveLength(1);
    });

    it('has nothing to say about a scale with no divisions, or a chord with no notes', () => {
        expect(fitChordInScale([0, 400], 0, C4)).toEqual([]);
        expect(fitChordInScale([0, 400], -3, C4)).toEqual([]);
        expect(fitChordInScale([], 12, C4)).toEqual([]);
    });

    it('lets two notes near enough take the same step', () => {
        const [fit] = fitChordInScale([0, 10], 12, C4);
        expect(fit.degrees).toEqual([0, 0]);
    });
});

describe('writing a realization out', () => {
    it('writes it as the chord field takes it back', () => {
        const [fit] = fitChordInScale([0, 386.31, 701.96], 19, C4);
        expect(scaleChordText(fit, C4)).toBe('19@261.625565Hz(0 6 11)');
    });

    it('reads back as the pitches the realization sounds at', () => {
        const [fit] = fitChordInScale([0, 386.31, 701.96], 19, C4);
        const notes = parseChordInput(scaleChordText(fit, C4), C4).notes!;
        expect(notes).toHaveLength(3);
        notes.forEach((cents, index) => {
            expect(cents).toBeCloseTo((fit.degrees[index] * 1200) / 19, 4);
        });
    });

    it('names the scale after the steps it stands on', () => {
        const [fit] = fitChordInScale([0, 386.31, 701.96], 19, C4);
        expect(scaleChordName(fit.divisions, fit.degrees)).toBe('0 6 11 19-EDO');
    });

    it('is known by a key no ratio chord can be mistaken for', () => {
        const [fit] = fitChordInScale([0, 400, 700], 12, C4);
        expect(scaleChordKey(fit)).toBe('12edo:0,4,7');
    });
});
