import { describe, expect, it } from 'vitest';
import {
    HIGHEST_PARTIAL,
    loudnessScaleOf,
    partialsHeardAt,
    shapeOf,
    SOUNDS,
    type Partial,
} from './sounds';

const TURN = Math.PI * 2;

/** A sine's loudness, which every sound is matched to. */
const SINE_RMS = Math.SQRT1_2;

/** Where a run of harmonics stands at one moment of its cycle, once matched to a sine's loudness. */
const amplitudeAt = (partials: Partial[], scale: number, turn: number): number =>
    scale *
    partials.reduce(
        (sum, { multiple, amplitude, phase }) =>
            sum + amplitude * Math.sin(multiple * turn + phase),
        0,
    );

/** Enough moments of one cycle to catch the highest harmonic where it is steepest. */
const momentsOver = (partials: Partial[]): number =>
    Math.max(1 << 13, 64 * (partials[partials.length - 1]?.multiple ?? 1));

/** The furthest a run of harmonics reaches over one cycle, measured moment by moment. */
function peakOver(partials: Partial[], scale: number): number {
    const moments = momentsOver(partials);
    let peak = 0;
    for (let at = 0; at < moments; at++) {
        const reach = Math.abs(amplitudeAt(partials, scale, (TURN * at) / moments));
        if (reach > peak) peak = reach;
    }
    return peak;
}

/** How loud a run of harmonics is, measured over one cycle rather than worked out. */
function rmsOver(partials: Partial[], scale: number): number {
    const moments = momentsOver(partials);
    let power = 0;
    for (let at = 0; at < moments; at++) {
        const reach = amplitudeAt(partials, scale, (TURN * at) / moments);
        power += reach * reach;
    }
    return Math.sqrt(power / moments);
}

/**
 * The two shapes the output carries that come out exactly as their series says.
 *
 * A sawtooth and a square do not: the output holds them inside full scale after dropping the
 * harmonics that would not fit, so how loud they play is measured in the running app rather than
 * worked out here.
 */
const PLAYED_AS_WRITTEN = {
    sine: (turn: number) => Math.sin(turn),
    triangle: (turn: number) => (2 / Math.PI) * Math.asin(Math.sin(turn)),
};

function rmsOfShape(shape: (turn: number) => number, scale: number): number {
    const moments = 1 << 16;
    let power = 0;
    for (let at = 0; at < moments; at++) {
        const reach = scale * shape((TURN * at) / moments);
        power += reach * reach;
    }
    return Math.sqrt(power / moments);
}

/** The soft pair as the reader wrote them, over as many terms as the test asks for. */
const softSeries = (odd: boolean, terms: number) => (turn: number) => {
    let reach = 0;
    for (let term = 1; term <= terms; term++) {
        const harmonic = odd ? 2 * term - 1 : term;
        reach += (1 / harmonic) * Math.sin(harmonic * (turn + TURN * Math.pow(harmonic, 0.5)));
    }
    return reach;
};

const MADE_OF_HARMONICS = ['organ', 'clarinet', 'harmonic stack', 'soft square', 'soft sawtooth'] as const;
const SHORT_LISTS = ['organ', 'clarinet', 'harmonic stack'] as const;
const SOFT_PAIR = ['soft square', 'soft sawtooth'] as const;

describe('the sounds on offer', () => {
    it('offers nine, the four the output already carries and five built from harmonics', () => {
        expect([...SOUNDS]).toEqual([
            'sine',
            'triangle',
            'sawtooth',
            'square',
            'organ',
            'clarinet',
            'harmonic stack',
            'soft square',
            'soft sawtooth',
        ]);
    });

    it.each(MADE_OF_HARMONICS)(
        'builds %s from whole multiples of the note, so it holds an exact steady pitch',
        (sound) => {
            const { partials } = shapeOf(sound);
            for (const { multiple, amplitude } of partials) {
                expect(Number.isInteger(multiple)).toBe(true);
                expect(multiple).toBeGreaterThanOrEqual(1);
                expect(amplitude).toBeGreaterThan(0);
            }
            const rising = partials.map(({ multiple }) => multiple);
            expect(rising).toEqual([...rising].sort((one, other) => one - other));
            expect(new Set(rising).size).toBe(rising.length);
        },
    );

    it('names the harmonics of organ, clarinet and the harmonic stack, each at one over its number', () => {
        expect(shapeOf('organ').partials).toEqual([
            { multiple: 1, amplitude: 1, phase: 0 },
            { multiple: 2, amplitude: 1 / 2, phase: 0 },
            { multiple: 3, amplitude: 1 / 3, phase: 0 },
            { multiple: 4, amplitude: 1 / 4, phase: 0 },
        ]);
        expect(shapeOf('clarinet').partials.map(({ multiple }) => multiple)).toEqual([1, 3, 5, 7]);
        expect(shapeOf('harmonic stack').partials.map(({ multiple }) => multiple)).toEqual([
            1, 2, 3, 4, 5, 6, 7, 8,
        ]);
    });
});

