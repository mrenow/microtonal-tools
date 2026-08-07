import { centsToHz, ratioToCents } from './cents';
import { chordComplexity, chordPrimeLimit } from './chordPrimes';

export type Candidate = {
    /** One integer per note, ascending, sharing no common factor. */
    integers: number[];
    /** Cents the ratio chord slides by to fit the notes best. */
    offsetCents: number;
    /** Note cents minus fitted cents, signed, one per note. */
    residualsCents: number[];
    rmsCents: number;
    /** The prime factors of every integer, added up. */
    complexity: number;
    /** The largest prime any of the integers is built from. */
    primeLimit: number;
    /** Frequency the integer 1 lands on once the chord is slid into place. */
    fundamentalHz: number;
};

export type SearchOptions = {
    integerLimit: number;
    toleranceCents: number;
    referenceHz: number;
    maxResults: number;
};

export type SearchResult = {
    candidates: Candidate[];
    /** Ratio chords within tolerance, counting past the returned candidates. */
    totalFound: number;
    /** True when the search stopped at its work limit before covering every ratio chord. */
    truncated: boolean;
};

/** Ratio chords examined before the search gives up and reports truncation. */
const TUPLE_LIMIT = 2_000_000;

/**
 * Ranks just-intonation ratio chords by how closely they match notes given in cents.
 *
 * Each ratio chord is free to slide in pitch; the reported offset is the slide that
 * minimises its RMS. A chord is kept only when every note lands within tolerance.
 * One integer maps to one note in ascending order, so ratio chords that would put
 * two notes at the same pitch are not offered.
 */
export function findChordRatios(noteCents: number[], options: SearchOptions): SearchResult {
    const { integerLimit, toleranceCents, referenceHz, maxResults } = options;
    const noteCount = noteCents.length;

    if (noteCount === 0 || integerLimit < 1 || toleranceCents < 0) {
        return { candidates: [], totalFound: 0, truncated: false };
    }

    // The interval window is twice the tolerance: sliding the chord shifts each note's
    // final residual away from its interval-only error, so a snug window here would
    // discard chords that the residual check below would have accepted.
    const intervalWindow = toleranceCents * 2;

    const found: Candidate[] = [];
    const seen = new Set<string>();
    let examined = 0;
    let truncated = false;

    for (let lowestInteger = 1; lowestInteger <= integerLimit && !truncated; lowestInteger++) {
        const perNote = candidateIntegersPerNote(noteCents, lowestInteger, integerLimit, intervalWindow);
        if (!perNote) continue;

        const tuple = new Array<number>(noteCount);
        tuple[0] = lowestInteger;

        const walk = (noteIndex: number): void => {
            if (truncated) return;

            if (noteIndex === noteCount) {
                examined++;
                if (examined > TUPLE_LIMIT) {
                    truncated = true;
                    return;
                }
                const candidate = fitCandidate(noteCents, tuple, toleranceCents, referenceHz);
                if (candidate) {
                    const key = candidate.integers.join(':');
                    if (!seen.has(key)) {
                        seen.add(key);
                        found.push(candidate);
                    }
                }
                return;
            }

            for (const integer of perNote[noteIndex]) {
                if (integer <= tuple[noteIndex - 1]) continue;
                tuple[noteIndex] = integer;
                walk(noteIndex + 1);
                if (truncated) return;
            }
        };

        walk(1);
    }

    found.sort((a, b) => a.rmsCents - b.rmsCents);

    return {
        candidates: found.slice(0, maxResults),
        totalFound: found.length,
        truncated,
    };
}

/**
 * Slides a ratio chord given by its integers onto the notes, however far it misses.
 *
 * Null when the chord does not carry one integer per note. The fit stands on its own, so a chord
 * kept from an earlier search is still drawable once the search settings no longer reach it.
 */
export const fitRatioChord = (
    noteCents: number[],
    integers: number[],
    referenceHz: number,
): Candidate | null =>
    integers.length === noteCents.length && integers.length > 0
        ? fitCandidate(noteCents, integers, Number.POSITIVE_INFINITY, referenceHz)
        : null;

/**
 * Integers each note could take once the lowest note is pinned to a given integer.
 *
 * Returns null when some note has no integer within the window, meaning the pinned
 * value cannot produce any ratio chord.
 */
function candidateIntegersPerNote(
    noteCents: number[],
    lowestInteger: number,
    integerLimit: number,
    intervalWindow: number,
): number[][] | null {
    const perNote: number[][] = [[lowestInteger]];

    for (let noteIndex = 1; noteIndex < noteCents.length; noteIndex++) {
        const intervalFromLowest = noteCents[noteIndex] - noteCents[0];
        const options: number[] = [];

        for (let integer = lowestInteger + 1; integer <= integerLimit; integer++) {
            const error = ratioToCents(integer / lowestInteger) - intervalFromLowest;
            if (Math.abs(error) <= intervalWindow) options.push(integer);
        }

        if (options.length === 0) return null;
        perNote.push(options);
    }

    return perNote;
}

/**
 * Slides one ratio chord onto the notes and reports the fit.
 *
 * Returns null when any note misses by more than the tolerance.
 */
function fitCandidate(
    noteCents: number[],
    integers: number[],
    toleranceCents: number,
    referenceHz: number,
): Candidate | null {
    const shapeCents = integers.map((integer) => ratioToCents(integer));

    let offsetCents = 0;
    for (let i = 0; i < noteCents.length; i++) offsetCents += noteCents[i] - shapeCents[i];
    offsetCents /= noteCents.length;

    const residualsCents: number[] = [];
    let squareSum = 0;
    for (let i = 0; i < noteCents.length; i++) {
        const residual = noteCents[i] - (shapeCents[i] + offsetCents);
        if (Math.abs(residual) > toleranceCents) return null;
        residualsCents.push(residual);
        squareSum += residual * residual;
    }

    const divisor = integers.reduce(greatestCommonDivisor);
    const reduced = integers.map((integer) => integer / divisor);
    // Dividing out the common factor lowers the chord's pitch; the offset climbs to match.
    const reducedOffsetCents = offsetCents + ratioToCents(divisor);

    return {
        integers: reduced,
        offsetCents: reducedOffsetCents,
        residualsCents,
        rmsCents: Math.sqrt(squareSum / noteCents.length),
        complexity: chordComplexity(reduced),
        primeLimit: chordPrimeLimit(reduced),
        fundamentalHz: centsToHz(reducedOffsetCents, referenceHz),
    };
}

function greatestCommonDivisor(a: number, b: number): number {
    while (b !== 0) [a, b] = [b, a % b];
    return a;
}
