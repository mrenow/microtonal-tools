import { useCallback, useEffect, useRef, useState } from 'react';
import { beatsOf, holdMilliseconds } from '../lib/beats';
import type { Player } from '../lib/usePlayer';
import type { ChordTab, TabId } from '../store/rememberedState';
import { useAppState, useDispatch } from '../store/useStore';
import type { WayOfPlaying } from './useStartChord';

export type Autoplay = {
    /** True while the picked-out tabs are playing in turn. */
    running: boolean;
    /** Plays the tabs in turn from the tab in front, or stops what is playing. */
    toggle: () => void;
    /** Plays them from the first tab, whether or not they were already playing. */
    fromTheStart: () => void;
    /** Stops the walk through the tabs and silences what it was sounding. */
    stop: () => void;
    /** Stops the walk through the tabs, leaving whatever is sounding to sound. */
    interrupt: () => void;
};

/**
 * The tabs one run covers: those picked out, or every one of them while only one is picked out, and
 * of those only the tabs held for more than no beats.
 */
const tabsToWalk = (tabs: ChordTab[], selectedTabIds: TabId[]): ChordTab[] => {
    const pickedOut =
        selectedTabIds.length > 1 ? tabs.filter((tab) => selectedTabIds.includes(tab.id)) : tabs;
    return pickedOut.filter((tab) => beatsOf(tab.beats) > 0);
};

/**
 * Plays the tabs in turn, each held for the beats it carries, and stops after the last.
 *
 * Picking out several tabs narrows the walk to those; with one tab picked out the walk covers every
 * tab, since moving to a tab picks out that tab alone and the reader asking to play has asked to
 * hear the progression rather than the one chord in front of them.
 *
 * A tab held for no beats is left out of the run, so it is neither brought to the front nor sounded
 * by one, and a run with no tab left to cover plays nothing.
 *
 * A run begins at the tab in front, so pressing play picks the progression up where the reader is
 * standing; starting from the first tab is asked for on its own.
 *
 * The tab in front follows what is heard, so the page shows the chord that is sounding. Each tab
 * sounds the chord it sounds on arrival, whether or not arriving sounds a chord by hand, and sounds
 * it in the run, so a tab ending with staccato is heard short. The tab is still held for its whole
 * count of beats, the silence after the chord taking none of that time away.
 */
export function useAutoplay(
    soundTabInFront: (playing: WayOfPlaying) => void,
    player: Player,
): Autoplay {
    const { tabs, selectedTabIds, activeTabId, beatsPerMinute } = useAppState();
    const dispatch = useDispatch();
    const [running, setRunning] = useState(false);

    // Each run is counted so starting again is a change even when the tab it starts on is the one
    // already in front.
    const [run, setRun] = useState(0);

    // Read through a ref so the timer watches what is playing and which tab is in front, and is not
    // restarted by every keystroke in the chord field.
    const held = useRef({ tabs, selectedTabIds, beatsPerMinute, soundTabInFront, player });
    held.current = { tabs, selectedTabIds, beatsPerMinute, soundTabInFront, player };

    useEffect(() => {
        if (!running) return;

        const now = held.current;
        now.soundTabInFront('in the run');

        const inFront = now.tabs.find((tab) => tab.id === activeTabId);
        if (!inFront) return;

        const hold = holdMilliseconds(inFront.beats, now.beatsPerMinute);
        const timer = setTimeout(() => {
            const order = tabsToWalk(held.current.tabs, held.current.selectedTabIds);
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

    const startAt = useCallback(
        (id: TabId | undefined) => {
            if (!id) return;
            dispatch({ type: 'visitTab', id });
            setRun((counted) => counted + 1);
            setRunning(true);
        },
        [dispatch],
    );

    const fromTheStart = useCallback(() => {
        startAt(tabsToWalk(tabs, selectedTabIds)[0]?.id);
    }, [tabs, selectedTabIds, startAt]);

    const fromHere = useCallback(() => {
        // A tab in front that the run leaves out gives way to the first tab the run does cover.
        const order = tabsToWalk(tabs, selectedTabIds);
        const here = order.find((tab) => tab.id === activeTabId) ?? order[0];
        startAt(here?.id);
    }, [tabs, selectedTabIds, activeTabId, startAt]);

    const toggle = useCallback(() => {
        if (running) {
            stop();
            return;
        }
        fromHere();
    }, [running, stop, fromHere]);

    return { running, toggle, fromTheStart, stop, interrupt };
}
