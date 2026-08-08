import { describe, expect, it } from 'vitest';
import { YOUR_CHORD } from './chordRepresentation';
import { frequenciesOfChord, sameFrequencies } from './soundedChord';

describe('frequenciesOfChord', () => {
    it('sounds the typed chord at the reference pitch shifted by each note', () => {
        expect(frequenciesOfChord(YOUR_CHORD, [0, 1200], 440)).toEqual([440, 880]);
    });

    it('sounds nothing for the typed chord while the field holds no chord that reads', () => {
        expect(frequenciesOfChord(YOUR_CHORD, null, 440)).toBeNull();
    });

    it('sounds a chord of whole numbers at its own pitch, whatever the field holds', () => {
        for (const inTheField of [[0, 386.31, 701.96], [0, 1200], null]) {
            const frequencies = frequenciesOfChord('4:5:6@440Hz', inTheField, 261.6256)!;
            expect(frequencies[0]).toBeCloseTo(440, 9);
            expect(frequencies[1] / frequencies[0]).toBeCloseTo(1.25, 9);
            expect(frequencies[2] / frequencies[0]).toBeCloseTo(1.5, 9);
        }
    });

    it('sounds a chord on a scale at the pitches its steps stand on', () => {
        const frequencies = frequenciesOfChord('12@440Hz(0 12)', [0, 400], 261.6256);
        expect(frequencies?.[0]).toBeCloseTo(440, 9);
        expect(frequencies?.[1]).toBeCloseTo(880, 9);
    });

    it('sounds a chord on a scale where it was heard, whatever the reference pitch is now', () => {
        expect(frequenciesOfChord('12@440Hz(-12)', [0], 261.6256)?.[0]).toBeCloseTo(220, 9);
    });

    it('sounds nothing for text naming no chord', () => {
        expect(frequenciesOfChord('4:5:6', [0, 386.31, 701.96], 440)).toBeNull();
    });
});

describe('sameFrequencies', () => {
    it('holds for the same chord read twice', () => {
        expect(sameFrequencies([440, 550, 660], [440, 550, 660])).toBe(true);
    });

    it('ignores the order the notes come in', () => {
        expect(sameFrequencies([660, 440, 550], [440, 550, 660])).toBe(true);
    });

    it('parts a chord from one note moved, or one note added', () => {
        expect(sameFrequencies([440, 550, 660], [440, 551, 660])).toBe(false);
        expect(sameFrequencies([440, 550], [440, 550, 660])).toBe(false);
    });

    it('reads a rounding-sized difference as the same note', () => {
        expect(sameFrequencies([440.0001], [440])).toBe(true);
    });
});
