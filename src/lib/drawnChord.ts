import { candidateChordText } from './candidateChordText';
import { centsToHz } from './cents';
import type { NoteToName } from './noteName';
import { readChordKey, ratioChordKey, scaleChordKey } from './chordKey';
import { fitRatioChord } from './findChordRatios';
import type { Candidate } from './findChordRatios';
import {
    scaleChordName,
    scaleChordText,
    scaleLabel,
    scaleSteps,
    stepsToCents,
    type ScaleFit,
} from './scaleFit';

/**
 * A chord laid over your notes, ready to be drawn, named, and sounded.
 *
 * Both kinds of answer take this shape — a ratio chord of whole numbers and a chord played on a
 * scale — so the plot and the strip need know nothing about where a chord came from.
 */
export type DrawnChord = {
    /** What the chord is known by, in the plot, the strip, and the list of what is pinned. */
    key: string;
    /** How the chord reads to a person, in one line. */
    name: string;
    /** The notes the chord is made of, apart from the scale they are counted on. */
    steps: string;
    /** The scale those notes are counted on, or null for a chord that stands on none. */
    scale: string | null;
    /** Cents each of its notes lands on, one per note of your chord. */
    centsPerNote: number[];
    /** Where each of its notes sounds. */
    frequencies: number[];
    /** How far the chord misses your notes overall. */
    rmsCents: number;
    /** What each note stands on, so it can be named where it is drawn. */
    namedNotes: NoteToName[];
    /** The chord written as the chord field takes it back. */
    fieldText: string;
};

/** A chord held on the plot, and the place in pin order that fixes its colour. */
export type PinnedChord = {
    chord: DrawnChord;
    slot: number;
};

export function drawnRatioChord(candidate: Candidate, noteCents: number[]): DrawnChord {
    const key = ratioChordKey(candidate.integers);
    return {
        key,
        name: key,
        steps: key,
        scale: null,
        centsPerNote: noteCents.map((cents, index) => cents - candidate.residualsCents[index]),
        frequencies: candidate.integers.map((integer) => candidate.fundamentalHz * integer),
        rmsCents: candidate.rmsCents,
        namedNotes: candidate.integers.map((integer): NoteToName => ({ at: 'integer', integer })),
        fieldText: candidateChordText(candidate),
    };
}

export function drawnScaleChord(fit: ScaleFit, referenceHz: number): DrawnChord {
    return {
        ...chordOnScale(fit.divisions, fit.degrees, fit.frequencies, referenceHz),
        centsPerNote: fit.degrees.map((degree) => stepsToCents(degree, fit.divisions)),
        rmsCents: fit.rmsCents,
    };
}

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
    const named = readChordKey(key);

    if (named.kind === 'scale') {
        if (named.degrees.length !== noteCents.length) return null;
        const centsPerNote = named.degrees.map((degree) => stepsToCents(degree, named.divisions));
        const misses = centsPerNote.map((cents, index) => noteCents[index] - cents);
        return {
            ...chordOnScale(
                named.divisions,
                named.degrees,
                centsPerNote.map((cents) => centsToHz(cents, referenceHz)),
                referenceHz,
            ),
            centsPerNote,
            rmsCents: Math.sqrt(misses.reduce((total, miss) => total + miss * miss, 0) / misses.length),
        };
    }

    if (named.kind !== 'ratio') return null;
    const candidate = fitRatioChord(noteCents, named.integers, referenceHz);
    return candidate && drawnRatioChord(candidate, noteCents);
}

/** What a chord on a scale is called and where it sounds, apart from the notes it is measured against. */
const chordOnScale = (
    divisions: number,
    degrees: number[],
    frequencies: number[],
    referenceHz: number,
) => ({
    key: scaleChordKey(divisions, degrees),
    name: scaleChordName(divisions, degrees),
    steps: scaleSteps(degrees),
    scale: scaleLabel(divisions),
    frequencies,
    namedNotes: degrees.map(
        (degree): NoteToName => ({ at: 'scaleStep', divisions, degree, referenceHz }),
    ),
    fieldText: scaleChordText(divisions, degrees, referenceHz),
});
