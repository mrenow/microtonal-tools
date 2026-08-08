import { centsToHz, centsToRatio, ratioToCents } from './cents';
import {
    chordComplexity,
    chordCycleOctaves,
    chordPrimeLimit,
    primeTablesReaching,
} from './chordPrimes';

/** Which reading the search keeps its results by, and orders them by. */
export type RankBy = 'deviation' | 'complexity' | 'cycle';

export type Candidate = {
    /** One whole number per note, ascending, sharing no common factor. */
    integers: number[];
    /** Cents the ratio chord slides by to make its worst miss as small as it can be. */
    offsetCents: number;
    /** Note cents minus fitted cents, signed, one per note. */
    residualsCents: number[];
    /** How far the chord misses at its worst, whichever side that is. */
    worstCents: number;
    /** Euler's gradus of the lowest common multiple of the whole numbers. */
    complexity: number;
    /** Octaves up to the lowest overtone every note shares. */
    cycleOctaves: number;
    /** The largest prime any of the whole numbers is built from. */
    primeLimit: number;
    /** Frequency the whole number 1 lands on once the chord is slid into place. */
    fundamentalHz: number;
};

export type SearchOptions = {
    /** The largest whole number the chord's lowest note may take; the rest are held by tolerance alone. */
    lowestNumberLimit: number;
    toleranceCents: number;
    referenceHz: number;
    /** How many ratio chords are kept, which is what the walk narrows towards. */
    resultCount: number;
    rankBy: RankBy;
};

export type SearchResult = {
    candidates: Candidate[];
    /** True when the walk finished without filling the list, so every chord that fits is here. */
    allThatFit: boolean;
    /** True when the search stopped at its work limit before covering every ratio chord. */
    stoppedAtWorkLimit: boolean;
};

/** Whole numbers tried before the search gives up and says it stopped at its work limit. */
const WORK_LIMIT = 2_000_000;

/** Distinct primes one whole number of a chord can call for, with room to spare. */
const PRIMES_IN_ONE_NUMBER = 12;

/** Slack against the rounding of a running total, in the units of whichever reading it belongs to. */
const A_HAIR = 1e-9;

/** Every reading a tie falls through to, in the order they are read. */
const READINGS: RankBy[] = ['deviation', 'complexity', 'cycle'];

const readingOf = (candidate: Candidate, reading: RankBy): number => {
    switch (reading) {
        case 'deviation':
            return candidate.worstCents;
        case 'complexity':
            return candidate.complexity;
        case 'cycle':
            return candidate.cycleOctaves;
    }
};

/**
 * Builds ratio chords up one note at a time and keeps the best of them by the reading asked for.
 *
 * A chord's whole numbers rise, its lowest is held under the given limit and the rest by the
 * tolerance alone, and the chord slides to the pitch making its worst miss as small as it can be. A
 * chord is kept only when that worst miss is within tolerance. Every reading only grows as a note
 * is added, so a branch already dearer than the worst result held can produce nothing worth
 * showing and is left; the fuller the list, the narrower the walk. A chord whose whole numbers
 * share a factor is passed over, its simplest form being reached from a lower starting number.
 * Ties fall through to the other two readings and then to the chord as it is written, so the same
 * settings always give the same order.
 */
