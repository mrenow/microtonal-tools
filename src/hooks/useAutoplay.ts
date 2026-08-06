import { useCallback, useEffect, useRef, useState } from 'react';
import { beatsOf } from '../lib/beats';
import type { Player } from '../lib/usePlayer';
import { useAppState, useDispatch } from '../store/useStore';

export type Autoplay = {
    /** True while the picked-out tabs are playing in turn. */
    running: boolean;
    /** Plays the picked-out tabs in turn from the first, or stops what is playing. */
    toggle: () => void;
    /** Plays them again from the first, whether or not they were already playing. */
    fromTheStart: () => void;
    /** Stops the walk through the tabs and silences what it was sounding. */
    stop: () => void;
    /** Stops the walk through the tabs, leaving whatever is sounding to sound. */
    interrupt: () => void;
};

const SECONDS_PER_MINUTE = 60;

/**
 * Plays the picked-out tabs in turn, each held for the beats it carries, and stops after the last.
 *
 * The tab in front follows what is heard, so the page shows the chord that is sounding. Each tab
 * sounds the chord it sounds on arrival, whether or not arriving sounds a chord by hand.
 */
export function useAutoplay(soundTabInFront: () => void, player: Player): Autoplay {
    const { tabs, selectedTabIds, activeTabId, beatsPerMinute } = useAppState();
    const dispatch = useDispatch();
    const [running, setRunning] = useState(false);

    // Each run is counted so starting again from the first tab is a change even when the first tab
    // is the one already in front.
    const [run, setRun] = useState(0);

    // Read through a ref so the timer watches what is playing and which tab is in front, and is not
    // restarted by every keystroke in the chord field.
    const held = useRef({ tabs, selectedTabIds, beatsPerMinute, soundTabInFront, player });
    held.current = { tabs, selectedTabIds, beatsPerMinute, soundTabInFront, player };

    useEffect(() => {
        if (!running) return;

        const now = held.current;
        now.soundTabInFront();

        const inFront = now.tabs.find((tab) => tab.id === activeTabId);
        if (!inFront) return;

        const hold = (beatsOf(inFront.beats) * SECONDS_PER_MINUTE * 1000) / now.beatsPerMinute;
        const timer = setTimeout(() => {
            const order = held.current.tabs.filter((tab) =>
                held.current.selectedTabIds.includes(tab.id),
            );
            const next = order[order.findIndex((tab) => tab.id === activeTabId) + 1];
            if (next) {
                dispatch({ type: 'visitTab', id: next.id });
                return;
            }
            setRunning(false);
            held.current.player.stop();
        }, hold);

        return () => clearTimeout(timer);
    }, [running, run, activeTabId, dispatch]);

    const interrupt = useCallback(() => setRunning(false), []);

    const stop = useCallback(() => {
        setRunning(false);
        player.stop();
    }, [player]);

    const fromTheStart = useCallback(() => {
        const first = tabs.find((tab) => selectedTabIds.includes(tab.id));
        if (!first) return;
        dispatch({ type: 'visitTab', id: first.id });
        setRun((counted) => counted + 1);
        setRunning(true);
    }, [tabs, selectedTabIds, dispatch]);

    const toggle = useCallback(() => {
        if (running) {
            stop();
            return;
        }
        fromTheStart();
    }, [running, stop, fromTheStart]);

    return { running, toggle, fromTheStart, stop, interrupt };
}
