import { centsToHz, ratioToCents } from './cents';
import {
    asWhereItLanded,
    finished,
    noteRepresentation,
    type NoteWritten,
} from './noteRepresentation';
import { parseChordInput } from './parseChordInput';
import {
    canonicalChordText,
    fixedPitchOf,
    NO_OFFSETS,
    readChordRepresentation,
    ratioChordRepresentation,
    scaleChordRepresentation,
    turnedToStandOn,
} from './chordRepresentation';
import type { Candidate } from './findChordRatios';
import { stepsToCents, type ScaleFit } from './scaleFit';
import { hertzAsWritten } from './writeChordText';

/**
 * A chord on its own notes, ready to be drawn, named, and sounded.
 *
 * Every chord takes this shape — a chord of whole numbers, a chord played on a scale, and any other
 * chord written out in full — so the plot and the strip need know nothing about where a chord came
 * from. Each carries the pitch it sounds on, so a chord of three notes and a chord of five share the
 * plot without either bending to the other.
 *
 * A chord is named wherever it is drawn from its written form alone, so there is one way to name a
 * chord and it is the same one everywhere.
 */
export type DrawnChord = {
    /** The chord written out in full, exactly as it is stored, keyed, and named from. */
    representation: string;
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

/**
 * What a chord with no notes is called wherever it is named — in the strip, on the plot, and as a
 * tab's own name.
 *
 * One copy of the word, so every part of the page calls the same chord the same thing.
 */
export const REST = 'rest';

/** A chord held on the plot, and the place in pin order that fixes its colour. */
export type PinnedChord = {
    chord: DrawnChord;
    slot: number;
};

/**
 * One answer of the search on its own notes, written on the pitch it stands on.
 *
 * A chord held on one of your notes is written with that note's whole number first and on that note
 * as it is named, so the chord says in its own text which note of yours it was built on. One placed
 * by its fit stands on the frequency its lowest note landed at.
 */
export function drawnRatioChord(
    candidate: Candidate,
    referenceHz: number,
    concertPitchHz: number,
    standsOnYourNote: string | null,
): DrawnChord {
    const heldAt = standsOnYourNote === null ? null : candidate.anchorNote;
    const leadingHz = candidate.fundamentalHz * candidate.integers[heldAt ?? 0];
    const standsOn =
        standsOnYourNote === null || heldAt === null
            ? noteRepresentation(hertzAsWritten(leadingHz))
            : standsOnYourNote;

    return ratioChordDrawn(
        ratioChordRepresentation(candidate.integers, NO_OFFSETS, standsOn, heldAt),
        turnedToStandOn(candidate.integers, heldAt),
        NO_OFFSETS,
        fixedPitchOf(standsOn, concertPitchHz) ?? leadingHz,
        referenceHz,
        concertPitchHz,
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
    concertPitchHz: number,
    baseNote: string,
): DrawnChord {
    return scaleChordDrawn(
        scaleChordRepresentation(fit.divisions, fit.degrees, baseNote),
        fit.divisions,
        fit.degrees,
        referenceHz,
        referenceHz,
        concertPitchHz,
    );
}

/**
 * The chord a representation stands for, on its own notes and its own pitch, kept exactly as it was
 * written.
 *
 * Null for text that will not read. A chord of no notes is drawn as what it is: no notes, no
 * frequencies, standing on the reference pitch, kept as the text it is written as. The reference
 * pitch places the chord's notes on the same cents as the notes in the field; it moves none of them.
 */
export function drawnChordOfRepresentation(
    representation: string,
    referenceHz: number,
    concertPitchHz: number,
): DrawnChord | null {
    const written = canonicalChordText(representation);
    const chord = readChordRepresentation(written, concertPitchHz);

    if (chord.kind === 'general' && chord.frequencies.length === 0) {
        return {
            representation: written,
            baseHz: referenceHz,
            centsPerNote: [],
            frequencies: [],
            noteRepresentations: [],
            noteDisplayNames: [],
        };
    }

    if (chord.kind === 'ratio') {
        return ratioChordDrawn(
            written,
            chord.integers,
            chord.offsetCents,
            chord.baseHz,
            referenceHz,
            concertPitchHz,
        );
    }
    if (chord.kind === 'scale') {
        return scaleChordDrawn(
            written,
            chord.divisions,
            chord.degrees,
            chord.baseHz,
            referenceHz,
            concertPitchHz,
        );
    }
    if (chord.kind === 'general') {
        return generalChordDrawn(written, chord.frequencies, referenceHz, concertPitchHz);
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
    concertPitchHz: number,
): DrawnChord {
    const lowestHz = hertzAsWritten(pitch);
    const frequencies = integers.map((integer, index) =>
        centsToHz(offsetCents[index] ?? 0, (lowestHz * integer) / integers[0]),
    );
    return {
        ...onEveryNote(representation, frequencies, referenceHz, concertPitchHz),
        representation,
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
    concertPitchHz: number,
): DrawnChord {
    const baseHz = hertzAsWritten(pitch);
    const frequencies = degrees.map((degree) => centsToHz(stepsToCents(degree, divisions), baseHz));
    return {
        ...onEveryNote(representation, frequencies, referenceHz, concertPitchHz),
        representation,
        baseHz,
    };
}

/**
 * Any other chord written out in full, drawn on its own notes.
 *
 * Each note stands at the pitch it lands on. The chord's pitch is the lowest note it names, there
 * being no separate pitch for terms that are already absolute.
 */
function generalChordDrawn(
    representation: string,
    frequencies: number[],
    referenceHz: number,
    concertPitchHz: number,
): DrawnChord {
    return {
        ...onEveryNote(representation, frequencies, referenceHz, concertPitchHz),
        representation,
        baseHz: Math.min(...frequencies),
    };
}

const onEveryNote = (
    representation: string,
    frequencies: number[],
    referenceHz: number,
    concertPitchHz: number,
): Pick<DrawnChord, 'centsPerNote' | 'frequencies' | 'noteRepresentations' | 'noteDisplayNames'> => {
    const named = namedFromItsOwnWrittenForm(
        representation,
        frequencies,
        referenceHz,
        concertPitchHz,
    );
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
    concertPitchHz: number,
): NoteWritten[] {
    const { notes } = parseChordInput(representation, referenceHz, concertPitchHz);
    if (notes && notes.length === frequencies.length) return notes.map((note) => note.written);
    return frequencies.map((hz) => finished(asWhereItLanded(hz)));
}