export function findChordRatios(noteCents: number[], options: SearchOptions): SearchResult {
    const { lowestNumberLimit, toleranceCents, referenceHz, resultCount, rankBy } = options;
    const noteCount = noteCents.length;

    if (noteCount === 0 || lowestNumberLimit < 1 || toleranceCents < 0 || resultCount < 1) {
        return { candidates: [], allThatFit: true, stoppedAtWorkLimit: false };
    }

    // The top of a chord climbs above the limit by whatever the notes span, plus the room the slide
    // and the tolerance leave either side.
    const spanCents = Math.max(...noteCents) - Math.min(...noteCents);
    const highestNumber = Math.ceil(
        lowestNumberLimit * centsToRatio(spanCents + 2 * toleranceCents) + 1,
    );
    const { smallestFactor, octavesOfPrime } = primeTablesReaching(highestNumber);

    const readingOrder = [rankBy, ...READINGS.filter((reading) => reading !== rankBy)];
    const compare = (a: Candidate, b: Candidate): number => {
        for (const reading of readingOrder) {
            const apart = readingOf(a, reading) - readingOf(b, reading);
            if (apart !== 0) return apart;
        }
        const written = a.integers.join(':');
        const against = b.integers.join(':');
        return written < against ? -1 : written > against ? 1 : 0;
    };

    const held: Candidate[] = [];
    let worstAt = -1;
    // Counted up whenever the results held change, which is the only thing that can narrow a branch
    // already under way, so a branch works out what it may still reach once rather than every turn.
    let narrowings = 0;
    // What a full list of the chords each starting number fits nearest came to, which the walk
    // narrows to from the first branch rather than after finding its own first full list.
    let seedBound = Number.POSITIVE_INFINITY;
    let work = 0;
    let stoppedAtWorkLimit = false;

    // Raised as a whole number is taken and put back as it is given up, so the chord under the walk
    // is read off its own primes without its lowest common multiple ever being formed.
    const exponents = new Map<number, number>();
    let gradus = 1;
    let cycleOctaves = 0;

    const chosen = new Array<number>(noteCount);
    const lowestMiss = new Array<number>(noteCount);
    const highestMiss = new Array<number>(noteCount);
    const raisedPrime = new Int32Array(noteCount * PRIMES_IN_ONE_NUMBER);
    const raisedFrom = new Int32Array(noteCount * PRIMES_IN_ONE_NUMBER);
    const raisedCount = new Int32Array(noteCount);

    const take = (noteIndex: number, integer: number): void => {
        let left = integer;
        let raised = 0;
        while (left > 1) {
            const prime = smallestFactor[left];
            let count = 0;
            while (left % prime === 0) {
                left /= prime;
                count++;
            }
            const standing = exponents.get(prime) ?? 0;
            if (count > standing) {
                exponents.set(prime, count);
                gradus += (count - standing) * (prime - 1);
                cycleOctaves += (count - standing) * octavesOfPrime[prime];
                raisedPrime[noteIndex * PRIMES_IN_ONE_NUMBER + raised] = prime;
                raisedFrom[noteIndex * PRIMES_IN_ONE_NUMBER + raised] = standing;
                raised++;
            }
        }
        raisedCount[noteIndex] = raised;

        chosen[noteIndex] = integer;
        const missed = noteCents[noteIndex] - ratioToCents(integer);
        lowestMiss[noteIndex] = noteIndex === 0 ? missed : Math.min(lowestMiss[noteIndex - 1], missed);
        highestMiss[noteIndex] = noteIndex === 0 ? missed : Math.max(highestMiss[noteIndex - 1], missed);
    };

    const giveBack = (noteIndex: number): void => {
        for (let at = raisedCount[noteIndex] - 1; at >= 0; at--) {
            const prime = raisedPrime[noteIndex * PRIMES_IN_ONE_NUMBER + at];
            const standing = raisedFrom[noteIndex * PRIMES_IN_ONE_NUMBER + at];
            const count = exponents.get(prime) ?? 0;
            gradus -= (count - standing) * (prime - 1);
            cycleOctaves -= (count - standing) * octavesOfPrime[prime];
            if (standing === 0) exponents.delete(prime);
            else exponents.set(prime, standing);
        }
    };

    const offer = (candidate: Candidate): void => {
        if (held.length < resultCount) {
            held.push(candidate);
            if (held.length === resultCount) {
                worstAt = worstOf(held, compare);
                narrowings++;
            }
            return;
        }
        if (compare(candidate, held[worstAt]) < 0) {
            held[worstAt] = candidate;
            worstAt = worstOf(held, compare);
            narrowings++;
        }
    };

    /**
     * Narrows the walk to what the chord each starting number fits nearest already comes to.
     *
     * Rounding each note to the whole number nearest it gives one chord per starting number, which
     * costs nothing beside the walk and is good enough that the walk narrows from its first branch
     * rather than after finding a full list of its own. These chords are only read for the window
     * they set: the walk reaches every one of them again and keeps them then.
     */
    const seed = (): void => {
        const chord = new Array<number>(noteCount);

        for (let lowest = 1; lowest <= lowestNumberLimit; lowest++) {
            chord[0] = lowest;
            let lowestMissed = noteCents[0] - ratioToCents(lowest);
            let highestMissed = lowestMissed;
            let rises = true;

            for (let note = 1; note < noteCount; note++) {
                const nearest = Math.round(lowest * centsToRatio(noteCents[note] - noteCents[0]));
                if (nearest <= chord[note - 1]) {
                    rises = false;
                    break;
                }
                chord[note] = nearest;
                const missed = noteCents[note] - ratioToCents(nearest);
                if (missed < lowestMissed) lowestMissed = missed;
                if (missed > highestMissed) highestMissed = missed;
            }

            if (!rises || (highestMissed - lowestMissed) / 2 > toleranceCents) continue;
            if (sharesAFactor(chord)) continue;
            offer(fittedCandidate(noteCents, chord.slice(), referenceHz));
        }

        if (held.length === resultCount) seedBound = readingOf(held[worstAt], rankBy);
        held.length = 0;
        worstAt = -1;
        narrowings++;
    };

    const keep = (): void => {
        // What the chord comes to under the ranking is already standing, so a chord the list has no
        // room for is turned away before it is fitted and read.
        const worst = (highestMiss[noteCount - 1] - lowestMiss[noteCount - 1]) / 2;
        if (worst > toleranceCents) return;
        const running =
            rankBy === 'deviation' ? worst : rankBy === 'complexity' ? gradus : cycleOctaves;
        if (running > bound() + A_HAIR) return;

        // A chord whose whole numbers share a factor is passed over: its simplest form is reached
        // from a lower starting number, where the walk reads it as the chord it is.
        if (sharesAFactor(chosen)) return;
        offer(fittedCandidate(noteCents, chosen.slice(), referenceHz));
    };

    /** What the dearest result held costs, which is all a branch has to beat once the list is full. */
    const bound = (): number =>
        Math.min(seedBound, worstAt < 0 ? Number.POSITIVE_INFINITY : readingOf(held[worstAt], rankBy));

    /**
     * The largest whole number the reading still has room to pay for.
     *
     * A whole number can never cost less than its own log to base two: the gradus counts each prime
     * as one less than itself and the cycle as its log, and one less is never the smaller of the
     * two. Costing a whole number at its own size instead would drop every chord built on powers of
     * two, 1024 costing 20 rather than 1024.
     */
    const largestAffordable = (allowed: number): number =>
        rankBy === 'complexity'
            ? Math.pow(2, allowed - 1)
            : rankBy === 'cycle'
              ? Math.pow(2, allowed)
              : Number.POSITIVE_INFINITY;

    /**
     * How far this chord may still miss: the tolerance, narrowed to the dearest result held while
     * the results are ranked by deviation.
     */
    const missBound = (): number =>
        rankBy === 'deviation' ? Math.min(toleranceCents, bound()) : toleranceCents;

    /**
     * The span of whole numbers this note may take, given how far the misses so far have spread.
     *
     * The new note's own miss has to leave every miss already standing within the window, the chord
     * being free to slide to the middle of them.
     */
    const spanFor = (noteIndex: number): { nearest: number; widest: number } => {
        const room = 2 * missBound() + A_HAIR;
        return {
            nearest: Math.max(
                chosen[noteIndex - 1] + 1,
                Math.ceil(centsToRatio(noteCents[noteIndex] - (lowestMiss[noteIndex - 1] + room))),
            ),
            widest: Math.floor(
                centsToRatio(noteCents[noteIndex] - (highestMiss[noteIndex - 1] - room)),
            ),
        };
    };

    /** Whether the chord under the walk is dearer than anything the list would still take. */
    const tooDear = (allowed: number): boolean =>
        (rankBy === 'complexity' && gradus > allowed + A_HAIR) ||
        (rankBy === 'cycle' && cycleOctaves > allowed + A_HAIR);

    /**
     * Every whole number the chord's lowest note may take, up to the limit.
     *
     * Walked from 1 upwards: the larger the lowest whole number, the wider the window of numbers
     * every note above it opens, so the cheap starting numbers are covered while the window the
     * results hold is still being narrowed.
     */
    const placeLowest = (): void => {
        for (let integer = 1; integer <= lowestNumberLimit; integer++) {
            const allowed = bound();
            if (integer > largestAffordable(allowed)) return;

            if (++work > WORK_LIMIT) {
                stoppedAtWorkLimit = true;
                return;
            }
            take(0, integer);
            if (!tooDear(allowed)) place(1);
            giveBack(0);
            if (stoppedAtWorkLimit) return;
        }
    };

    const place = (noteIndex: number): void => {
        if (noteIndex === noteCount) {
            keep();
            return;
        }
        if (noteIndex === 0) {
            placeLowest();
            return;
        }

        // Worked out again only when a result found deeper in this same loop has narrowed what is
        // left worth trying, which is the only thing that can move either end.
        let readAt = -1;
        let allowed = Number.POSITIVE_INFINITY;
        let widest = 0;

        for (let integer = 1; ; integer++) {
            if (readAt !== narrowings) {
                readAt = narrowings;
                allowed = bound();
                const span = spanFor(noteIndex);
                widest = Math.min(highestNumber, span.widest, largestAffordable(allowed));
                if (integer < span.nearest) integer = span.nearest;
            }
            if (integer > widest) return;

            if (++work > WORK_LIMIT) {
                stoppedAtWorkLimit = true;
                return;
            }
            take(noteIndex, integer);
            if (!tooDear(allowed)) place(noteIndex + 1);
            giveBack(noteIndex);
            if (stoppedAtWorkLimit) return;
        }
    };

    seed();
    place(0);

    held.sort(compare);

    return {
        candidates: held,
        allThatFit: !stoppedAtWorkLimit && held.length < resultCount,
        stoppedAtWorkLimit,
    };
}

