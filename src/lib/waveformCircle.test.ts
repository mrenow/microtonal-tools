import { describe, expect, it } from 'vitest';
import {
    angleAtTurns,
    peakSquared,
    radiusFraction,
    sampleTime,
    trailAlpha,
    turnsOver,
    turnsThrough,
    turnsWhileSliding,
    type PitchStretch,
} from './waveformCircle';

const TURN = Math.PI * 2;
const SAMPLE_RATE = 48000;

describe('angleAtTurns', () => {
    it('starts a note that has turned through nothing at the top of the circle', () => {
        expect(angleAtTurns(0)).toBe(0);
    });

    it('completes exactly one turn over one cycle of the lowest note', () => {
        expect(angleAtTurns(0.25)).toBeCloseTo(TURN * 0.25, 9);
        expect(angleAtTurns(0.5)).toBeCloseTo(TURN * 0.5, 9);
        expect(angleAtTurns(0.75)).toBeCloseTo(TURN * 0.75, 9);
    });

    it('brings moments a whole cycle apart back to the same angle', () => {
        for (const turns of [1, 2, 17, 2600]) {
            expect(angleAtTurns(turns)).toBeCloseTo(0, 8);
            expect(angleAtTurns(turns + 0.25)).toBeCloseTo(TURN * 0.25, 8);
        }
    });

    it('stays within one turn however many turns the note has made', () => {
        for (let turns = 0; turns < 6000; turns += 37.3) {
            expect(angleAtTurns(turns)).toBeGreaterThanOrEqual(0);
            expect(angleAtTurns(turns)).toBeLessThan(TURN);
        }
    });
});

describe('turnsWhileSliding', () => {
    it('counts the steady turns when the note lands where it set out', () => {
        expect(turnsWhileSliding(0.05, 200, 200, 0.12)).toBeCloseTo(turnsOver(0.05, 200), 9);
        expect(turnsWhileSliding(0.12, 440, 440, 0.12)).toBeCloseTo(turnsOver(0.12, 440), 9);
    });

    it('sits between the counts the two pitches would each give on their own', () => {
        const sliding = turnsWhileSliding(0.12, 200, 300, 0.12);
        expect(sliding).toBeGreaterThan(turnsOver(0.12, 200));
        expect(sliding).toBeLessThan(turnsOver(0.12, 300));
    });

    it('counts a slide down as the same travel taken the other way', () => {
        expect(turnsWhileSliding(0.12, 300, 200, 0.12)).toBeCloseTo(
            turnsWhileSliding(0.12, 200, 300, 0.12),
            9,
        );
    });

    it('adds up across two halves of one slide taken as a whole', () => {
        const half = 0.06;
        const first = turnsWhileSliding(half, 200, 300, 0.12);
        // The second half sets out where the first arrived and covers the rest of the distance.
        const midHz = 200 * Math.pow(300 / 200, 0.5);
        const second = turnsWhileSliding(half, midHz, 300, half);
        expect(first + second).toBeCloseTo(turnsWhileSliding(0.12, 200, 300, 0.12), 9);
    });
});

describe('turnsThrough', () => {
    const standing = (hz: number, at = 0): PitchStretch => ({
        from: at,
        to: at,
        fromHz: hz,
        toHz: hz,
        turnsAtStart: 0,
    });

    it('counts nothing while nothing has sounded', () => {
        expect(turnsThrough([], 5)).toBe(0);
    });

    it('counts a note standing still as time by its own frequency', () => {
        expect(turnsThrough([standing(200)], 0.05)).toBeCloseTo(10, 9);
    });

    it('carries the turns already made into the stretch that follows', () => {
        const stretches: PitchStretch[] = [
            standing(200),
            { from: 0.05, to: 0.17, fromHz: 200, toHz: 300, turnsAtStart: 10 },
        ];
        expect(turnsThrough(stretches, 0.05)).toBeCloseTo(10, 9);
        expect(turnsThrough(stretches, 0.11)).toBeCloseTo(
            10 + turnsWhileSliding(0.06, 200, 300, 0.12),
            9,
        );
    });

    it('holds the pitch it arrives at once the slide is over', () => {
        const stretches: PitchStretch[] = [
            { from: 0, to: 0.12, fromHz: 200, toHz: 300, turnsAtStart: 0 },
        ];
        const arrived = turnsWhileSliding(0.12, 200, 300, 0.12);
        expect(turnsThrough(stretches, 0.22)).toBeCloseTo(arrived + turnsOver(0.1, 300), 9);
    });

    it('counts a moment older than anything sounded back at the pitch it opened on', () => {
        expect(turnsThrough([standing(200, 1)], 0.95)).toBeCloseTo(-10, 9);
    });
});

