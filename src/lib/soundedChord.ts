import { centsToHz } from './cents';
import { chordFrequencies, noteFrequencies, YOUR_CHORD } from './chordPlayer';
import { fitRatioChord } from './findChordRatios';

/** A chord played on a scale, known by its divisions and the steps it stands on. */
const SCALE_CHORD = /^(\d+(?:\.\d+)?)edo:(-?\d+(?:,-?\d+)*)$/;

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

/** Integers a ratio chord's key names, empty when the key names no ratio chord. */
export function integersOf(chord: string): number[] {
    const integers = chord.split(':').map(Number);
    return integers.every((integer) => Number.isInteger(integer) && integer > 0) ? integers : [];
}

/**
 * Frequencies a chord sounds at, whether it is the typed chord or a ratio chord named by its key.
 *
 * Null when the key names a ratio chord that cannot be laid over these notes, which is any chord
 * carrying a different count of integers.
 */
export function frequenciesOfChord(
    chord: string,
    noteCents: number[],
    referenceHz: number,
): number[] | null {
    if (chord === YOUR_CHORD) return noteFrequencies(noteCents, referenceHz);

    const scale = SCALE_CHORD.exec(chord);
    if (scale) {
        const divisions = Number(scale[1]);
        const degrees = scale[2].split(',').map(Number);
        if (!(divisions > 0) || degrees.some((degree) => !Number.isFinite(degree))) return null;
        return degrees.map((degree) => centsToHz((degree * 1200) / divisions, referenceHz));
    }

    const integers = integersOf(chord);
    if (integers.length === 0) return null;

    const candidate = fitRatioChord(noteCents, integers, referenceHz);
    return candidate && chordFrequencies(candidate);
}
