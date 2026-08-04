import { useCallback, useEffect, useRef, useState } from 'react';
import { ChordPlayer, type PlayerSettings } from './chordPlayer';

/** The typed chord's stand-in key, kept apart from every ratio chord's colon notation. */
export const YOUR_CHORD = 'your chord';

export const DEFAULT_PLAYER_SETTINGS: PlayerSettings = {
    volume: 0.6,
    waveform: 'triangle',
    decaySeconds: 0.35,
};

export type Player = {
    settings: PlayerSettings;
    changeSettings: (settings: PlayerSettings) => void;
    /** Key of the chord making sound, or null when nothing is. */
    sounding: string | null;
    /** Starts these frequencies under this key, or stops them when the key is already sounding. */
    toggle: (key: string, frequencies: number[]) => void;
};

export function usePlayer(): Player {
    const [settings, setSettings] = useState(DEFAULT_PLAYER_SETTINGS);
    const [sounding, setSounding] = useState<string | null>(null);
    const playerRef = useRef<ChordPlayer | null>(null);

    if (!playerRef.current) playerRef.current = new ChordPlayer(DEFAULT_PLAYER_SETTINGS);

    useEffect(() => {
        const player = playerRef.current;
        return () => player?.dispose();
    }, []);

    const changeSettings = useCallback((next: PlayerSettings) => {
        setSettings(next);
        playerRef.current?.update(next);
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
            setSounding(player.play(frequencies) ? key : null);
        },
        [sounding],
    );

    return { settings, changeSettings, sounding, toggle };
}
