/**
 * Reads what was typed into a number field that takes a fraction of a unit, as the value it will
 * keep.
 *
 * Returns the number written plainly, so `+3.50` settles as `3.5`, or null for anything the field
 * cannot keep — which puts back the value it held before. A number finer than the decimals the
 * field offers is one it cannot keep, rather than one it rounds.
 */
export const numberIn =
    (lowest: number, highest: number, decimals: number) =>
    (typed: string): string | null => {
        const trimmed = typed.trim();
        if (!/^[+-]?\d+(\.\d+)?$/.test(trimmed)) return null;

        const value = Number(trimmed);
        if (!Number.isFinite(value) || value < lowest || value > highest) return null;

        const inSteps = value * 10 ** decimals;
        if (Math.abs(inSteps - Math.round(inSteps)) > 1e-9) return null;
        return String(value);
    };
