import { frequenciesOfRepresentation, readChordRepresentation } from './chordRepresentation';
import { noteFrequencies } from './chordPlayer';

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
 * chord field's own stand-in is worked out from the notes in the field, and it sounds nothing while
 * that field holds no chord that reads.
 */
export function frequenciesOfChord(
    representation: string,
    noteCents: number[] | null,
    referenceHz: number | null,
): number[] | null {
    if (readChordRepresentation(representation).kind === 'yours') {
        return noteCents && referenceHz !== null ? noteFrequencies(noteCents, referenceHz) : null;
    }
    return frequenciesOfRepresentation(representation);
}
