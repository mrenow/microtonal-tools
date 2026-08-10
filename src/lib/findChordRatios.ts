import { centsToHz, centsToRatio, ratioToCents } from './cents';
import {
    chordComplexity,
    chordCycleOctaves,
    chordPrimeLimit,
    primeFactors,
    primeTablesReaching,
} from './chordPrimes';
import { holdsAnyRatio, type Ratio } from './ratioSearch';

/** Which reading the search keeps its results by, and orders them by. */
export type RankBy = 'deviation' | 'complexity' | 'cycle';

export type Candidate = {
    /** One whole number per note, ascending, sharing no common factor. */
    integers: number[];
    /**
     * Which of those whole numbers stands exactly on the note it is laid over, or null for a chord
     * placed where it fits best.
     */
    anchorNote: number | null;
    /** Cents the ratio chord stands from where its whole numbers alone would put it. */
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
    /** Frequency the whole number 1 lands on once the chord is placed. */
    fundamentalHz: number;
};

export type SearchOptions = {
    /** The largest whole number the chord's lowest note may take; the rest are held by tolerance alone. */
    lowestNumberLimit: number;
    /**
     * The largest prime a chord's whole numbers may be built from, or null to turn no chord away for
     * its limit.
     *
     * The search looks only at chords within it rather than dropping the chords it has found, so the
     * results are the best chords within the limit and as many of them are kept as were asked for.
     */
    limitAtMost: number | null;
    /**
     * Ratios a chord must hold one of, or null to turn no chord away for the ratios it holds.
     *
     * The search looks only at chords holding one of them rather than dropping the chords it has
     * found, so the results are the best chords holding them and as many of them are kept as were
     * asked for. No branch is pruned on this: half a chord holding none of the ratios may hold one
     * once its remaining notes are placed.
     */
    heldRatios: Ratio[] | null;
    toleranceCents: number;
    referenceHz: number;
    /** How many ratio chords are kept, which is what the walk narrows towards. */
    resultCount: number;
    rankBy: RankBy;
    /**
     * Which note, counted lowest first, every answer must stand exactly on, or null to let each
     * answer slide to where it fits best.
     */
    anchorNote: number | null;
};

export type SearchResult = {
    candidates: Candidate[];
    /** True when the walk finished without filling the list, so every chord that fits is here. */
    allThatFit: boolean;
    /** True when the search stopped at its work limit before covering every ratio chord. */
    stoppedAtWorkLimit: boolean;
    /**
     * True when the chord spans more whole numbers than the search will build for one chord, so
     * nothing was searched at all.
     */
    tooWideToSearch: boolean;
    /**
     * The largest whole number the search would have to reach for this chord, which is the size of
     * the table it builds and what a chord is declined for asking too much of.
     *
     * The same on every machine, so how much a chord asks for can be read without a clock.
     */
    wholeNumbersAsked: number;
    /**
     * Whole numbers the walk tried, which is the count the work limit stops the search at.
     *
     * The same on every machine, so how narrowly the walk runs can be read without a clock. The pass
     * that sets the opening window is not counted; it takes one turn per starting number.
     */
    wholeNumbersTried: number;
};

/** Whole numbers tried before the search gives up and says it stopped at its work limit. */
const WORK_LIMIT = 2_000_000;

/**
 * Whole numbers the search will build a table of for one chord, above which the chord is declined
 * as too wide.
 *
 * Chosen so that every chord a person could hear is always searched: the widest audible chord, 20 Hz
 * to 20,000 Hz, calls for 574,702 whole numbers at the widest limit and tolerance the fields allow.
 * Bounding it is what keeps a wide chord from asking the browser for memory it will not hand out,
 * which blanked the page rather than showing a bad result.
 */
const WIDEST_TABLE = 1_000_000;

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
 * tolerance alone. With no note named to stand on, the chord slides to the pitch making its worst
 * miss as small as it can be; with one named, the chord stands exactly there and every other note is
 * measured from where that one holds it. A chord is kept only when its worst miss is within
 * tolerance. Every reading only grows as a note is added, so a branch already dearer than the worst
 * result held can produce nothing worth showing and is left; the fuller the list, the narrower the
 * walk. A chord whose whole numbers share a factor is passed over, its simplest form being reached
 * from a lower starting number. Ties fall through to the other two readings and then to the chord as
 * it is written, so the same settings always give the same order.
 *
 * Where a limit is set, a whole number built on a prime above it is passed over as the walk reaches
 * it, so the chords kept are the best chords within the limit rather than what is left of the chords
 * found without one.
 *
 * Where ratios are searched for, a finished chord holding none of them is passed over as it is
 * offered, and the pass that opens the window passes over the same chords, so the walk narrows
 * towards the best chords holding them rather than towards chords that will be thrown away.
 *
 * A chord spanning more whole numbers than the search will build a table of is declined before
 * anything is built: no ratio chords, nothing tried, and it says it was too wide.
 *
 * The walk is rooted at the note the chord stands on, so the pitch is settled at the first step and
 * every note after it, above or below, is turned away as it is placed. Rooting it at the lowest note
 * instead would leave the pitch unknown until the walk reached the named note, and nothing below it
 * could be turned away at all.
 */
