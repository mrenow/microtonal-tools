import { describe, expect, it } from 'vitest';
import {
    aWeighting,
    barkCriticalBandwidth,
    barkToHz,
    dissonanceOf,
    hzToBark,
    plompLevelt,
} from './dissonance';

/** The harmonics of the organ sound, as frequencies on a fundamental and their squared amplitudes. */
const organOn = (fundamentalHz: number): { frequencies: number[]; intensities: number[] } => {
    const multiples = [1, 2, 3, 4];
    return {
        frequencies: multiples.map((multiple) => fundamentalHz * multiple),
        intensities: multiples.map((multiple) => (1 / multiple) ** 2),
    };
};

/** The organ harmonics sounded against a copy of themselves this far above, rising. */
const twoCopies = (fundamentalHz: number, cents: number) => {
    const below = organOn(fundamentalHz);
    const above = organOn(fundamentalHz * Math.pow(2, cents / 1200));
    const pairs = below.frequencies
        .map((hz, at) => ({ hz, intensity: below.intensities[at] }))
        .concat(above.frequencies.map((hz, at) => ({ hz, intensity: above.intensities[at] })))
        .sort((one, other) => one.hz - other.hz);
    return {
        frequencies: pairs.map(({ hz }) => hz),
        intensities: pairs.map(({ intensity }) => intensity),
    };
};

const roughnessAt = (fundamentalHz: number, cents: number): number => {
    const { frequencies, intensities } = twoCopies(fundamentalHz, cents);
    return dissonanceOf(frequencies, intensities);
};

const A_FIFTH = 701.955;

/** Slack for the last digit of the arithmetic, far under anything the ear could tell apart. */
const A_HAIR = 1e-9;

describe('where a frequency stands on the Bark scale', () => {
    it('rises with the frequency', () => {
        expect(hzToBark(50)).toBeCloseTo(0.416378, 6);
        expect(hzToBark(100)).toBeCloseTo(0.955738, 6);
        expect(hzToBark(261.625565)).toBeCloseTo(2.627229, 6);
        expect(hzToBark(440)).toBeCloseTo(4.385167, 6);
        expect(hzToBark(1000)).toBeCloseTo(8.527432, 6);
        expect(hzToBark(10000)).toBeCloseTo(22.279393, 6);
    });

    it('comes back to the frequency it was taken from', () => {
        for (const hz of [60, 100, 261.625565, 440, 1000, 5000, 10000]) {
            expect(barkToHz(hzToBark(hz))).toBeCloseTo(hz, 6);
        }
    });

    it('names a frequency for a place on the scale', () => {
        expect(barkToHz(1)).toBeCloseTo(104.2139, 4);
        expect(barkToHz(10)).toBeCloseTo(1267.7396, 4);
        expect(barkToHz(22)).toBeCloseTo(9407.4856, 4);
    });
});

describe("how wide the ear's band is", () => {
    it('widens as the scale climbs', () => {
        expect(barkCriticalBandwidth(hzToBark(100))).toBeCloseTo(81.9692, 4);
        expect(barkCriticalBandwidth(hzToBark(440))).toBeCloseTo(109.6726, 4);
        expect(barkCriticalBandwidth(hzToBark(1000))).toBeCloseTo(166.8692, 4);
        expect(barkCriticalBandwidth(hzToBark(5000))).toBeCloseTo(925.9032, 4);
    });
});

describe('the A-weighting', () => {
    it('stands at one about a thousand hertz and falls away either side', () => {
        expect(aWeighting(1000)).toBeCloseTo(1, 4);
        expect(aWeighting(50)).toBeCloseTo(0.030637, 6);
        expect(aWeighting(100)).toBeCloseTo(0.110345, 6);
        expect(aWeighting(440)).toBeCloseTo(0.62409, 5);
        expect(aWeighting(10000)).toBeCloseTo(0.750922, 6);
    });
});

describe('how rough two partials are for how far apart they stand', () => {
    it('is smoothest where they meet and where they are a band apart', () => {
        expect(plompLevelt(0)).toBeCloseTo(1, 3);
        expect(plompLevelt(1.18)).toBe(1);
        expect(plompLevelt(1.2)).toBe(1);
        expect(plompLevelt(-1)).toBe(1);
    });

    it('is roughest about a quarter of a band apart', () => {
        expect(plompLevelt(0.25)).toBeCloseTo(0.005724, 6);
        expect(plompLevelt(0.5)).toBeCloseTo(0.403868, 6);
        expect(plompLevelt(1)).toBeCloseTo(0.966864, 6);
    });
});

describe('how rough partials are together', () => {
    it('reads nothing for one partial alone', () => {
        expect(dissonanceOf([440], [1])).toBe(0);
    });

    it('reads nothing for two copies at the same pitch', () => {
        expect(dissonanceOf([440, 440], [1, 1])).toBe(0);
    });

    it('reads nothing where the lists are of different lengths', () => {
        expect(dissonanceOf([440, 880], [1])).toBe(0);
    });

    it('leaves out what stands below fifty hertz', () => {
        const under = dissonanceOf([30, 31], [1, 1]);
        expect(under).toBe(0);
    });

    it('leaves out what stands above ten thousand hertz', () => {
        expect(dissonanceOf([10500, 10600], [1, 1])).toBe(0);
    });

    it('never leaves nothing at all and half', () => {
        for (let cents = 0; cents <= 2400; cents += 7) {
            const reading = roughnessAt(261.625565, cents);
            expect(reading).toBeGreaterThanOrEqual(0);
            expect(reading).toBeLessThanOrEqual(0.5 + A_HAIR);
        }
    });

    it('moves with the pitch it is taken at, so a curve describes the pitch it is drawn on', () => {
        expect(roughnessAt(65.406391, A_FIFTH)).toBeCloseTo(0.348, 3);
        expect(roughnessAt(261.625565, A_FIFTH)).toBeCloseTo(0.029, 3);
        expect(roughnessAt(1046.502261, A_FIFTH)).toBeCloseTo(0.014, 3);
    });

    it('reads the organ harmonics against a copy of themselves on a C4 fundamental', () => {
        expect(roughnessAt(261.625565, 498.045)).toBeCloseTo(0.107, 3);
        expect(roughnessAt(261.625565, A_FIFTH)).toBeCloseTo(0.029, 3);
        expect(roughnessAt(261.625565, 1200)).toBeCloseTo(0, 6);
        expect(roughnessAt(261.625565, 400)).toBeCloseTo(0.182, 3);
        expect(roughnessAt(261.625565, 700)).toBeCloseTo(0.047, 3);
    });
});
