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
    'var(--series-7)',
    'var(--series-8)',
    'var(--series-9)',
    'var(--series-10)',
    'var(--series-11)',
    'var(--series-12)',
    'var(--series-13)',
    'var(--series-14)',
    'var(--series-15)',
    'var(--series-16)',
];

/** Colours a tab may be given, offered in the square under its name. */
export const TAB_COLORS = SERIES_COLORS.length;

/**
 * Chords that can share the plot, each drawn in a colour of its own.
 *
 * Held as its own number rather than counted off the colours, so the plot goes on holding the same
 * chords however many colours a tab may wear, and every project already written goes on reading.
 */
export const MAX_PINNED = 6;

export const seriesColor = (slot: number): string => SERIES_COLORS[slot % SERIES_COLORS.length];
