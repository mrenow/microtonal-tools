/**
 * What sounds the app offers on its own and what each one is made of.
 *
 * Each of the nine holds an exact steady pitch: a note is one wave whose harmonics stand at whole
 * multiples of the note's own frequency, so nothing wavers, dies away, or beats against itself, and
 * a chord's beating says something about the tuning rather than about the sound. A harmonic may
 * stand at any multiple of the note, which is what lets a sound built by hand hold one off the whole
 * numbers.
 */

const TURN = Math.PI * 2;

/** One harmonic of a sound: the multiple of the note it stands at, how loud it is, and where in its own cycle it begins. */
export type Partial = {
    /** Multiple of the note's frequency the harmonic stands at. */
    multiple: number;
    amplitude: number;
    /** Radians the harmonic is carried forward by, which moves the wave's steepest slope and nothing else. */
    phase: number;
};

/** Every sound on offer, in the order the picker lists them. */
export const SOUNDS = [
    'sine',
    'triangle',
    'sawtooth',
    'square',
    'organ',
    'clarinet',
    'harmonic stack',
    'soft square',
    'soft sawtooth',
] as const;

export type Sound = (typeof SOUNDS)[number];

/**
 * The highest whole multiple a sound may name.
 *
 * A wave is carried to the output as one harmonic per entry of a pair of arrays, and this is the
 * last entry those arrays hold. At this harmonic a note sheds nothing until its fundamental falls
 * below about 3 Hz, which is under hearing, so no note ever loses a harmonic it should have kept.
 */
export const HIGHEST_PARTIAL = 8191;

/** What a sound is made of, and how it stands against the others. */
export type SoundShape = {
    /**
     * The shape the output already carries for this sound, or null for a sound named by its harmonics.
     */
    builtIn: OscillatorType | null;
    /** The harmonics the sound is made of, rising, and empty for a sound the output already carries. */
    partials: Partial[];
    /** What a note of this sound is multiplied by so it carries the same loudness as a sine. */
    loudnessScale: number;
    /**
     * The furthest a note of this sound reaches once it is matched to a sine's loudness, over every
     * pitch it is played at.
     *
     * One for a sine, so this is how much further than a sine a chord of this sound reaches, and it
     * is what says how much room the output volume has to leave.
     */
    peak: number;
};

/**
 * How loud a sine of amplitude one is, which is the loudness every sound is brought to.
 */
const SINE_RMS = Math.SQRT1_2;

/**
 * What a sound is multiplied by so it carries a sine's loudness, from the harmonics it is made of.
 *
 * The loudness of a run of harmonics is the root sum of their squared amplitudes over root two,
 * whatever multiples they stand at and whatever their phases, so this needs no measuring.
 */
export const loudnessScaleOf = (partials: Partial[]): number => {
    const power = partials.reduce((sum, { amplitude }) => sum + amplitude * amplitude, 0);
    return power > 0 ? 1 / Math.sqrt(power) : 0;
};

/** A run of harmonics at one over the harmonic number, the series a sound built from a list holds. */
const fallingHarmonics = (harmonics: number[], phaseAt: (harmonic: number) => number): Partial[] =>
    harmonics.map((harmonic) => ({
        multiple: harmonic,
        amplitude: 1 / harmonic,
        phase: phaseAt(harmonic),
    }));

const NO_PHASE = () => 0;

/**
 * Where a harmonic of the soft pair begins its cycle.
 *
 * Spreading the harmonics through the cycle takes out the single steep edge a sine-phase square or
 * sawtooth carries, which is what "soft" names. It leaves every frequency and amplitude untouched,
 * so a soft sound beats against another note exactly as its namesake does.
 */
const spreadPhase = (harmonic: number): number => TURN * Math.pow(harmonic, 1.5);

const upTo = (highest: number, step: number, from: number = 1): number[] => {
    const harmonics: number[] = [];
    for (let harmonic = from; harmonic <= highest; harmonic += step) harmonics.push(harmonic);
    return harmonics;
};

