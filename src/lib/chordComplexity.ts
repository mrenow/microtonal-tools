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

/** The prime factors of a whole number, added up, counting each factor as often as it divides. */
export function primeFactorSum(whole: number): number {
    let left = whole;
    let total = 0;

    for (let factor = 2; factor * factor <= left; factor++) {
        while (left % factor === 0) {
            total += factor;
            left /= factor;
        }
    }

    // Whatever survives the trial divisions is prime, unless the number divided down to nothing.
    return left > 1 ? total + left : total;
}
