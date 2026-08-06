import { describe, expect, it } from 'vitest';
import { ratioToCents } from './cents';
import { audibleOnly, noteFrequencies } from './chordPlayer';

describe('noteFrequencies', () => {
    it('reads an octave as a doubling', () => {
        expect(noteFrequencies([0, 1200], 440)).toEqual([440, 880]);
    });

    it('places the typed chord relative to the reference pitch', () => {
        expect(noteFrequencies([ratioToCents(3 / 2)], 440)[0]).toBeCloseTo(660, 6);
    });
});

describe('audibleOnly', () => {
    it('drops what no one can hear', () => {
        expect(audibleOnly([8.2, 20, 440, 20000, 24000, Number.NaN])).toEqual([20, 440, 20000]);
    });
});
