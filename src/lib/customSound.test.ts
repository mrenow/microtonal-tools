import { describe, expect, it } from 'vitest';
import {
    amplitudeOfDecibels,
    decibelsOfAmplitude,
    everyMultipleIsWhole,
    FULL_DECIBELS,
    FUNDAMENTAL_MULTIPLE,
    harmonicsCopiedFrom,
    MOST_HARMONICS,
    namesASound,
    partialsOf,
    QUIETEST_DECIBELS,
    shapeOfCustomSound,
    soundBuiltFrom,
    soundCalled,
    soundShapeNamed,
    type CustomSound,
    type Harmonic,
} from './customSound';
import { shapeOf } from './sounds';

const built = (harmonics: Harmonic[]): CustomSound => soundBuiltFrom('a sound of my own', harmonics);

/** The harmonic every sound holds, at the top of the level axis. */
const FUNDAMENTAL: Harmonic = { multiple: FUNDAMENTAL_MULTIPLE, decibels: FULL_DECIBELS };

describe('the level axis', () => {
    it('stands the loudest harmonic at its full amplitude', () => {
        expect(amplitudeOfDecibels(FULL_DECIBELS)).toBeCloseTo(1, 12);
    });

    it('silences a harmonic dragged to the floor, and anything under it', () => {
        expect(amplitudeOfDecibels(QUIETEST_DECIBELS)).toBe(0);
        expect(amplitudeOfDecibels(QUIETEST_DECIBELS - 20)).toBe(0);
    });

    it('halves the amplitude every six decibels down', () => {
        expect(amplitudeOfDecibels(-6)).toBeCloseTo(0.5, 2);
        expect(amplitudeOfDecibels(-20)).toBeCloseTo(0.1, 12);
    });

    it('reads a level back from the amplitude it stands at', () => {
        for (const decibels of [0, -3, -12, -45]) {
            expect(decibelsOfAmplitude(amplitudeOfDecibels(decibels))).toBeCloseTo(decibels, 9);
        }
    });

    it('reads silence as the floor of the axis', () => {
        expect(decibelsOfAmplitude(0)).toBe(QUIETEST_DECIBELS);
    });
});

describe('the harmonics a sound is played from', () => {
    it('hands them over rising, whatever order they were placed in', () => {
        const sound = built([
            { multiple: 3.5, decibels: -12 },
            FUNDAMENTAL,
            { multiple: 2, decibels: -6 },
        ]);
        expect(partialsOf(sound).map(({ multiple }) => multiple)).toEqual([1, 2, 3.5]);
    });

    it('begins every one of them at the same point of its cycle', () => {
        const sound = built([FUNDAMENTAL, { multiple: 2.01, decibels: -6 }]);
        for (const { phase } of partialsOf(sound)) expect(phase).toBe(0);
    });

    it('carries a harmonic on the floor as the silence it is', () => {
        const sound = built([FUNDAMENTAL, { multiple: 4, decibels: QUIETEST_DECIBELS }]);
        expect(partialsOf(sound).map(({ amplitude }) => amplitude)).toEqual([1, 0]);
    });
});

describe('whether a sound holds an exact steady pitch', () => {
    it('says it does while every harmonic stands at a whole multiple of the note', () => {
        expect(everyMultipleIsWhole(built([FUNDAMENTAL, { multiple: 7, decibels: -20 }]))).toBe(
            true,
        );
    });

    it('says it does not once one harmonic stands off the whole numbers', () => {
        expect(everyMultipleIsWhole(built([FUNDAMENTAL, { multiple: 3.01, decibels: -20 }]))).toBe(
            false,
        );
    });
});

describe('how far a sound the reader built reaches', () => {
    it('is one for the fundamental alone, which is a sine', () => {
        expect(shapeOfCustomSound(built([FUNDAMENTAL])).peak).toBeCloseTo(1, 9);
    });

    it('comes to the sum of the amplitudes once levelled, the harmonics all lining up at the start', () => {
        const sound = built([FUNDAMENTAL, { multiple: 2, decibels: -6 }]);
        const { partials, loudnessScale, peak } = shapeOfCustomSound(sound);
        const reach = partials.reduce((sum, { amplitude }) => sum + amplitude, 0);
        expect(peak).toBeCloseTo(loudnessScale * reach, 12);
    });

    it('comes down as a harmonic is made quieter, so the mark on the chord fader moves up', () => {
        const loud = shapeOfCustomSound(built([FUNDAMENTAL, { multiple: 2, decibels: -3 }]));
        const quieter = shapeOfCustomSound(built([FUNDAMENTAL, { multiple: 2, decibels: -18 }]));
        expect(quieter.peak).toBeLessThan(loud.peak);
    });

    it('goes up as a harmonic is added, so the mark on the chord fader comes down', () => {
        const alone = shapeOfCustomSound(built([FUNDAMENTAL]));
        const withMore = shapeOfCustomSound(
            built([FUNDAMENTAL, { multiple: 2, decibels: -6 }, { multiple: 3, decibels: -9 }]),
        );
        expect(withMore.peak).toBeGreaterThan(alone.peak);
    });

    it('is matched to a sine loudness like the nine, so dragging a harmonic changes tone alone', () => {
        const { partials, loudnessScale } = shapeOfCustomSound(
            built([FUNDAMENTAL, { multiple: 2.01, decibels: -6 }, { multiple: 5, decibels: -12 }]),
        );
        const power = partials.reduce((sum, { amplitude }) => sum + amplitude * amplitude, 0);
        expect(loudnessScale).toBeCloseTo(1 / Math.sqrt(power), 12);
    });

    it('is played from its own harmonics rather than from one of the nine', () => {
        expect(shapeOfCustomSound(built([FUNDAMENTAL])).builtIn).toBeNull();
    });
});

