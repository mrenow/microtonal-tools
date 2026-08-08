import { fixedFrequenciesOf } from './chordRepresentation';
import { parseChordInput } from './parseChordInput';

/**
 * The three kinds of written pitch, told apart by what each of them means.
 *
 * A **fixed note expression** names one pitch on its own, needing nothing to count from: `C4`,
 * `261.63Hz`, `C4+7`, `19(4)@C4`. This is the only thing a base note may be.
 *
 * A **note expression** names one pitch and may be counted from another, so it is every fixed note
 * expression and also `5/4`, `+700`, and `G`. This is what a note may be named as.
 *
 * A **chord expression** names more than one pitch, as `4:5:6` does, and is neither of those.
 *
 * Which of the three a text is comes from what it means and never from the shape it is written in.
 * Any note expression may be anchored on any other, and the whole stands on its own exactly when its
 * chain of anchors ends in something absolute: `5/4@440Hz` is fixed and `5/4@(12(4))` is not, and no
 * pattern over the text could tell those two apart. So every widening of what a chord may be written
 * as reaches these readings with no work here.
 */

/** Where a note expression lands, in cents against the pitch it is read from, or why it lands nowhere. */
export type NoteExpressionReading =
    | { cents: number; error: null }
    | { cents: null; error: string };

/** The pitch a fixed note expression names, in hertz, or why it names no pitch of its own. */
export type FixedNoteExpressionReading =
    | { hz: number; error: null }
    | { hz: null; error: string };

/** The span of pitches this app can work in. */
const LOWEST_HZ = 1e-3;
const HIGHEST_HZ = 1e6;

/** A number written with no unit, which a base note field once read as hertz. */
const BARE_NUMBER = /^\d+(?:\.\d+)?$/;

/** A pitch to read a note expression against while asking how many notes it names. */
const A_TRIAL_PITCH = 440;

const NOTHING_WRITTEN = 'Give a frequency in Hz or a note like C4';

/**
 * Where one note expression lands, in cents against the pitch bare steps are counted from.
 *
 * Text naming more than one note is turned down as the chord expression it is, and text naming
 * nothing is named back in the words the chord field would use for it.
 */
export function readNoteExpression(
    text: string,
    referenceHz: number | null,
    concertPitchHz: number,
): NoteExpressionReading {
    const written = text.trim();
    const { notes, error } = parseChordInput(written, referenceHz, concertPitchHz);
    if (error !== null) return { cents: null, error };
    if (notes === null) return { cents: null, error: NOTHING_WRITTEN };
    if (notes.length !== 1) return { cents: null, error: namesAChord(written) };
    return { cents: notes[0].cents, error: null };
}

/**
 * The pitch one fixed note expression names, in hertz.
 *
 * A plain number is turned down naming the unit it needs, an expression that must be counted from
 * something is turned down saying so, and one naming more than one note is turned down as a chord.
 * A pitch outside the span this app works in is turned down as well, so nothing downstream has to
 * check it again.
 */
export function readFixedNoteExpression(
    text: string,
    concertPitchHz: number,
): FixedNoteExpressionReading {
    const written = text.trim();
    if (written.length === 0) return { hz: null, error: NOTHING_WRITTEN };
    if (BARE_NUMBER.test(written)) {
        return { hz: null, error: `"${written}" needs its unit: write ${written}Hz` };
    }

    const named = readNoteExpression(written, A_TRIAL_PITCH, concertPitchHz);
    if (named.error !== null) return { hz: null, error: named.error };

    // Read against two pitches far apart, so what is taken here is what stands on its own.
    const frequencies = fixedFrequenciesOf(written, concertPitchHz);
    if (frequencies === null) {
        return { hz: null, error: `"${written}" needs a pitch to count from` };
    }

    const hz = frequencies[0];
    if (hz < LOWEST_HZ || hz > HIGHEST_HZ) {
        return { hz: null, error: `"${written}" lands outside any usable frequency` };
    }
    return { hz, error: null };
}

const namesAChord = (written: string): string =>
    `"${written}" names a chord rather than one note`;
