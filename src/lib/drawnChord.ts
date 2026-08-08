import { ratioToCents } from './cents';
import type { NoteToName } from './noteName';
import {
    frequenciesOfRepresentation,
    readChordRepresentation,
    ratioChordRepresentation,
    scaleChordRepresentation,
} from './chordRepresentation';
import type { Candidate } from './findChordRatios';
import { scaleChordName, scaleLabel, scaleSteps, type ScaleFit } from './scaleFit';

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
    asDrawn(
        ratioChordRepresentation(
            candidate.integers,
            candidate.fundamentalHz * candidate.integers[0],
        ),
        referenceHz,
    );

export const drawnScaleChord = (fit: ScaleFit, referenceHz: number): DrawnChord =>
    asDrawn(scaleChordRepresentation(fit.divisions, fit.degrees, referenceHz), referenceHz);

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
    const frequencies = frequenciesOfRepresentation(representation);
    if (!frequencies) return null;

    const onEveryNote = {
        centsPerNote: frequencies.map((hz) => ratioToCents(hz / referenceHz)),
        frequencies,
    };

    if (chord.kind === 'ratio') {
        const written = chord.integers.join(':');
        return {
            ...onEveryNote,
            representation: ratioChordRepresentation(chord.integers, chord.baseHz),
            name: written,
            steps: written,
            scale: null,
            baseHz: chord.baseHz,
            namedNotes: chord.integers.map((integer): NoteToName => ({ at: 'integer', integer })),
        };
    }

    if (chord.kind === 'scale') {
        const { divisions, degrees, baseHz } = chord;
        return {
            ...onEveryNote,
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

    return null;
}

/** A chord this app has just written out, so the representation is known to stand for notes. */
const asDrawn = (representation: string, referenceHz: number): DrawnChord =>
    drawnChordOfRepresentation(representation, referenceHz) as DrawnChord;
