/**
 * Colours for pinned ratio chords, handed out in fixed order.
 *
 * Assignment follows a chord's pin order and never shifts when another chord is
 * unpinned, so a colour keeps meaning the same chord for as long as it is on screen.
 */
const LANE_COLORS = [
    'var(--series-1)',
    'var(--series-2)',
    'var(--series-3)',
    'var(--series-4)',
    'var(--series-5)',
    'var(--series-6)',
];

/** Ratio chords that can share the plot before colours would need reusing. */
export const MAX_PINNED = LANE_COLORS.length;

export const laneColor = (slot: number): string => LANE_COLORS[slot % LANE_COLORS.length];
