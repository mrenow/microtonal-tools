/**
 * Cents and frequency conversions.
 *
 * Lifted from the xenpaper `mosc` package, narrowed to the octave.
 */

/** Cents an octave spans. */
export const CENTS_PER_OCTAVE = 1200;

/** Cents one step spans on a scale that divides the octave evenly. */
export const centsPerStep = (divisions: number): number => CENTS_PER_OCTAVE / divisions;

/** How much higher a pitch sits than the one it is measured from, as a multiple of it. */
export const centsToRatio = (cents: number): number => Math.pow(2, cents / CENTS_PER_OCTAVE);

/** Cents between two pitches, given how many times higher one sits than the other. */
export const ratioToCents = (ratio: number): number =>
    (Math.log(ratio) / Math.LN2) * CENTS_PER_OCTAVE;

/** Frequency of a pitch given in cents above the reference pitch. */
export const centsToHz = (cents: number, referenceHz: number): number =>
    referenceHz * centsToRatio(cents);
