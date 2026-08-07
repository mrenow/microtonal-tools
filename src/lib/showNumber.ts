/**
 * How every number the page shows is written, to the decimals the reader has set.
 *
 * One writer for the whole page, so a frequency, a deviation, and a fade all agree on how much of a
 * number is worth reading. What is written back into the chord field is not shown but handed over,
 * and keeps its own full precision.
 */
export type ShowNumber = {
    /** A number as it reads on its own. */
    plain: (value: number) => string;
    /** A number that means a distance from somewhere, so it always carries its sign. */
    signed: (value: number) => string;
};

export const showingTo = (decimals: number): ShowNumber => ({
    // A value that rounds away to nothing reads as nothing, rather than as a signed zero.
    plain: (value) => value.toFixed(decimals).replace(/^-(0(?:\.0+)?)$/, '$1'),
    signed: (value) => `${value >= 0 ? '+' : '−'}${Math.abs(value).toFixed(decimals)}`,
});
