import { centsToHz } from './cents';
import type { Candidate } from './findChordRatios';

export type Waveform = 'sine' | 'triangle' | 'sawtooth' | 'square';

/** Every sound on offer, in the order the picker lists them. */
export const WAVEFORMS: Waveform[] = ['sine', 'triangle', 'sawtooth', 'square'];

export type PlayerSettings = {
    /** 0 to 1, tracking loudness rather than amplitude. */
    volume: number;
    waveform: Waveform;
    /** Seconds a chord takes to fade to silence once stopped. */
    decaySeconds: number;
};

export const DEFAULT_PLAYER_SETTINGS: PlayerSettings = {
    volume: 0.6,
    waveform: 'triangle',
    decaySeconds: 0.35,
};

/** Frequencies a ratio chord sounds at, one per note. */
export const chordFrequencies = (candidate: Candidate): number[] =>
    candidate.integers.map((integer) => candidate.fundamentalHz * integer);

/** Frequencies the typed chord sounds at, one per note. */
export const noteFrequencies = (noteCents: number[], referenceHz: number): number[] =>
    noteCents.map((cents) => centsToHz(cents, referenceHz));

const LOWEST_AUDIBLE_HZ = 20;
const HIGHEST_AUDIBLE_HZ = 20000;

export const audibleOnly = (frequencies: number[]): number[] =>
    frequencies.filter(
        (hz) => Number.isFinite(hz) && hz >= LOWEST_AUDIBLE_HZ && hz <= HIGHEST_AUDIBLE_HZ,
    );

/** Seconds a chord takes to reach full volume, short enough to feel instant. */
const ATTACK_SECONDS = 0.015;

/** Seconds a note sounded on its own rings for. */
const SINGLE_NOTE_SECONDS = 0.9;

/** Loudness of a note sounded on its own, matching one voice of a two-note chord. */
const SINGLE_NOTE_GAIN = 0.5;

type Voices = {
    oscillators: OscillatorNode[];
    gain: GainNode;
};

/** The most recent stretch of what reached the output. */
export type WaveformWindow = {
    /** Amplitudes, oldest first, each between -1 and 1. */
    samples: Float32Array;
    sampleRate: number;
    /** Output time of the newest sample, so a moment of sound can be placed in time. */
    endTime: number;
    /** Output time the sounding chord began, which the drawing measures its angles from. */
    startedAt: number;
};

/**
 * Samples held for reading back, a power of two as the Web Audio analyser requires.
 *
 * 32768 covers two thirds of a second at any usual sample rate, which is longer than the plot
 * asks for.
 */
const ANALYSER_SIZE = 32768;

/**
 * Sounds one chord at a time through the Web Audio output.
 *
 * Starting a chord replaces whatever was sounding, fading the old one out over the decay time so
 * the two overlap; gain changes always ramp, since a step in gain is an audible click.
 */
export class ChordPlayer {
    private context: AudioContext | null = null;
    private master: GainNode | null = null;
    private analyser: AnalyserNode | null = null;
    private readback = new Float32Array(ANALYSER_SIZE);
    private voices: Voices | null = null;
    private settings: PlayerSettings;
    /** Output time the chord now sounding began, so every play is drawn from the same place. */
    private startedAt = 0;

    constructor(settings: PlayerSettings) {
        this.settings = settings;
    }

    /** Sounds these frequencies and reports the ones within hearing, or null when none are. */
    play(frequencies: number[]): number[] | null {
        const audible = audibleOnly(frequencies);
        if (audible.length === 0) return null;

        const context = this.wake();
        this.releaseVoices();
        this.startedAt = context.currentTime;

        const gain = context.createGain();
        gain.gain.setValueAtTime(0, context.currentTime);
        gain.gain.linearRampToValueAtTime(1 / audible.length, context.currentTime + ATTACK_SECONDS);
        gain.connect(this.master!);

        const oscillators = audible.map((hz) => {
            const oscillator = context.createOscillator();
            oscillator.type = this.settings.waveform;
            oscillator.frequency.setValueAtTime(hz, context.currentTime);
            oscillator.connect(gain);
            oscillator.start();
            return oscillator;
        });

        this.voices = { oscillators, gain };
        return audible;
    }

