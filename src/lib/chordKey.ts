/**
 * The names chords are known by wherever one is pinned, played, drawn, or kept.
 *
 * A key is written once here and read once here, so every part of the page agrees on what a key
 * says. Keys are also written into saved projects, so the way one reads is fixed.
 */

/** The typed chord's stand-in key, kept apart from every chord the search names. */
export const YOUR_CHORD = 'your chord';

/** What a key names. */
export type ChordKeyMeaning =
    /** The chord in the field. */
    | { kind: 'yours' }
    /** A chord standing on the steps of a scale that divides the octave evenly. */
    | { kind: 'scale'; divisions: number; degrees: number[] }
    /** A chord of whole numbers in colon notation. */
    | { kind: 'ratio'; integers: number[] }
    | { kind: 'unknown' };

/** A chord played on a scale, as its key states it. */
const SCALE_CHORD_KEY = /^(\d+(?:\.\d+)?)edo:(-?\d+(?:,-?\d+)*)$/;

/** The key a chord of whole numbers is known by: `4:5:6`. */
export const ratioChordKey = (integers: number[]): string => integers.join(':');

/** The key a chord on a scale is known by, which no ratio chord can be mistaken for. */
export const scaleChordKey = (divisions: number, degrees: number[]): string =>
    `${divisions}edo:${degrees.join(',')}`;

/** What a key names, or unknown for text that names no chord. */
export function readChordKey(key: string): ChordKeyMeaning {
    if (key === YOUR_CHORD) return { kind: 'yours' };

    const onScale = SCALE_CHORD_KEY.exec(key);
    if (onScale) {
        const divisions = Number(onScale[1]);
        const degrees = onScale[2].split(',').map(Number);
        if (divisions > 0 && degrees.every((degree) => Number.isFinite(degree))) {
            return { kind: 'scale', divisions, degrees };
        }
        return { kind: 'unknown' };
    }

    const integers = key.split(':').map(Number);
    if (integers.every((integer) => Number.isInteger(integer) && integer > 0)) {
        return { kind: 'ratio', integers };
    }
    return { kind: 'unknown' };
}

/** The scale and steps a key names, or null for a key that names no chord on a scale. */
export function readScaleChordKey(key: string): { divisions: number; degrees: number[] } | null {
    const named = readChordKey(key);
    return named.kind === 'scale' ? { divisions: named.divisions, degrees: named.degrees } : null;
}

/** Whole numbers a key names, empty for a key that names no ratio chord. */
export function readRatioChordKey(key: string): number[] {
    const named = readChordKey(key);
    return named.kind === 'ratio' ? named.integers : [];
}

/** How many notes a key carries, so a chord of another length can be let go. */
export function noteCountOfKey(key: string): number {
    const named = readChordKey(key);
    if (named.kind === 'scale') return named.degrees.length;
    if (named.kind === 'ratio') return named.integers.length;
    return 0;
}
