import { centsToHz } from './cents';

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

/**
 * The output settings a project opens with when nothing was saved.
 *
 * The volume leaves room for a large chord to reach past the loudness one note asks for without
 * passing full scale.
 */
export const DEFAULT_PLAYER_SETTINGS: PlayerSettings = {
    volume: 0.45,
    waveform: 'triangle',
    decaySeconds: 0.35,
};

/** How loud a note is until the reader says otherwise, halfway between silent and full. */
export const DEFAULT_NOTE_VOLUME = 0.5;

/**
 * Where a chord's own volume stands until the reader moves it, halfway between silent and full.
 *
 * Halfway is where the chord sounds exactly as loud as its notes alone make it, so a chord nobody
 * has moved sounds as it did before chords had a volume of their own.
 */
export const DEFAULT_CHORD_VOLUME = 0.5;

/**
 * How much louder or quieter a chord's own volume makes the whole chord.
 *
 * Squaring makes the fader track loudness rather than amplitude; the four puts the untouched
 * halfway at one, leaving silence at the bottom and four times at the top.
 */
export const chordGain = (chordVolume: number): number => 4 * chordVolume * chordVolume;

/**
 * How loud a chord sounds: the balance between its notes, and the chord's own volume over them.
 *
 * A note the balance says nothing about stands at its usual halfway.
 */
export type ChordLoudness = { notes: number[]; chord: number };

/** A chord left exactly as loud as its notes alone make it. */
export const NOTES_ALONE: ChordLoudness = { notes: [], chord: DEFAULT_CHORD_VOLUME };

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

/** Seconds a chord takes to reach a pitch it is moved onto, short enough to follow a slider. */
const RETUNE_SECONDS = 0.02;

/** Seconds a note sounded on its own rings for. */
const SINGLE_NOTE_SECONDS = 0.9;

type Voices = {
    oscillators: OscillatorNode[];
    /** One gain per note, in the order the notes sound, so a note's volume can be changed alone. */
    perNote: GainNode[];
    gain: GainNode;
};

/**
 * The chord size the loudness of every chord is levelled to.
 *
 * Notes at unrelated pitches drift out of step and add as power rather than as amplitude, so a
 * chord of this many notes at equal volume is the size that comes out at the same loudness it
 * had while volumes were read as shares of the chord.
 */
const ANCHOR_NOTE_COUNT = 3;

/**
 * How loud each note of a chord sounds, one gain per note.
 *
 * The gains of a chord always carry the same power, so the volumes set the balance between the
 * notes without changing how loud the chord is, however many notes it holds. Volumes all at zero
 * are silence, and a note left out of the volumes given stands at its usual halfway.
 */
export const noteGains = (volumes: number[], count: number): number[] => {
    const wanted = Array.from({ length: count }, (_unused, note) =>
        Math.max(0, volumes[note] ?? DEFAULT_NOTE_VOLUME),
    );
    const rootSumOfSquares = Math.sqrt(wanted.reduce((sum, volume) => sum + volume * volume, 0));
    if (rootSumOfSquares === 0) return wanted.map(() => 0);
    const levelling = Math.sqrt(ANCHOR_NOTE_COUNT) * rootSumOfSquares;
    return wanted.map((volume) => volume / levelling);
};

/**
 * How far a chord reaches past the output volume at the moment its notes line up.
 *
 * One for a chord of three notes at equal volume, and above one for larger chords, so the output
 * volume times this is what says whether a chord can pass full scale.
 */
export const peakFactorOf = (volumes: number[], count: number): number =>
    noteGains(volumes, count).reduce((sum, gain) => sum + gain, 0);

/**
 * Where on a chord's own fader the chord begins to pass full scale, or null while none of it does.
 *
 * Null says the whole fader fits under full scale at this output volume, so there is nothing to
 * mark. A chord reaching further past the output volume brings the point down the fader, as does a
 * higher output volume.
 */
export const fullScaleChordVolume = (outputVolume: number, peakFactor: number): number | null => {
    if (outputVolume <= 0 || peakFactor <= 0) return null;
    const at = 1 / (2 * outputVolume * Math.sqrt(peakFactor));
    return at < 1 ? at : null;
};

/** Loudness of a note rung on its own, matching one voice of a two-note chord. */
export const SINGLE_NOTE_GAIN = noteGains([], 2)[0];

/**
 * The notes of a chord that are within hearing, each under the volume it was given.
 *
 * A note outside hearing takes its volume out of the chord with it, so what is left keeps the
 * balance it was given and is levelled as the smaller chord it now is.
 */
