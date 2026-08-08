import { sameChord } from './canonicalChord';
import { frequenciesOfRepresentation } from './chordRepresentation';
import { noteFrequencies } from './chordPlayer';

/**
 * The marker a sounding chord carries while the chord field itself is what sounds.
 *
 * It points at the field rather than naming a chord, so a tab that sounded its own typed chord
 * sounds whatever that field holds when the reader next arrives. It is stored in a saved project and
 * is never a chord written out in full.
 */
export const YOUR_CHORD = 'your chord';

/**
 * What a chord sounding is called once no field and no pin holds it.
 *
 * Kept apart from every chord written out, as the chord field's own marker is, and never written
 * into a project, so text reaching a reader by any other route names no chord this app writes.
 */
export const CHORD_WITH_NO_WRITTEN_FORM = 'a chord with no written form';

/** How far apart two frequencies may be and still count as the same note. */
const SAME_NOTE_HZ = 0.01;

/** Whether two sets of frequencies would sound as the same chord. */
export function sameFrequencies(one: number[], other: number[]): boolean {
    const sorted = [...one].sort((a, b) => a - b);
    const against = [...other].sort((a, b) => a - b);
    return (
        sorted.length === against.length &&
        sorted.every((hz, index) => Math.abs(hz - against[index]) < SAME_NOTE_HZ)
    );
}

/**
 * Frequencies a chord representation sounds at.
 *
 * A chord written out in full sounds where it says it does, whatever the fields now hold. Only the
 * chord field's own marker is worked out from the notes in the field, and it sounds nothing while
 * that field holds no chord that reads.
 */
export function frequenciesOfChord(
    representation: string,
    noteCents: number[] | null,
    referenceHz: number | null,
    concertPitchHz: number,
): number[] | null {
    if (representation === YOUR_CHORD) {
        return noteCents && referenceHz !== null ? noteFrequencies(noteCents, referenceHz) : null;
    }
    return frequenciesOfRepresentation(representation, concertPitchHz);
}

/**
 * Whether two sounding chords stand for one thing: the same marker, or two chords naming the same
 * pitches.
 *
 * The chord a tab sounds may be a chord written out in full or a marker pointing at the chord field,
 * so sameness here covers both.
 */
export const sameSoundedChord = (one: string, other: string, concertPitchHz: number): boolean =>
    one === other || sameChord(one, other, concertPitchHz);
