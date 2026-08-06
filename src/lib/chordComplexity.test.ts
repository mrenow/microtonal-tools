import { describe, expect, it } from 'vitest';
import { chordComplexity, primeFactorSum } from './chordComplexity';

describe('the prime factors of one whole number, added up', () => {
    it('gives a prime itself', () => {
        expect(primeFactorSum(2)).toBe(2);
        expect(primeFactorSum(7)).toBe(7);
        expect(primeFactorSum(97)).toBe(97);
    });

    it('counts a factor once for each time it divides', () => {
        expect(primeFactorSum(8)).toBe(6);
        expect(primeFactorSum(12)).toBe(7);
        expect(primeFactorSum(64)).toBe(12);
    });

    it('gives nothing for one', () => {
        expect(primeFactorSum(1)).toBe(0);
    });
});

describe('how involved a ratio chord is', () => {
    it('adds up what every note is built from', () => {
        expect(chordComplexity([4, 5, 6])).toBe(14);
    });

    it('separates chords their largest number would tie', () => {
        expect(chordComplexity([4, 5, 7])).toBe(16);
        expect(chordComplexity([6, 7, 7])).toBe(19);
    });

    it('reads a chord of octaves as the simplest of its size', () => {
        expect(chordComplexity([1, 2, 4])).toBe(6);
    });
});
