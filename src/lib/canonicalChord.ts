import { centsToHz } from './cents';
import { keyOfChordRepresentation } from './chordRepresentation';
import { readNoteExpression } from './noteExpression';
import { writeHertz } from './writeChordText';

/**
 * Where sameness is decided: two chords are the same chord, and two notes the same note, when they
 * name the same pitches.
 *
 * This is what is asked wherever a chord is drawn, pinned, or sounded — a row of the chords that fit
 * reading as pinned, a pin being taken off, the chord a tab sounds already being on the plot, a play
 * control showing a stop. A tab's chord history asks its own question instead, being a record of
 * what the reader wrote rather than of what is heard.
 *
 * How a chord is written decides nothing here, so two spellings of one sound are one chord while
 * each keeps its own text. A chord of no notes is a chord, and is the same chord as another chord of
 * no notes, there being one set of no pitches. Text that will not read is the same chord as nothing,
 * itself included.
 */

/** Whether two chord representations name the same pitches. */
export function sameChord(one: string, other: string, concertPitchHz: number): boolean {
    const key = keyOfChordRepresentation(one, concertPitchHz);
    return key !== null && key === keyOfChordRepresentation(other, concertPitchHz);
}

/**
 * Whether two note expressions name the same note, against the pitch bare steps are counted from.
 *
 * The one-note case of the same rule, so `C4` and `261.625565Hz` are one note. Text naming anything
 * other than a single note is the same note as nothing, itself included.
 */
export function sameNote(
    one: string,
    other: string,
    referenceHz: number,
    concertPitchHz: number,
): boolean {
    const key = oneNoteKey(one, referenceHz, concertPitchHz);
    return key !== null && key === oneNoteKey(other, referenceHz, concertPitchHz);
}

const oneNoteKey = (
    note: string,
    referenceHz: number,
    concertPitchHz: number,
): string | null => {
    const { cents } = readNoteExpression(note, referenceHz, concertPitchHz);
    return cents === null ? null : writeHertz(centsToHz(cents, referenceHz));
};
