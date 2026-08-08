/**
 * How one note of a chord is written down.
 *
 * A note is written from the term of the chord that produced it, in the syntax that term was typed
 * in, with the scale and the pitch it was read against restored around it. Two forms come out of
 * that, and they are told apart everywhere: a **note representation** carries every pitch the note
 * counts from, so it names one pitch with nothing around it consulted and may be stored, pinned, or
 * dropped into the base note field; a **note display name** drops an anchor the text around it
 * already counts from, so it is shorter to read and only names its pitch where the base note is
 * known.
 */

import { hzToMidi } from './pitchNames';
import { writeHertz, writeOffsetCents } from './writeChordText';

/** One note of a chord in both the forms it is written in. */
export type NoteWritten = {
    /** Names one pitch on its own, so it reads back with nothing about the tab consulted. */
    representation: string;
    /** The same note with an anchor the text around it already counts from left off. */
    display: string;
};

/**
 * A note part-way through being written down, still standing in the context it was read in.
 *
 * Offsets are held apart from the text until the context around the note is restored, since they
 * fold into one offset in cents hung on the very end.
 */
export type NoteDraft = {
    written: NoteWritten;
    /** Whether the text names its pitch with nothing around it consulted. */
    standsAlone: boolean;
    /** Offsets folded into one, in cents against the pitch the text names. */
    offsetCents: number;
};

/** A note written as the term it was typed as, which counts from the scale and pitch around it. */
export const asTyped = (text: string): NoteDraft => ({
    written: { representation: text, display: text },
    standsAlone: false,
    offsetCents: 0,
});

/** A note written as a term that names its pitch wherever it is read, such as a name or a frequency. */
export const asAPitchOfItsOwn = (representation: string, display = representation): NoteDraft => ({
    written: { representation, display },
    standsAlone: true,
    offsetCents: 0,
});

/** A note written as another note already is, which is how a note reached by an offset is written. */
export const asAlready = (note: NoteDraft): NoteDraft => ({ ...note });

/** A note moved by an offset, which folds into whatever offset the note already carries. */
export const movedBy = (note: NoteDraft, cents: number): NoteDraft => ({
    ...note,
    offsetCents: note.offsetCents + cents,
});

/** A note read on a scale of its own, wrapped in the divisions that scale cuts the octave into. */
export const onTheScale = (note: NoteDraft, divisions: string): NoteDraft =>
    note.standsAlone
        ? note
        : {
              ...note,
              written: {
                  representation: `${divisions}(${note.written.representation})`,
                  display: `${divisions}(${note.written.display})`,
              },
          };

/**
 * A note anchored to the pitch it counts from, which is how a term read from somewhere else is
 * written once the pitch around it is restored.
 *
 * The anchor is left off the display name where that pitch is the one the text around it already
 * counts from, since the two name the same note there and only the representation is read on its
 * own.
 */
export function countedFrom(
    note: NoteDraft,
    pitch: NoteWritten,
    pitchStandsAlone: boolean,
    pitchIsTheOneAround: boolean,
): NoteDraft {
    if (note.standsAlone) return note;
    const bracketed = holdsAnAnchor(pitch.representation);
    return {
        written: {
            representation: `${beforeAnAnchor(note.written.representation)}@${inBrackets(pitch.representation, bracketed)}`,
            display: pitchIsTheOneAround
                ? note.written.display
                : `${beforeAnAnchor(note.written.display)}@${inBrackets(pitch.display, bracketed)}`,
        },
        standsAlone: pitchStandsAlone,
        offsetCents: note.offsetCents,
    };
}

/** One note of a chord of whole numbers, as its fraction of the first whole number. */
export const asAFraction = (integer: number, lowest: number): NoteDraft =>
    asTyped(`${integer}/${lowest}`);

/**
 * The first whole number of a chord of whole numbers, named by the pitch that chord stands on.
 *
 * A pitch standing alone as a note is written as it is; a pitch the chord counts from rather than
 * one that stands alone is written as zero counted on it, so the name says the note counts from
 * there rather than being that term.
 */
export const asTheChordsOwnPitch = (pitch: NoteWritten, pitchStandsAlone: boolean): NoteDraft =>
    pitchStandsAlone
        ? { written: pitch, standsAlone: true, offsetCents: 0 }
        : {
              written: {
                  representation: `(0)@${asAPitch(pitch.representation)}`,
                  display: `(0)@${inBrackets(pitch.display, holdsAnAnchor(pitch.representation))}`,
              },
              standsAlone: false,
              offsetCents: 0,
          };

/** A note this reader can attribute to no term, written as the pitch it landed on. */
export const asWhereItLanded = (hz: number): NoteDraft => asAPitchOfItsOwn(noteRepresentation(hz));

/** One note written out in full, as the pitch it sounds at. */
export const noteRepresentation = (hz: number): string => `${writeHertz(hz)}Hz`;

/** A note finished, with the offsets it gathered folded into one hung on its end. */
export const finished = (note: NoteDraft): NoteWritten => {
    const offset = writeOffsetCents(note.offsetCents);
    return {
        representation: `${note.written.representation}${offset}`,
        display: `${note.written.display}${offset}`,
    };
};

/** Where a term names the pitch it counts from, which decides whether it needs brackets as a pitch. */
const holdsAnAnchor = (text: string): boolean => {
    let depth = 0;
    for (const [index, character] of [...text].entries()) {
        if (character === '(') depth++;
        else if (character === ')') depth--;
        else if (character === '@' && depth === 0 && index > 0 && index < text.length - 1) {
            return true;
        }
    }
    return false;
};

/** A term a chord of whole numbers would swallow whole before an `@`, as `400` and `12+5` are. */
const ONE_WHOLE_NUMBER = /^\d+(?:[+-]\d+(?:\.\d+)?(?:hz)?)*$/i;

/**
 * Whether a term standing before an `@` would read as a chord of one whole number sitting on that
 * pitch, rather than as a step counted from it.
 *
 * `400@C4` is C4, so a term of that shape needs brackets to be counted from the pitch instead.
 */
export const readsAsOneWholeNumber = (term: string): boolean => ONE_WHOLE_NUMBER.test(term);

/**
 * A note written where it is about to be anchored to a pitch.
 *
 * A term a chord of whole numbers would swallow whole is bracketed, since `400@C4` reads as C4
 * rather than as 400 cents above it.
 */
const beforeAnAnchor = (text: string): string => (readsAsOneWholeNumber(text) ? `(${text})` : text);

/**
 * A note written where a single pitch is expected.
 *
 * A note naming a pitch of its own is bracketed, since what follows an `@` is read to the first `@`
 * outside brackets and a pitch carrying one of its own would otherwise be split there.
 */
export const asAPitch = (text: string): string => inBrackets(text, holdsAnAnchor(text));

/**
 * A note written where a single pitch is expected, bracketed or not as its full form is.
 *
 * A display name keeps the shape of the representation it came from, so the two read as one name
 * with the same brackets in the same places and only the anchors dropped.
 */
const inBrackets = (text: string, bracketed: boolean): string => (bracketed ? `(${text})` : text);

/**
 * A note name with the octave it landed in written against it.
 *
 * A name typed without an octave takes the first note of that name above the note before it, so the
 * octave it landed in is what makes the name stand for that note on its own.
 */
export const withTheOctaveItLandedIn = (name: string, semitones: number, hz: number): string =>
    `${name}${Math.round((hzToMidi(hz) - semitones) / 12) - 1}`;
