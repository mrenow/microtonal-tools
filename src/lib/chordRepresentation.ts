import { canonicalChordText } from './canonicalChord';
import { centsToHz } from './cents';
import { stepsToCents } from './scaleFit';
import { writeHertz, writeOffsetCents } from './writeChordText';

/**
 * How a chord is written out in full, and what a chord written that way is made of.
 *
 * A representation is written once here and read once here, so every part of the page agrees on
 * what one says. It carries the pitch its notes sound at, so nothing typed into a field can move
 * it, and the chord field takes it back as the chord it stands for. Representations are written
 * into saved projects, so the way one reads is fixed.
 */

/** The representation standing for the chord field itself, kept apart from every chord written out. */
export const YOUR_CHORD = 'your chord';

/**
 * What a chord sounding is called while there is no way to write it down.
 *
 * Kept apart from every chord written out, as the chord field's own name is, and never written into
 * a project, so text reaching a reader by any other route names no chord this app writes.
 */
export const CHORD_WITH_NO_WRITTEN_FORM = 'a chord with no written form';

/** What a chord representation is made of. */
export type ChordRepresentationMeaning =
    /** The chord in the field, whatever it now holds. */
    | { kind: 'yours' }
    /**
     * A chord of whole numbers, one per note, each note moved by its own offset in cents, standing
     * on the pitch its first whole number carries before any offset on that number. One offset per
     * note, zero for a note standing where its whole number puts it.
     */
    | { kind: 'ratio'; integers: number[]; offsetCents: number[]; baseHz: number }
    /** A chord on a scale that divides the octave evenly, standing on the pitch its steps count from. */
    | { kind: 'scale'; divisions: number; degrees: number[]; baseHz: number }
    /** Text naming no chord this app writes. */
    | { kind: 'other' };

/** One note of a chord of whole numbers, with the offset in cents that note carries: `24+30`. */
const WHOLE_NUMBER_WITH_OFFSET = String.raw`\d+(?:[+-]\d+(?:\.\d+)?)*`;

/**
 * A chord of whole numbers on the pitch its first whole number stands on: `4:5:6@262.217374Hz`,
 * `11+10:16:24+30@311.126984Hz`.
 *
 * A chord of one note carries one whole number and no colon, as `1@209.300452Hz`. Offsets are in
 * cents here, an offset typed in hertz having been folded into cents before a chord is written out.
 */
const RATIO_CHORD = new RegExp(
    String.raw`^(${WHOLE_NUMBER_WITH_OFFSET}(?::${WHOLE_NUMBER_WITH_OFFSET})*)@(\d+(?:\.\d+)?)hz$`,
    'i',
);

/** Every offset in cents on one note of a chord of whole numbers, taken one at a time. */
const EACH_OFFSET = /[+-]\d+(?:\.\d+)?/g;

/** A chord on a scale on the pitch its steps count from: `19@261.625565Hz(0 6 11)`. */
const SCALE_CHORD = /^(\d+(?:\.\d+)?)@(\d+(?:\.\d+)?)hz\((-?\d+(?: -?\d+)*)\)$/i;

/** No note of a chord of whole numbers moved from where its own whole number puts it. */
export const NO_OFFSETS: readonly number[] = [];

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
): string => `${ratioChordNotes(integers, offsetCents)}@${writeHertz(lowestHz)}Hz`;

/** A chord on a scale written out in full, on the pitch its steps are counted from. */
export const scaleChordRepresentation = (
    divisions: number,
    degrees: number[],
    baseHz: number,
): string => `${divisions}@${writeHertz(baseHz)}Hz(${degrees.join(' ')})`;

/** One note written out in full, as the pitch it sounds at. */
export const noteRepresentation = (hz: number): string => `${writeHertz(hz)}Hz`;

/** What a chord representation is made of, or other for text naming no chord this app writes. */
export function readChordRepresentation(representation: string): ChordRepresentationMeaning {
    const written = canonicalChordText(representation);
    if (written === YOUR_CHORD) return { kind: 'yours' };

    const onAScale = SCALE_CHORD.exec(written);
    if (onAScale) {
        const divisions = Number(onAScale[1]);
        const baseHz = Number(onAScale[2]);
        const degrees = onAScale[3].split(' ').map(Number);
        if (divisions > 0 && baseHz > 0) return { kind: 'scale', divisions, degrees, baseHz };
        return { kind: 'other' };
    }

    const wholeNumbers = RATIO_CHORD.exec(written);
    if (wholeNumbers) {
        const notes = wholeNumbers[1].split(':');
        const integers = notes.map((note) => Number.parseInt(note, 10));
        const offsetCents = notes.map(offsetCentsOf);
        const baseHz = Number(wholeNumbers[2]);
        if (baseHz > 0 && integers.every((integer) => integer > 0)) {
            return { kind: 'ratio', integers, offsetCents, baseHz };
        }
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
    return null;
}
