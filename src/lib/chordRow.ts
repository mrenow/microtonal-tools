import { candidateChordText } from './candidateChordText';
import { drawnRatioChord, drawnScaleChord, type DrawnChord } from './drawnChord';
import type { Candidate } from './findChordRatios';
import { scaleChordText, type ScaleFit } from './scaleFit';

/**
 * One answer as the results table lists it: the chord itself, and what the columns say about it.
 *
 * A column a chord has no answer for is null, so both kinds of answer are listed the same way.
 */
export type ChordRow = {
    chord: DrawnChord;
    /** Cents the chord slid to meet the notes, or null for a chord standing where its scale puts it. */
    offsetCents: number | null;
    /** The largest whole number the chord is built from, or null for a chord built from none. */
    largestInteger: number | null;
    /** Pitch the chord is counted from. */
    fundamentalHz: number;
    /** The chord written as the chord field takes it back. */
    fieldText: string;
};

/** A ratio chord as the table lists it. */
export const ratioChordRow = (candidate: Candidate, noteCents: number[]): ChordRow => ({
    chord: drawnRatioChord(candidate, noteCents),
    offsetCents: candidate.offsetCents,
    largestInteger: candidate.largestInteger,
    fundamentalHz: candidate.fundamentalHz,
    fieldText: candidateChordText(candidate),
});

/** A chord played on a scale as the table lists it. */
export const scaleChordRow = (fit: ScaleFit, referenceHz: number): ChordRow => ({
    chord: drawnScaleChord(fit),
    offsetCents: null,
    largestInteger: null,
    fundamentalHz: fit.frequencies[0],
    fieldText: scaleChordText(fit, referenceHz),
});
