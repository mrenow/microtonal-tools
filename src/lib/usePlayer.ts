import { useCallback, useEffect, useRef, useState } from 'react';
import { ChordPlayer, type PlayerSettings, type WaveformWindow } from './chordPlayer';

export { DEFAULT_PLAYER_SETTINGS, YOUR_CHORD } from './chordPlayer';

export type Player = {
    /** Key of the chord making sound, or null when nothing is. */
    sounding: string | null;
    /** Frequencies being sounded, lowest first, empty when nothing is. */
    soundingFrequencies: number[];
    /** Sounds these frequencies under this key, or stops them when the key is already sounding. */
    toggle: (key: string, frequencies: number[]) => void;
    /** Sounds these frequencies whatever is already sounding. */
    play: (key: string, frequencies: number[]) => void;
    /** The most recent stretch of output, for drawing. */
    readWaveform: (seconds: number) => WaveformWindow | null;
};

export function usePlayer(settings: PlayerSettings): Player {
    const [sounding, setSounding] = useState<string | null>(null);
    const [soundingFrequencies, setSoundingFrequencies] = useState<number[]>([]);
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

        const sounded = player.play(frequencies);
        setSounding(sounded ? key : null);
        setSoundingFrequencies(sounded ? [...sounded].sort((a, b) => a - b) : []);
    }, []);

    const toggle = useCallback(
        (key: string, frequencies: number[]) => {
            const player = playerRef.current;
            if (!player) return;

            if (sounding === key) {
                player.stop();
                setSounding(null);
                setSoundingFrequencies([]);
                return;
            }
            play(key, frequencies);
        },
        [sounding, play],
    );

    const readWaveform = useCallback(
        (seconds: number) => playerRef.current?.readWaveform(seconds) ?? null,
        [],
    );

    return { sounding, soundingFrequencies, toggle, play, readWaveform };
}
