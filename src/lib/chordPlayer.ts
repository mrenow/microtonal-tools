import { centsToHz } from './cents';
import { pairByNearestPitch } from './glideVoices';
import { shapeOf, type Partial, type Sound } from './sounds';
import { turnsThrough, type PitchStretch } from './waveformCircle';

export type PlayerSettings = {
    /** 0 to 1, tracking loudness rather than amplitude. */
    volume: number;
    sound: Sound;
    /**
     * Milliseconds a chord takes to slide into the one starting after it.
     *
     * None at all means a chord starting while another sounds strikes fresh, the chord before it
     * fading under the new attack.
     */
    glideMilliseconds: number;
    /**
     * The share of a staccato tab's hold its chord is heard for, as a percentage.
     *
     * The whole project shares it, so every staccato tab is heard in the same proportion of the
     * beats it is held for while the tabs play in turn.
     */
    staccatoPercent: number;
};

/** The shortest share of a hold a staccato tab may be heard for. */
export const SHORTEST_STACCATO_PERCENT = 5;

/** The longest share of a hold a staccato tab may be heard for. */
export const LONGEST_STACCATO_PERCENT = 95;

/** The step the staccato share moves by, coarse enough that every setting is audibly apart. */
export const STACCATO_PERCENT_STEP = 5;

/** The longest slide the reader may ask for, half a second. */
export const LONGEST_GLIDE_MS = 500;

/** A chord struck fresh rather than slid into. */
export const NO_GLIDE_MS = 0;

/**
 * Seconds a chord takes to fade to silence when it is stopped or another chord takes the output.
 *
 * Short enough that the chord ends the moment it is asked to, and long enough that the gain reaches
 * zero on a ramp rather than in a step, a step in gain being an audible click.
 */
const FADE_OUT_SECONDS = 0.01;

/**
 * The output settings a project opens with when nothing was saved.
 *
 * The volume leaves room for a large chord to reach past the loudness one note asks for without
 * passing full scale.
 */
