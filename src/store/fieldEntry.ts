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

/**
 * The span the highest-limit box offers.
 *
 * Two is the smallest limit that finds anything at all, a chord of octaves; the ceiling matches the
 * lowest number limit's, and is not the same as no limit, results reaching past it at the widest
 * settings.
 */
export const LIMIT_AT_MOST = { lowest: 2, highest: 512 };

/** What an empty highest-limit box holds, that box being empty exactly while no limit is set. */
export const NO_LIMIT_AT_MOST = '';

/** What an empty divisions box holds, that box being empty exactly while the tab has no scale. */
export const NO_DIVISIONS = '';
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
    limitAtMost: {
        // The one field where nothing typed is a setting of its own rather than an entry it cannot
        // keep: an empty box turns no chord away for its limit.
        readTyped: (typed) =>
            typed.trim() === NO_LIMIT_AT_MOST
                ? NO_LIMIT_AT_MOST
                : wholeNumberIn(LIMIT_AT_MOST.lowest, LIMIT_AT_MOST.highest)(typed),
        keptBy: (kept) => ({
            type: 'setLimitAtMost',
            limitAtMost: kept === NO_LIMIT_AT_MOST ? null : Number(kept),
        }),
        range: LIMIT_AT_MOST,
    },
    ratioSearch: {
        // Everything typed is kept, as the chord field keeps it: text naming no ratio is said to be
        // no ratio rather than being taken away from the reader.
        keptBy: (ratioSearchText) => ({ type: 'setRatioSearchText', ratioSearchText }),
    },
    divisions: {
        // Nothing typed is a setting of its own rather than an entry the box cannot keep: an empty
        // box offers no chord on a scale.
        readTyped: (typed) =>
            typed.trim() === NO_DIVISIONS
                ? NO_DIVISIONS
                : wholeNumberIn(DIVISIONS.lowest, DIVISIONS.highest)(typed),
        keptBy: (kept) => ({
            type: 'setDivisions',
            divisions: kept === NO_DIVISIONS ? null : Number(kept),
        }),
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
