import { canonicalBeats } from '../lib/beats';
import { numberIn } from '../lib/numberIn';
import { wholeNumberIn } from '../lib/wholeNumberIn';
import type { Action, FieldName } from './rememberedState';

type FieldEntry = {
    /** Reads what was typed as the value the field will keep, or null for one it will not. */
    readTyped?: (typed: string) => string | null;
    /** The change the field makes on keeping what was typed. */
    keptBy: (kept: string) => Action;
    /** The span a number field offers and will keep within. */
    range?: { lowest: number; highest: number };
};

const LOWEST_NUMBERS = { lowest: 1, highest: 512 };
const DIVISIONS = { lowest: 1, highest: 1200 };
const TOLERANCE = { lowest: 0, highest: 100 };

/** How far the chord may be bent either way, and how fine the bend is set. */
export const BEND = { lowest: -10, highest: 10 };
export const BEND_DECIMALS = 1;

/**
 * How each field reads what was typed, and the change it makes on keeping it.
 *
 * One place for both, so that pressing Enter and leaving the tab mid-entry cannot come to different
 * things: leaving makes the very change the field itself would have made.
 */
export const FIELD_ENTRIES: Record<FieldName, FieldEntry> = {
    chord: {
        keptBy: (chordText) => ({ type: 'setChordText', chordText }),
    },
    referencePitch: {
        keptBy: (referenceText) => ({ type: 'setReferenceText', referenceText }),
    },
    beats: {
        readTyped: canonicalBeats,
        keptBy: (beats) => ({ type: 'setBeats', beats }),
    },
    bend: {
        readTyped: numberIn(BEND.lowest, BEND.highest, BEND_DECIMALS),
        keptBy: (kept) => ({ type: 'setBendCents', bendCents: Number(kept) }),
        range: BEND,
    },
    lowestNumberLimit: {
        readTyped: wholeNumberIn(LOWEST_NUMBERS.lowest, LOWEST_NUMBERS.highest),
        keptBy: (kept) => ({ type: 'setLowestNumberLimit', lowestNumberLimit: Number(kept) }),
        range: LOWEST_NUMBERS,
    },
    divisions: {
        readTyped: wholeNumberIn(DIVISIONS.lowest, DIVISIONS.highest),
        keptBy: (kept) => ({ type: 'setDivisions', divisions: Number(kept) }),
        range: DIVISIONS,
    },
    toleranceCents: {
        readTyped: wholeNumberIn(TOLERANCE.lowest, TOLERANCE.highest),
        keptBy: (kept) => ({ type: 'setToleranceCents', toleranceCents: Number(kept) }),
        range: TOLERANCE,
    },
};

/**
 * Whether a number is one this field would keep, for a value arriving from a saved project.
 *
 * A field the reader types into keeps only what it will keep; a project holding anything else was
 * written by no release of this app.
 */
export const wouldKeep = (field: FieldName, value: number): boolean => {
    const { readTyped } = FIELD_ENTRIES[field];
    return readTyped ? readTyped(String(value)) !== null : true;
};

/**
 * The changes by which a field is finished with, after which nothing stands half typed in it.
 *
 * A chord put back into the fields is among them: it lands a chord in the chord field without being
 * that field's own change, so a chord standing half typed has been answered and is cleared.
 */
export const FINISHES_A_FIELD: ReadonlySet<Action['type']> = new Set<Action['type']>([
    ...Object.values(FIELD_ENTRIES).map((field) => field.keptBy('').type),
    'putChordInFields',
]);
