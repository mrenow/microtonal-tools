/** Beats a tab is heard for, either side of which a count is turned down. */
const FEWEST_BEATS = 1 / 64;
const MOST_BEATS = 64;

/**
 * A count of no beats, which a tab may be held for as well as any count within that range.
 *
 * A tab held for no beats is no part of a run through the tabs rather than a tab heard for a moment,
 * so it stands beside the counts a tab is heard for rather than below the shortest of them.
 */
const NO_BEATS = 0;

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
 * settled, so `1 / 3` and `1/3` are both kept as `1/3`. A count of no beats is kept the way it was
 * written too, as `0`, `0.0` or `0/4`.
 *
 * Null for text that names no count a tab may be held for, which puts back the count held before.
 */
export const canonicalBeats = (typed: string): string | null => {
    const count = COUNT.exec(typed.trim());
    if (!count) return null;

    const beats = beatsOf(typed);
    if (!Number.isFinite(beats)) return null;
    if (beats !== NO_BEATS && (beats < FEWEST_BEATS || beats > MOST_BEATS)) return null;

    const [, top, bottom] = count;
    return bottom === undefined ? top : `${top}/${bottom}`;
};

/** Seconds a minute holds, for turning a count of beats into a length of time. */
const SECONDS_PER_MINUTE = 60;

/** Milliseconds a second holds. */
const MILLISECONDS_PER_SECOND = 1000;

/**
 * Milliseconds a tab is held for while the tabs play in turn, from its own count and the tempo.
 *
 * The one reckoning of a hold, so a run through the tabs and anything measured against a hold can
 * never disagree about how long a tab lasts.
 */
export const holdMilliseconds = (beats: string, beatsPerMinute: number): number =>
    (beatsOf(beats) * SECONDS_PER_MINUTE * MILLISECONDS_PER_SECOND) / beatsPerMinute;
