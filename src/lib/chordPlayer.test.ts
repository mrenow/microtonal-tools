import { describe, expect, it } from 'vitest';
import { centsToHz, ratioToCents } from './cents';
import { audibleOnly, chordFrequencies, noteFrequencies } from './chordPlayer';
import { findChordRatios } from './findChordRatios';

const REFERENCE_HZ = 261.6256;

describe('chordFrequencies', () => {
    it('sounds a ratio chord at its fundamental times each integer', () => {
        const { candidates } = findChordRatios([0, ratioToCents(5 / 4), ratioToCents(3 / 2)], {
            integerLimit: 64,
            toleranceCents: 25,
            referenceHz: REFERENCE_HZ,
            maxResults: 1,
        });
        const majorTriad = candidates[0];
        expect(majorTriad.integers).toEqual([4, 5, 6]);

        const fundamental = majorTriad.fundamentalHz;
        expect(chordFrequencies(majorTriad)).toEqual([
            fundamental * 4,
            fundamental * 5,
            fundamental * 6,
        ]);
        // A justly tuned triad on the reference pitch sounds at the reference and its just fifth.
        expect(chordFrequencies(majorTriad)[0]).toBeCloseTo(REFERENCE_HZ, 6);
        expect(chordFrequencies(majorTriad)[2]).toBeCloseTo(REFERENCE_HZ * 1.5, 6);
    });

    it('agrees with the cents the plot draws', () => {
        const noteCents = [100, 150, 500, 1200];
        const { candidates } = findChordRatios(noteCents, {
            integerLimit: 96,
            toleranceCents: 25,
            referenceHz: REFERENCE_HZ,
            maxResults: 5,
        });

        for (const candidate of candidates) {
            const sounded = chordFrequencies(candidate);
            candidate.residualsCents.forEach((residual, index) => {
                const drawnCents = noteCents[index] - residual;
                expect(sounded[index]).toBeCloseTo(centsToHz(drawnCents, REFERENCE_HZ), 6);
            });
        }
    });
});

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
