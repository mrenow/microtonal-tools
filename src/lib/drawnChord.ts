import { centsToHz, ratioToCents } from './cents';
import type { NoteToName } from './noteName';
import {
    NO_OFFSETS,
    ratioChordNotes,
    readChordRepresentation,
    ratioChordRepresentation,
    scaleChordRepresentation,
} from './chordRepresentation';
import type { Candidate } from './findChordRatios';
import { scaleChordName, scaleLabel, scaleSteps, stepsToCents, type ScaleFit } from './scaleFit';
import { hertzAsWritten } from './writeChordText';

/**
 * A chord on its own notes, ready to be drawn, named, and sounded.
 *
 * Both kinds of chord take this shape — a chord of whole numbers and a chord played on a scale — so
 * the plot and the strip need know nothing about where a chord came from. Each carries the pitch it
 * sounds on, so a chord of three notes and a chord of five share the plot without either bending to
 * the other.
 */
export type DrawnChord = {
    /** The chord written out in full, which is what it is stored, keyed, and compared by. */
    representation: string;
    /** How the chord reads to a person, in one line. */
    name: string;
    /** The notes the chord is made of, apart from the scale they are counted on. */
    steps: string;
    /** The scale those notes are counted on, or null for a chord that stands on none. */
    scale: string | null;
    /** Where the note this chord's own notes are counted from sounds. */
    baseHz: number;
    /** Cents each of its own notes lands on, against the reference pitch. */
    centsPerNote: number[];
    /** Where each of its notes sounds. */
    frequencies: number[];
    /** What each note stands on, so it can be named where it is drawn. */
    namedNotes: NoteToName[];
};

/** A chord held on the plot, and the place in pin order that fixes its colour. */
export type PinnedChord = {
    chord: DrawnChord;
    slot: number;
};

export const drawnRatioChord = (candidate: Candidate, referenceHz: number): DrawnChord =>
    ratioChordDrawn(
        candidate.integers,
        NO_OFFSETS,
        candidate.fundamentalHz * candidate.integers[0],
        referenceHz,
    );

export const drawnScaleChord = (fit: ScaleFit, referenceHz: number): DrawnChord =>
    scaleChordDrawn(fit.divisions, fit.degrees, referenceHz, referenceHz);

/**
 * The chord a representation stands for, on its own notes and its own pitch.
 *
 * Null for text standing for no chord of notes, the chord field's own stand-in among it. The
 * reference pitch places the chord's notes on the same cents as the notes in the field; it moves
 * none of them.
 */
export function drawnChordOfRepresentation(
    representation: string,
    referenceHz: number,
): DrawnChord | null {
    const chord = readChordRepresentation(representation);

    if (chord.kind === 'ratio') {
        return ratioChordDrawn(chord.integers, chord.offsetCents, chord.baseHz, referenceHz);
    }
    if (chord.kind === 'scale') {
        return scaleChordDrawn(chord.divisions, chord.degrees, chord.baseHz, referenceHz);
    }

    return null;
}

/**
 * A chord of whole numbers on its own notes, its first whole number standing at the given pitch and
 * each note then moved by its own offset in cents.
 */
function ratioChordDrawn(
    integers: number[],
    offsetCents: readonly number[],
    pitch: number,
    referenceHz: number,
): DrawnChord {
    const lowestHz = hertzAsWritten(pitch);
    const frequencies = integers.map((integer, index) =>
        centsToHz(offsetCents[index] ?? 0, (lowestHz * integer) / integers[0]),
    );
    const written = ratioChordNotes(integers, offsetCents);
    return {
        ...onEveryNote(frequencies, referenceHz),
        representation: ratioChordRepresentation(integers, offsetCents, lowestHz),
        name: written,
        steps: written,
        scale: null,
        baseHz: lowestHz,
        namedNotes: integers.map((integer): NoteToName => ({ at: 'integer', integer })),
    };
}

/** A chord on a scale on its own notes, its steps counted from the given pitch. */
function scaleChordDrawn(
    divisions: number,
    degrees: number[],
    pitch: number,
    referenceHz: number,
): DrawnChord {
    const baseHz = hertzAsWritten(pitch);
    const frequencies = degrees.map((degree) => centsToHz(stepsToCents(degree, divisions), baseHz));
    return {
        ...onEveryNote(frequencies, referenceHz),
        representation: scaleChordRepresentation(divisions, degrees, baseHz),
        name: scaleChordName(divisions, degrees),
        steps: scaleSteps(degrees),
        scale: scaleLabel(divisions),
        baseHz,
        namedNotes: degrees.map(
            (degree): NoteToName => ({ at: 'scaleStep', divisions, degree, referenceHz: baseHz }),
        ),
    };
}

const onEveryNote = (
    frequencies: number[],
    referenceHz: number,
): Pick<DrawnChord, 'centsPerNote' | 'frequencies'> => ({
    centsPerNote: frequencies.map((hz) => ratioToCents(hz / referenceHz)),
    frequencies,
});
