import { describe, expect, it } from 'vitest';
import { ratioToCents } from './cents';
import {
    audibleOnly,
    noteFrequencies,
    noteGains,
    notesHeard,
    peakFactorOf,
    SINGLE_NOTE_GAIN,
} from './chordPlayer';

/** A chord of this many notes, every one at the volume it stands at until the reader moves it. */
const halfway = (count: number): number[] => Array.from({ length: count }, () => 0.5);

const powerOf = (gains: number[]): number => gains.reduce((sum, gain) => sum + gain * gain, 0);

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

describe('noteGains', () => {
    it('leaves a chord of three at the loudness the shares rule gave it', () => {
        for (const gain of noteGains(halfway(3), 3)) expect(gain).toBeCloseTo(1 / 3, 9);
    });

    it('sounds one note louder and six notes quieter than an equal share would', () => {
        expect(noteGains(halfway(1), 1)[0]).toBeCloseTo(1 / Math.sqrt(3), 9);
        for (const gain of noteGains(halfway(2), 2)) expect(gain).toBeCloseTo(1 / Math.sqrt(6), 9);
        for (const gain of noteGains(halfway(6), 6)) expect(gain).toBeCloseTo(1 / Math.sqrt(18), 9);
    });

    it('carries the same power whatever the note count', () => {
        for (let count = 1; count <= 12; count += 1) {
            expect(powerOf(noteGains(halfway(count), count))).toBeCloseTo(1 / 3, 9);
        }
    });

    it('keeps the balance the volumes ask for', () => {
        const [loud, first, second] = noteGains([1, 0.5, 0.5], 3);
        expect(loud / first).toBeCloseTo(2, 9);
        expect(second).toBeCloseTo(first, 9);
    });

    it('reads a chord with one note far above the others as the one note it amounts to', () => {
        const [loud] = noteGains([1, 0.02, 0.02], 3);
        expect(loud).toBeCloseTo(noteGains([1], 1)[0], 3);
    });

    it('is silence when every volume is zero', () => {
        expect(noteGains([0, 0, 0], 3)).toEqual([0, 0, 0]);
    });

    it('stands a note left out of the volumes given at halfway', () => {
        expect(noteGains([0.5], 2)).toEqual(noteGains(halfway(2), 2));
    });
});

describe('peakFactorOf', () => {
    it('is one at the chord size the loudness is anchored at', () => {
        expect(peakFactorOf(halfway(3), 3)).toBeCloseTo(1, 9);
    });

    it('rises with the note count, so a large chord can pass full scale', () => {
        expect(peakFactorOf(halfway(4), 4)).toBeCloseTo(Math.sqrt(4 / 3), 9);
        expect(peakFactorOf(halfway(12), 12)).toBeCloseTo(2, 9);
    });
});

describe('SINGLE_NOTE_GAIN', () => {
    it('rings a note on its own at one voice of a two-note chord', () => {
        expect(SINGLE_NOTE_GAIN).toBeCloseTo(1 / Math.sqrt(6), 9);
    });
});

describe('notesHeard', () => {
    it('drops a note outside hearing so the rest are levelled as the smaller chord they are', () => {
        const heard = notesHeard([200, 400, 600, 30000], halfway(4));
        expect(heard.map(({ hz }) => hz)).toEqual([200, 400, 600]);

        const gains = noteGains(
            heard.map(({ volume }) => volume),
            heard.length,
        );
        for (const gain of gains) expect(gain).toBeCloseTo(1 / 3, 9);
    });
});
