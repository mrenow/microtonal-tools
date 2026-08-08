import { CENTS_PER_OCTAVE, centsToHz, ratioToCents } from './cents';
import { asWhereItLanded, finished, type NoteWritten } from './noteRepresentation';
import { parseChordInput } from './parseChordInput';
import {
    canonicalChordText,
    NO_OFFSETS,
    ratioChordNotes,
    readChordRepresentation,
    ratioChordRepresentation,
    scaleChordRepresentation,
} from './chordRepresentation';
import type { Candidate } from './findChordRatios';
import {
    scaleChordName,
    scaleLabel,
    scaleSteps,
    stepsToCents,
    type ScaleFit,
} from './scaleFit';
import { hertzAsWritten } from './writeChordText';

/**
 * A chord on its own notes, ready to be drawn, named, and sounded.
 *
 * Every chord takes this shape — a chord of whole numbers, a chord played on a scale, and any other
 * chord written out in full — so the plot and the strip need know nothing about where a chord came
 * from. Each carries the pitch it sounds on, so a chord of three notes and a chord of five share the
 * plot without either bending to the other.
 */
export type DrawnChord = {
    /** The chord written out in full, exactly as it is stored, keyed, and named from. */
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
    /** What each note is called in full, so it names one pitch on its own wherever it is put. */
    noteRepresentations: string[];
    /** What each note is called where it is drawn, the base note being known there. */
    noteDisplayNames: string[];
};

/** A chord held on the plot, and the place in pin order that fixes its colour. */
export type PinnedChord = {
    chord: DrawnChord;
    slot: number;
};

export function drawnRatioChord(candidate: Candidate, referenceHz: number): DrawnChord {
    const lowestHz = hertzAsWritten(candidate.fundamentalHz * candidate.integers[0]);
    return ratioChordDrawn(
        ratioChordRepresentation(candidate.integers, NO_OFFSETS, lowestHz),
        candidate.integers,
        NO_OFFSETS,
        lowestHz,
        referenceHz,
    );
}

/**
 * A chord fitted onto the tab's scale, counted from the base note as the reader wrote it.
 *
 * The base note goes into the written form as text, so a chord fitted against `C4` is anchored to
 * `C4` and nothing is converted; the frequency beside it is where that base note sounds.
 */
export function drawnScaleChord(
    fit: ScaleFit,
    referenceHz: number,
    baseNote: string,
): DrawnChord {
    return scaleChordDrawn(
        scaleChordRepresentation(fit.divisions, fit.degrees, baseNote),
        fit.divisions,
        fit.degrees,
        referenceHz,
        referenceHz,
    );
}

/**
 * The chord a representation stands for, on its own notes and its own pitch, kept exactly as it was
 * written.
 *
 * Null for text standing for no chord of notes. The reference pitch places the chord's notes on the
 * same cents as the notes in the field; it moves none of them.
 */
export function drawnChordOfRepresentation(
    representation: string,
    referenceHz: number,
): DrawnChord | null {
    const written = canonicalChordText(representation);
    const chord = readChordRepresentation(written);

    if (chord.kind === 'ratio') {
        return ratioChordDrawn(
            written,
            chord.integers,
            chord.offsetCents,
            chord.baseHz,
            referenceHz,
        );
    }
    if (chord.kind === 'scale') {
        return scaleChordDrawn(written, chord.divisions, chord.degrees, chord.baseHz, referenceHz);
    }
    if (chord.kind === 'general') {
        return generalChordDrawn(
            written,
            chord.terms,
            chord.divisions,
            chord.frequencies,
            referenceHz,
        );
    }

    return null;
}

/**
 * A chord of whole numbers on its own notes, its first whole number standing at the given pitch and
 * each note then moved by its own offset in cents.
 */
function ratioChordDrawn(
    representation: string,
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
        ...onEveryNote(representation, frequencies, referenceHz),
        representation,
        name: written,
        steps: written,
        scale: null,
        baseHz: lowestHz,
    };
}

/** A chord on a scale on its own notes, its steps counted from the given pitch. */
function scaleChordDrawn(
    representation: string,
    divisions: number,
    degrees: number[],
    pitch: number,
    referenceHz: number,
): DrawnChord {
    const baseHz = hertzAsWritten(pitch);
    const frequencies = degrees.map((degree) => centsToHz(stepsToCents(degree, divisions), baseHz));
    return {
        ...onEveryNote(representation, frequencies, referenceHz),
        representation,
        name: scaleChordName(divisions, degrees),
        steps: scaleSteps(degrees),
        scale: scaleLabel(divisions),
        baseHz,
    };
}

/**
 * Any other chord written out in full, drawn on its own notes.
 *
 * It is called by the terms it was written with, its scale is named where the divisions are not the
 * usual 1200, and each note stands at the pitch it lands on. Its pitch is the lowest note it names,
 * there being no separate pitch for terms that are already absolute.
 */
function generalChordDrawn(
    representation: string,
    terms: string,
    divisions: number | null,
    frequencies: number[],
    referenceHz: number,
): DrawnChord {
    const scale =
        divisions !== null && divisions !== CENTS_PER_OCTAVE ? scaleLabel(divisions) : null;
    return {
        ...onEveryNote(representation, frequencies, referenceHz),
        representation,
        name: scale === null ? terms : `${terms} ${scale}`,
        steps: terms,
        scale,
        baseHz: Math.min(...frequencies),
    };
}

const onEveryNote = (
    representation: string,
    frequencies: number[],
    referenceHz: number,
): Pick<DrawnChord, 'centsPerNote' | 'frequencies' | 'noteRepresentations' | 'noteDisplayNames'> => {
    const named = namedFromItsOwnWrittenForm(representation, frequencies, referenceHz);
    return {
        centsPerNote: frequencies.map((hz) => ratioToCents(hz / referenceHz)),
        frequencies,
        noteRepresentations: named.map((note) => note.representation),
        noteDisplayNames: named.map((note) => note.display),
    };
};

/**
 * What each note of a chord is called, taken from the chord's own written form.
 *
 * Both kinds of answer and every pinned chord are named the same way, so a note says which term of
 * the chord it came from wherever the chord came from. A note the written form cannot account for is
 * named by the pitch it landed on, in hertz, which names that note on its own like any other name.
 */
function namedFromItsOwnWrittenForm(
    representation: string,
    frequencies: number[],
    referenceHz: number,
): NoteWritten[] {
    const { notes } = parseChordInput(representation, referenceHz);
    if (notes && notes.length === frequencies.length) return notes.map((note) => note.written);
    return frequencies.map((hz) => finished(asWhereItLanded(hz)));
}
