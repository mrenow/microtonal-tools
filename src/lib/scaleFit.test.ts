import { describe, expect, it } from 'vitest';
import { parseChordInput as parseChordInputAgainst } from './parseChordInput';
import { scaleChordRepresentation } from './chordRepresentation';
import { fitChordInScale } from './scaleFit';
import type { FieldReading } from './parseChordInput';

/** What the note name A4 stands at while these tests read and write note names. */
const CONCERT_PITCH_HZ = 440;

const parseChordInput = (text: string, referenceHz: number | null, reading?: FieldReading) =>
    parseChordInputAgainst(text, referenceHz, CONCERT_PITCH_HZ, reading);


const C4 = 261.6255653005986;

/** How far a realization misses at its worst, whichever side that is. */
const worstMiss = (residualsCents: number[]) =>
    Math.max(...residualsCents.map((miss) => Math.abs(miss)));

describe('fitting a chord onto a scale', () => {
    it('puts each note on the step nearest it', () => {
        const [fit] = fitChordInScale([0, 400, 700], 12, C4);
        expect(fit.degrees).toEqual([0, 4, 7]);
        expect(worstMiss(fit.residualsCents)).toBeCloseTo(0, 9);
        expect(fit.exact).toBe(true);
    });

    it('reports how far each note misses its step', () => {
        const [fit] = fitChordInScale([0, 386.31, 701.96], 12, C4);
        expect(fit.degrees).toEqual([0, 4, 7]);
        expect(fit.residualsCents[1]).toBeCloseTo(-13.69, 2);
        expect(fit.residualsCents[2]).toBeCloseTo(1.96, 2);
        expect(worstMiss(fit.residualsCents)).toBeGreaterThan(0);
        expect(fit.exact).toBe(false);
    });

    it('places a just third better on nineteen than on twelve', () => {
        const [twelve] = fitChordInScale([0, 386.31, 701.96], 12, C4);
        const [nineteen] = fitChordInScale([0, 386.31, 701.96], 19, C4);
        expect(nineteen.degrees).toEqual([0, 6, 11]);
        expect(worstMiss(nineteen.residualsCents))
            .toBeLessThan(worstMiss(twelve.residualsCents));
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
        expect(worstMiss(halfway[0].residualsCents))
            .toBeCloseTo(worstMiss(halfway[1].residualsCents), 9);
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
        expect(fitChordInScale([0, 400], null, C4)).toEqual([]);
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
        expect(scaleChordRepresentation(fit.divisions, fit.degrees, 'C4')).toBe('19(0 6 11)@C4');
    });

    it('reads back as the pitches the realization sounds at', () => {
        const [fit] = fitChordInScale([0, 386.31, 701.96], 19, C4);
        const notes = parseChordInput(scaleChordRepresentation(fit.divisions, fit.degrees, 'C4'), C4).notes!;
        expect(notes).toHaveLength(3);
        notes.forEach((note, index) => {
            expect(note.cents).toBeCloseTo((fit.degrees[index] * 1200) / 19, 4);
        });
    });

});
