import { describe, expect, it } from 'vitest';
import { ratioToCents } from './cents';
import { parseChordInput } from './parseChordInput';

const C4 = 261.6255653005986;

const notesOf = (text: string, referenceHz: number | null = C4) =>
    parseChordInput(text, referenceHz).notes;

const errorOf = (text: string, referenceHz: number | null = C4) =>
    parseChordInput(text, referenceHz).error;

describe('cent values', () => {
    it('accepts commas, spaces, signs and decimals', () => {
        expect(notesOf('-50 386.3, 702')).toEqual([-50, 386.3, 702]);
    });

    it('collapses two terms at the same pitch onto one note', () => {
        expect(notesOf('0, 702, 702')).toEqual([0, 702]);
    });

    it('gives the same notes whatever order they are typed in', () => {
        expect(notesOf('1200, 100, 500')).toEqual(notesOf('100, 500, 1200'));
    });

    it('asks for a chord when given nothing', () => {
        expect(notesOf('   ')).toBeNull();
        expect(errorOf('   ')).toContain('4:5:6');
    });

    it('names the term it could not read', () => {
        expect(notesOf('100, abc')).toBeNull();
        expect(errorOf('100, abc')).toContain('abc');
    });

    it('reads cent values without any reference pitch', () => {
        expect(notesOf('0, 700', null)).toEqual([0, 700]);
    });
});

describe('note names', () => {
    it('reads a note name as its distance from the reference pitch', () => {
        expect(notesOf('C4, E4, G4')?.map(Math.round)).toEqual([0, 400, 700]);
    });

    it('reads the quarter-tone accidentals', () => {
        const [half] = notesOf('Gz3') ?? [];
        const [plain] = notesOf('G3') ?? [];
        expect(half - plain).toBeCloseTo(50, 6);

        const [threeHalvesUp] = notesOf('G#z3') ?? [];
        expect(threeHalvesUp - plain).toBeCloseTo(150, 6);

        const [threeHalvesDown] = notesOf('Gdb3') ?? [];
        expect(threeHalvesDown - plain).toBeCloseTo(-150, 6);
    });

    it('reads a name below the reference pitch as a negative distance', () => {
        expect(notesOf('C3')?.[0]).toBeCloseTo(-1200, 6);
    });

    it('holds a name against another reference pitch', () => {
        expect(notesOf('A4', 440)?.[0]).toBeCloseTo(0, 6);
        expect(notesOf('A5', 440)?.[0]).toBeCloseTo(1200, 6);
    });

    it('mixes names with cent values', () => {
        expect(notesOf('C4, 700')?.map(Math.round)).toEqual([0, 700]);
    });

    it('asks for a reference pitch a name cannot be placed without', () => {
        expect(errorOf('C4', null)).toContain('reference pitch');
    });
});

describe('frequencies', () => {
    it('reads a frequency as its distance from the reference pitch', () => {
        expect(notesOf('261.6255653005986Hz')?.[0]).toBeCloseTo(0, 6);
        expect(notesOf('523.2511306011972Hz')?.[0]).toBeCloseTo(1200, 6);
    });

    it('reads the unit in either case', () => {
        expect(notesOf('440hz')).toEqual(notesOf('440Hz'));
    });
});

describe('ratios', () => {
    it('reads one interval written as a ratio of whole numbers', () => {
        expect(notesOf('1/1, 5/4, 3/2')?.[1]).toBeCloseTo(ratioToCents(1.25), 9);
        expect(notesOf('1/1, 5/4, 3/2')?.[2]).toBeCloseTo(ratioToCents(1.5), 9);
    });

    it('turns down a ratio with nothing to divide by', () => {
        expect(notesOf('5/0')).toBeNull();
    });
});

describe('ratio chords', () => {
    it('reads a whole chord of whole numbers, its lowest note at the reference pitch', () => {
        const notes = notesOf('4:5:6') ?? [];
        expect(notes).toHaveLength(3);
        expect(notes[0]).toBe(0);
        expect(notes[1]).toBeCloseTo(ratioToCents(1.25), 9);
        expect(notes[2]).toBeCloseTo(ratioToCents(1.5), 9);
    });

    it('reads a chord of any length', () => {
        expect(notesOf('34:35:43:64')).toHaveLength(4);
    });

    it('gives the same notes for a chord written with doubled numbers', () => {
        expect(notesOf('8:10:12')).toEqual(notesOf('4:5:6'));
    });

    it('sits the chord on the pitch named after the at sign', () => {
        expect(notesOf('4:5:6@700')?.[0]).toBe(700);
        expect(notesOf('4:5:6@G4')?.[0]).toBeCloseTo(700, 0);
        expect(notesOf('4:5:6@523.2511306011972Hz')?.[0]).toBeCloseTo(1200, 6);
    });

    it('keeps the intervals of the chord wherever it sits', () => {
        const low = notesOf('4:5:6') ?? [];
        const high = notesOf('4:5:6@1200') ?? [];
        expect(high[1] - high[0]).toBeCloseTo(low[1] - low[0], 9);
        expect(high[2] - high[0]).toBeCloseTo(low[2] - low[0], 9);
    });

    it('mixes a ratio chord with other terms', () => {
        expect(notesOf('4:5:6, 2400')).toHaveLength(4);
    });

    it('turns down a chord built on zero', () => {
        expect(notesOf('0:5:6')).toBeNull();
    });

    it('asks for a reference pitch a chord on a named pitch cannot be placed without', () => {
        expect(errorOf('4:5:6@C4', null)).toContain('reference pitch');
        // Without a pitch to sit on it needs no reference.
        expect(notesOf('4:5:6', null)).toHaveLength(3);
    });
});
