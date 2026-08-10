/**
 * What a ratio chord is built from, read through the primes of its whole numbers.
 *
 * The two readings a chord is ranked by both come off the lowest common multiple of its whole
 * numbers, and both are taken prime by prime so that multiple is never formed: seven whole numbers
 * sharing nothing reach a multiple far past an exact whole number while either reading stays small.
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
 * How many times each prime divides the lowest common multiple of a chord's whole numbers.
 *
 * A prime's count is the most times it divides any one of those numbers, which is that multiple's
 * factorisation reached without multiplying anything out.
 */
function multipleExponents(integers: number[]): Map<number, number> {
    const exponents = new Map<number, number>();

    for (const integer of integers) {
        const counts = new Map<number, number>();
        for (const prime of primeFactors(integer)) counts.set(prime, (counts.get(prime) ?? 0) + 1);
        for (const [prime, count] of counts) {
            if (count > (exponents.get(prime) ?? 0)) exponents.set(prime, count);
        }
    }

    return exponents;
}

/**
 * How involved a ratio chord is, as one number: Euler's gradus suavitatis of the lowest common
 * multiple of its whole numbers.
 *
 * One, plus each prime dividing that multiple counted as one less than itself, once for every time
 * it divides. `4:5:6` has the multiple 60 and comes to 9 while `4:5:7` comes to 13, so this reads
 * how simple a chord is to hear rather than how large it is written. Chords sharing a multiple read
 * alike, the major triad, the sus chord and the minor triad being one chord read from three notes.
 * A chord of the whole number 1 alone reads 1, which is the floor of the measure.
 */
export const chordComplexity = (integers: number[]): number => {
    let gradus = 1;
    for (const [prime, count] of multipleExponents(integers)) gradus += count * (prime - 1);
    return gradus;
};

/**
 * How many octaves above a ratio chord's fundamental the lowest overtone every note shares stands,
 * which is the log to base two of the lowest common multiple of its whole numbers.
 *
 * `4:5:6` comes to 5.9069 octaves and `1:2` to exactly 1. A chord of the whole number 1 alone comes
 * to none.
 */
export const chordCycleOctaves = (integers: number[]): number => {
    let octaves = 0;
    for (const [prime, count] of multipleExponents(integers)) octaves += count * Math.log2(prime);
    return octaves;
};

/**
 * The largest prime any of a chord's whole numbers is built from, which is the limit it belongs to.
 *
 * `4:5:6` reaches 5 and `4:5:7` reaches 7, so the limit says which harmonies the chord draws on
 * rather than how many of them it uses. A chord of octaves alone reaches 2, and a chord built from
 * the number 1 alone reaches none.
 */
export const chordPrimeLimit = (integers: number[]): number =>
    integers.reduce((highest, integer) => Math.max(highest, ...primeFactors(integer)), 1);

/**
 * How a whole number is taken apart, and what each prime in it is worth, for a search that asks of
 * every whole number up to a given one.
 *
 * What a prime is worth to the complexity is one less than the prime, which needs no table.
 */
export type PrimeTables = {
    /** The smallest prime dividing each whole number, and nothing at 0 and 1. */
    smallestFactor: Int32Array;
    /** Octaves one turn of each prime is worth, which is its log to base two. */
    octavesOfPrime: Float64Array;
    /**
     * The largest prime dividing each whole number, which is the limit that number belongs to, and
     * 1 at the number 1, which is built from no prime.
     *
     * Empty where none was asked for, a search turning no chord away for its limit reading nothing
     * here.
     */
    largestFactor: Int32Array;
};

/**
 * @param alsoTheLargestFactor Fills the largest prime dividing each whole number as well, which
 * only a search bounding the limit reads and which is left empty otherwise.
 */
export function primeTablesReaching(highest: number, alsoTheLargestFactor = false): PrimeTables {
    const size = Math.max(Math.ceil(highest), 1) + 1;
    const smallestFactor = new Int32Array(size);
    const octavesOfPrime = new Float64Array(size);
    const largestFactor = new Int32Array(alsoTheLargestFactor ? size : 0);
    if (alsoTheLargestFactor) largestFactor[1] = 1;

    for (let number = 2; number < size; number++) {
        if (smallestFactor[number] !== 0) continue;
        octavesOfPrime[number] = Math.log2(number);
        for (let multiple = number; multiple < size; multiple += number) {
            if (smallestFactor[multiple] === 0) smallestFactor[multiple] = number;
            // The primes are reached in rising order, so the last to divide a number is its largest.
            if (alsoTheLargestFactor) largestFactor[multiple] = number;
        }
    }

    return { smallestFactor, octavesOfPrime, largestFactor };
}
