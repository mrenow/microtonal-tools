/** Beats a tab may be held for, either side of which a count is turned down. */
export const FEWEST_BEATS = 1 / 64;
export const MOST_BEATS = 64;

/** Beats a tab is held for until the reader says otherwise. */
export const DEFAULT_BEATS = '1';

/** A whole number, a decimal, or one of those over another, with spaces allowed around the slash. */
const COUNT = /^(\d+(?:\.\d+)?)(?:\s*\/\s*(\d+(?:\.\d+)?))?$/;

/**
 * How many beats a count comes to, for working out how long to hold a tab.
 *
 * A number rather than a nullable, since a count reaches a tab only by way of the one way a count
 * is written, and every count written that way is one this reads.
 */
export const beatsOf = (beats: string): number => {
    const count = COUNT.exec(beats.trim());
    if (!count) return Number.NaN;

    const [, top, bottom] = count;
    return bottom === undefined ? Number(top) : Number(top) / Number(bottom);
};

/**
 * A count of beats written the one way it is kept and shown, whatever way it was typed.
 *
 * A count is a whole number, a decimal, or a fraction; the fraction the reader typed stays a
 * fraction, so a third of a beat is held for exactly a third of a beat. Only the spacing is
 * settled, so `1 / 3` and `1/3` are both kept as `1/3`.
 *
 * Null for text that names no count within the range a tab may be held for, which puts back the
 * count held before.
 */
export const canonicalBeats = (typed: string): string | null => {
    const count = COUNT.exec(typed.trim());
    if (!count) return null;

    const beats = beatsOf(typed);
    if (!Number.isFinite(beats) || beats < FEWEST_BEATS || beats > MOST_BEATS) return null;

    const [, top, bottom] = count;
    return bottom === undefined ? top : `${top}/${bottom}`;
};
