import { CENTS_PER_OCTAVE, centsToHz } from './cents';
import {
    isOneTerm,
    parseChordInput,
    readsAsOneWholeNumber,
    splitAtTheAnchor,
    withoutExtraColons,
} from './parseChordInput';
import { stepsToCents } from './scaleFit';
import { hertzAsWritten, writeHertz, writeOffsetCents } from './writeChordText';

/**
 * How a chord is written out in full, and what a chord written that way is made of.
 *
 * A chord written out in full names its pitches on its own, so nothing typed into a field can move
 * it and the chord field takes it back as the chord it stands for. It is kept exactly as it was
 * written and never converted, since that is how the reader conceives the chord and is what its
 * notes and its pitch are named from. Representations are written into saved projects, so the way
 * one reads is fixed.
 *
 * Whether a written form names its pitches on its own is settled by what it means: it is read
 * against two pitches far apart and must give the same frequencies both times. So a chain of
 * anchors ending in something absolute qualifies however deep it runs, and no pattern over the text
 * decides it.
 */

/** What a chord representation is made of. */
export type ChordRepresentationMeaning =
    /**
     * A chord of whole numbers, one per note, each note moved by its own offset in cents, standing
     * on the pitch its first whole number carries before any offset on that number. One offset per
     * note, zero for a note standing where its whole number puts it.
     */
    | { kind: 'ratio'; integers: number[]; offsetCents: number[]; baseHz: number }
    /** A chord on a scale that divides the octave evenly, standing on the pitch its steps count from. */
    | { kind: 'scale'; divisions: number; degrees: number[]; baseHz: number }
    /**
     * Any other chord naming its pitches on its own, held as it was written.
     *
     * The terms are what stands before the pitch it is anchored to, with the brackets around them
     * taken off; the divisions are the number leading those brackets, and null where none leads them.
     */
    | { kind: 'general'; terms: string; divisions: number | null; frequencies: number[] }
    /** Text naming no chord this app writes. */
    | { kind: 'other' };

/** One note of a chord of whole numbers, with the offset in cents that note carries: `24+30`. */
const WHOLE_NUMBER_WITH_OFFSET = String.raw`\d+(?:[+-]\d+(?:\.\d+)?)*`;

/**
 * A chord of whole numbers on the pitch its first whole number stands on: `4:5:6@262.217374Hz`,
 * `4:5:6@C4`, `11+10:16:24+30@311.126984Hz`.
 *
 * A chord of one note carries one whole number and no colon, as `1@209.300452Hz`. Offsets are in
 * cents here, an offset typed in hertz having been folded into cents before a chord is written out.
 */
const RATIO_CHORD = new RegExp(
    String.raw`^(${WHOLE_NUMBER_WITH_OFFSET}(?::${WHOLE_NUMBER_WITH_OFFSET})*)@(.+)$`,
    'i',
);

/** Every offset in cents on one note of a chord of whole numbers, taken one at a time. */
const EACH_OFFSET = /[+-]\d+(?:\.\d+)?/g;

/** A chord on a scale on the pitch its steps count from: `19(0 6 11)@261.625565Hz`, `19(0 6 11)@C4`. */
const SCALE_CHORD = /^(\d+(?:\.\d+)?)\((-?\d+(?: -?\d+)*)\)@(.+)$/i;

/** A pitch given as a frequency, which reads as that frequency whatever else is around it. */
const HERTZ = /^(\d+(?:\.\d+)?)hz$/i;

/** Terms wrapped in brackets, with the divisions of their scale leading them: `19(0 6 11)`. */
const BRACKETED_TERMS = /^(\d+(?:\.\d+)?)?\((.*)\)$/s;

/** No note of a chord of whole numbers moved from where its own whole number puts it. */
export const NO_OFFSETS: readonly number[] = [];

/**
 * Two pitches far apart to read a written form against.
 *
 * A written form naming its pitches on its own gives the same frequencies against both; one counting
 * from the base note gives different frequencies, there being no pitch the two readings share.
 */
const TRIAL_PITCHES = [100, 1000];

/** How far two readings of one written form may sit apart and still be the same pitch. */
const A_HAIR = 1e-9;

/**
 * A chord written the one way it is kept and shown, whatever way it was typed.
 *
 * Terms are parted by single spaces and a ratio chord carries only the colons that part its whole
 * numbers: the commas and the edge colons a reader types are theirs to type, and are not carried into
 * what is recorded or read back to them. What the field holds while they work is left as they wrote
 * it.
 */
export const canonicalChordText = (typed: string): string =>
    withoutExtraColons(
        typed.replace(/[,\s]+/g, ' ').replace(/\(\s+/g, '(').replace(/\s+\)/g, ')').trim(),
    );

