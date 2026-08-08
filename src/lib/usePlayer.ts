import { useCallback, useEffect, useRef, useState } from 'react';
import {
    ChordPlayer,
    NOTES_ALONE,
    type ChordLoudness,
    type PlayerSettings,
    type WaveformWindow,
} from './chordPlayer';


export type Player = {
    /** Key of the chord making sound, or null when nothing is. */
    sounding: string | null;
    /** Frequencies being sounded, lowest first, empty when nothing is. */
    soundingFrequencies: number[];
    /** Sounds these frequencies under this key, or stops them when the key is already sounding. */
    toggle: (key: string, frequencies: number[], loudness?: ChordLoudness) => void;
    /** Sounds these frequencies whatever is already sounding. */
    play: (key: string, frequencies: number[], loudness?: ChordLoudness) => void;
    /**
     * Calls the sound now playing by another key, leaving what is heard untouched.
     *
     * The same notes go on sounding from the moment they started, so nothing restarts and no phase
     * resets. With nothing sounding there is nothing to give a key to.
     */
    callSoundingBy: (key: string) => void;
    /** Resets how loud the chord now sounding is, so a volume moved is heard while it moves. */
    soundAtVolumes: (loudness: ChordLoudness) => void;
    /**
     * Moves the chord now sounding onto these frequencies, saying whether it went.
     *
     * False leaves what is heard exactly as it was, so a caller wanting these frequencies heard
     * plays the chord instead. The sound keeps the chord it was called by, and what is sounding is
     * reported as where it now stands, so a page reading the sound sees the chord it moved.
     */
    soundAtFrequencies: (frequencies: number[]) => boolean;
    /** Silences whatever chord is sounding. */
    stop: () => void;
    /** Rings one note alongside whatever is sounding. */
    soundNote: (hz: number) => void;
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

    const play = useCallback(
        (key: string, frequencies: number[], loudness: ChordLoudness = NOTES_ALONE) => {
            const player = playerRef.current;
            if (!player) return;

            const sounded = player.play(frequencies, loudness);
            setSounding(sounded ? key : null);
            setSoundingFrequencies(sounded ? [...sounded].sort((a, b) => a - b) : []);
        },
        [],
    );

    const callSoundingBy = useCallback((key: string) => {
        setSounding((was) => (was === null ? null : key));
    }, []);

    const stop = useCallback(() => {
        playerRef.current?.stop();
        setSounding(null);
        setSoundingFrequencies([]);
    }, []);

    const toggle = useCallback(
        (key: string, frequencies: number[], loudness: ChordLoudness = NOTES_ALONE) => {
            if (sounding === key) {
                stop();
                return;
            }
            play(key, frequencies, loudness);
        },
        [sounding, play, stop],
    );

    const soundAtVolumes = useCallback((loudness: ChordLoudness) => {
        playerRef.current?.soundAtVolumes(loudness);
    }, []);

    const soundAtFrequencies = useCallback((frequencies: number[]) => {
        const sounded = playerRef.current?.soundAtFrequencies(frequencies) ?? null;
        if (!sounded) return false;
        setSoundingFrequencies([...sounded].sort((a, b) => a - b));
        return true;
    }, []);

    const soundNote = useCallback((hz: number) => {
        playerRef.current?.soundNote(hz);
    }, []);

    const readWaveform = useCallback(
        (seconds: number) => playerRef.current?.readWaveform(seconds) ?? null,
        [],
    );

    return {
        sounding,
        soundingFrequencies,
        toggle,
        play,
        callSoundingBy,
        soundAtVolumes,
        soundAtFrequencies,
        stop,
        soundNote,
        readWaveform,
    };
}
