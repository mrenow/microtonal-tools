import { describe, expect, it } from 'vitest';
import { noteCountOfKey, ratioChordKey, readChordKey, scaleChordKey, YOUR_CHORD } from './chordKey';

describe('writing a key', () => {
    it('writes a ratio chord in colon notation', () => {
        expect(ratioChordKey([4, 5, 6])).toBe('4:5:6');
    });

    it('writes a chord on a scale so no ratio chord can be mistaken for it', () => {
        expect(scaleChordKey(12, [0, 4, 7])).toBe('12edo:0,4,7');
        expect(scaleChordKey(19, [-12, 0])).toBe('19edo:-12,0');
    });
});

describe('reading a key', () => {
    it('knows the chord in the field by name', () => {
        expect(readChordKey(YOUR_CHORD)).toEqual({ kind: 'yours' });
    });

    it('reads the scale and steps of a chord played on a scale', () => {
        expect(readChordKey('19edo:0,6,11')).toEqual({
            kind: 'scale',
            divisions: 19,
            degrees: [0, 6, 11],
        });
    });

    it('reads a ratio chord written in colon notation', () => {
        expect(readChordKey('4:5:6')).toEqual({ kind: 'ratio', integers: [4, 5, 6] });
    });

    it('names no chord for text that is neither', () => {
        expect(readChordKey('4:five:6').kind).toBe('unknown');
        expect(readChordKey('4:0:6').kind).toBe('unknown');
        expect(readChordKey('4:5.5:6').kind).toBe('unknown');
        expect(readChordKey('0edo:1').kind).toBe('unknown');
    });
});

describe('how many notes a key carries', () => {
    it('counts the integers of a ratio chord', () => {
        expect(noteCountOfKey('4:5:6')).toBe(3);
        expect(noteCountOfKey('34:35:43:64')).toBe(4);
    });

    it('counts the steps of a chord played on a scale', () => {
        expect(noteCountOfKey('19edo:0,6,11')).toBe(3);
        expect(noteCountOfKey('12edo:-12,0')).toBe(2);
    });

    it('counts nothing for a key that names no chord of notes', () => {
        expect(noteCountOfKey(YOUR_CHORD)).toBe(0);
        expect(noteCountOfKey('4:five:6')).toBe(0);
    });
});
