/**
 * What one note of a chord is called beside it.
 *
 * Every name here reads back into the chord field as the pitch it was written for, so a name shown
 * beside a note can be typed straight into a chord.
 */

import { centsToHz, ratioToCents } from './cents';
import { formatPitchName, noteNameToHz, type AccidentalStyle } from './pitchNames';
import { noteRepresentation, scaleChordRepresentation } from './chordRepresentation';
import { stepsToCents } from './scaleFit';
import { writeHertz } from './writeChordText';

/**
 * How near a name a pitch sits before the leftover cents are worth writing.
 *
 * Cents are written to two decimals, so a pitch nearer than that reads as the name itself rather
 * than as the name with no cents hung on it.
 */
const A_HAIR = 0.005;

/**
 * A note of a chord and what it stands on, which is what the name is built from.
 *
 * A note of a ratio chord stands on a whole number; a note of a typed chord stands at a pitch; a
 * note of a chord played on a scale stands on a step of that scale.
 */
export type NoteToName =
    | { at: 'integer'; integer: number }
    | { at: 'pitch'; hz: number }
    | { at: 'scaleStep'; divisions: number; degree: number; referenceHz: number };

/**
 * What a note is called, written so the chord field takes it back as the same pitch.
 *
 * A whole number is named as the term of a ratio chord it is, `:5`. A pitch is named after the
 * quarter tone nearest it, `A♯3`, carrying the cents it misses that name by when it misses,
 * `A♯3-4.50`. A step of a scale is named as the pitch it sounds at, and as the step it stands on,
 * `12(2)@103.2Hz`, when no pitch name reaches it.
 */
export function noteName(note: NoteToName, accidentalStyle: AccidentalStyle): string {
    switch (note.at) {
        case 'integer':
            return `:${note.integer}`;
        case 'pitch':
            return pitchName(note.hz, accidentalStyle) ?? `${writeHertz(note.hz)}Hz`;
        case 'scaleStep': {
            const hz = centsToHz(stepsToCents(note.degree, note.divisions), note.referenceHz);
            return (
                pitchName(hz, accidentalStyle) ??
                scaleChordRepresentation(note.divisions, [note.degree], noteRepresentation(note.referenceHz))
            );
        }
    }
}

/** The nearest quarter tone with the cents the pitch misses it by, or null when no name is near. */
function pitchName(hz: number, accidentalStyle: AccidentalStyle): string | null {
    const name = formatPitchName(hz, accidentalStyle);
    if (name === null) return null;

    const named = noteNameToHz(name);
    if (named === null) return name;

    const offset = ratioToCents(hz / named);
    return Math.abs(offset) < A_HAIR ? name : `${name}${writeOffsetCents(offset)}`;
}

/**
 * Cents hung on the end of a pitch name, to two decimals and always carrying a sign.
 *
 * The minus is the plain one the chord field reads, rather than the typographic minus a deviation
 * is shown with.
 */
const writeOffsetCents = (cents: number): string =>
    `${cents >= 0 ? '+' : '-'}${Math.abs(cents).toFixed(2)}`;
