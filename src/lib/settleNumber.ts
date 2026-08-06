/**
 * Reads what was typed into a number field as the value it will keep.
 *
 * Returns the number written plainly, so `00032` settles as `32`, or null for anything the field
 * cannot keep — which puts back the value it held before.
 */
export const wholeNumberIn =
    (lowest: number, highest: number) =>
    (typed: string): string | null => {
        const trimmed = typed.trim();
        if (!/^[+-]?\d+$/.test(trimmed)) return null;

        const value = Number(trimmed);
        if (!Number.isFinite(value) || value < lowest || value > highest) return null;
        return String(value);
    };
