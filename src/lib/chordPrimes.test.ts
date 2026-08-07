import { describe, expect, it } from 'vitest';
import { chordComplexity, chordPrimeLimit, primeFactors, primeFactorSum } from './chordPrimes';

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

describe('the primes one whole number is built from', () => {
    it('lists each factor as often as it divides, in rising order', () => {
        expect(primeFactors(12)).toEqual([2, 2, 3]);
        expect(primeFactors(70)).toEqual([2, 5, 7]);
    });

    it('gives a prime itself', () => {
        expect(primeFactors(13)).toEqual([13]);
    });

    it('gives nothing for one', () => {
        expect(primeFactors(1)).toEqual([]);
    });
});

describe('the limit a ratio chord belongs to', () => {
    it('takes the largest prime any of its numbers is built from', () => {
        expect(chordPrimeLimit([4, 5, 6])).toBe(5);
        expect(chordPrimeLimit([4, 5, 7])).toBe(7);
        expect(chordPrimeLimit([8, 10, 12, 15])).toBe(5);
    });

    it('reaches two for a chord of octaves alone', () => {
        expect(chordPrimeLimit([1, 2, 4])).toBe(2);
    });

    it('reaches one for a chord built from the number one alone', () => {
        expect(chordPrimeLimit([1])).toBe(1);
    });

    it('separates chords their complexity would tie', () => {
        // Both come to 16: 2+2+5+7 and 5+5+3+3.
        expect(chordComplexity([4, 5, 7])).toBe(chordComplexity([5, 5, 9]));
        expect(chordPrimeLimit([4, 5, 7])).toBe(7);
        expect(chordPrimeLimit([5, 5, 9])).toBe(5);
    });
});
