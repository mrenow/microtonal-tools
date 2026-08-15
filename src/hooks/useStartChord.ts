import { useCallback, useRef } from 'react';
import { audibleOnly } from '../lib/chordPlayer';
import type { Player } from '../lib/usePlayer';
import { loudnessOf, type TabId } from '../store/rememberedState';
import { useActiveTab, useAppState } from '../store/useStore';

/** Milliseconds a second holds. */
const MILLISECONDS = 1000;

export type StartChord = {
    /** Sounds this chord under this key, sliding into it or striking it. */
    start: (key: string, frequencies: number[]) => void;
    /** The same, save that the chord already sounding under this key is silenced instead. */
    toggle: (key: string, frequencies: number[]) => void;
};

/**
 * How every chord takes over from whatever was sounding.
 *
 * A chord slides in when a slide is set to take some time at all, something is already sounding, and
 * the tab the sounding chord was started on glides out; otherwise it is struck, the chord before it
 * fading under the new attack. A chord started on a tab since deleted is followed by a chord struck
 * fresh. A chord with no note within hearing stops the sound, there being nothing to slide to and
 * nothing to strike.
 *
 * The returned calls stay the same from render to render, so an effect may hold them without
 * watching everything they read.
 */
export function useStartChord(player: Player): StartChord {
    const tab = useActiveTab();
    const { tabs } = useAppState();
    const { glideMilliseconds } = useAppState().player;

    const held = useRef({ tab, tabs, player, glideMilliseconds });
    held.current = { tab, tabs, player, glideMilliseconds };

    /** The tab the chord now sounding was started on, or null while nothing was started here. */
    const startedOn = useRef<TabId | null>(null);

    const start = useCallback((key: string, frequencies: number[]) => {
        const now = held.current;
        if (audibleOnly(frequencies).length === 0) {
            now.player.stop();
            startedOn.current = null;
            return;
        }

        const departing = now.tabs.find((each) => each.id === startedOn.current);
        const seconds = now.glideMilliseconds / MILLISECONDS;
        const slides =
            seconds > 0 && departing?.ending === 'glide out' && now.player.sounding !== null;

        startedOn.current = now.tab.id;
        if (slides && now.player.soundAtFrequencies(key, frequencies, loudnessOf(now.tab), seconds)) {
            return;
        }
        now.player.play(key, frequencies, loudnessOf(now.tab));
    }, []);

    const toggle = useCallback(
        (key: string, frequencies: number[]) => {
            const now = held.current;
            if (now.player.sounding === key) {
                now.player.stop();
                startedOn.current = null;
                return;
            }
            start(key, frequencies);
        },
        [start],
    );

    return { start, toggle };
}
