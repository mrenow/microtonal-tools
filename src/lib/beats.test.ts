import { describe, expect, it } from 'vitest';
import { beatsIn, readBeats, writeBeats } from './beats';

describe('reading how long a tab is held', () => {
    it('takes a whole number', () => {
        expect(readBeats('4')).toBe(4);
    });

    it('takes a decimal', () => {
        expect(readBeats('1.5')).toBe(1.5);
    });

    it('takes a fraction', () => {
        expect(readBeats('3/2')).toBe(1.5);
        expect(readBeats('1 / 3')).toBeCloseTo(1 / 3, 12);
    });

    it('turns down a count of nothing, or of less than the shortest', () => {
        expect(readBeats('0')).toBeNull();
        expect(readBeats('1/128')).toBeNull();
    });

    it('turns down a count longer than any tab is held', () => {
        expect(readBeats('65')).toBeNull();
    });

    it('turns down anything that is not a count', () => {
        expect(readBeats('a while')).toBeNull();
        expect(readBeats('-2')).toBeNull();
        expect(readBeats('3/0')).toBeNull();
        expect(readBeats('')).toBeNull();
    });
});

describe('writing how long a tab is held', () => {
    it('writes a whole number plainly', () => {
        expect(writeBeats(1)).toBe('1');
    });

    it('writes a fraction as the count it comes to', () => {
        expect(writeBeats(1.5)).toBe('1.5');
        expect(writeBeats(1 / 3)).toBe('0.3333');
    });
});

describe('what a beats field keeps', () => {
    it('keeps a fraction as the count it comes to', () => {
        expect(beatsIn('3/2')).toBe('1.5');
    });

    it('keeps nothing it cannot read', () => {
        expect(beatsIn('soon')).toBeNull();
    });
});