/** The notes of a chord of whole numbers as they are written, each carrying its own offset. */
export const ratioChordNotes = (integers: number[], offsetCents: readonly number[]): string =>
    integers
        .map((integer, index) => `${integer}${writeOffsetCents(offsetCents[index] ?? 0)}`)
        .join(':');

/**
 * A chord of whole numbers written out in full, on the pitch its first whole number stands on.
 *
 * The pitch is where that number stands before any offset on it, so an offset moves its own note
 * alone and the chord as a whole stays where the pitch puts it.
 */
export const ratioChordRepresentation = (
    integers: number[],
    offsetCents: readonly number[],
    lowestHz: number,
): string => `${ratioChordNotes(integers, offsetCents)}@${noteRepresentation(lowestHz)}`;

/**
 * A chord on a scale written out in full, the steps leading and the pitch they are counted from
 * following.
 *
 * The pitch is taken as it was written, so a chord counted from the tab's base note is anchored to
 * that base note rather than to the frequency it reads as.
 */
export const scaleChordRepresentation = (
    divisions: number,
    degrees: number[],
    baseNote: string,
): string => `${divisions}(${degrees.join(' ')})@${baseNote}`;

/** One note written out in full, as the pitch it sounds at. */
export const noteRepresentation = (hz: number): string => `${writeHertz(hz)}Hz`;

/**
 * The chord field's own text written out in full, anchored to the base note as the reader wrote it,
 * or null while it has no written form.
 *
 * A chord already naming its pitches on its own is its own written form and is left alone. Every
 * other chord takes the base note as its anchor: on its own where it is one term that would still be
 * read as itself before an `@`, and in brackets otherwise. Nothing is converted, so the terms and the
 * anchor read back as they were typed. Null for a field holding no chord that reads, and for a base
 * note that does not name a pitch on its own, there being no pitch to anchor the chord to.
 */
export function chordRepresentationOf(chordText: string, baseNoteText: string): string | null {
    const terms = canonicalChordText(chordText);
    if (terms.length === 0) return null;

    if (fixedFrequenciesOf(terms)) return terms;

    const anchor = anchorFor(baseNoteText.trim());
    if (anchor === null) return null;

    const baseHz = fixedPitchOf(anchor);
    if (baseHz === null || !parseChordInput(terms, baseHz).notes) return null;

    return `${anchorable(terms) ? terms : `(${terms})`}@${anchor}`;
}

/**
 * The base note as a chord is anchored to it, or null for a base note naming no pitch of its own.
 *
 * A base note naming its pitch on its own goes in as it was written. A bare number, which the base
 * note field reads as hertz, gains that unit, since a bare number counted from anything else would
 * be a number of cents.
 */
function anchorFor(baseNote: string): string | null {
    if (fixedPitchOf(baseNote) !== null) return baseNote;

    const hz = Number(baseNote);
    return baseNote.length > 0 && Number.isFinite(hz) && hz > 0 ? `${baseNote}Hz` : null;
}

/**
 * Whether terms may stand before an `@` as they are, rather than needing brackets around them.
 *
 * One term carrying no anchor of its own is read the same way before an `@`, unless a chord of whole
 * numbers would swallow it: `400@C4` is C4 rather than 400 cents above it.
 */
const anchorable = (terms: string): boolean =>
    isOneTerm(terms) && splitAtTheAnchor(terms) === null && !readsAsOneWholeNumber(terms);

/** What a chord representation is made of, or other for text naming no chord this app writes. */
export function readChordRepresentation(representation: string): ChordRepresentationMeaning {
    const written = canonicalChordText(representation);

    const onAScale = SCALE_CHORD.exec(written);
    if (onAScale) {
        const divisions = Number(onAScale[1]);
        const degrees = onAScale[2].split(' ').map(Number);
        const baseHz = fixedPitchOf(onAScale[3]);
        // A scale of 1200 is what plain cent values already count on, so such a chord stands on no
        // scale worth naming and is read as any other chord is.
        if (divisions > 0 && divisions !== CENTS_PER_OCTAVE && baseHz !== null) {
            return { kind: 'scale', divisions, degrees, baseHz };
        }
    }

    const wholeNumbers = RATIO_CHORD.exec(written);
    if (wholeNumbers) {
        const notes = wholeNumbers[1].split(':');
        const integers = notes.map((note) => Number.parseInt(note, 10));
        const offsetCents = notes.map(offsetCentsOf);
        const baseHz = fixedPitchOf(wholeNumbers[2]);
        if (baseHz !== null && integers.every((integer) => integer > 0)) {
            return { kind: 'ratio', integers, offsetCents, baseHz };
        }
    }

    const frequencies = fixedFrequenciesOf(written);
    if (frequencies) {
        const anchored = splitAtTheAnchor(written);
        const bracketed = BRACKETED_TERMS.exec(anchored ? anchored.terms : written);
        return {
            kind: 'general',
            terms: bracketed ? bracketed[2] : (anchored?.terms ?? written),
            divisions: bracketed?.[1] === undefined ? null : Number(bracketed[1]),
            frequencies,
        };
    }

    return { kind: 'other' };
}

