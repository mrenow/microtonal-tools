import { centsToHz } from './cents';
import { readChordKey } from './chordKey';
import { noteFrequencies } from './chordPlayer';
import { drawnChordOfKey } from './drawnChord';
import { stepsToCents } from './scaleFit';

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
 * Frequencies a chord sounds at, whichever kind of chord its key names.
 *
 * A chord on a scale sounds where the scale puts it, however many notes are in the field. A ratio
 * chord slides to meet the notes, so it is null when the field carries a different count of them.
 */
export function frequenciesOfChord(
    chord: string,
    noteCents: number[],
    referenceHz: number,
): number[] | null {
    const named = readChordKey(chord);

    if (named.kind === 'yours') return noteFrequencies(noteCents, referenceHz);

    if (named.kind === 'scale') {
        return named.degrees.map((degree) =>
            centsToHz(stepsToCents(degree, named.divisions), referenceHz),
        );
    }

    return drawnChordOfKey(chord, noteCents, referenceHz)?.frequencies ?? null;
}
