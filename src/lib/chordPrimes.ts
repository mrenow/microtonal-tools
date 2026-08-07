/**
 * What a ratio chord is built from, read through the primes of its whole numbers.
 *
 * Both readings come from the same factors: how involved the chord is altogether, and how far out
 * among the primes it reaches.
 */

/** The prime factors of a whole number, in rising order, each repeated as often as it divides. */
export function primeFactors(whole: number): number[] {
    const factors: number[] = [];
    let left = whole;

    for (let factor = 2; factor * factor <= left; factor++) {
        while (left % factor === 0) {
            factors.push(factor);
            left /= factor;
        }
    }

    // Whatever survives the trial divisions is prime, unless the number divided down to nothing.
    if (left > 1) factors.push(left);
    return factors;
}

/**
 * How involved a ratio chord is, as one number: the prime factors of every whole number it is
 * built from, added up.
 *
 * A factor counts once for each time it divides the number, so 8 counts 2 three times and comes to
 * 6. The number 1 has no prime factors and adds nothing. Two chords of the same size in their
 * largest number can be far apart here — 4:5:6 comes to 4+5+5 = 14 while 4:5:7 comes to 16 — which
 * is what makes this a reading of how simple a chord is to hear rather than how big it is written.
 */
export const chordComplexity = (integers: number[]): number =>
    integers.reduce((total, integer) => total + primeFactorSum(integer), 0);

/** The prime factors of one whole number, added up, counting each factor as often as it divides. */
export const primeFactorSum = (whole: number): number =>
    primeFactors(whole).reduce((total, factor) => total + factor, 0);

/**
 * The largest prime any of a chord's whole numbers is built from, which is the limit it belongs to.
 *
 * `4:5:6` reaches 5 and `4:5:7` reaches 7, so the limit says which harmonies the chord draws on
 * rather than how many of them it uses. A chord of octaves alone reaches 2, and a chord built from
 * the number 1 alone reaches none.
 */
export const chordPrimeLimit = (integers: number[]): number =>
    integers.reduce((highest, integer) => Math.max(highest, ...primeFactors(integer)), 1);
