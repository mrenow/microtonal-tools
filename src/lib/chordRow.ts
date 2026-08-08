import { drawnRatioChord, drawnScaleChord, type DrawnChord } from './drawnChord';
import type { Candidate } from './findChordRatios';
import type { ScaleFit } from './scaleFit';

/**
 * How far a chord's notes land either side of the notes in the field.
 *
 * A note above the one it is matched against reads positive. Both ends are the same number for a
 * chord that misses every note by the same amount, and both are zero for one that misses none.
 */
export type DeviationRange = { lowest: number; highest: number };

/**
 * One answer as the results table lists it: the chord itself, and what the columns say about it.
 *
 * A column a chord has no answer for is null, so both kinds of answer are listed the same way.
 */
export type ChordRow = {
    chord: DrawnChord;
    /** Whether the chord is one played on the tab's scale rather than one of whole numbers. */
    playedOnTheScale: boolean;
    /** Euler's gradus of the chord's whole numbers, or null for a chord built from none. */
    complexity: number | null;
    /** Octaves up to the lowest overtone every note shares, or null for a chord built from none. */
    cycleOctaves: number | null;
    /** The largest prime the chord's whole numbers reach, or null for a chord built from none. */
    limit: number | null;
    /** How far the chord's notes land either side of the notes in the field. */
    deviation: DeviationRange;
};

export const ratioChordRow = (
    candidate: Candidate,
    noteCents: number[],
    referenceHz: number,
    concertPitchHz: number,
    standsOnYourNote: string | null,
): ChordRow => {
    const chord = drawnRatioChord(candidate, referenceHz, concertPitchHz, standsOnYourNote);
    return {
        chord,
        playedOnTheScale: false,
        complexity: candidate.complexity,
        cycleOctaves: candidate.cycleOctaves,
        limit: candidate.primeLimit,
        deviation: deviationOf(chord, noteCents),
    };
};

export const scaleChordRow = (
    fit: ScaleFit,
    referenceHz: number,
    concertPitchHz: number,
    baseNote: string,
): ChordRow => {
    const chord = drawnScaleChord(fit, referenceHz, concertPitchHz, baseNote);
    return {
        chord,
        playedOnTheScale: true,
        complexity: null,
        cycleOctaves: null,
        limit: null,
        // The realization's own residuals say what it missed, the notes themselves being what the
        // scale was fitted to.
        deviation: rangeOf(fit.residualsCents.map((missed) => -missed)),
    };
};

/**
 * How far the chord's notes land either side of the notes it is laid over.
 *
 * The two are paired by pitch, lowest against lowest, since a chord written with the note it stands
 * on first carries its own notes in that written order rather than in pitch order.
 */
const deviationOf = (chord: DrawnChord, noteCents: number[]): DeviationRange =>
    rangeOf(
        [...chord.centsPerNote]
            .sort((one, other) => one - other)
            .map((cents, note) => cents - noteCents[note]),
    );

const rangeOf = (missed: number[]): DeviationRange => ({
    lowest: Math.min(...missed),
    highest: Math.max(...missed),
});