describe('the soft pair', () => {
    it('runs the square series to the highest harmonic a wave holds', () => {
        const { partials } = shapeOf('soft square');
        expect(partials[0]).toEqual({ multiple: 1, amplitude: 1, phase: TURN });
        expect(partials[partials.length - 1].multiple).toBe(HIGHEST_PARTIAL);
        for (const { multiple } of partials) expect(multiple % 2).toBe(1);
    });

    it('runs the sawtooth series the same way, over every harmonic rather than the odd ones', () => {
        const { partials } = shapeOf('soft sawtooth');
        expect(partials.map(({ multiple }) => multiple).slice(0, 4)).toEqual([1, 2, 3, 4]);
        expect(partials[partials.length - 1].multiple).toBe(HIGHEST_PARTIAL);
    });

    it.each([
        ['soft square', true],
        ['soft sawtooth', false],
    ] as const)('draws %s exactly as the formula it was asked for does', (sound, odd) => {
        const terms = 24;
        const written = softSeries(odd, terms);
        const partials = shapeOf(sound).partials.slice(0, terms);
        for (let at = 0; at < 64; at++) {
            const turn = (TURN * at) / 64;
            expect(amplitudeAt(partials, 1, turn)).toBeCloseTo(written(turn), 9);
        }
    });

    it.each([
        ['soft square', 2, 1],
        ['soft sawtooth', 1, 0],
    ] as const)(
        'holds %s at the harmonics and amplitudes its namesake has, so the two beat alike',
        (sound, step, standingAt) => {
            // A square is the odd harmonics at one over the harmonic number, a sawtooth every
            // harmonic at the same, which is exactly what these hold.
            for (const { multiple, amplitude } of shapeOf(sound).partials.slice(0, 64)) {
                expect(multiple % step).toBe(standingAt);
                expect(amplitude).toBeCloseTo(1 / multiple, 12);
            }
        },
    );

    it.each(SOFT_PAIR)(
        'spreads the phases of %s through the cycle, which is the only way it differs from its namesake',
        (sound) => {
            const phases = shapeOf(sound)
                .partials.slice(0, 32)
                .map(({ phase }) => phase % TURN);
            expect(new Set(phases.map((phase) => phase.toFixed(3))).size).toBeGreaterThan(24);
        },
    );
});

describe('matching every sound to a sine loudness', () => {
    it.each(MADE_OF_HARMONICS)(
        'works out the scale for %s in closed form, coming to what measuring a cycle gives',
        (sound) => {
            const partials = shapeOf(sound).partials.slice(0, 64);
            expect(rmsOver(partials, loudnessScaleOf(partials))).toBeCloseTo(SINE_RMS, 6);
        },
    );

    it.each(SHORT_LISTS)('brings %s to a sine loudness', (sound) => {
        const { partials, loudnessScale } = shapeOf(sound);
        expect(rmsOver(partials, loudnessScale)).toBeCloseTo(SINE_RMS, 6);
    });

    it.each([
        ['soft square', Math.PI * Math.PI / 8],
        ['soft sawtooth', Math.PI * Math.PI / 6],
    ] as const)('brings %s to a sine loudness over its whole run of harmonics', (sound, power) => {
        // The run is far too long to measure a cycle of, but the power its amplitudes carry is a
        // series with a known sum: over the odd harmonics for a square, over all of them otherwise.
        expect(shapeOf(sound).loudnessScale).toBeCloseTo(1 / Math.sqrt(power), 3);
    });

    it.each(['sine', 'triangle'] as const)(
        'brings %s, which the output plays exactly as its series says, to the same loudness',
        (sound) => {
            expect(rmsOfShape(PLAYED_AS_WRITTEN[sound], shapeOf(sound).loudnessScale)).toBeCloseTo(
                SINE_RMS,
                3,
            );
        },
    );

    it.each([
        ['sawtooth', 0.4885],
        ['square', 0.8476],
    ] as const)(
        'brings %s to the same loudness from what the output was measured to play, which is quieter than its series alone',
        (sound, played) => {
            expect(shapeOf(sound).loudnessScale).toBeCloseTo(SINE_RMS / played, 4);
            expect(shapeOf(sound).loudnessScale).toBeGreaterThan(
                SINE_RMS / (sound === 'square' ? 1 : 1 / Math.sqrt(3)),
            );
        },
    );

    it('leaves a sine alone, since it is what the others are matched to', () => {
        expect(shapeOf('sine').loudnessScale).toBeCloseTo(1, 12);
    });
});

