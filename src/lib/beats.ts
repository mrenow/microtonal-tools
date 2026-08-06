/** Beats a tab may be held for, either side of which an entry is turned down. */
export const FEWEST_BEATS = 1 / 64;
export const MOST_BEATS = 64;

/**
 * Reads a count of beats written as a whole number, a decimal, or a fraction such as `3/2`.
 *
 * Null for anything that is not a count within the range a tab may be held for.
 */
export function readBeats(typed: string): number | null {
    const trimmed = typed.trim();

    const fraction = /^(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/.exec(trimmed);
    const beats = fraction
        ? Number(fraction[1]) / Number(fraction[2])
        : /^\d+(?:\.\d+)?$/.test(trimmed)
          ? Number(trimmed)
          : Number.NaN;

    if (!Number.isFinite(beats) || beats < FEWEST_BEATS || beats > MOST_BEATS) return null;
    return beats;
}

/** A count of beats written back to the reader, to four decimals at most. */
export const writeBeats = (beats: number): string =>
    beats.toFixed(4).replace(/0+$/, '').replace(/\.$/, '');

/** What a beats field keeps, so an entry it cannot read puts the old count back. */
export const beatsIn = (typed: string): string | null => {
    const beats = readBeats(typed);
    return beats === null ? null : writeBeats(beats);
};
