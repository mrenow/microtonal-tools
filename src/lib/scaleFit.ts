import { centsToHz } from './cents';

/**
 * How a chord is played on a scale that divides the octave evenly.
 *
 * The scale is a grid of pitches standing on the reference pitch and repeating every octave, so a
 * step number is the same pitch every time and the chord does not slide to fit: each note takes the
 * step nearest it.
 */
export type ScaleFit = {
    /** One step per note, counted from the reference pitch, in the order the notes are given. */
    degrees: number[];
    divisions: number;
    /** Note cents minus the step's cents, signed, one per note. */
    residualsCents: number[];
    rmsCents: number;
    /** Frequencies the realization sounds at. */
    frequencies: number[];
    /** Whether every note lands on a step exactly. */
    exact: boolean;
};

const CENTS_PER_OCTAVE = 1200;

/** How near the halfway point between two steps counts as being on both. */
const A_TIE = 1e-6;

/** Realizations kept when several notes each sit between two steps at once. */
const MOST_REALIZATIONS = 8;

/**
 * The nearest realizations of a chord on a scale of evenly divided octaves.
 *
 * More than one comes back when a note sits halfway between two steps, since both are as near as
 * each other and the choice belongs to the reader. Empty when the scale has no divisions to speak
 * of, or when there are no notes to place.
 */
export function fitChordInScale(
    noteCents: number[],
    divisions: number,
    referenceHz: number,
): ScaleFit[] {
    if (!(divisions > 0) || !Number.isFinite(divisions) || noteCents.length === 0) return [];

    const step = CENTS_PER_OCTAVE / divisions;
    const perNote = noteCents.map((cents) => nearestSteps(cents / step));

    const chosen: number[][] = [[]];
    for (const steps of perNote) {
        const grown: number[][] = [];
        for (const so_far of chosen) {
            for (const degree of steps) {
                if (grown.length < MOST_REALIZATIONS) grown.push([...so_far, degree]);
            }
        }
        chosen.splice(0, chosen.length, ...grown);
    }

    return chosen.map((degrees) => {
        const residualsCents = degrees.map((degree, index) => noteCents[index] - degree * step);
        const squareSum = residualsCents.reduce((total, miss) => total + miss * miss, 0);
        return {
            degrees,
            divisions,
            residualsCents,
            rmsCents: Math.sqrt(squareSum / degrees.length),
            frequencies: degrees.map((degree) => centsToHz(degree * step, referenceHz)),
            exact: residualsCents.every((miss) => Math.abs(miss) < A_TIE),
        };
    });
}

/** The step nearest a position on the scale, or both when the position sits between two. */
function nearestSteps(position: number): number[] {
    const below = Math.floor(position);
    const into = position - below;
    if (Math.abs(into - 0.5) < A_TIE) return [below, below + 1];
    return [Math.round(position)];
}

/** Cents a step of a scale stands on, counted from the reference pitch. */
export const stepsToCents = (degree: number, divisions: number): number =>
    (degree * CENTS_PER_OCTAVE) / divisions;

/** A chord played on a scale, as its key states it. */
const SCALE_CHORD_KEY = /^(\d+(?:\.\d+)?)edo:(-?\d+(?:,-?\d+)*)$/;

/** The scale and steps a key names, or null for a key that names no chord on a scale. */
export function readScaleChordKey(
    key: string,
): { divisions: number; degrees: number[] } | null {
    const named = SCALE_CHORD_KEY.exec(key);
    if (!named) return null;

    const divisions = Number(named[1]);
    const degrees = named[2].split(',').map(Number);
    if (!(divisions > 0) || degrees.some((degree) => !Number.isFinite(degree))) return null;
    return { divisions, degrees };
}

/** A realization written as the chord field would take it back: `19@261.63Hz(0 6 11)`. */
export const scaleChordText = (fit: ScaleFit, referenceHz: number): string =>
    `${fit.divisions}@${trimmed(referenceHz)}Hz(${fit.degrees.join(' ')})`;

/** The steps a chord stands on, written as the chord field takes them: `0 6 11`. */
export const scaleSteps = (degrees: number[]): string => degrees.join(' ');

/** What a scale is called beside the steps of a chord played on it: `19-EDO`. */
export const scaleLabel = (divisions: number): string => `${divisions}-EDO`;

/** How a chord played on a scale reads in one line: `0 6 11 19-EDO`. */
export const scaleChordName = (divisions: number, degrees: number[]): string =>
    `${scaleSteps(degrees)} ${scaleLabel(divisions)}`;

/** The key a realization is known by, which no ratio chord can be mistaken for. */
export const scaleChordKey = (fit: ScaleFit): string =>
    `${fit.divisions}edo:${fit.degrees.join(',')}`;

const trimmed = (hz: number): string => hz.toFixed(6).replace(/0+$/, '').replace(/\.$/, '');
