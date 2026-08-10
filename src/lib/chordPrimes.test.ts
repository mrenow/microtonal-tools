import { describe, expect, it } from 'vitest';
import {
    chordComplexity,
    chordCycleOctaves,
    chordPrimeLimit,
    primeFactors,
    primeTablesReaching,
} from './chordPrimes';

describe('how involved a ratio chord is', () => {
    it('counts each prime of the chord\u2019s common multiple as one less than itself', () => {
        // The multiple is 60, which is 2\u00b72\u00b73\u00b75, so 1 + 1 + 1 + 2 + 4.
        expect(chordComplexity([4, 5, 6])).toBe(9);
    });

    it('separates chords their largest number would tie', () => {
        expect(chordComplexity([4, 5, 7])).toBe(13);
        expect(chordComplexity([4, 5, 6, 7])).toBe(15);
        expect(chordComplexity([14, 18, 21, 27])).toBe(14);
    });

    it('reads two chords sharing a common multiple alike', () => {
        expect(chordComplexity([3, 4, 5])).toBe(9);
        expect(chordComplexity([10, 12, 15])).toBe(9);
    });

    it('reads a chord of octaves as the simplest of its size', () => {
        expect(chordComplexity([1, 2, 4])).toBe(3);
    });

    it('reads a chord of the number one alone at the floor of the measure', () => {
        expect(chordComplexity([1])).toBe(1);
    });
});

describe('how many octaves a ratio chord takes to come round', () => {
    it('gives the log to base two of the chord\u2019s common multiple', () => {
        expect(chordCycleOctaves([4, 5, 6])).toBeCloseTo(5.9069, 4);
        expect(chordCycleOctaves([4, 5, 6, 7])).toBeCloseTo(8.7142, 4);
        expect(chordCycleOctaves([14, 18, 21, 27])).toBeCloseTo(8.5622, 4);
    });

    it('gives exactly one octave for a chord of one octave', () => {
        expect(chordCycleOctaves([1, 2])).toBe(1);
    });

    it('gives none for a chord of the number one alone', () => {
        expect(chordCycleOctaves([1])).toBe(0);
    });

    it('reads a chord whose common multiple no whole number could hold', () => {
        // The multiple is about 9.6 \u00d7 10\u00b9\u2076, past what a whole number holds exactly, so
        // this is the reading that would be wrong if the multiple were formed first.
        expect(chordCycleOctaves([251, 257, 263, 269, 271, 277, 281])).toBeCloseTo(56.417867, 6);
    });

    it('reads two chords sharing a common multiple alike', () => {
        expect(chordCycleOctaves([3, 4, 5])).toBeCloseTo(5.9069, 4);
        expect(chordCycleOctaves([10, 12, 15])).toBeCloseTo(5.9069, 4);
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
        // Both come to 9, the multiples 60 and 28 costing the same in different primes.
        expect(chordComplexity([4, 5, 6])).toBe(chordComplexity([4, 7]));
        expect(chordPrimeLimit([4, 5, 6])).toBe(5);
        expect(chordPrimeLimit([4, 7])).toBe(7);
    });
});

describe('the largest prime dividing each whole number', () => {
    const largestFactorsUpTo = (highest: number) => primeTablesReaching(highest, true).largestFactor;

    it('gives one for the number one, which is built from no prime', () => {
        expect(largestFactorsUpTo(60)[1]).toBe(1);
    });

    it('gives the only prime of a number built from one prime over and over', () => {
        expect(largestFactorsUpTo(60)[8]).toBe(2);
        expect(largestFactorsUpTo(60)[27]).toBe(3);
    });

    it('gives the largest of the primes a number is built from', () => {
        expect(largestFactorsUpTo(60)[60]).toBe(5);
        expect(largestFactorsUpTo(60)[42]).toBe(7);
    });

    it('gives a prime itself', () => {
        expect(largestFactorsUpTo(60)[59]).toBe(59);
    });

    it('agrees with taking every number apart, all the way up', () => {
        const largestFactor = largestFactorsUpTo(500);
        for (let number = 2; number <= 500; number++) {
            expect(largestFactor[number]).toBe(Math.max(...primeFactors(number)));
        }
    });

    it('is left empty for a search turning no chord away for its limit', () => {
        expect(primeTablesReaching(500).largestFactor).toHaveLength(0);
    });
});
