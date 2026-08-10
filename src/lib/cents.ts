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

/** The lowest pitch this app can work in, in hertz. */
export const LOWEST_USABLE_HZ = 1e-3;

/** The highest pitch this app can work in, in hertz. */
export const HIGHEST_USABLE_HZ = 1e6;

/**
 * Slack on either end of that span, in parts of the frequency, so a pitch written as one of the ends
 * still stands inside it after the rounding of a trip through cents.
 */
const A_HAIR = 1e-9;

/**
 * Whether a frequency stands inside the span of pitches this app can work in.
 *
 * A frequency that is not a number at all stands outside it, so everything downstream is handed a
 * pitch it can be worked out from.
 */
export const isAUsableFrequency = (hz: number): boolean =>
    hz >= LOWEST_USABLE_HZ * (1 - A_HAIR) && hz <= HIGHEST_USABLE_HZ * (1 + A_HAIR);

/** The widest two pitches inside that span can stand apart, in cents. */
export const WIDEST_USABLE_CENTS = ratioToCents(HIGHEST_USABLE_HZ / LOWEST_USABLE_HZ);
