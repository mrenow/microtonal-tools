import { canonicalBeats } from '../lib/beats';
import { wholeNumberIn } from '../lib/wholeNumberIn';
import type { ChordTab, FieldName } from './rememberedState';

/** The range each number field will keep, which is also the range its control offers. */
export const FEWEST_INTEGERS = 1;
export const MOST_INTEGERS = 512;
export const FEWEST_DIVISIONS = 1;
export const MOST_DIVISIONS = 1200;
export const NO_TOLERANCE = 0;
export const WIDEST_TOLERANCE = 100;

type DraftedField = {
    /** Reads what was typed as the value the field will keep, or null for one it will not. */
    readTyped?: (typed: string) => string | null;
    /** What keeping that value changes about the tab. */
    keeping: (kept: string) => Partial<ChordTab>;
};

/**
 * How each field reads what was typed, and what keeping it changes about the tab.
 *
 * One place for both, so that a control reading an entry and a tab move keeping one agree on what
 * an entry comes to.
 */
export const DRAFTED_FIELDS: Record<FieldName, DraftedField> = {
    chord: { keeping: (chordText) => ({ chordText }) },
    referencePitch: { keeping: (referenceText) => ({ referenceText }) },
    beats: { readTyped: canonicalBeats, keeping: (beats) => ({ beats }) },
    integerLimit: {
        readTyped: wholeNumberIn(FEWEST_INTEGERS, MOST_INTEGERS),
        keeping: (kept) => ({ integerLimit: Number(kept) }),
    },
    divisions: {
        readTyped: wholeNumberIn(FEWEST_DIVISIONS, MOST_DIVISIONS),
        keeping: (kept) => ({ divisions: Number(kept) }),
    },
    toleranceCents: {
        readTyped: wholeNumberIn(NO_TOLERANCE, WIDEST_TOLERANCE),
        keeping: (kept) => ({ toleranceCents: Number(kept) }),
    },
};
