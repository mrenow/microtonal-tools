import { canonicalChordText } from './canonicalChord';
import { centsToHz } from './cents';
import { stepsToCents } from './scaleFit';
import { writeHertz } from './writeChordText';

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

/** What a chord representation is made of. */
export type ChordRepresentationMeaning =
    /** The chord in the field, whatever it now holds. */
    | { kind: 'yours' }
    /** A chord of whole numbers, one per note, standing on the pitch its lowest note sounds at. */
    | { kind: 'ratio'; integers: number[]; baseHz: number }
    /** A chord on a scale that divides the octave evenly, standing on the pitch its steps count from. */
    | { kind: 'scale'; divisions: number; degrees: number[]; baseHz: number }
    /** Text naming no chord this app writes. */
    | { kind: 'other' };

/**
 * A chord of whole numbers on the pitch of its lowest note: `4:5:6@262.217374Hz`.
 *
 * A chord of one note carries one whole number and no colon, as `1@209.300452Hz`.
 */
const RATIO_CHORD = /^(\d+(?::\d+)*)@(\d+(?:\.\d+)?)hz$/i;

/** A chord on a scale on the pitch its steps count from: `19@261.625565Hz(0 6 11)`. */
const SCALE_CHORD = /^(\d+(?:\.\d+)?)@(\d+(?:\.\d+)?)hz\((-?\d+(?: -?\d+)*)\)$/i;

/** A chord of whole numbers written out in full, on the pitch its lowest note sounds at. */
export const ratioChordRepresentation = (integers: number[], lowestHz: number): string =>
    `${integers.join(':')}@${writeHertz(lowestHz)}Hz`;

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
        const integers = wholeNumbers[1].split(':').map(Number);
        const baseHz = Number(wholeNumbers[2]);
        if (baseHz > 0 && integers.every((integer) => integer > 0)) {
            return { kind: 'ratio', integers, baseHz };
        }
    }

    return { kind: 'other' };
}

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
        return chord.integers.map((integer) => (chord.baseHz * integer) / chord.integers[0]);
    }
    if (chord.kind === 'scale') {
        return chord.degrees.map((degree) =>
            centsToHz(stepsToCents(degree, chord.divisions), chord.baseHz),
        );
    }
    return null;
}
