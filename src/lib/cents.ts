/**
 * Cents and frequency conversions, generalised to arbitrary equaves.
 *
 * Lifted from the xenpaper `mosc` package.
 */

export const centsToRatio = (cents: number, octave: number = 0): number =>
    octaveDivisionToRatio(cents, 1200, 2, octave);

export const octaveDivisionToRatio = (steps: number, stepsInOctave: number, octaveSize: number, octave: number = 0): number =>
    Math.pow(octaveSize, (steps + (octave * stepsInOctave)) / stepsInOctave);

export const ratioToCents = (ratio: number, octave: number = 0): number =>
    ratioToOctaveDivision(ratio, 1200, 2, octave);

export const ratioToOctaveDivision = (ratio: number, stepsInOctave: number, octaveSize: number, octave: number = 0): number =>
    (Math.log(ratio) / Math.log(octaveSize) * stepsInOctave) - (octave * stepsInOctave);

/** Frequency of a pitch given in cents above the reference pitch. */
export const centsToHz = (cents: number, referenceHz: number): number =>
    referenceHz * centsToRatio(cents);
