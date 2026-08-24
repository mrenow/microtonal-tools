import { useCallback, useRef } from 'react';
import { frequenciesOfChord, YOUR_CHORD } from '../lib/soundedChord';
import type { Player } from '../lib/usePlayer';
import { useActiveTab, useAppState } from '../store/useStore';
import type { StartChord, WayOfPlaying } from './useStartChord';

/**
 * Sounds the chord the tab in front holds.
 *
 * A chord written out in full sounds as it was heard, whatever the fields now hold, so a tab whose
 * chord field is empty still sounds one. A tab that sounded its own typed chord sounds whatever the
 * field now holds, and falls silent while the field holds no chord that reads, so a run through the
 * tabs holds the silence that tab stands for rather than carrying the chord before it. How the chord
 * takes over from whatever was sounding is the tab's own to say.
 *
 * The caller says which way the chord is being played, since the same call sounds a tab both while
 * the tabs play in turn and on the reader arriving at one.
 *
 * The returned call stays the same from render to render, so an effect may hold it without watching
 * everything it reads.
 */
export function useSoundTabInFront(
    notes: number[] | null,
    referenceHz: number | null,
    player: Player,
    startChord: StartChord,
): (playing: WayOfPlaying) => void {
    const tab = useActiveTab();
    const { concertPitchHz } = useAppState();

    const held = useRef({ notes, referenceHz, player, tab, startChord, concertPitchHz });
    held.current = { notes, referenceHz, player, tab, startChord, concertPitchHz };

    return useCallback((playing: WayOfPlaying) => {
        const now = held.current;
        const wanted = now.tab.lastPlayed ?? YOUR_CHORD;
        const frequencies = frequenciesOfChord(
            wanted,
            now.notes,
            now.referenceHz,
            now.concertPitchHz,
        );

        if (!frequencies) {
            now.player.stop();
            return;
        }
        now.startChord.start(wanted, frequencies, playing);
    }, []);
}
