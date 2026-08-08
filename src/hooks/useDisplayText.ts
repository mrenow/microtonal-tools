import { useMemo } from 'react';
import { showingChordsTo, type ShowChord } from '../lib/displayText';
import { useAppState } from '../store/useStore';

/**
 * How this page draws a chord and a note that are written down, to the decimals the reader has set.
 *
 * The pitch bare steps are counted from is given at each call rather than bound here, that pitch
 * belonging to a tab while the decimals belong to the page.
 */
export function useDisplayText(): ShowChord {
    const { decimals, concertPitchHz } = useAppState();
    return useMemo(() => showingChordsTo(decimals, concertPitchHz), [decimals, concertPitchHz]);
}
