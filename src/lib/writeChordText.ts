/**
 * How a pitch and a deviation are written wherever one is shown or handed back to the chord field.
 *
 * A frequency written here reads back as the same pitch, so a chord put into the field sounds where
 * it was heard.
 */

/** A pitch in hertz, to six decimals at most, with no trailing zeros and no signed zero. */
export function writeHertz(hz: number): string {
    const trimmed = hz.toFixed(6).replace(/0+$/, '').replace(/\.$/, '');
    return trimmed === '-0' ? '0' : trimmed;
}

/** A pitch as a chord written out in full carries it, so a chord and its written form agree. */
export const hertzAsWritten = (hz: number): number => Number(writeHertz(hz));

/** Cents to one decimal, always carrying their sign. */
export const writeSignedCents = (cents: number): string =>
    `${cents >= 0 ? '+' : '−'}${Math.abs(cents).toFixed(1)}`;