export function findChordRatios(noteCents: number[], options: SearchOptions): SearchResult {
    const {
        lowestNumberLimit,
        limitAtMost,
        heldRatios,
        toleranceCents,
        referenceHz,
        resultCount,
        rankBy,
    } = options;
    const noteCount = noteCents.length;

    if (noteCount === 0 || lowestNumberLimit < 1 || toleranceCents < 0 || resultCount < 1) {
        return {
            candidates: [],
            allThatFit: true,
            stoppedAtWorkLimit: false,
            tooWideToSearch: false,
            wholeNumbersAsked: 0,
            wholeNumbersTried: 0,
        };
    }

    const anchor =
        options.anchorNote !== null && options.anchorNote >= 0 && options.anchorNote < noteCount
            ? options.anchorNote
            : null;

    // The top of a chord climbs above the limit by whatever the notes span, plus the room the slide
    // and the tolerance leave either side.
    const spanCents = Math.max(...noteCents) - Math.min(...noteCents);
    const highestNumber = Math.ceil(
        lowestNumberLimit * centsToRatio(spanCents + 2 * toleranceCents) + 1,
    );
    // Declined before anything is built, so a chord wider than the table can hold costs nothing at
    // all rather than asking for memory the browser will not hand out.
    if (!(highestNumber <= WIDEST_TABLE)) {
        return {
            candidates: [],
            allThatFit: false,
            stoppedAtWorkLimit: false,
            tooWideToSearch: true,
            wholeNumbersAsked: highestNumber,
            wholeNumbersTried: 0,
        };
    }

    const { smallestFactor, octavesOfPrime, largestFactor } = primeTablesReaching(
        highestNumber,
        limitAtMost !== null,
    );

    /**
     * Whether one whole number is built from primes no larger than the limit the search bounds.
     *
     * True throughout while no limit is set, so a search turning no chord away for its limit walks
     * exactly as it walks with no such setting. The pass that seeds the window rounds each note to
     * the whole number nearest it, which can land a hair past the span the walk itself is held
     * inside, so such a number is taken apart where it stands rather than read off the table.
     */
    /**
     * Whether a finished chord holds one of the ratios searched for.
     *
     * True throughout while no ratio is searched for, so a search turning no chord away for the
     * ratios it holds walks exactly as it walks with no such setting. Asked of a whole chord only:
     * the numbers still to be placed can bring a ratio in, so nothing partial can be turned away.
     */
    const holdsTheRatios = (integers: number[]): boolean =>
        heldRatios === null || holdsAnyRatio(integers, heldRatios);

    const withinTheLimit = (integer: number): boolean =>
        limitAtMost === null ||
        (integer <= highestNumber
            ? largestFactor[integer]
            : (primeFactors(integer).at(-1) ?? 1)) <= limitAtMost;

    // The notes in the order they are placed: the note the chord stands on first, then up to the
    // top, then back down to the bottom. With no note named the walk runs lowest first.
    const order: number[] =
        anchor === null
            ? noteCents.map((_, note) => note)
            : [
                  ...Array.from({ length: noteCount - anchor }, (_, step) => anchor + step),
                  ...Array.from({ length: anchor }, (_, step) => anchor - 1 - step),
              ];

    /** The largest whole number the note the chord stands on may take. */
    const anchorTop =
        anchor === null || anchor === 0
            ? lowestNumberLimit
            : Math.ceil(
                  lowestNumberLimit *
                      centsToRatio(noteCents[anchor] - noteCents[0] + toleranceCents) +
                      1,
              );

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

    const take = (step: number, integer: number): void => {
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
                raisedPrime[step * PRIMES_IN_ONE_NUMBER + raised] = prime;
                raisedFrom[step * PRIMES_IN_ONE_NUMBER + raised] = standing;
                raised++;
            }
        }
        raisedCount[step] = raised;

        chosen[order[step]] = integer;
        const missed = noteCents[order[step]] - ratioToCents(integer);
        lowestMiss[step] = step === 0 ? missed : Math.min(lowestMiss[step - 1], missed);
        highestMiss[step] = step === 0 ? missed : Math.max(highestMiss[step - 1], missed);
    };

    const giveBack = (step: number): void => {
        for (let at = raisedCount[step] - 1; at >= 0; at--) {
            const prime = raisedPrime[step * PRIMES_IN_ONE_NUMBER + at];
            const standing = raisedFrom[step * PRIMES_IN_ONE_NUMBER + at];
            const count = exponents.get(prime) ?? 0;
            gradus -= (count - standing) * (prime - 1);
            cycleOctaves -= (count - standing) * octavesOfPrime[prime];
            if (standing === 0) exponents.delete(prime);
            else exponents.set(prime, standing);
        }
    };

    /**
     * How far the chord under the walk misses at its worst so far.
     *
     * A sliding chord is free to sit in the middle of its misses; one standing on a note of yours is
     * held where that note's own miss puts it, which is the miss taken at the first step.
     */
    const worstSoFar = (step: number): number =>
        anchor === null
            ? (highestMiss[step] - lowestMiss[step]) / 2
            : Math.max(highestMiss[step] - lowestMiss[0], lowestMiss[0] - lowestMiss[step]);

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

        for (let leading = anchor === null ? 1 : anchor + 1; leading <= anchorTop; leading++) {
            const at = anchor ?? 0;
            chord[at] = leading;
            const offset = noteCents[at] - ratioToCents(leading);
            let lowestMissed = offset;
            let highestMissed = offset;
            let rises = true;

            for (let note = 0; note < noteCount && rises; note++) {
                if (note === at) continue;
                const nearest = Math.round(
                    leading * centsToRatio(noteCents[note] - noteCents[at]),
                );
                if (nearest < 1) {
                    rises = false;
                    break;
                }
                chord[note] = nearest;
                const missed = noteCents[note] - ratioToCents(nearest);
                if (missed < lowestMissed) lowestMissed = missed;
                if (missed > highestMissed) highestMissed = missed;
            }
            for (let note = 1; note < noteCount && rises; note++) {
                if (chord[note] <= chord[note - 1]) rises = false;
            }

            const worst =
                anchor === null
                    ? (highestMissed - lowestMissed) / 2
                    : Math.max(highestMissed - offset, offset - lowestMissed);
            if (!rises || worst > toleranceCents || chord[0] > lowestNumberLimit) continue;
            if (!chord.every(withinTheLimit)) continue;
            if (sharesAFactor(chord)) continue;
            // The window this pass opens is what the walk narrows from, so a seed the reader is not
            // asking for would narrow it onto a chord the walk must not keep and prune real answers.
            if (!holdsTheRatios(chord)) continue;
            offer(fittedCandidate(noteCents, chord.slice(), referenceHz, anchor));
        }

        if (held.length === resultCount) seedBound = readingOf(held[worstAt], rankBy);
        held.length = 0;
        worstAt = -1;
        narrowings++;
    };

    const keep = (): void => {
        // What the chord comes to under the ranking is already standing, so a chord the list has no
        // room for is turned away before it is fitted and read.
        const worst = worstSoFar(noteCount - 1);
        if (worst > toleranceCents) return;
        const running =
            rankBy === 'deviation' ? worst : rankBy === 'complexity' ? gradus : cycleOctaves;
        if (running > bound() + A_HAIR) return;

        // A chord whose whole numbers share a factor is passed over: its simplest form is reached
        // from a lower starting number, where the walk reads it as the chord it is.
        if (sharesAFactor(chosen)) return;
        // Asked last of the cheap tests and before the chord is fitted, so no chord is read for its
        // pitch before it is known to be wanted.
        if (!holdsTheRatios(chosen)) return;
        offer(fittedCandidate(noteCents, chosen.slice(), referenceHz, anchor));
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
     * The span of whole numbers the note placed at this step may take.
     *
     * A sliding chord leaves each note twice the room, the chord being free to move to the middle of
     * its misses; a chord standing on one of your notes has that middle already settled, so each
     * note's window narrows to the tolerance itself.
     */
    const spanFor = (step: number): { nearest: number; widest: number } => {
        const note = order[step];
        if (anchor === null) {
            const room = 2 * missBound() + A_HAIR;
            return {
                nearest: Math.max(
                    chosen[note - 1] + 1,
                    Math.ceil(centsToRatio(noteCents[note] - (lowestMiss[step - 1] + room))),
                ),
                widest: Math.floor(
                    centsToRatio(noteCents[note] - (highestMiss[step - 1] - room)),
                ),
            };
        }

        const room = missBound() + A_HAIR;
        const standsAt = lowestMiss[0];
        let nearest = Math.max(
            note + 1,
            Math.ceil(centsToRatio(noteCents[note] - (standsAt + room))),
        );
        let widest = Math.floor(centsToRatio(noteCents[note] - (standsAt - room)));
        if (note > anchor) nearest = Math.max(nearest, chosen[note - 1] + 1);
        else widest = Math.min(widest, chosen[note + 1] - 1);
        if (note === 0) widest = Math.min(widest, lowestNumberLimit);
        return { nearest, widest };
    };

    /** Whether the chord under the walk is dearer than anything the list would still take. */
    const tooDear = (allowed: number): boolean =>
        (rankBy === 'complexity' && gradus > allowed + A_HAIR) ||
        (rankBy === 'cycle' && cycleOctaves > allowed + A_HAIR);

    /**
     * Every whole number the note the chord stands on may take.
     *
     * Walked upwards: the larger that whole number, the wider the window of numbers every other note
     * opens, so the cheap chords are covered while the window the results hold is still being
     * narrowed. The larger it grows the higher the chord's lowest note is driven, so once the lowest
     * note can no longer come in under its limit, neither can any chord after this one.
     */
    const placeTheFirst = (): void => {
        const first = anchor ?? 0;
        for (let integer = first + 1; integer <= anchorTop; integer++) {
            const allowed = bound();
            if (integer > largestAffordable(allowed)) return;
            // A number turned away for its primes says nothing about the numbers after it.
            if (!withinTheLimit(integer)) continue;

            if (anchor !== null && anchor > 0) {
                const standsAt = noteCents[anchor] - ratioToCents(integer);
                const smallest = Math.ceil(
                    centsToRatio(noteCents[0] - (standsAt + missBound() + A_HAIR)),
                );
                if (smallest > lowestNumberLimit) return;
            }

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

    const place = (step: number): void => {
        if (step === noteCount) {
            keep();
            return;
        }
        if (step === 0) {
            placeTheFirst();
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
                const span = spanFor(step);
                widest = Math.min(highestNumber, span.widest, largestAffordable(allowed));
                if (integer < span.nearest) integer = span.nearest;
            }
            if (integer > widest) return;
            // A number turned away for its primes says nothing about the numbers after it.
            if (!withinTheLimit(integer)) continue;

            if (++work > WORK_LIMIT) {
                stoppedAtWorkLimit = true;
                return;
            }
            take(step, integer);
            if (!tooDear(allowed)) place(step + 1);
            giveBack(step);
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
        tooWideToSearch: false,
        wholeNumbersAsked: highestNumber,
        wholeNumbersTried: work,
    };
}

/**
 * Places a ratio chord given by its whole numbers onto the notes, however far it misses.
 *
 * Null when the chord does not carry one whole number per note. The placing stands on its own, so a
 * chord kept from an earlier search is still drawable once the search settings no longer reach it.
 */
export const fitRatioChord = (
    noteCents: number[],
    integers: number[],
    referenceHz: number,
    anchorNote: number | null,
): Candidate | null =>
    integers.length === noteCents.length && integers.length > 0
        ? fittedCandidate(noteCents, integers, referenceHz, anchorNote)
        : null;

/**
 * One ratio chord laid over the notes at the pitch the settings ask for.
 *
 * With no note named, that pitch is the middle of the largest and the smallest miss, so the chord
 * misses by the same amount either side and its deviation reads symmetric. With one named, the chord
 * stands exactly on that note, whose residual is then zero and whose deviation reads 0.00, and the
 * rest are measured from there. Both readings off the lowest common multiple are taken from the
 * chord's own whole numbers here rather than from any running total, so what a chord is shown as is
 * what the chord itself comes to.
 */
function fittedCandidate(
    noteCents: number[],
    integers: number[],
    referenceHz: number,
    anchorNote: number | null,
): Candidate {
    const missed = integers.map((integer, note) => noteCents[note] - ratioToCents(integer));
    const offsetCents =
        anchorNote === null
            ? (Math.min(...missed) + Math.max(...missed)) / 2
            : missed[anchorNote];
    const residualsCents = missed.map((miss) => miss - offsetCents);

    return {
        integers,
        anchorNote,
        offsetCents,
        residualsCents,
        worstCents: Math.max(...residualsCents.map(Math.abs)),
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