const ORGAN = fallingHarmonics([1, 2, 3, 4], NO_PHASE);
const CLARINET = fallingHarmonics([1, 3, 5, 7], NO_PHASE);
const HARMONIC_STACK = fallingHarmonics(upTo(8, 1), NO_PHASE);
const SOFT_SQUARE = fallingHarmonics(upTo(HIGHEST_PARTIAL, 2), spreadPhase);
const SOFT_SAWTOOTH = fallingHarmonics(upTo(HIGHEST_PARTIAL, 1), spreadPhase);

/**
 * A sound the output already carries, levelled from how loud that shape comes out of the output.
 *
 * The loudness is what the output was measured to play rather than what the plain series says: a
 * sawtooth and a square are handed back with their overshoot brought back inside full scale, which
 * leaves them about a decibel and a half quieter than the series alone would make them. Every one of
 * the four comes out reaching one, so what such a sound reaches once levelled is what it is levelled
 * by.
 */
const alreadyCarried = (builtIn: OscillatorType, rms: number): SoundShape => ({
    builtIn,
    partials: [],
    loudnessScale: SINE_RMS / rms,
    peak: SINE_RMS / rms,
});

/**
 * A sound named by its harmonics, with the furthest it reaches at any pitch.
 *
 * The furthest it reaches is written down rather than worked out, since measuring a wave of
 * thousands of harmonics at every pitch is far too dear to do while a note is being struck; the
 * tests beside this file measure it and hold this number to it.
 */
const madeOfHarmonics = (partials: Partial[], peak: number): SoundShape => ({
    builtIn: null,
    partials,
    loudnessScale: loudnessScaleOf(partials),
    peak,
});

/**
 * How loud each shape the output already carries plays, measured low in the range.
 *
 * A sine and a triangle come out exactly as their series says. A sawtooth and a square do not: the
 * output holds them inside full scale after dropping the harmonics that would not fit, which takes
 * the overshoot at their edge back down and the rest of the wave with it. Both drift about half a
 * decibel quieter over the top octave anyone works in, which is under what is heard as a change.
 */
const MEASURED_RMS = { sine: SINE_RMS, triangle: 0.5775, sawtooth: 0.4885, square: 0.8476 };

const SHAPES: Record<Sound, SoundShape> = {
    sine: alreadyCarried('sine', MEASURED_RMS.sine),
    triangle: alreadyCarried('triangle', MEASURED_RMS.triangle),
    sawtooth: alreadyCarried('sawtooth', MEASURED_RMS.sawtooth),
    square: alreadyCarried('square', MEASURED_RMS.square),
    organ: madeOfHarmonics(ORGAN, 1.281),
    clarinet: madeOfHarmonics(CLARINET, 0.86),
    'harmonic stack': madeOfHarmonics(HARMONIC_STACK, 1.355),
    // The soft pair reaches furthest of the nine, and reaches further the more harmonics fit, so
    // these are what they come to low in the range where every harmonic anyone hears is carried.
    'soft square': madeOfHarmonics(SOFT_SQUARE, 1.435),
    'soft sawtooth': madeOfHarmonics(SOFT_SAWTOOTH, 1.632),
};

export const shapeOf = (sound: Sound): SoundShape => SHAPES[sound];

/** Whether a name is one of the sounds on offer. */
export const isSound = (value: unknown): value is Sound => SOUNDS.includes(value as Sound);

/**
 * The harmonics of a sound a note at this pitch carries, which are those below half the sample rate.
 *
 * A harmonic above half the sample rate cannot be told from a lower one and would fold back down to
 * beat against the note itself, so every sound sheds its top harmonics as the note rises. A sound
 * of a few harmonics keeps all of them until the note passes a few thousand hertz; the soft pair,
 * holding every harmonic there is, sheds some at any pitch and so is brighter low down. A sound the
 * reader built sheds its own the same way, wherever its harmonics stand.
 */
export const partialsHeardAt = (
    partials: Partial[],
    hz: number,
    sampleRate: number,
): Partial[] => {
    const highest = sampleRate / 2;
    return partials.filter(({ multiple }) => multiple * hz < highest);
};
