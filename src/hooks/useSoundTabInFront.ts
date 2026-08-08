import { useCallback, useRef } from 'react';
import { YOUR_CHORD } from '../lib/chordRepresentation';
import { frequenciesOfChord } from '../lib/soundedChord';
import type { Player } from '../lib/usePlayer';
import { loudnessOf } from '../store/rememberedState';
import { useActiveTab } from '../store/useStore';

/**
 * Sounds the chord the tab in front holds.
 *
 * A chord written out in full sounds as it was heard, whatever the fields now hold, so a tab whose
 * chord field is empty still sounds one. A tab that sounded its own typed chord sounds whatever the
 * field now holds, and falls silent while the field holds no chord that reads, so a run through the
 * tabs holds the silence that tab stands for rather than carrying the chord before it.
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

    const held = useRef({ notes, referenceHz, player, tab });
    held.current = { notes, referenceHz, player, tab };

    return useCallback(() => {
        const now = held.current;
        const wanted = now.tab.lastPlayed ?? YOUR_CHORD;
        const frequencies = frequenciesOfChord(wanted, now.notes, now.referenceHz);

        if (!frequencies) {
            now.player.stop();
            return;
        }
        now.player.play(wanted, frequencies, loudnessOf(now.tab));
    }, []);
}
