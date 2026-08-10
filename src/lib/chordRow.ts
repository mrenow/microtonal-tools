import {
    drawnChordOfRepresentation,
    drawnRatioChord,
    drawnScaleChord,
    type DrawnChord,
} from './drawnChord';
import type { Candidate } from './findChordRatios';
import type { NearestGridChord } from './nearestGridChord';
import type { ScaleFit } from './scaleFit';

/**
 * How far a chord's notes land either side of the notes in the field.
 *
 * A note above the one it is matched against reads positive. Both ends are the same number for a
 * chord that misses every note by the same amount, and both are zero for one that misses none.
 */
export type DeviationRange = { lowest: number; highest: number };

/**
 * Where a listed chord came from, the three the search did not find standing above the ones it did.
 *
 * A chord of whole numbers is the one kind the search finds; the other three are built for the chord
 * in the field, so they have no whole numbers to be read by and are not ranked against anything.
 */
export type RowKind = 'nearestSemitone' | 'nearestQuarterTone' | 'onTheTabsScale' | 'ratio';

/** Which grid a chord of named pitches was taken from. */
export type NearestGridKind = 'nearestSemitone' | 'nearestQuarterTone';

/**
 * What stands at the head of the results table, above every ratio chord.
 *
 * The counts are of the rows listed rather than of what was asked for, a chord already named by a row
 * above it being left out.
 */
export type HeadOfTheTable = {
    nearestSemitoneChord: boolean;
    nearestQuarterToneChord: boolean;
    scaleChords: number;
};

/** How many rows stand at the head of the results table. */
export const rowsAtTheHead = (head: HeadOfTheTable): number =>
    (head.nearestSemitoneChord ? 1 : 0) + (head.nearestQuarterToneChord ? 1 : 0) + head.scaleChords;

/**
 * One answer as the results table lists it: the chord itself, and what the columns say about it.
 *
 * A column a chord has no answer for is null, so every kind of answer is listed the same way.
 */
export type ChordRow = {
    chord: DrawnChord;
    kind: RowKind;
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
        kind: 'ratio',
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
        kind: 'onTheTabsScale',
        complexity: null,
        cycleOctaves: null,
        limit: null,
        // The realization's own residuals say what it missed, the notes themselves being what the
        // scale was fitted to.
        deviation: rangeOf(fit.residualsCents.map((missed) => -missed)),
    };
};

/**
 * A chord of the named pitches nearest the chord in the field, as the table lists it, or null for a
 * chord whose own written form names no chord.
 *
 * How far it misses is taken from the names against the notes they were made from, one per note,
 * rather than from the chord it comes to: two notes taking one name are one pitch once the chord is
 * drawn, and both of them are still misses.
 */
export const nearestGridChordRow = (
    nearest: NearestGridChord,
    kind: NearestGridKind,
    referenceHz: number,
    concertPitchHz: number,
): ChordRow | null => {
    const chord = drawnChordOfRepresentation(nearest.representation, referenceHz, concertPitchHz);
    return (
        chord && {
            chord,
            kind,
            complexity: null,
            cycleOctaves: null,
            limit: null,
            deviation: rangeOf(nearest.missedCents),
        }
    );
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