describe('how far a matched sound reaches, which is the room the output volume must leave', () => {
    it.each(['sine', 'triangle', 'sawtooth', 'square'] as const)(
        'says %s reaches its own amplitude once matched, the output holding each of the four at one',
        (sound) => {
            expect(shapeOf(sound).peak).toBeCloseTo(shapeOf(sound).loudnessScale, 9);
        },
    );

    it.each(SHORT_LISTS)('holds %s to what measuring a cycle gives', (sound) => {
        const { partials, loudnessScale, peak } = shapeOf(sound);
        const measured = peakOver(partials, loudnessScale);
        expect(measured).toBeLessThanOrEqual(peak);
        expect(measured).toBeCloseTo(peak, 2);
    });

    it.each(SOFT_PAIR)(
        'holds %s to the furthest it reaches at any count of harmonics',
        (sound) => {
            const { partials, loudnessScale, peak } = shapeOf(sound);
            const reached = [8, 16, 64, 256].map((count) =>
                peakOver(partials.slice(0, count), loudnessScale),
            );
            for (const measured of reached) expect(measured).toBeLessThanOrEqual(peak);
            expect(Math.max(...reached)).toBeCloseTo(peak, 2);
        },
    );

    it('reaches furthest of the nine on soft sawtooth, which is what the output volume is set against', () => {
        const furthest = Math.max(...SOUNDS.map((sound) => shapeOf(sound).peak));
        expect(shapeOf('soft sawtooth').peak).toBe(furthest);
        expect(furthest).toBeCloseTo(1.63, 2);
    });
});

describe('the harmonics a note carries', () => {
    it('keeps every harmonic below half the sample rate and drops the rest', () => {
        const heard = partialsHeardAt(shapeOf('harmonic stack').partials, 4000, 48000);
        expect(heard.map(({ multiple }) => multiple)).toEqual([1, 2, 3, 4, 5]);
    });

    it('leaves a sound naming a few harmonics whole until the note passes a few thousand hertz', () => {
        expect(partialsHeardAt(shapeOf('organ').partials, 1000, 48000)).toHaveLength(4);
        expect(partialsHeardAt(shapeOf('clarinet').partials, 1000, 48000)).toHaveLength(4);
        expect(partialsHeardAt(shapeOf('harmonic stack').partials, 1000, 48000)).toHaveLength(8);
    });

    it('makes the soft pair brighter low in the range, where more of its harmonics fit', () => {
        expect(partialsHeardAt(shapeOf('soft sawtooth').partials, 100, 48000)).toHaveLength(239);
        expect(partialsHeardAt(shapeOf('soft sawtooth').partials, 800, 48000)).toHaveLength(29);
        expect(partialsHeardAt(shapeOf('soft square').partials, 100, 48000)).toHaveLength(120);
    });

    it.each(MADE_OF_HARMONICS)(
        'leaves %s at the loudness it was matched to whatever it sheds, so one scale serves every pitch',
        (sound) => {
            const { partials, loudnessScale } = shapeOf(sound);
            const quieter = rmsOver(partials.slice(0, Math.min(8, partials.length)), loudnessScale);
            expect(20 * Math.log10(SINE_RMS / quieter)).toBeLessThan(1 / 3);
        },
    );
});

describe('a harmonic standing off the whole numbers', () => {
    /** A sound whose second harmonic stands a shade above twice the note, so the note beats. */
    const OFF_THE_WHOLE_NUMBERS: Partial[] = [
        { multiple: 1, amplitude: 1, phase: 0 },
        { multiple: 2.01, amplitude: 0.5, phase: 0 },
        { multiple: 3.5, amplitude: 0.25, phase: 0 },
    ];

    it('stands exactly where it was placed rather than at the harmonic it is near', () => {
        expect(OFF_THE_WHOLE_NUMBERS.map(({ multiple }) => multiple)).toEqual([1, 2.01, 3.5]);
    });

    it('is matched to a sine loudness the same way whole multiples are', () => {
        const scale = loudnessScaleOf(OFF_THE_WHOLE_NUMBERS);
        expect(scale).toBeCloseTo(1 / Math.sqrt(1 + 0.25 + 0.0625), 12);
    });

    it('is matched to what measuring a run of it gives, whatever multiples it stands at', () => {
        // Multiples that are not whole never repeat over one cycle of the note, so the loudness is
        // measured over a long enough run of them for the answer to settle.
        const scale = loudnessScaleOf(OFF_THE_WHOLE_NUMBERS);
        const moments = 1 << 18;
        let power = 0;
        for (let at = 0; at < moments; at++) {
            const reach = amplitudeAt(OFF_THE_WHOLE_NUMBERS, scale, (TURN * at * 64) / moments);
            power += reach * reach;
        }
        expect(Math.sqrt(power / moments)).toBeCloseTo(SINE_RMS, 3);
    });

    it('sheds what would reach half the sample rate exactly as a whole multiple does', () => {
        const high: Partial[] = [
            { multiple: 1, amplitude: 1, phase: 0 },
            { multiple: 40.5, amplitude: 0.1, phase: 0 },
        ];
        expect(partialsHeardAt(high, 200, 48000).map(({ multiple }) => multiple)).toEqual([1, 40.5]);
        expect(partialsHeardAt(high, 800, 48000).map(({ multiple }) => multiple)).toEqual([1]);
    });
});
