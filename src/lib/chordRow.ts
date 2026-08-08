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
    /** How far the chord misses the notes in the field overall. */
    rmsCents: number;
    /** The prime factors of the chord's whole numbers added up, or null for a chord built from none. */
    complexity: number | null;
    /** The largest prime the chord's whole numbers reach, or null for a chord built from none. */
    limit: number | null;
    /** How far the chord's notes land either side of the notes in the field. */
    deviation: DeviationRange;
};

export const ratioChordRow = (
    candidate: Candidate,
    noteCents: number[],
    referenceHz: number,
): ChordRow => {
    const chord = drawnRatioChord(candidate, referenceHz);
    return {
        chord,
        playedOnTheScale: false,
        rmsCents: candidate.rmsCents,
        complexity: candidate.complexity,
        limit: candidate.primeLimit,
        deviation: deviationOf(chord, noteCents),
    };
};

export const scaleChordRow = (fit: ScaleFit, referenceHz: number, baseNote: string): ChordRow => {
    const chord = drawnScaleChord(fit, referenceHz, baseNote);
    return {
        chord,
        playedOnTheScale: true,
        rmsCents: fit.rmsCents,
        complexity: null,
        limit: null,
        // The realization's own residuals say what it missed, the notes themselves being what the
        // scale was fitted to.
        deviation: rangeOf(fit.residualsCents.map((missed) => -missed)),
    };
};

/** How far the chord's notes land either side of the notes it is laid over. */
const deviationOf = (chord: DrawnChord, noteCents: number[]): DeviationRange =>
    rangeOf(chord.centsPerNote.map((cents, note) => cents - noteCents[note]));

const rangeOf = (missed: number[]): DeviationRange => ({
    lowest: Math.min(...missed),
    highest: Math.max(...missed),
});

/** How far a chord misses at its worst, whichever side that is, for ranking one row against another. */
export const worstDeviation = ({ lowest, highest }: DeviationRange): number =>
    Math.max(Math.abs(lowest), Math.abs(highest));