/** How far one note of a chord of whole numbers stands from where its own whole number puts it. */
const offsetCentsOf = (note: string): number =>
    (note.match(EACH_OFFSET) ?? []).reduce((total, offset) => total + Number.parseFloat(offset), 0);

/**
 * Where a chord representation's own notes sound, or null for one that stands for no notes of its
 * own.
 *
 * The pitch comes from the representation itself, so no field of the tab is read and none of them
 * can move it.
 */
export function frequenciesOfRepresentation(representation: string): number[] | null {
    const chord = readChordRepresentation(representation);

    if (chord.kind === 'ratio') {
        return chord.integers.map((integer, index) =>
            centsToHz(chord.offsetCents[index], (chord.baseHz * integer) / chord.integers[0]),
        );
    }
    if (chord.kind === 'scale') {
        return chord.degrees.map((degree) =>
            centsToHz(stepsToCents(degree, chord.divisions), chord.baseHz),
        );
    }
    if (chord.kind === 'general') return chord.frequencies;
    return null;
}

/**
 * Frequencies a written form names on its own, or null for text naming its pitches only against a
 * base note.
 *
 * Read against two pitches far apart: the same frequencies both times means the text names those
 * frequencies wherever it is read, and different frequencies mean it counts from the base note.
 */
export function fixedFrequenciesOf(text: string): number[] | null {
    const here = soundedAt(text, TRIAL_PITCHES[0]);
    const there = soundedAt(text, TRIAL_PITCHES[1]);
    if (here === null || there === null || here.length === 0) return null;
    if (here.length !== there.length) return null;
    return here.every((hz, note) => Math.abs(hz - there[note]) <= hz * A_HAIR)
        ? here.map(hertzAsWritten)
        : null;
}

/** The pitch one written form names on its own, in hertz, or null for text naming no single pitch. */
export function fixedPitchOf(text: string): number | null {
    const hertz = HERTZ.exec(text.trim());
    if (hertz) {
        const hz = Number(hertz[1]);
        return hz > 0 ? hz : null;
    }

    const frequencies = fixedFrequenciesOf(text);
    return frequencies && frequencies.length === 1 ? frequencies[0] : null;
}

/** Where a chord's notes sound against one reference pitch. */
function soundedAt(text: string, referenceHz: number): number[] | null {
    const { notes } = parseChordInput(text, referenceHz);
    return notes ? notes.map((cents) => centsToHz(cents, referenceHz)) : null;
}

/**
 * The pitches a chord names, as one text, so two chords naming the same pitches come to the same
 * key however differently they are written.
 *
 * Each pitch is written as hertz the one way hertz is written, lowest first, and a pitch named twice
 * counts once.
 */
export const pitchKey = (frequencies: number[]): string =>
    [...new Set(frequencies.map(writeHertz))].sort((a, b) => Number(a) - Number(b)).join(' ');

/**
 * The pitches a chord representation names, or null for text naming no chord written out in full.
 *
 * The written form is read the one way any chord text is read, so two forms naming the same pitches
 * come to the same key whichever kind of chord each of them is. The pitch it is anchored to is taken
 * to the decimals a pitch is written to before the terms are counted from it, so `@C4` and
 * `@261.625565Hz` — the app's own two spellings of one pitch — count from exactly the same place.
 */
export function keyOfChordRepresentation(representation: string): string | null {
    const frequencies = fixedFrequenciesOf(withTheAnchorAsAPitch(canonicalChordText(representation)));
    return frequencies ? pitchKey(frequencies) : null;
}

/** A written form with the pitch it is anchored to written as that pitch, in hertz. */
function withTheAnchorAsAPitch(representation: string): string {
    const anchored = splitAtTheAnchor(representation);
    if (anchored === null) return representation;

    const pitch = fixedPitchOf(anchored.anchor);
    return pitch === null
        ? representation
        : `${anchored.terms}@${noteRepresentation(pitch)}`;
}

/** The pitches a typed chord names against the base note it was written on, or null while it will not read. */
export function keyOfTypedChord(chordText: string, referenceHz: number): string | null {
    const { notes } = parseChordInput(chordText, referenceHz);
    return notes ? pitchKey(notes.map((cents) => centsToHz(cents, referenceHz))) : null;
}