/**
 * Slides a ratio chord given by its whole numbers onto the notes, however far it misses.
 *
 * Null when the chord does not carry one whole number per note. The fit stands on its own, so a
 * chord kept from an earlier search is still drawable once the search settings no longer reach it.
 */
export const fitRatioChord = (
    noteCents: number[],
    integers: number[],
    referenceHz: number,
): Candidate | null =>
    integers.length === noteCents.length && integers.length > 0
        ? fittedCandidate(noteCents, integers, referenceHz)
        : null;

/**
 * One ratio chord slid onto the notes at the pitch making its worst miss as small as it can be.
 *
 * That pitch is the middle of the largest and the smallest miss, so the chord misses by the same
 * amount either side and its deviation reads symmetric. Both readings off the lowest common
 * multiple are taken from the chord's own whole numbers here rather than from any running total, so
 * what a chord is shown as is what the chord itself comes to.
 */
function fittedCandidate(
    noteCents: number[],
    integers: number[],
    referenceHz: number,
): Candidate {
    const missed = integers.map((integer, note) => noteCents[note] - ratioToCents(integer));
    const lowest = Math.min(...missed);
    const highest = Math.max(...missed);
    const offsetCents = (lowest + highest) / 2;

    return {
        integers,
        offsetCents,
        residualsCents: missed.map((miss) => miss - offsetCents),
        worstCents: (highest - lowest) / 2,
        complexity: chordComplexity(integers),
        cycleOctaves: chordCycleOctaves(integers),
        primeLimit: chordPrimeLimit(integers),
        fundamentalHz: centsToHz(offsetCents, referenceHz),
    };
}

/** Where the dearest of the results held stands, that being the one the walk narrows towards. */
function worstOf(held: Candidate[], compare: (a: Candidate, b: Candidate) => number): number {
    let at = 0;
    for (let index = 1; index < held.length; index++) {
        if (compare(held[index], held[at]) > 0) at = index;
    }
    return at;
}

/** Whether every one of a chord's whole numbers divides by some number above one. */
function sharesAFactor(integers: number[]): boolean {
    let divisor = integers[0];
    for (let index = 1; index < integers.length && divisor > 1; index++) {
        let a = divisor;
        let b = integers[index];
        while (b !== 0) [a, b] = [b, a % b];
        divisor = a;
    }
    return divisor > 1;
}