export const DEFAULT_PLAYER_SETTINGS: PlayerSettings = {
    volume: 0.45,
    sound: 'triangle',
    glideMilliseconds: NO_GLIDE_MS,
    staccatoPercent: 50,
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

/**
 * The shortest a staccato chord is heard for: its own attack and its fade to silence together.
 *
 * A chord cut before this is over never reaches the level it was struck at, so a short beat at a
 * fast tempo is rounded up to here rather than being heard as a click.
 */
export const SHORTEST_STACCATO_SECONDS = ATTACK_SECONDS + FADE_OUT_SECONDS;

/** Seconds a chord takes to reach a pitch it is moved onto, short enough to follow a slider. */
export const RETUNE_SECONDS = 0.02;

/** Seconds a note sounded on its own rings for. */
const SINGLE_NOTE_SECONDS = 0.9;

/**
 * The shortest a move onto other pitches may take.
 *
 * A move of no length at all would step both pitch and gain, and a step in either is a click.
 */
const SHORTEST_MOVE_SECONDS = 0.005;

/** Seconds of the lowest note's travel kept, covering every sample the drawing can ask about. */
const PITCH_MEMORY_SECONDS = 2;

/** One note of the chord sounding: its oscillator, and its own gain among the chord's notes. */
type Voice = { oscillator: OscillatorNode; gain: GainNode };

/**
 * Moves a gain onto a value by a ramp reaching it at this moment.
 *
 * It sets out from where the gain stands rather than from where a ramp still running set out, since
 * cancelling a ramp part-way through would otherwise drop the gain back and click.
 */
const rampTo = (gain: AudioParam, value: number, now: number, arrivesAt: number): void => {
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(gain.value, now);
    gain.linearRampToValueAtTime(value, arrivesAt);
};

type Voices = {
    /** One voice per note, in the order the notes sound, so a note's volume can be changed alone. */
    notes: Voice[];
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
 * One for a chord of three notes at equal volume on a sine, and above one for larger chords and for
 * sounds that reach further than a sine, so the output volume times this is what says whether a
 * chord can pass full scale. A sound whose harmonics come and go with the pitch is taken at the
 * furthest it reaches at any pitch, so the answer never promises more room than the lowest note has.
 */
export const peakFactorOf = (volumes: number[], count: number, sound: Sound): number =>
    noteGains(volumes, count).reduce((sum, gain) => sum + gain, 0) * shapeOf(sound).peak;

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
    /**
     * Where the lowest note has stood and where it has slid, oldest stretch first.
     *
     * The drawing counts the turns that note has made to any moment in the stretch, so the figure
     * turns at the note's own changing rate rather than jumping when a chord moves.
     */
    lowestNote: PitchStretch[];
};

/**
 * Samples held for reading back, a power of two as the Web Audio analyser requires.
 *
 * 32768 covers two thirds of a second at any usual sample rate, which is longer than the plot
 * asks for.
 */
const ANALYSER_SIZE = 32768;

/**
 * One cycle of a sound, as the amplitude and phase of each harmonic it is made of.
 *
 * The output carries the harmonics that fit below half the sample rate at whatever pitch the note
 * is played at and drops the rest, so a high note sheds the harmonics that would fold back down
 * against it. Amplitudes are taken exactly as they are given, since how loud a sound is comes from
 * one place for the whole output rather than wave by wave.
 */
const waveOf = (context: AudioContext, partials: Partial[]): PeriodicWave => {
    const held = (partials[partials.length - 1]?.harmonic ?? 0) + 1;
    const cosines = new Float32Array(held);
    const sines = new Float32Array(held);
    for (const { harmonic, amplitude, phase } of partials) {
        cosines[harmonic] = amplitude * Math.sin(phase);
        sines[harmonic] = amplitude * Math.cos(phase);
    }
    return context.createPeriodicWave(cosines, sines, { disableNormalization: true });
};

/**
 * Sounds one chord at a time through the Web Audio output.
 *
 * Starting a chord replaces whatever was sounding, fading the old one out as the new one attacks so
 * the two are never heard together; moving a chord onto other pitches instead keeps the notes that
 * are sounding and slides them. Gain changes always ramp, since a step in gain is an audible click.
 */
export class ChordPlayer {
    private context: AudioContext | null = null;
    private master: GainNode | null = null;
    private analyser: AnalyserNode | null = null;
    private readback = new Float32Array(ANALYSER_SIZE);
    private voices: Voices | null = null;
    private settings: PlayerSettings;
    /** Where the lowest note has stood and slid, so the drawing can count the turns it has made. */
    private lowestNote: PitchStretch[] = [];
    /** One wave per sound played, so a chord of six notes builds one wave between them. */
    private waves = new Map<Sound, PeriodicWave>();
    private soundingGains = 0;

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
        const now = context.currentTime;

        const gain = context.createGain();
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(chordGain(loudness.chord), now + ATTACK_SECONDS);
        gain.connect(this.master!);

        const gains = noteGains(
            heard.map((note) => note.volume),
            heard.length,
        );
        this.soundingGains = gains.reduce((sum, own) => sum + own, 0);
        const notes = heard.map(({ hz }, note) => this.startVoice(hz, gains[note], gain, now, now));

        // Every note starts here, so the lowest of them begins its own cycle and the chord is drawn
        // from the top of the circle.
        const lowestHz = Math.min(...heard.map((note) => note.hz));
        this.lowestNote = [{ from: now, to: now, fromHz: lowestHz, toHz: lowestHz, turnsAtStart: 0 }];

        this.voices = { notes, gain };
        return heard.map((note) => note.hz);
    }

    /** Resets how loud the chord now sounding is, so a volume moved is heard while it moves. */
    soundAtVolumes(loudness: ChordLoudness): void {
        const { voices, context } = this;
        if (!voices || !context) return;

        const gains = noteGains(loudness.notes, voices.notes.length);
        this.soundingGains = gains.reduce((sum, own) => sum + own, 0);
        voices.notes.forEach((voice, note) => {
            voice.gain.gain.setTargetAtTime(gains[note], context.currentTime, 0.01);
        });
        // The attack may still be running, and a bare cancel would drop the gain back to where the
        // ramp started, which is a click.
        voices.gain.gain.cancelScheduledValues(context.currentTime);
        voices.gain.gain.setValueAtTime(voices.gain.gain.value, context.currentTime);
        voices.gain.gain.setTargetAtTime(chordGain(loudness.chord), context.currentTime, 0.01);
    }

    /**
     * Moves the chord now sounding onto these frequencies over this long, reporting where it sounds.
     *
     * Null where there is nothing to move — nothing sounding, or no arriving note within hearing —
     * which leaves what is heard exactly as it was. Nothing is struck: the notes sounding are paired
     * with the notes arriving by nearest pitch and slide to them, a note with nowhere to go holds
     * its pitch and fades out, and a note with nothing behind it fades in where it stands. The slide
     * is even in cents, so every note covers the same musical distance at each moment and all of
     * them arrive together, and the note gains ramp over the same stretch.
     */
    soundAtFrequencies(
        frequencies: number[],
        loudness: ChordLoudness = NOTES_ALONE,
        seconds: number = RETUNE_SECONDS,
    ): number[] | null {
        const { voices, context } = this;
        if (!voices || !context) return null;

        const heard = notesHeard(frequencies, loudness.notes);
        if (heard.length === 0) return null;

        const now = context.currentTime;
        const arrivesAt = now + Math.max(seconds, SHORTEST_MOVE_SECONDS);
        // Where the notes stand at this moment, so a slide broken into by another chord sets out
        // from wherever the notes have got to rather than from where the last slide began.
        const standing = voices.notes.map((voice) => voice.oscillator.frequency.value);
        const arriving = heard.map((note) => note.hz);
        const pairing = pairByNearestPitch(standing, arriving);

        const gains = noteGains(
            heard.map((note) => note.volume),
            heard.length,
        );
        this.soundingGains = gains.reduce((sum, own) => sum + own, 0);
        rampTo(voices.gain.gain, chordGain(loudness.chord), now, arrivesAt);

        const notes = arriving.map((hz, note) => {
            const from = pairing.reachedBy[note];
            if (from === null) return this.startVoice(hz, gains[note], voices.gain, now, arrivesAt);

            const voice = voices.notes[from];
            const pitch = voice.oscillator.frequency;
            pitch.cancelScheduledValues(now);
            pitch.setValueAtTime(pitch.value, now);
            // An even growth in frequency is an even slide in cents.
            pitch.exponentialRampToValueAtTime(hz, arrivesAt);
            rampTo(voice.gain.gain, gains[note], now, arrivesAt);
            return voice;
        });

        for (const [note, voice] of voices.notes.entries()) {
            if (pairing.slidesTo[note] !== null) continue;
            rampTo(voice.gain.gain, 0, now, arrivesAt);
            voice.oscillator.stop(arrivesAt);
            voice.oscillator.addEventListener('ended', () => voice.gain.disconnect());
        }

        this.followTheLowestNote(arriving, standing, pairing.reachedBy, now, arrivesAt);
        this.voices = { notes, gain: voices.gain };
        return arriving;
    }

    /**
     * How far the chord now sounding reaches past the output volume at the moment its notes line up.
     *
     * Zero while nothing is sounding.
     */
    peakFactor(): number {
        return this.soundingGains * shapeOf(this.settings.sound).peak;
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
        this.soundOn(oscillator);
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
            lowestNote: this.lowestNote,
        };
    }

    update(settings: PlayerSettings): void {
        this.settings = settings;
        if (this.master && this.context) {
            this.master.gain.setTargetAtTime(this.masterGain(), this.context.currentTime, 0.01);
        }
        for (const voice of this.voices?.notes ?? []) {
            this.soundOn(voice.oscillator);
        }
    }

    dispose(): void {
        this.releaseVoices();
        void this.context?.close();
        this.waves.clear();
        this.context = null;
        this.master = null;
        this.analyser = null;
    }

    /**
     * Starts one note, either standing at its gain from the first moment or fading in by this one.
     *
     * A note the chord arrives on with nothing behind it comes in over the slide, so a chord gaining
     * a note never steps a gain.
     */
    private startVoice(
        hz: number,
        gain: number,
        chord: GainNode,
        now: number,
        arrivesAt: number,
    ): Voice {
        const context = this.wake();

        const own = context.createGain();
        if (arrivesAt > now) {
            own.gain.setValueAtTime(0, now);
            own.gain.linearRampToValueAtTime(gain, arrivesAt);
        } else {
            own.gain.setValueAtTime(gain, now);
        }
        own.connect(chord);

        const oscillator = context.createOscillator();
        this.soundOn(oscillator);
        oscillator.frequency.setValueAtTime(hz, now);
        oscillator.connect(own);
        oscillator.start();
        return { oscillator, gain: own };
    }

    /**
     * Records where the note the chord arrives lowest on travels over the slide.
     *
     * A note sliding into place carries on the turns it has already made, so the drawing turns
     * gradually at the note's own changing rate. A chord arriving lowest on a note with nothing
     * behind it takes up that note's own cycle from the moment it begins.
     */
    private followTheLowestNote(
        arriving: number[],
        standing: number[],
        reachedBy: (number | null)[],
        now: number,
        arrivesAt: number,
    ): void {
        let lowest = 0;
        arriving.forEach((hz, note) => {
            if (hz < arriving[lowest]) lowest = note;
        });

        const from = reachedBy[lowest];
        const toHz = arriving[lowest];
        if (from === null) {
            this.lowestNote = [{ from: now, to: now, fromHz: toHz, toHz, turnsAtStart: 0 }];
            return;
        }

        const stretch: PitchStretch = {
            from: now,
            to: arrivesAt,
            fromHz: standing[from],
            toHz,
            turnsAtStart: turnsThrough(this.lowestNote, now),
        };
        // Only the stretches the drawing can still ask about are kept, and the one the oldest
        // sample falls in is among them.
        const oldest = now - PITCH_MEMORY_SECONDS;
        let firstKept = 0;
        this.lowestNote.forEach((held, at) => {
            if (held.from <= oldest) firstKept = at;
        });
        this.lowestNote = [...this.lowestNote.slice(firstKept), stretch];
    }

    /**
     * How loud everything on the page sounds: the output volume, with the chosen sound levelled.
     *
     * Squaring the slider position makes it track loudness instead of amplitude. Every sound is
     * brought to a sine's loudness here, in the one place every note passes through, so changing
     * sound while a chord is sounding changes the tone and not the level.
     */
    private masterGain(): number {
        return this.settings.volume * this.settings.volume * shapeOf(this.settings.sound).loudnessScale;
    }

    /**
     * Sets an oscillator to the chosen sound, either as a shape the output carries or as a wave.
     *
     * The wave of a sound is built once per sound, so a chord of six notes builds one wave between
     * them, and every note stays one oscillator whatever the sound is made of.
     */
    private soundOn(oscillator: OscillatorNode): void {
        const { builtIn, partials } = shapeOf(this.settings.sound);
        if (builtIn) {
            oscillator.type = builtIn;
            return;
        }
        oscillator.setPeriodicWave(this.waveFor(this.settings.sound, partials));
    }

    private waveFor(sound: Sound, partials: Partial[]): PeriodicWave {
        const held = this.waves.get(sound);
        if (held) return held;
        const built = waveOf(this.wake(), partials);
        this.waves.set(sound, built);
        return built;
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
        this.soundingGains = 0;

        const silentAt = context.currentTime + FADE_OUT_SECONDS;
        rampTo(voices.gain.gain, 0, context.currentTime, silentAt);

        for (const voice of voices.notes) voice.oscillator.stop(silentAt);
        voices.notes[0]?.oscillator.addEventListener('ended', () => {
            for (const voice of voices.notes) voice.gain.disconnect();
            voices.gain.disconnect();
        });
    }
}
