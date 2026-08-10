/**
 * The largest whole number a named ratio may hold, which is the widest table the search will ever
 * build, so no ratio can name a number no chord could hold.
 */
const LARGEST_IN_A_RATIO = 1_000_000;

/** One ratio as it is searched for: two or more whole numbers, rising, sharing no common factor. */
export type Ratio = number[];

/**
 * What the ratios box comes to: the ratios to search for, and the first piece of text that is no
 * ratio.
 *
 * Ratios are null both for an empty box and for text holding a piece that is no ratio, so one
 * unreadable piece turns down the whole box rather than searching on the readable half.
 */
export type RatioSearch = {
    /** The ratios named, or null while nothing is to be filtered on. */
    ratios: Ratio[] | null;
    /** The first piece of text that names no ratio, or null while every piece named one. */
    unread: string | null;
};

/** A box filtering on nothing, which is what an empty box comes to. */
const NOTHING_FILTERED_ON: RatioSearch = { ratios: null, unread: null };

/** Whole numbers parted by colons, and nothing else. */
const WHOLE_NUMBERS_PARTED_BY_COLONS = /^\d+(?::\d+)+$/;

/** Where one ratio ends and the next begins: spaces and commas alike, however many. */
const BETWEEN_RATIOS = /[\s,]+/;

/**
 * Reads the ratios box into the ratios a chord must hold one of.
 *
 * A ratio is two or more whole numbers parted by colons, each from 1 to a million and all different.
 * Each is sorted upwards and divided by its common factor, so `6:5`, `5:6` and `10:12` are one
 * ratio and the order a ratio is typed in changes nothing.
 */
export function readRatioSearch(text: string): RatioSearch {
    const pieces = text.trim().split(BETWEEN_RATIOS).filter(Boolean);
    if (pieces.length === 0) return NOTHING_FILTERED_ON;

    const ratios: Ratio[] = [];
    for (const piece of pieces) {
        const ratio = readRatio(piece);
        if (!ratio) return { ratios: null, unread: piece };
        ratios.push(ratio);
    }
    return { ratios, unread: null };
}

/** One ratio's whole numbers, rising and sharing no common factor, or null for text naming none. */
function readRatio(piece: string): Ratio | null {
    if (!WHOLE_NUMBERS_PARTED_BY_COLONS.test(piece)) return null;

    const numbers = piece.split(':').map(Number);
    if (numbers.some((number) => number < 1 || number > LARGEST_IN_A_RATIO)) return null;
    if (new Set(numbers).size !== numbers.length) return null;

    numbers.sort((a, b) => a - b);
    const factor = numbers.reduce(sharedFactor);
    return numbers.map((number) => number / factor);
}

const sharedFactor = (a: number, b: number): number => {
    let left = a;
    let right = b;
    while (right !== 0) [left, right] = [right, left % right];
    return left;
};

/**
 * Whether some of a chord's whole numbers stand in one of the proportions named.
 *
 * The chord's whole numbers are read rising, wherever in the chord they sit and however far apart:
 * `6:7:8` holds `3:4` by its 6 and its 8, and `51:52:53:68:69` holds `3:4` by its 51 and its 68.
 * A chord holds itself.
 */
export const holdsAnyRatio = (integers: number[], ratios: Ratio[]): boolean =>
    ratios.some((ratio) => holdsRatio(integers, ratio));

/**
 * Whether some of a chord's rising whole numbers stand in the one proportion given.
 *
 * Each of the chord's numbers is taken as the ratio's lowest in turn, which settles what every other
 * number of the ratio would have to be; each of those is then looked for by halving the span of the
 * chord's numbers above it. Nothing is built per test, so this can be asked of every chord the
 * search offers.
 */
function holdsRatio(integers: number[], ratio: Ratio): boolean {
    const lowest = ratio[0];
    for (let at = 0; at + ratio.length <= integers.length; at++) {
        const multiple = integers[at];
        let from = at + 1;
        let stands = true;
        for (let place = 1; place < ratio.length && stands; place++) {
            const wanted = (multiple * ratio[place]) / lowest;
            if (!Number.isInteger(wanted)) {
                stands = false;
                break;
            }
            const found = whereItStands(integers, wanted, from);
            if (found < 0) stands = false;
            else from = found + 1;
        }
        if (stands) return true;
    }
    return false;
}

/** Where a whole number stands among the rising numbers from this place on, or -1 for one absent. */
function whereItStands(integers: number[], wanted: number, from: number): number {
    let low = from;
    let high = integers.length - 1;
    while (low <= high) {
        const middle = (low + high) >> 1;
        if (integers[middle] === wanted) return middle;
        if (integers[middle] < wanted) low = middle + 1;
        else high = middle - 1;
    }
    return -1;
}
