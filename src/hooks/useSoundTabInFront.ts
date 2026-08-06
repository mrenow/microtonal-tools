import { useCallback, useRef } from 'react';
import { YOUR_CHORD } from '../lib/chordKey';
import { noteFrequencies } from '../lib/chordPlayer';
import { frequenciesOfChord } from '../lib/soundedChord';
import type { Player } from '../lib/usePlayer';
import { useActiveTab, useDispatch } from '../store/useStore';

/**
 * Sounds the chord the tab in front holds, and remembers it as the chord that tab sounds.
 *
 * A tab whose chord was never sounded, or whose chord no longer fits the notes, sounds the chord in
 * the field. A tab holding no chord falls silent, so a run through the tabs holds the silence that
 * tab stands for rather than carrying the chord before it.
 *
 * The returned call stays the same from render to render, so an effect may hold it without watching
 * everything it reads.
 */
export function useSoundTabInFront(
    notes: number[] | null,
    referenceHz: number | null,
    player: Player,
): () => void {
    const tab = useActiveTab();
    const dispatch = useDispatch();

    const held = useRef({ notes, referenceHz, player, tab });
    held.current = { notes, referenceHz, player, tab };

    return useCallback(() => {
        const now = held.current;
        if (!now.notes || now.referenceHz === null) {
            now.player.stop();
            return;
        }

        const wanted = now.tab.lastPlayed ?? YOUR_CHORD;
        const frequencies = frequenciesOfChord(wanted, now.notes, now.referenceHz);
        const chord = frequencies ? wanted : YOUR_CHORD;

        now.player.play(
            chord,
            frequencies ?? noteFrequencies(now.notes, now.referenceHz),
            now.tab.noteVolumes,
        );
        if (chord !== now.tab.lastPlayed) dispatch({ type: 'setLastPlayed', chord });
    }, [dispatch]);
}
