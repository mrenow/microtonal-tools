import { useEffect, useRef } from 'react';
import { YOUR_CHORD } from '../lib/chordKey';
import { noteFrequencies } from '../lib/chordPlayer';
import { frequenciesOfChord } from '../lib/soundedChord';
import type { Player } from '../lib/usePlayer';
import { useActiveTab, useAppState, useDispatch } from '../store/context';

/**
 * Sounds a tab's own chord as the reader arrives at it, while that setting is on.
 *
 * Arriving is the only trigger: editing the chord you arrived at does not play it again. A tab whose
 * chord was never sounded, or whose chord no longer fits the notes, sounds the chord in the field.
 */
export function useArrivalSound(notes: number[] | null, referenceHz: number | null, player: Player) {
    const state = useAppState();
    const tab = useActiveTab();
    const dispatch = useDispatch();

    // Read through a ref so the effect watches which tab is in front and nothing else.
    const onArrival = useRef({ notes, referenceHz, player, state, tab });
    onArrival.current = { notes, referenceHz, player, state, tab };

    const tabPlayedFrom = useRef(state.activeTabId);
    useEffect(() => {
        if (tabPlayedFrom.current === state.activeTabId) return;
        tabPlayedFrom.current = state.activeTabId;

        const arrived = onArrival.current;
        const { notes: arrivedNotes, referenceHz: arrivedHz } = arrived;
        if (!arrived.state.playOnTabChange || !arrivedNotes || arrivedHz === null) return;

        const wanted = arrived.tab.lastPlayed ?? YOUR_CHORD;
        const frequencies = frequenciesOfChord(wanted, arrivedNotes, arrivedHz);
        const chord = frequencies ? wanted : YOUR_CHORD;

        arrived.player.play(chord, frequencies ?? noteFrequencies(arrivedNotes, arrivedHz));
        if (chord !== arrived.tab.lastPlayed) {
            dispatch({ type: 'patchActiveTab', patch: { lastPlayed: chord } });
        }
    }, [state.activeTabId, dispatch]);
}
