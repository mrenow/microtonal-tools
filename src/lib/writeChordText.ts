/**
 * How a pitch and a deviation are written wherever one is shown or handed back to the chord field.
 *
 * A frequency written here reads back as the same pitch, so a chord put into the field sounds where
 * it was heard.
 */

/** A number to six decimals at most, with no trailing zeros. */
const toSixDecimals = (value: number): string =>
    value.toFixed(6).replace(/0+$/, '').replace(/\.$/, '');

/** A pitch in hertz, to six decimals at most, with no trailing zeros and no signed zero. */
export function writeHertz(hz: number): string {
    const trimmed = toSixDecimals(hz);
    return trimmed === '-0' ? '0' : trimmed;
}

/**
 * How far one note of a chord written out in full stands from where its whole number puts it, in
 * cents carrying their own sign, and empty for a note standing exactly where its number puts it.
 */
export const writeOffsetCents = (cents: number): string =>
    cents === 0 ? '' : `${cents > 0 ? '+' : '-'}${toSixDecimals(Math.abs(cents))}`;

/** A pitch as a chord written out in full carries it, so a chord and its written form agree. */
export const hertzAsWritten = (hz: number): number => Number(writeHertz(hz));

/** Cents to one decimal, always carrying their sign. */
export const writeSignedCents = (cents: number): string =>
    `${cents >= 0 ? '+' : '−'}${Math.abs(cents).toFixed(1)}`;