describe('sampleTime', () => {
    it('places the newest sample at the moment the stretch ends', () => {
        expect(sampleTime(9, 10, SAMPLE_RATE, 5)).toBe(5);
    });

    it('places earlier samples back by their distance from the newest', () => {
        expect(sampleTime(0, 10, SAMPLE_RATE, 5)).toBeCloseTo(5 - 9 / SAMPLE_RATE, 12);
    });
});

describe('trailAlpha', () => {
    it('draws the sound just played in full', () => {
        expect(trailAlpha(0, 0.1)).toBe(1);
    });

    it('fades the oldest of the stretch away to nothing', () => {
        expect(trailAlpha(0.1, 0.1)).toBeCloseTo(0, 9);
    });

    it('holds the newer half in full, then falls off evenly across the older half', () => {
        expect(trailAlpha(0.04, 0.1)).toBe(1);
        expect(trailAlpha(0.05, 0.1)).toBeCloseTo(1, 9);
        expect(trailAlpha(0.075, 0.1)).toBeCloseTo(0.5, 9);
        expect(trailAlpha(0.0875, 0.1)).toBeCloseTo(0.25, 9);
    });

    it('keeps the trail in proportion however much sound is on screen', () => {
        for (const windowSeconds of [0.01, 0.1, 0.5]) {
            expect(trailAlpha(windowSeconds * 0.5, windowSeconds)).toBeCloseTo(1, 9);
            expect(trailAlpha(windowSeconds * 0.75, windowSeconds)).toBeCloseTo(0.5, 9);
            expect(trailAlpha(windowSeconds, windowSeconds)).toBeCloseTo(0, 9);
        }
    });

    it('never reports more or less than can be drawn', () => {
        expect(trailAlpha(-1, 0.1)).toBe(1);
        expect(trailAlpha(99, 0.1)).toBe(0);
    });
});

describe('turnsOver', () => {
    it('counts one turn per cycle of the base note', () => {
        expect(turnsOver(0.1, 100)).toBeCloseTo(10, 9);
        expect(turnsOver(0.1, 261.6256)).toBeCloseTo(26.16256, 5);
        expect(turnsOver(0.005, 440)).toBeCloseTo(2.2, 9);
    });
});

describe('peakSquared', () => {
    it('finds the loudest squared amplitude whichever way it swings', () => {
        expect(peakSquared(new Float32Array([0, 0.5, -0.8, 0.3]))).toBeCloseTo(0.64, 6);
    });

    it('reads silence as no peak at all', () => {
        expect(peakSquared(new Float32Array([0, 0, 0]))).toBe(0);
        expect(peakSquared(new Float32Array())).toBe(0);
    });
});

describe('radiusFraction', () => {
    it('puts the loudest sample at the outer edge and silence at the inner', () => {
        expect(radiusFraction(0.8, 0.64)).toBeCloseTo(1, 9);
        expect(radiusFraction(0, 0.64)).toBe(0);
    });

    it('squares the amplitude, so half as loud sits a quarter of the way out', () => {
        expect(radiusFraction(0.5, 1)).toBeCloseTo(0.25, 9);
        expect(radiusFraction(0.25, 1)).toBeCloseTo(0.0625, 9);
    });

    it('treats a swing either way the same', () => {
        expect(radiusFraction(-0.5, 1)).toBeCloseTo(radiusFraction(0.5, 1), 9);
    });

    it('holds at the outer edge for a sample above the peak given', () => {
        expect(radiusFraction(2, 1)).toBe(1);
    });

    it('sits at the inner edge when there is no peak to measure against', () => {
        expect(radiusFraction(0.5, 0)).toBe(0);
    });
});

/** A stretch of sound made of steady partials, as the player produces. */
function soundOf(frequencies: number[], seconds: number, startTime = 0): Float32Array {
    const samples = new Float32Array(Math.round(seconds * SAMPLE_RATE));
    for (let index = 0; index < samples.length; index++) {
        const time = startTime + index / SAMPLE_RATE;
        let amplitude = 0;
        for (const frequency of frequencies) amplitude += Math.sin(TURN * frequency * time);
        samples[index] = amplitude / frequencies.length;
    }
    return samples;
}

const BUCKETS = 360;

/** Which of the buckets around the circle a moment lands in, folded over several turns. */
function bucketOf(time: number, baseHz: number, turnsPerFigure: number): number {
    const figures = (time * baseHz) / turnsPerFigure;
    return Math.min(BUCKETS - 1, Math.floor((figures - Math.floor(figures)) * BUCKETS));
}

