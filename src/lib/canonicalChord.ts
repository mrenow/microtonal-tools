import { centsToHz } from './cents';
import { parseChordInput, withoutExtraColons } from './parseChordInput';
import { writeHertz } from './writeChordText';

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

/**
 * Whether two chord representations stand for the same chord.
 *
 * The whole page asks sameness here: whether a row of the chords that fit is on the plot, whether
 * the chord making sound is one of the pinned chords, and whether a chord entered before is the one
 * entered again. Two chords are the same when they are written the same, once written the one way a
 * chord is written.
 */
export const sameChord = (one: string, other: string): boolean =>
    canonicalChordText(one) === canonicalChordText(other);

/**
 * Whether two note representations stand for the same note, against the pitch bare steps are
 * counted from.
 *
 * Both are written as hertz the one way hertz is written and read against each other, so `C4` and
 * `261.625565Hz` are one note. Text naming anything other than a single note is the same note as
 * nothing, itself included.
 */
export function sameNote(one: string, other: string, referenceHz: number): boolean {
    const written = asHertz(one, referenceHz);
    return written !== null && written === asHertz(other, referenceHz);
}

/** One note written as hertz, or null for text that names anything but a single note. */
function asHertz(note: string, referenceHz: number): string | null {
    const { notes } = parseChordInput(note, referenceHz);
    if (!notes || notes.length !== 1) return null;
    return writeHertz(centsToHz(notes[0], referenceHz));
}
