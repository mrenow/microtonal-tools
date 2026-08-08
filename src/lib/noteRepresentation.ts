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
 *
 * A note is built as the shape it is written in and handed to the one printer, so brackets before an
 * `@` are the printer's to decide and are not settled a second time here.
 */

import type { ChordNode, HertzNode, LiteralNode, PitchNode, TermNode } from './chordGrammar';
import { hzToMidi } from './pitchNames';
import { writeHertz, writeOffsetCents } from './writeChordText';
import { writeChordExpression } from './writeChordExpression';

/** One note of a chord in both the forms it is written in. */
export type NoteWritten = {
    /** Names one pitch on its own, so it reads back with nothing about the tab consulted. */
    representation: string;
    /** The same note with an anchor the text around it already counts from left off. */
    display: string;
};

/** One note of a chord as the shapes its two written forms take. */
export type NoteShape = {
    representation: TermNode;
    display: TermNode;
};

/**
 * A note part-way through being written down, still standing in the context it was read in.
 *
 * Offsets are held apart from the shape until the context around the note is restored, since they
 * fold into one offset in cents hung on the very end.
 */
export type NoteDraft = {
    written: NoteShape;
    /** Whether the shape names its pitch with nothing around it consulted. */
    standsAlone: boolean;
    /** Offsets folded into one, in cents against the pitch the shape names. */
    offsetCents: number;
};

/** A note written as the term it was typed as, which counts from the scale and pitch around it. */
export const asTyped = (term: TermNode): NoteDraft => ({
    written: { representation: term, display: term },
    standsAlone: false,
    offsetCents: 0,
});

/** A note written as a term that names its pitch wherever it is read, such as a name or a frequency. */
export const asAPitchOfItsOwn = (representation: TermNode, display = representation): NoteDraft => ({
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
                  representation: inTheGroup(note.written.representation, divisions),
                  display: inTheGroup(note.written.display, divisions),
              },
          };

const inTheGroup = (term: TermNode, divisions: string): TermNode => ({
    kind: 'group',
    divisions,
    chord: oneTerm(term),
});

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
    pitch: NoteShape,
    pitchStandsAlone: boolean,
    pitchIsTheOneAround: boolean,
): NoteDraft {
    if (note.standsAlone) return note;
    const bracketed = holdsAnAnchor(pitch.representation);
    return {
        written: {
            representation: {
                kind: 'anchored',
                terms: oneTerm(note.written.representation),
                pitch: inBrackets(pitch.representation, bracketed),
            },
            display: pitchIsTheOneAround
                ? note.written.display
                : {
                      kind: 'anchored',
                      terms: oneTerm(note.written.display),
                      pitch: inBrackets(pitch.display, bracketed),
                  },
        },
        standsAlone: pitchStandsAlone,
        offsetCents: note.offsetCents,
    };
}

/** One note of a chord of whole numbers, as its fraction of the first whole number. */
export const asAFraction = (integer: number, lowest: number): NoteDraft =>
    asTyped({ kind: 'ratio', text: `${integer}/${lowest}`, top: integer, bottom: lowest });

/**
 * The first whole number of a chord of whole numbers, named by the pitch that chord stands on.
 *
 * A pitch standing alone as a note is written as it is; a pitch the chord counts from rather than
 * one that stands alone is written as zero counted on it, so the name says the note counts from
 * there rather than being that term.
 */
export function asTheChordsOwnPitch(pitch: NoteShape, pitchStandsAlone: boolean): NoteDraft {
    if (pitchStandsAlone) return { written: pitch, standsAlone: true, offsetCents: 0 };
    const bracketed = holdsAnAnchor(pitch.representation);
    return {
        written: {
            representation: {
                kind: 'anchored',
                terms: oneTerm(STANDING_HERE),
                pitch: inBrackets(pitch.representation, bracketed),
            },
            display: {
                kind: 'anchored',
                terms: oneTerm(STANDING_HERE),
                pitch: inBrackets(pitch.display, bracketed),
            },
        },
        standsAlone: false,
        offsetCents: 0,
    };
}

/** A step of zero, which lands on the pitch the terms around it are counted from. */
const STANDING_HERE: TermNode = { kind: 'step', text: '0', steps: 0 };

/** A note this reader can attribute to no term, written as the pitch it landed on. */
export const asWhereItLanded = (hz: number): NoteDraft => asAPitchOfItsOwn(pitchInHertz(hz));

/** A pitch as the frequency it sounds at, which names it wherever it is read. */
export const pitchInHertz = (hz: number): HertzNode => ({
    kind: 'hertz',
    text: noteRepresentation(hz),
    hz,
});

/** One note written out in full, as the pitch it sounds at. */
export const noteRepresentation = (hz: number): string => `${writeHertz(hz)}Hz`;

/**
 * A note already written out in full, standing where one pitch stands.
 *
 * Brackets go on exactly where the written form names a pitch it counts from, since without them the
 * split at the first `@` would read that pitch as a second thing.
 */
export function pitchStandingOn(representation: string): PitchNode {
    const written: LiteralNode = { kind: 'literal', text: representation };
    return anchorInText(representation)
        ? { kind: 'group', divisions: null, chord: oneTerm(written) }
        : written;
}

/** A note finished, with the offsets it gathered folded into one hung on its end. */
export const finished = (note: NoteDraft): NoteWritten => {
    const offset = writeOffsetCents(note.offsetCents);
    return {
        representation: `${writeChordExpression(note.written.representation)}${offset}`,
        display: `${writeChordExpression(note.written.display)}${offset}`,
    };
};

/** One term standing as a whole chord, which is what an `@` and a group each hold. */
const oneTerm = (term: TermNode): ChordNode => ({ kind: 'chord', terms: [term] });

/** Where a term names the pitch it counts from, which decides whether it needs brackets as a pitch. */
const holdsAnAnchor = (term: TermNode): boolean =>
    term.kind === 'anchored' ||
    (term.kind === 'ratioChord' && term.pitch !== null) ||
    (term.kind === 'literal' && anchorInText(term.text));

/** Where text handed in from outside names a pitch it counts from. */
function anchorInText(text: string): boolean {
    let depth = 0;
    for (const [index, character] of [...text].entries()) {
        if (character === '(') depth++;
        else if (character === ')') depth--;
        else if (character === '@' && depth === 0 && index > 0 && index < text.length - 1) {
            return true;
        }
    }
    return false;
}

/**
 * A note written where a single pitch is expected, bracketed where it names a pitch of its own.
 *
 * A chain of anchors reads the same either way, since what follows an `@` runs to the end of the
 * term; the brackets are what keeps a chain of any depth legible as one pitch.
 */
const inBrackets = (term: TermNode, bracketed: boolean): TermNode =>
    bracketed ? { kind: 'group', divisions: null, chord: oneTerm(term) } : term;

/**
 * A note name with the octave it landed in written against it.
 *
 * A name typed without an octave takes the first note of that name above the note before it, so the
 * octave it landed in is what makes the name stand for that note on its own.
 */
export const withTheOctaveItLandedIn = (name: string, semitones: number, hz: number): string =>
    `${name}${Math.round((hzToMidi(hz) - semitones) / 12) - 1}`;
