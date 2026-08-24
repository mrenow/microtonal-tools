import { describe, expect, it } from 'vitest';
import {
    alignmentOffsets,
    curveSamplePoints,
    dissonanceCurveOf,
    FIXED_FUNDAMENTAL_HZ,
    troughsOf,
    type CurvePoint,
} from './dissonanceCurve';
import type { Partial } from './sounds';

/** Harmonics at these multiples, each as loud as one over the harmonic it stands nearest. */
const harmonicsAt = (multiples: number[]): Partial[] =>
    multiples.map((multiple, at) => ({ multiple, amplitude: 1 / (at + 1), phase: 0 }));

/** Today's organ: harmonics at whole multiples, where a just reader expects the troughs. */
const ORGAN = harmonicsAt([1, 2, 3, 4]);

/**
 * The organ's harmonics carried to 1250, 1980 and 2500 cents above the fundamental.
 *
 * The whole point of the screen: the troughs move off the just intervals with them.
 */
const STRETCHED = harmonicsAt([1, 2.058604, 3.138336, 4.237852]);

/** The curve read at every cent over this span, which is as fine as an even sweep is drawn. */
const everyCent = (partials: Partial[], fromCents: number, toCents: number): CurvePoint[] =>
    dissonanceCurveOf(partials, fromCents, toCents, toCents - fromCents + 1);

const centsOf = (points: CurvePoint[]): number[] => points.map(({ cents }) => cents);

const readingAt = (points: CurvePoint[], cents: number): number =>
    points.reduce((nearest, point) =>
        Math.abs(point.cents - cents) < Math.abs(nearest.cents - cents) ? point : nearest,
    ).dissonance;

describe('where one copy of a sound lands on the other', () => {
    it('names every offset a pair of multiples puts a harmonic on a harmonic', () => {
        const offsets = alignmentOffsets([1, 2, 3, 4], 0, 2400);
        expect(offsets.map((cents) => Number(cents.toFixed(2)))).toEqual([
            498.04, 701.96, 1200, 1901.96, 2400,
        ]);
    });

    it('leaves out what falls outside the span asked for', () => {
        expect(alignmentOffsets([1, 2, 3, 4], 0, 1200).map((cents) => Math.round(cents))).toEqual([
            498, 702, 1200,
        ]);
    });

    it('names each offset once', () => {
        const offsets = alignmentOffsets([1, 2, 4], 0, 2400);
        expect(offsets).toEqual([...new Set(offsets)]);
        expect(offsets.map((cents) => Math.round(cents))).toEqual([1200, 2400]);
    });
});

describe('where the curve is read', () => {
    it('holds the even sweep and every alignment offset, rising and once each', () => {
        const samples = curveSamplePoints([1, 2, 3, 4], 0, 1200, 3);
        expect(samples.map((cents) => Number(cents.toFixed(2)))).toEqual([
            0, 498.04, 600, 701.96, 1200,
        ]);
    });

    it('stays sorted with no repeats however the two meet', () => {
        const samples = curveSamplePoints([1, 2], 0, 2400, 2401);
        expect([...samples].sort((one, other) => one - other)).toEqual(samples);
        expect(samples).toEqual([...new Set(samples)]);
    });
});

describe('the curve of a sound whose harmonics stand at whole multiples', () => {
    const points = everyCent(ORGAN, 0, 2400);

    it('troughs at the fourth, the fifth, the octave and the twelfth', () => {
        const troughs = troughsOf(points);
        const wanted = [498, 702, 1200, 1902];
        for (const cents of wanted) {
            expect(centsOf(troughs).some((at) => Math.abs(at - cents) < 1)).toBe(true);
        }
    });

    it('reads what the troughs and the humps between them come to', () => {
        expect(readingAt(points, 498.045)).toBeCloseTo(0.107, 3);
        expect(readingAt(points, 701.955)).toBeCloseTo(0.029, 3);
        expect(readingAt(points, 1200)).toBeCloseTo(0, 6);
        expect(readingAt(points, 1901.955)).toBeCloseTo(0, 6);
        expect(readingAt(points, 400)).toBeCloseTo(0.182, 3);
        expect(readingAt(points, 700)).toBeCloseTo(0.047, 3);
    });
});

describe('the curve of a sound whose harmonics have been carried off the whole multiples', () => {
    const points = everyCent(STRETCHED, 0, 2400);

    it('has its troughs stand where the harmonics were carried to', () => {
        const troughs = troughsOf(points);
        for (const cents of [520, 730, 1250, 1980]) {
            expect(centsOf(troughs).some((at) => Math.abs(at - cents) < 1)).toBe(true);
        }
    });

    it('reads the fifth of this sound far smoother than the just fifth', () => {
        expect(readingAt(points, 730)).toBeCloseTo(0.024, 3);
        expect(readingAt(points, 701.955)).toBeCloseTo(0.172, 3);
        expect(readingAt(points, 701.955)).toBeGreaterThan(readingAt(points, 730) * 5);
    });
});

describe('a trough an even sweep walks straight past', () => {
    const OFF_THE_WHOLE_CENT: Partial[] = [
        { multiple: 1, amplitude: 1, phase: 0 },
        { multiple: 3.13, amplitude: 1 / 3, phase: 0 },
    ];

    it('is found because the offset the harmonics line up at is read', () => {
        const offsets = alignmentOffsets([1, 3.13], 1800, 2100);
        expect(offsets[0]).toBeCloseTo(1975.395, 3);
        expect(Number.isInteger(offsets[0])).toBe(false);

        const troughs = troughsOf(everyCent(OFF_THE_WHOLE_CENT, 1800, 2100));
        expect(troughs).toHaveLength(1);
        expect(troughs[0].cents).toBeCloseTo(1975.395, 3);
        expect(troughs[0].dissonance).toBe(0);
    });

    it('is missed where only the whole cents are read', () => {
        const wholeCentsOnly = curveSamplePoints([], 1800, 2100, 301);
        const readings = wholeCentsOnly.map(
            (cents) => dissonanceCurveOf(OFF_THE_WHOLE_CENT, cents, cents, 1)[0],
        );
        expect(readings.some(({ dissonance }) => dissonance === 0)).toBe(false);
    });
});

describe('a stretch the curve holds level', () => {
    it('yields no trough at all', () => {
        // High enough that the harmonics stand a critical band apart the whole way across.
        const flat = dissonanceCurveOf(harmonicsAt([1, 2]), 1195, 1205, 11, 20000);
        expect(flat.every(({ dissonance }) => dissonance === 0)).toBe(true);
        expect(troughsOf(flat)).toEqual([]);
    });

    it('is marked once where two readings land together on one trough', () => {
        const level: CurvePoint[] = [
            { cents: 0, dissonance: 0.4 },
            { cents: 1, dissonance: 0.1 },
            { cents: 2, dissonance: 0.1 },
            { cents: 3, dissonance: 0.4 },
        ];
        expect(troughsOf(level)).toHaveLength(1);
    });
});

describe('the pitch the curve is drawn at', () => {
    it('is C4, so every sound is drawn on the same footing', () => {
        expect(FIXED_FUNDAMENTAL_HZ).toBeCloseTo(261.625565, 6);
    });

    it('is what the reading describes, a curve on another pitch reading otherwise', () => {
        const onC4 = dissonanceCurveOf(ORGAN, 701.955, 701.955, 1);
        const onC2 = dissonanceCurveOf(ORGAN, 701.955, 701.955, 1, 65.406391);
        expect(onC4[0].dissonance).toBeCloseTo(0.029, 3);
        expect(onC2[0].dissonance).toBeCloseTo(0.348, 3);
    });
});
