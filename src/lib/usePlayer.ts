import { useCallback, useEffect, useRef, useState } from 'react';
import { ChordPlayer, type PlayerSettings } from './chordPlayer';

export { DEFAULT_PLAYER_SETTINGS, YOUR_CHORD } from './chordPlayer';

export type Player = {
    /** Key of the chord making sound, or null when nothing is. */
    sounding: string | null;
    /** Sounds these frequencies under this key, or stops them when the key is already sounding. */
    toggle: (key: string, frequencies: number[]) => void;
    /** Sounds these frequencies whatever is already sounding. */
    play: (key: string, frequencies: number[]) => void;
};

export function usePlayer(settings: PlayerSettings): Player {
    const [sounding, setSounding] = useState<string | null>(null);
    const playerRef = useRef<ChordPlayer | null>(null);

    if (!playerRef.current) playerRef.current = new ChordPlayer(settings);

    useEffect(() => {
        playerRef.current?.update(settings);
    }, [settings]);

    useEffect(() => {
        const player = playerRef.current;
        return () => player?.dispose();
    }, []);

    const play = useCallback((key: string, frequencies: number[]) => {
        const player = playerRef.current;
        if (!player) return;
        setSounding(player.play(frequencies) ? key : null);
    }, []);

    const toggle = useCallback(
        (key: string, frequencies: number[]) => {
            const player = playerRef.current;
            if (!player) return;

            if (sounding === key) {
                player.stop();
                setSounding(null);
                return;
            }
            play(key, frequencies);
        },
        [sounding, play],
    );

    return { sounding, toggle, play };
}
