import { useCallback, useEffect, useRef } from 'react';
import { holdMilliseconds } from '../lib/beats';
import { audibleOnly, SHORTEST_STACCATO_SECONDS } from '../lib/chordPlayer';
import type { Player } from '../lib/usePlayer';
import { loudnessOf, type TabId } from '../store/rememberedState';
import { useActiveTab, useAppState } from '../store/useStore';

/** Milliseconds a second holds. */
const MILLISECONDS = 1000;

/** A whole share, against which the staccato percentage is read. */
const WHOLE_SHARE = 100;

/**
 * The two ways a chord comes to be sounding.
 *
 * `in the run` is a run through the tabs sounding a tab as it reaches it. `as a sample` is the
 * reader asking to hear a chord — a results row, a pinned chord, the control beside the chord
 * field, the strip's first entry, arriving at a tab, the shortcut that sounds the tab in front, or
 * a chord played again because the sound follows the chord field.
 */
export type WayOfPlaying = 'in the run' | 'as a sample';

export type StartChord = {
    /** Sounds this chord under this key, sliding into it or striking it. */
    start: (key: string, frequencies: number[], playing: WayOfPlaying) => void;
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
 * A chord start says which of the two ways it is being played. A chord played in the run on a tab
 * ending with staccato is silenced part-way through that tab's hold; a chord played as a sample
 * sounds until something stops it, whatever the tab's ending says.
 *
 * The returned calls stay the same from render to render, so an effect may hold them without
 * watching everything they read.
 */
export function useStartChord(player: Player): StartChord {
    const tab = useActiveTab();
    const { tabs, beatsPerMinute } = useAppState();
    const { glideMilliseconds, staccatoPercent } = useAppState().player;

    const held = useRef({ tab, tabs, player, glideMilliseconds, staccatoPercent, beatsPerMinute });
    held.current = { tab, tabs, player, glideMilliseconds, staccatoPercent, beatsPerMinute };

    /** The tab the chord now sounding was started on, or null while nothing was started here. */
    const startedOn = useRef<TabId | null>(null);

    // Chord starts are counted so a cut may tell the chord it was set for from any chord started
    // since: a cut silences the sound only while its own chord is still the one that was started
    // last, which is what keeps it from reaching a chord the reader pressed by hand, a rest, or a
    // run stopped part-way.
    const startsCounted = useRef(0);
    const cutTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => () => {
        if (cutTimer.current !== null) clearTimeout(cutTimer.current);
    }, []);

    const start = useCallback((key: string, frequencies: number[], playing: WayOfPlaying) => {
        const now = held.current;
        startsCounted.current += 1;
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
        if (
            !(slides && now.player.soundAtFrequencies(key, frequencies, loudnessOf(now.tab), seconds))
        ) {
            now.player.play(key, frequencies, loudnessOf(now.tab));
        }

        if (playing !== 'in the run' || now.tab.ending !== 'staccato') return;

        const hold = holdMilliseconds(now.tab.beats, now.beatsPerMinute);
        const heardFor = Math.max(
            (hold * now.staccatoPercent) / WHOLE_SHARE,
            SHORTEST_STACCATO_SECONDS * MILLISECONDS,
        );
        const thisChord = startsCounted.current;
        cutTimer.current = setTimeout(() => {
            if (startsCounted.current !== thisChord) return;
            if (held.current.player.sounding === null) return;
            held.current.player.stop();
            startedOn.current = null;
        }, heardFor);
    }, []);

    const toggle = useCallback(
        (key: string, frequencies: number[]) => {
            const now = held.current;
            if (now.player.sounding === key) {
                startsCounted.current += 1;
                now.player.stop();
                startedOn.current = null;
                return;
            }
            start(key, frequencies, 'as a sample');
        },
        [start],
    );

    return { start, toggle };
}