    stop(): void {
        this.releaseVoices();
    }

    /**
     * Rings one note briefly, leaving the chord that is sounding untouched.
     *
     * False when the note lies outside hearing. It carries its own fade, so nothing has to stop it.
     */
    soundNote(hz: number): boolean {
        if (audibleOnly([hz]).length === 0) return false;

        const context = this.wake();
        const now = context.currentTime;

        const gain = context.createGain();
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(SINGLE_NOTE_GAIN, now + ATTACK_SECONDS);
        gain.gain.linearRampToValueAtTime(0, now + SINGLE_NOTE_SECONDS);
        gain.connect(this.master!);

        const oscillator = context.createOscillator();
        oscillator.type = this.settings.waveform;
        oscillator.frequency.setValueAtTime(hz, now);
        oscillator.connect(gain);
        oscillator.start();
        oscillator.stop(now + SINGLE_NOTE_SECONDS);
        oscillator.addEventListener('ended', () => gain.disconnect());
        return true;
    }

    /**
     * The most recent stretch of output, up to the seconds asked for.
     *
     * Null until something has played, since the audio output only exists from the first sound on.
     */
    readWaveform(seconds: number): WaveformWindow | null {
        const { analyser, context } = this;
        if (!analyser || !context) return null;

        analyser.getFloatTimeDomainData(this.readback);
        const wanted = Math.round(seconds * context.sampleRate);
        const count = Math.max(2, Math.min(wanted, this.readback.length));
        return {
            samples: this.readback.subarray(this.readback.length - count),
            sampleRate: context.sampleRate,
            endTime: context.currentTime,
            startedAt: this.startedAt,
        };
    }

    update(settings: PlayerSettings): void {
        this.settings = settings;
        if (this.master && this.context) {
            this.master.gain.setTargetAtTime(this.masterGain(), this.context.currentTime, 0.01);
        }
        for (const oscillator of this.voices?.oscillators ?? []) {
            oscillator.type = settings.waveform;
        }
    }

    dispose(): void {
        this.releaseVoices();
        void this.context?.close();
        this.context = null;
        this.master = null;
        this.analyser = null;
    }

    /** Squaring the slider position makes it track loudness instead of amplitude. */
    private masterGain(): number {
        return this.settings.volume * this.settings.volume;
    }

    /** The audio context cannot exist before a gesture, so it is built on first use. */
    private wake(): AudioContext {
        if (!this.context) {
            this.context = new AudioContext();
            this.master = this.context.createGain();
            this.master.gain.setValueAtTime(this.masterGain(), this.context.currentTime);
            // Everything passes through the analyser on its way out, so the plot draws what is heard.
            this.analyser = this.context.createAnalyser();
            this.analyser.fftSize = ANALYSER_SIZE;
            this.master.connect(this.analyser);
            this.analyser.connect(this.context.destination);
        }
        if (this.context.state === 'suspended') void this.context.resume();
        return this.context;
    }

    private releaseVoices(): void {
        const { voices, context } = this;
        if (!voices || !context) return;
        this.voices = null;

        const silentAt = context.currentTime + Math.max(this.settings.decaySeconds, 0.01);
        voices.gain.gain.cancelScheduledValues(context.currentTime);
        voices.gain.gain.setValueAtTime(voices.gain.gain.value, context.currentTime);
        voices.gain.gain.linearRampToValueAtTime(0, silentAt);

        for (const oscillator of voices.oscillators) oscillator.stop(silentAt);
        voices.oscillators[0]?.addEventListener('ended', () => voices.gain.disconnect());
    }
}
