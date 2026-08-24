/**
 * A sound built by placing its harmonics by hand, and how any sound a project plays is found.
 *
 * A harmonic stands at any multiple of the note the reader drags it to, so 3.01 is allowed and is
 * not the third harmonic. A sound whose every harmonic stands at a whole multiple holds an exact
 * steady pitch exactly as the nine the app offers do; one with a harmonic off the whole numbers
 * beats against itself, which is the reader's to ask for.
 */

import { isSound, loudnessScaleOf, shapeOf, type Partial, type Sound, type SoundShape } from './sounds';

/** Tells one sound the reader built from another, drawn at random so ids from two projects never collide. */
export type SoundId = string;

/** How a project names the sound it plays: one of the nine built-ins by its name, or a sound of its own by its id. */
export type SoundName = string;

/** One harmonic the reader placed: where it stands as a multiple of the note, and how loud it is. */
export type Harmonic = { multiple: number; decibels: number };

/** A sound built by placing its harmonics, held by the project it belongs to. */
export type CustomSound = { id: SoundId; name: string; harmonics: Harmonic[] };

/** The most harmonics one sound may hold. */
export const MOST_HARMONICS = 64;

/** Where the loudest harmonic of a sound stands, which is where the harmonic at the fundamental is pinned. */
export const FULL_DECIBELS = 0;

/** The floor of the level axis, where a harmonic is silent. */
export const QUIETEST_DECIBELS = -60;

/** Where the harmonic that is always there stands. */
export const FUNDAMENTAL_MULTIPLE = 1;

const DEFAULT_SOUND: Sound = 'triangle';

/** The sound anything pointing at a sound that has gone is handed back to. */
export const DEFAULT_SOUND_NAME: SoundName = DEFAULT_SOUND;

/** How loud a level in decibels is as an amplitude, silent at the floor. */
export const amplitudeOfDecibels = (decibels: number): number =>
    decibels <= QUIETEST_DECIBELS ? 0 : Math.pow(10, decibels / 20);

/** What level in decibels an amplitude stands at. */
export const decibelsOfAmplitude = (amplitude: number): number =>
    amplitude > 0 ? 20 * Math.log10(amplitude) : QUIETEST_DECIBELS;

/** The harmonics of a sound as the partials the output plays, rising, each beginning its cycle at zero. */
export const partialsOf = (sound: CustomSound): Partial[] =>
    [...sound.harmonics]
        .sort((one, other) => one.multiple - other.multiple)
        .map(({ multiple, decibels }) => ({
            multiple,
            amplitude: amplitudeOfDecibels(decibels),
            phase: 0,
        }));

/** Whether every harmonic of a sound stands at a whole multiple of the note, so the note holds an exact steady pitch. */
export const everyMultipleIsWhole = (sound: CustomSound): boolean =>
    sound.harmonics.every(({ multiple }) => Number.isInteger(multiple));

/**
 * What a sound the reader built is made of and how it stands against the others.
 *
 * How far it reaches is worked out from its own harmonics rather than written down: every placed
 * harmonic begins its cycle at zero, so they all line up at the start of the note and the furthest
 * the note reaches is the sum of the amplitudes once levelled. That is what the mark on the chord
 * fader reads, so the mark moves as a harmonic is made quieter or another is added.
 */
export const shapeOfCustomSound = (sound: CustomSound): SoundShape => {
    const partials = partialsOf(sound);
    const loudnessScale = loudnessScaleOf(partials);
    const reach = partials.reduce((sum, { amplitude }) => sum + amplitude, 0);
    return { builtIn: null, partials, loudnessScale, peak: loudnessScale * reach };
};

/** A sound of these harmonics under this name, drawing an id of its own. */
export const soundBuiltFrom = (name: string, harmonics: Harmonic[]): CustomSound => ({
    id: newSoundId(),
    name,
    harmonics: harmonics.map((harmonic) => ({ ...harmonic })),
});

/**
 * The harmonics a copy of a sound starts from: the sound's own, cut to the most a sound may hold.
 *
 * A copy stands entirely on its own from the moment it is made: nothing the copy is later dragged to
 * reaches back to what it came from. The four shapes the output already carries have no written list
 * of harmonics, so a copy of one is worked out from the series it is named after.
 */
export const harmonicsCopiedFrom = (from: SoundName, sounds: CustomSound[]): Harmonic[] => {
    const own = customSoundNamed(from, sounds);
    if (own) return own.harmonics.map((harmonic) => ({ ...harmonic }));

    const builtIn = isSound(from) ? from : DEFAULT_SOUND;
    const carried = SERIES_OF_THE_CARRIED[builtIn];
    if (carried) return carried();
    return shapeOf(builtIn)
        .partials.slice(0, MOST_HARMONICS)
        .map(({ multiple, amplitude }) => harmonicAt(multiple, amplitude));
};

/** The sound of the project this name points at, or null where it names one of the built-ins or nothing at all. */
export const customSoundNamed = (name: SoundName, sounds: CustomSound[]): CustomSound | null =>
    sounds.find((sound) => sound.id === name) ?? null;

/** What a sound is made of, whether one of the nine built-ins or one this project holds. */
export const soundShapeNamed = (name: SoundName, sounds: CustomSound[]): SoundShape => {
    if (isSound(name)) return shapeOf(name);
    const own = customSoundNamed(name, sounds);
    return own ? shapeOfCustomSound(own) : shapeOf(DEFAULT_SOUND);
};

/** Whether a name reaches a sound: one of the nine built-ins, or a sound this project holds. */
export const namesASound = (name: unknown, sounds: CustomSound[]): name is SoundName =>
    isSound(name) || (typeof name === 'string' && customSoundNamed(name, sounds) !== null);

/** What the picker calls a sound, whether one of the nine built-ins or one this project holds. */
export const soundCalled = (name: SoundName, sounds: CustomSound[]): string =>
    isSound(name) ? name : (customSoundNamed(name, sounds)?.name ?? name);

/** A name no other sound carries, drawn at random so ids from two projects never collide. */
const newSoundId = (): SoundId =>
    `sound-${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;

const harmonicAt = (multiple: number, amplitude: number): Harmonic => ({
    multiple,
    decibels: Math.max(QUIETEST_DECIBELS, decibelsOfAmplitude(amplitude)),
});

/**
 * The series each shape the output already carries is named after, cut to the most a sound may hold.
 *
 * A sine is the fundamental alone, a sawtooth every harmonic at one over its number, a square the
 * odd harmonics at the same, and a triangle the odd harmonics at one over the square of its number.
 * A triangle's series alternates in sign, and a placed harmonic carries no phase of its own, so a
 * copy takes the size of each and leaves the sign behind.
 */
const SERIES_OF_THE_CARRIED: { [name in Sound]?: () => Harmonic[] } = {
    sine: () => [harmonicAt(FUNDAMENTAL_MULTIPLE, 1)],
    sawtooth: () =>
        Array.from({ length: MOST_HARMONICS }, (_unused, at) => harmonicAt(at + 1, 1 / (at + 1))),
    square: () =>
        Array.from({ length: MOST_HARMONICS }, (_unused, at) =>
            harmonicAt(2 * at + 1, 1 / (2 * at + 1)),
        ),
    triangle: () =>
        Array.from({ length: MOST_HARMONICS }, (_unused, at) =>
            harmonicAt(2 * at + 1, 1 / ((2 * at + 1) * (2 * at + 1))),
        ),
};
