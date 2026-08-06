import { describe, expect, it } from 'vitest';
import {
    noteCountOfKey,
    ratioChordKey,
    readChordKey,
    readRatioChordKey,
    readScaleChordKey,
    scaleChordKey,
    YOUR_CHORD,
} from './chordKey';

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
        expect(readScaleChordKey('19edo:0,6,11')).toEqual({ divisions: 19, degrees: [0, 6, 11] });
        expect(readScaleChordKey('4:5:6')).toBeNull();
    });

    it('reads a ratio chord written in colon notation', () => {
        expect(readRatioChordKey('4:5:6')).toEqual([4, 5, 6]);
    });

    it('reads nothing out of a key that names no ratio chord', () => {
        expect(readRatioChordKey(YOUR_CHORD)).toEqual([]);
        expect(readRatioChordKey('4:five:6')).toEqual([]);
        expect(readRatioChordKey('4:0:6')).toEqual([]);
        expect(readRatioChordKey('4:5.5:6')).toEqual([]);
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
