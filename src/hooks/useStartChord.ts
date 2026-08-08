import { useCallback, useRef } from 'react';
import { audibleOnly } from '../lib/chordPlayer';
import type { Player } from '../lib/usePlayer';
import { loudnessOf } from '../store/rememberedState';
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
 * A chord slides in when a slide is set to take some time at all, the tab in front glides in, and
 * something is already sounding; otherwise it is struck, the chord before it fading under the new
 * attack. A chord with no note within hearing stops the sound, there being nothing to slide to and
 * nothing to strike.
 *
 * The returned calls stay the same from render to render, so an effect may hold them without
 * watching everything they read.
 */
export function useStartChord(player: Player): StartChord {
    const tab = useActiveTab();
    const { glideMilliseconds } = useAppState().player;

    const held = useRef({ tab, player, glideMilliseconds });
    held.current = { tab, player, glideMilliseconds };

    const start = useCallback((key: string, frequencies: number[]) => {
        const now = held.current;
        if (audibleOnly(frequencies).length === 0) {
            now.player.stop();
            return;
        }

        const seconds = now.glideMilliseconds / MILLISECONDS;
        const slides = seconds > 0 && now.tab.glidesIn && now.player.sounding !== null;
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
                return;
            }
            start(key, frequencies);
        },
        [start],
    );

    return { start, toggle };
}
