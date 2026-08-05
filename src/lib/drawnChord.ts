import { centsToHz } from './cents';
import { fitRatioChord } from './findChordRatios';
import type { Candidate } from './findChordRatios';
import { readScaleChordKey, scaleChordKey, stepsToCents, type ScaleFit } from './scaleFit';
import { integersOf } from './soundedChord';

/**
 * A chord laid over your notes, ready to be drawn, named, and sounded.
 *
 * Both kinds of answer take this shape — a ratio chord of whole numbers and a chord played on a
 * scale — so the plot and the strip need know nothing about where a chord came from.
 */
export type DrawnChord = {
    /** What the chord is known by, in the plot, the strip, and the list of what is pinned. */
    key: string;
    /** How the chord reads to a person. */
    name: string;
    /** Cents each of its notes lands on, one per note of your chord. */
    centsPerNote: number[];
    frequencies: number[];
    /** How far the chord misses your notes overall. */
    rmsCents: number;
    /** What each note is made of, as the readout says it. */
    partPerNote: string[];
};

/** The key a ratio chord is known by. */
export const ratioChordKey = (candidate: Candidate): string => candidate.integers.join(':');

/** A ratio chord as it is drawn against your notes. */
export function drawnRatioChord(candidate: Candidate, noteCents: number[]): DrawnChord {
    const key = ratioChordKey(candidate);
    return {
        key,
        name: key,
        centsPerNote: noteCents.map((cents, index) => cents - candidate.residualsCents[index]),
        frequencies: candidate.integers.map((integer) => candidate.fundamentalHz * integer),
        rmsCents: candidate.rmsCents,
        partPerNote: candidate.integers.map((integer) => `integer ${integer}`),
    };
}

/** A chord played on a scale as it is drawn against your notes. */
export function drawnScaleChord(fit: ScaleFit): DrawnChord {
    return {
        key: scaleChordKey(fit),
        name: scaleChordName(fit.divisions, fit.degrees),
        centsPerNote: fit.degrees.map((degree) => stepsToCents(degree, fit.divisions)),
        frequencies: fit.frequencies,
        rmsCents: fit.rmsCents,
        partPerNote: fit.degrees.map((degree) => `step ${degree} of ${fit.divisions}`),
    };
}

/** How a chord played on a scale reads: `19-EDO 0, 6, 11`. */
export const scaleChordName = (divisions: number, degrees: number[]): string =>
    `${divisions}-EDO ${degrees.join(', ')}`;

/**
 * The chord a pinned key stands for, laid over the notes now in the field.
 *
 * Null when the key names a chord that cannot be laid over them, which is any chord carrying a
 * different count of notes.
 */
export function drawnChordOfKey(
    key: string,
    noteCents: number[],
    referenceHz: number,
): DrawnChord | null {
    const scale = readScaleChordKey(key);
    if (scale) {
        if (scale.degrees.length !== noteCents.length) return null;
        const centsPerNote = scale.degrees.map((degree) => stepsToCents(degree, scale.divisions));
        const misses = centsPerNote.map((cents, index) => noteCents[index] - cents);
        return {
            key,
            name: scaleChordName(scale.divisions, scale.degrees),
            centsPerNote,
            frequencies: centsPerNote.map((cents) => centsToHz(cents, referenceHz)),
            rmsCents: Math.sqrt(misses.reduce((total, miss) => total + miss * miss, 0) / misses.length),
            partPerNote: scale.degrees.map((degree) => `step ${degree} of ${scale.divisions}`),
        };
    }

    const candidate = fitRatioChord(noteCents, integersOf(key), referenceHz);
    return candidate && drawnRatioChord(candidate, noteCents);
}

/** How many notes a pinned key carries, so a chord of another length can be let go. */
export function noteCountOfKey(key: string): number {
    const scale = readScaleChordKey(key);
    return scale ? scale.degrees.length : key.split(':').length;
}