/** The drawn radius around the circle, averaged where the trace passes an angle more than once. */
function figureOf(
    samples: Float32Array,
    baseHz: number,
    startTime: number,
    turnsPerFigure: number,
): number[] {
    const total = new Float64Array(BUCKETS);
    const passes = new Float64Array(BUCKETS);
    const peak = peakSquared(samples);

    for (let index = 0; index < samples.length; index++) {
        const bucket = bucketOf(startTime + index / SAMPLE_RATE, baseHz, turnsPerFigure);
        total[bucket] += radiusFraction(samples[index], peak);
        passes[bucket] += 1;
    }
    return Array.from(total, (sum, bucket) => (passes[bucket] ? sum / passes[bucket] : Number.NaN));
}

/** Widest disagreement between two figures, at any angle both of them reach. */
function figureDifference(one: number[], other: number[]): number {
    let worst = 0;
    for (let bucket = 0; bucket < one.length; bucket++) {
        if (Number.isNaN(one[bucket]) || Number.isNaN(other[bucket])) continue;
        worst = Math.max(worst, Math.abs(one[bucket] - other[bucket]));
    }
    return worst;
}

/** How much the radius disagrees with itself where the trace passes the same angle again. */
function radiusSpread(
    samples: Float32Array,
    baseHz: number,
    startTime: number,
    turnsPerFigure: number,
): number {
    const lowest = new Float64Array(BUCKETS).fill(Number.POSITIVE_INFINITY);
    const highest = new Float64Array(BUCKETS).fill(Number.NEGATIVE_INFINITY);
    const peak = peakSquared(samples);

    for (let index = 0; index < samples.length; index++) {
        const bucket = bucketOf(startTime + index / SAMPLE_RATE, baseHz, turnsPerFigure);
        const radius = radiusFraction(samples[index], peak);
        lowest[bucket] = Math.min(lowest[bucket], radius);
        highest[bucket] = Math.max(highest[bucket], radius);
    }

    let worst = 0;
    for (let bucket = 0; bucket < BUCKETS; bucket++) {
        if (highest[bucket] >= lowest[bucket]) worst = Math.max(worst, highest[bucket] - lowest[bucket]);
    }
    return worst;
}

describe('a chord built on whole multiples of the base note holds still', () => {
    const BASE = 261.6256;
    const JUST_TRIAD = [BASE, (BASE * 5) / 4, (BASE * 6) / 4];
    const TEMPERED_TRIAD = [BASE, BASE * 2 ** (4 / 12), BASE * 2 ** (7 / 12)];

    /** Stretches taken from far apart in the same steady sound, as the plot reads them over time. */
    const stretches = (frequencies: number[]) =>
        [0, 1.7, 41.663].map((startTime) => ({
            startTime,
            samples: soundOf(frequencies, 0.1, startTime),
        }));

    it('draws one note as a figure closing every turn', () => {
        expect(radiusSpread(soundOf([BASE], 0.1), BASE, 0, 1)).toBeLessThan(0.05);
    });

    it('draws a just 4:5:6 as a figure closing every four turns', () => {
        expect(radiusSpread(soundOf(JUST_TRIAD, 0.1), BASE, 0, 4)).toBeLessThan(0.15);
    });

    it('takes all four turns to close, which is why four loops are drawn', () => {
        expect(radiusSpread(soundOf(JUST_TRIAD, 0.1), BASE, 0, 1)).toBeGreaterThan(0.5);
    });

    it('holds a just chord still however far into the sound the plot reads', () => {
        const [first, ...rest] = stretches(JUST_TRIAD);
        const start = figureOf(first.samples, BASE, first.startTime, 4);
        for (const later of rest) {
            const figure = figureOf(later.samples, BASE, later.startTime, 4);
            expect(figureDifference(start, figure)).toBeLessThan(0.05);
        }
    });

    it('holds one note still however far into the sound the plot reads', () => {
        const [first, ...rest] = stretches([BASE]);
        const start = figureOf(first.samples, BASE, first.startTime, 1);
        for (const later of rest) {
            expect(figureDifference(start, figureOf(later.samples, BASE, later.startTime, 1))).toBeLessThan(0.02);
        }
    });

    it('turns the same chord tempered, since its partials share no cycle', () => {
        const [first, ...rest] = stretches(TEMPERED_TRIAD);
        const start = figureOf(first.samples, BASE, first.startTime, 4);
        for (const later of rest) {
            expect(figureDifference(start, figureOf(later.samples, BASE, later.startTime, 4))).toBeGreaterThan(0.3);
        }
    });
});
