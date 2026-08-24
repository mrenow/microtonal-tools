import { describe, expect, it } from 'vitest';
import { beatsOf, canonicalBeats, DEFAULT_BEATS, holdMilliseconds } from './beats';

describe('the count of beats a field keeps', () => {
    it('keeps a whole number as it was typed', () => {
        expect(canonicalBeats('4')).toBe('4');
    });

    it('keeps a decimal as it was typed', () => {
        expect(canonicalBeats('1.5')).toBe('1.5');
    });

    it('keeps a fraction as a fraction rather than as the decimal it comes to', () => {
        expect(canonicalBeats('3/2')).toBe('3/2');
        expect(canonicalBeats('1/3')).toBe('1/3');
    });

    it('settles the spacing around the slash', () => {
        expect(canonicalBeats('1 / 3')).toBe('1/3');
        expect(canonicalBeats('  3/ 2 ')).toBe('3/2');
    });

    it('keeps the shortest and the longest a tab is held for', () => {
        expect(canonicalBeats('1/64')).toBe('1/64');
        expect(canonicalBeats('64')).toBe('64');
    });

    it('keeps a count of no beats, written the way the reader wrote it', () => {
        expect(canonicalBeats('0')).toBe('0');
        expect(canonicalBeats('0.0')).toBe('0.0');
        expect(canonicalBeats('0/4')).toBe('0/4');
    });

    it('turns down a count shorter than the shortest a tab is heard for', () => {
        expect(canonicalBeats('1/128')).toBeNull();
        expect(canonicalBeats('0.001')).toBeNull();
    });

    it('turns down a count longer than any tab is held for', () => {
        expect(canonicalBeats('65')).toBeNull();
        expect(canonicalBeats('130/2')).toBeNull();
    });

    it('turns down a fraction over nothing', () => {
        expect(canonicalBeats('3/0')).toBeNull();
    });

    it('turns down text that names no count', () => {
        expect(canonicalBeats('a while')).toBeNull();
        expect(canonicalBeats('-2')).toBeNull();
        expect(canonicalBeats('1/2/3')).toBeNull();
        expect(canonicalBeats('')).toBeNull();
    });
});

describe('how long a kept count comes to', () => {
    it('reads a whole number', () => {
        expect(beatsOf('4')).toBe(4);
    });

    it('reads a decimal', () => {
        expect(beatsOf('1.5')).toBe(1.5);
    });

    it('reads a fraction as the beats it divides into', () => {
        expect(beatsOf('3/2')).toBe(1.5);
        expect(beatsOf('1/64')).toBe(1 / 64);
    });

    it('reads a third of a beat as a third of a beat', () => {
        expect(canonicalBeats('1/3')).toBe('1/3');
        expect(beatsOf('1/3')).toBe(1 / 3);
    });

    it('reads the count a tab is held for until the reader says otherwise', () => {
        expect(beatsOf(DEFAULT_BEATS)).toBe(1);
    });

    it('reads a count of no beats as none, however it was written', () => {
        expect(beatsOf('0')).toBe(0);
        expect(beatsOf('0.0')).toBe(0);
        expect(beatsOf('0/4')).toBe(0);
    });
});

describe('how long a tab is held while the tabs play in turn', () => {
    it('holds one beat for six hundred milliseconds at a hundred beats a minute', () => {
        expect(holdMilliseconds('1', 100)).toBeCloseTo(600, 9);
    });

    it('holds a beat and a half for nine hundred milliseconds at that speed', () => {
        expect(holdMilliseconds('3/2', 100)).toBeCloseTo(900, 9);
    });

    it('holds half a beat for seventy-five milliseconds at four hundred beats a minute', () => {
        expect(holdMilliseconds('1/2', 400)).toBeCloseTo(75, 9);
    });

    it('holds a tab set to no beats for no time at all', () => {
        expect(holdMilliseconds('0', 100)).toBe(0);
    });
});