export const notesHeard = (
    frequencies: number[],
    volumes: number[],
): { hz: number; volume: number }[] =>
    frequencies
        .map((hz, note) => ({ hz, volume: volumes[note] ?? DEFAULT_NOTE_VOLUME }))
        .filter(({ hz }) => audibleOnly([hz]).length === 1);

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
    private soundingPeak = 0;

    constructor(settings: PlayerSettings) {
        this.settings = settings;
    }

    /**
     * Sounds these frequencies, each at its own volume, and reports the ones within hearing.
     *
     * Null when none of them are. A frequency outside hearing takes its volume out of the chord
     * with it, so the notes that are heard keep the balance they were given.
     */
    play(frequencies: number[], loudness: ChordLoudness = NOTES_ALONE): number[] | null {
        const heard = notesHeard(frequencies, loudness.notes);
        if (heard.length === 0) return null;

        const context = this.wake();
        this.releaseVoices();
        this.startedAt = context.currentTime;

        const gain = context.createGain();
        gain.gain.setValueAtTime(0, context.currentTime);
        gain.gain.linearRampToValueAtTime(
            chordGain(loudness.chord),
            context.currentTime + ATTACK_SECONDS,
        );
        gain.connect(this.master!);

        const gains = noteGains(
            heard.map((note) => note.volume),
            heard.length,
        );
        this.soundingPeak = gains.reduce((sum, own) => sum + own, 0);
        const perNote: GainNode[] = [];
        const oscillators = heard.map(({ hz }, note) => {
            const own = context.createGain();
            own.gain.setValueAtTime(gains[note], context.currentTime);
            own.connect(gain);
            perNote.push(own);

            const oscillator = context.createOscillator();
            oscillator.type = this.settings.waveform;
            oscillator.frequency.setValueAtTime(hz, context.currentTime);
            oscillator.connect(own);
            oscillator.start();
            return oscillator;
        });

        this.voices = { oscillators, perNote, gain };
        return heard.map((note) => note.hz);
    }

    /** Resets how loud the chord now sounding is, so a volume moved is heard while it moves. */
    soundAtVolumes(loudness: ChordLoudness): void {
        const { voices, context } = this;
        if (!voices || !context) return;

        const gains = noteGains(loudness.notes, voices.perNote.length);
        this.soundingPeak = gains.reduce((sum, own) => sum + own, 0);
        voices.perNote.forEach((own, note) => {
            own.gain.setTargetAtTime(gains[note], context.currentTime, 0.01);
        });
        // The attack may still be running, and a bare cancel would drop the gain back to where the
        // ramp started, which is a click.
        voices.gain.gain.cancelScheduledValues(context.currentTime);
        voices.gain.gain.setValueAtTime(voices.gain.gain.value, context.currentTime);
        voices.gain.gain.setTargetAtTime(chordGain(loudness.chord), context.currentTime, 0.01);
    }

    /**
     * Moves the chord now sounding onto these frequencies, and reports where it now sounds.
     *
     * Null where the chord cannot be moved onto them — nothing sounding, or a different count of
     * notes within hearing — which leaves what is heard exactly as it was. Nothing is started,
     * stopped, or struck again, and the moment the chord began stays where it was, so the drawing
     * carries on from where it is. The move is a ramp rather than a step, a step in frequency being
     * as audible as one in gain.
     */
    soundAtFrequencies(frequencies: number[]): number[] | null {
        const { voices, context } = this;
        if (!voices || !context) return null;

        const heard = audibleOnly(frequencies);
        if (heard.length !== voices.oscillators.length) return null;

        const now = context.currentTime;
        voices.oscillators.forEach((oscillator, note) => {
            oscillator.frequency.cancelScheduledValues(now);
            oscillator.frequency.setValueAtTime(oscillator.frequency.value, now);
            oscillator.frequency.linearRampToValueAtTime(heard[note], now + RETUNE_SECONDS);
        });
        return heard;
    }

    /**
     * How far the chord now sounding reaches past the output volume at the moment its notes line up.
     *
     * Zero while nothing is sounding.
     */
    peakFactor(): number {
        return this.soundingPeak;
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
        this.soundingPeak = 0;

        const silentAt = context.currentTime + Math.max(this.settings.decaySeconds, 0.01);
        voices.gain.gain.cancelScheduledValues(context.currentTime);
        voices.gain.gain.setValueAtTime(voices.gain.gain.value, context.currentTime);
        voices.gain.gain.linearRampToValueAtTime(0, silentAt);

        for (const oscillator of voices.oscillators) oscillator.stop(silentAt);
        voices.oscillators[0]?.addEventListener('ended', () => {
            for (const own of voices.perNote) own.disconnect();
            voices.gain.disconnect();
        });
    }
}