describe('copying a sound to start from', () => {
    it('takes the first sixty-four harmonics of soft sawtooth, which is written far longer', () => {
        const copied = harmonicsCopiedFrom('soft sawtooth', []);
        expect(copied).toHaveLength(MOST_HARMONICS);
        expect(copied.map(({ multiple }) => multiple).slice(0, 4)).toEqual([1, 2, 3, 4]);
        expect(shapeOf('soft sawtooth').partials.length).toBeGreaterThan(MOST_HARMONICS);
    });

    it('comes out of square as the odd harmonics at one over the harmonic number', () => {
        const copied = harmonicsCopiedFrom('square', []);
        expect(copied).toHaveLength(MOST_HARMONICS);
        for (const [at, { multiple, decibels }] of copied.entries()) {
            expect(multiple).toBe(2 * at + 1);
            expect(amplitudeOfDecibels(decibels)).toBeCloseTo(1 / multiple, 9);
        }
    });

    it('comes out of sine as the fundamental alone', () => {
        expect(harmonicsCopiedFrom('sine', [])).toEqual([FUNDAMENTAL]);
    });

    it('comes out of sawtooth as every harmonic at one over its number', () => {
        const copied = harmonicsCopiedFrom('sawtooth', []);
        expect(copied.map(({ multiple }) => multiple).slice(0, 5)).toEqual([1, 2, 3, 4, 5]);
        expect(amplitudeOfDecibels(copied[2].decibels)).toBeCloseTo(1 / 3, 9);
    });

    it('comes out of triangle as the odd harmonics at one over the square of the number', () => {
        const copied = harmonicsCopiedFrom('triangle', []);
        expect(copied.map(({ multiple }) => multiple).slice(0, 4)).toEqual([1, 3, 5, 7]);
        expect(amplitudeOfDecibels(copied[1].decibels)).toBeCloseTo(1 / 9, 9);
    });

    it('takes the harmonics of organ as they are written, at one over the harmonic number', () => {
        const copied = harmonicsCopiedFrom('organ', []);
        expect(copied.map(({ multiple }) => multiple)).toEqual([1, 2, 3, 4]);
        expect(amplitudeOfDecibels(copied[3].decibels)).toBeCloseTo(1 / 4, 9);
    });

    it('leaves a copy of a sound the reader built unrelated to what it came from', () => {
        const from = built([FUNDAMENTAL, { multiple: 2.5, decibels: -9 }]);
        const copied = harmonicsCopiedFrom(from.id, [from]);
        expect(copied).toEqual(from.harmonics);

        copied[1].multiple = 4;
        copied[1].decibels = -30;
        expect(from.harmonics[1]).toEqual({ multiple: 2.5, decibels: -9 });
    });

    it('gives a sound built from harmonics its own copy of them', () => {
        const harmonics = [FUNDAMENTAL, { multiple: 3, decibels: -12 }];
        const sound = soundBuiltFrom('mine', harmonics);
        harmonics[1].decibels = -40;
        expect(sound.harmonics[1].decibels).toBe(-12);
    });

    it('draws an id of its own for every sound built, so two never collide', () => {
        const ids = Array.from({ length: 32 }, () => soundBuiltFrom('mine', [FUNDAMENTAL]).id);
        expect(new Set(ids).size).toBe(ids.length);
    });
});

describe('finding the sound a name points at', () => {
    const mine = built([FUNDAMENTAL, { multiple: 2.01, decibels: -6 }]);

    it('reads one of the nine by its name', () => {
        expect(soundShapeNamed('clarinet', [mine])).toBe(shapeOf('clarinet'));
        expect(soundCalled('clarinet', [mine])).toBe('clarinet');
        expect(namesASound('clarinet', [mine])).toBe(true);
    });

    it('reads a sound of the project by its id', () => {
        expect(soundShapeNamed(mine.id, [mine]).partials).toEqual(partialsOf(mine));
        expect(soundCalled(mine.id, [mine])).toBe('a sound of my own');
        expect(namesASound(mine.id, [mine])).toBe(true);
    });

    it('hands a name reaching no sound back the sound everything falls to', () => {
        expect(soundShapeNamed('a sound that has gone', [mine])).toBe(shapeOf('triangle'));
        expect(namesASound('a sound that has gone', [mine])).toBe(false);
        expect(namesASound(7, [mine])).toBe(false);
    });
});
