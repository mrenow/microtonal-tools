import { describe, expect, it } from 'vitest';
import { YOUR_CHORD } from './chordPlayer';
import { frequenciesOfChord, integersOf, sameFrequencies } from './soundedChord';

describe('integersOf', () => {
    it('reads a ratio chord written in colon notation', () => {
        expect(integersOf('4:5:6')).toEqual([4, 5, 6]);
    });

    it('reads nothing out of a key that names no ratio chord', () => {
        expect(integersOf(YOUR_CHORD)).toEqual([]);
        expect(integersOf('4:five:6')).toEqual([]);
        expect(integersOf('4:0:6')).toEqual([]);
        expect(integersOf('4:5.5:6')).toEqual([]);
    });
});

describe('frequenciesOfChord', () => {
    it('sounds the typed chord at the reference pitch shifted by each note', () => {
        expect(frequenciesOfChord(YOUR_CHORD, [0, 1200], 440)).toEqual([440, 880]);
    });

    it('sounds a ratio chord at its fundamental times each integer', () => {
        const frequencies = frequenciesOfChord('4:5:6', [0, 386.31, 701.96], 440);
        expect(frequencies).not.toBeNull();
        const [low, middle, high] = frequencies!;
        expect(middle / low).toBeCloseTo(1.25, 6);
        expect(high / low).toBeCloseTo(1.5, 6);
    });

    it('lays a ratio chord over notes the current search would reject', () => {
        // A tempered triad, which 4:5:6 misses by more than any usual tolerance.
        expect(frequenciesOfChord('4:5:6', [0, 400, 700], 440)).toHaveLength(3);
    });

    it('sounds nothing for a ratio chord of another count of notes', () => {
        expect(frequenciesOfChord('4:5:6', [0, 1200], 440)).toBeNull();
    });

    it('sounds a chord played on a scale at the pitches its steps stand on', () => {
        const frequencies = frequenciesOfChord('12edo:0,12', [0, 400], 440);
        expect(frequencies?.[0]).toBeCloseTo(440, 9);
        expect(frequencies?.[1]).toBeCloseTo(880, 9);
    });

    it('sounds a step below the reference pitch', () => {
        expect(frequenciesOfChord('12edo:-12', [0], 440)?.[0]).toBeCloseTo(220, 9);
    });

    it('sounds a chord on a scale whatever the chord in the field holds', () => {
        expect(frequenciesOfChord('19edo:0,6,11', [0], 440)).toHaveLength(3);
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
