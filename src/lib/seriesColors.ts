/**
 * Colours handed out in fixed order, to a chord by its place on the plot and to a tab by its own slot.
 *
 * A slot keeps its colour while it is held, so a colour goes on meaning the same chord or the same
 * tab for as long as that one is on screen.
 */
const SERIES_COLORS = [
    'var(--series-1)',
    'var(--series-2)',
    'var(--series-3)',
    'var(--series-4)',
    'var(--series-5)',
    'var(--series-6)',
];

/** Chords that can share the plot before colours would need reusing. */
export const MAX_PINNED = SERIES_COLORS.length;

export const seriesColor = (slot: number): string => SERIES_COLORS[slot % SERIES_COLORS.length];
