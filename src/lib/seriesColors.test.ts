import { describe, expect, it } from 'vitest';
import { MAX_PINNED, TAB_COLORS, seriesColor } from './seriesColors';

describe('the colours a tab may wear', () => {
    it('offers sixteen', () => {
        expect(TAB_COLORS).toBe(16);
    });

    it('names a colour of its own for each', () => {
        const named = Array.from({ length: TAB_COLORS }, (_unused, slot) => seriesColor(slot));
        expect(new Set(named).size).toBe(TAB_COLORS);
    });

    it('wraps round for a slot past the last colour', () => {
        expect(seriesColor(TAB_COLORS)).toBe(seriesColor(0));
        expect(seriesColor(TAB_COLORS + 3)).toBe(seriesColor(3));
    });
});

describe('the chords the plot holds', () => {
    it('holds six', () => {
        expect(MAX_PINNED).toBe(6);
    });

    it('holds six however many colours a tab may wear', () => {
        expect(MAX_PINNED).toBeLessThan(TAB_COLORS);
    });
});
