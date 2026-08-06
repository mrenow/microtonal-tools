/**
 * A chord written the one way it is kept and shown, whatever way it was typed.
 *
 * Terms are parted by single spaces: the commas a reader types are theirs to type, and are not
 * carried into what is recorded or read back to them. What the field holds while they work is left
 * as they wrote it.
 */
export const canonicalChordText = (typed: string): string =>
    typed
        .replace(/[,\s]+/g, ' ')
        .replace(/\(\s+/g, '(')
        .replace(/\s+\)/g, ')')
        .trim();
