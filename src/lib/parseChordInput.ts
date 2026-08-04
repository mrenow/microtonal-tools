export type ChordInputParse =
    | { notes: number[]; error: null }
    | { notes: null; error: string };

/**
 * Reads a comma- or space-separated list of cent values into ascending notes.
 *
 * Duplicate cent values collapse to one note, so the note count may be lower
 * than the number of values typed.
 */
export function parseChordInput(text: string): ChordInputParse {
    const fragments = text.split(/[,\s]+/).filter((fragment) => fragment.length > 0);

    if (fragments.length === 0) {
        return { notes: null, error: 'Type some cent values, e.g. 0, 386.3, 702' };
    }

    const values: number[] = [];
    for (const fragment of fragments) {
        const value = Number(fragment);
        if (!Number.isFinite(value)) {
            return { notes: null, error: `"${fragment}" is not a number` };
        }
        values.push(value);
    }

    const notes = [...new Set(values)].sort((a, b) => a - b);
    return { notes, error: null };
}
