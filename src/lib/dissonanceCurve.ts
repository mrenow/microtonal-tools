/**
 * How rough a sound is against a copy of itself, read over a span of intervals.
 *
 * The curve is drawn at one fixed pitch, since roughness moves with the pitch it is heard at.
 */

import { centsToRatio, ratioToCents } from './cents';
import { dissonanceOf } from './dissonance';
import type { Partial } from './sounds';

/** The one pitch every dissonance curve is drawn at: C4. */
export const FIXED_FUNDAMENTAL_HZ = 261.625565;

/**
 * How near two readings must stand to be the same reading.
 *
 * Far under anything the ear could tell apart, so it separates a curve that truly holds level from
 * one drifting by the last digit of the arithmetic.
 */
const A_HAIR = 1e-9;

/** One reading of the curve: how far the copy stands above the sound, and how rough the two are together. */
export type CurvePoint = { cents: number; dissonance: number };

/**
 * Cents offsets at which one copy's harmonic lands exactly on another of the sound's, inside this span.
 *
 * 1200·log2(m/n) for every pair of multiples that differ, rising and each offset once, which is
 * where the troughs are.
 */
export const alignmentOffsets = (
    multiples: number[],
    fromCents: number,
    toCents: number,
): number[] => {
    const offsets: number[] = [];
    for (const higher of multiples) {
        for (const lower of multiples) {
            if (higher <= 0 || lower <= 0 || higher === lower) continue;
            const cents = ratioToCents(higher / lower);
            if (cents >= fromCents && cents <= toCents) offsets.push(cents);
        }
    }
    return risingAndOnceEach(offsets);
};

/** A run of readings sorted rising, with each value left once. */
const risingAndOnceEach = (values: number[]): number[] => {
    const rising = [...values].sort((a, b) => a - b);
    return rising.filter((value, at) => at === 0 || value !== rising[at - 1]);
};

/** Where the curve is read: the even sweep over the span merged with the alignment offsets, rising, each offset once. */
export const curveSamplePoints = (
    multiples: number[],
    fromCents: number,
    toCents: number,
    steps: number,
): number[] => {
    const sweep: number[] = [];
    if (steps === 1) {
        sweep.push(fromCents);
    } else if (steps > 1) {
        for (let i = 0; i < steps; i++) {
            sweep.push(fromCents + ((toCents - fromCents) * i) / (steps - 1));
        }
    }
    return risingAndOnceEach([...sweep, ...alignmentOffsets(multiples, fromCents, toCents)]);
};

/** The two copies sounded together at this offset, as frequencies rising and their intensities. */
const twoCopiesAt = (
    partials: Partial[],
    cents: number,
    fundamentalHz: number,
): { frequencies: number[]; intensities: number[] } => {
    const ratio = centsToRatio(cents);
    const pairs: { hz: number; intensity: number }[] = [];
    for (const { multiple, amplitude } of partials) {
        const intensity = amplitude * amplitude;
        pairs.push({ hz: fundamentalHz * multiple, intensity });
        pairs.push({ hz: fundamentalHz * ratio * multiple, intensity });
    }
    pairs.sort((a, b) => a.hz - b.hz);
    return {
        frequencies: pairs.map(({ hz }) => hz),
        intensities: pairs.map(({ intensity }) => intensity),
    };
};

/**
 * How rough a sound is against a copy of itself, at each offset read over this span.
 *
 * Both copies stand at the same level, sounded as an interval, on the fixed fundamental.
 */
export const dissonanceCurveOf = (
    partials: Partial[],
    fromCents: number,
    toCents: number,
    steps: number,
    fundamentalHz: number = FIXED_FUNDAMENTAL_HZ,
): CurvePoint[] => {
    const multiples = partials.map(({ multiple }) => multiple);
    return curveSamplePoints(multiples, fromCents, toCents, steps).map((cents) => {
        const { frequencies, intensities } = twoCopiesAt(partials, cents, fundamentalHz);
        return { cents, dissonance: dissonanceOf(frequencies, intensities) };
    });
};

/**
 * The curve's local minima: a reading below the nearest reading that differs from it on each side.
 *
 * Readings a hair apart count as one reading, so a stretch the curve holds level — at nothing at
 * all, or at the roughest it goes — yields no trough rather than a mark on every sample of it, and
 * a trough two samples land on together is marked once, in the middle of them.
 */
export const troughsOf = (points: CurvePoint[]): CurvePoint[] => {
    const differs = (from: number, to: number): boolean => Math.abs(from - to) > A_HAIR;
    const troughs: CurvePoint[] = [];
    let at = 0;
    while (at < points.length) {
        const here = points[at].dissonance;
        // The whole run of readings this one holds level over is one place on the curve.
        let last = at;
        while (last + 1 < points.length && !differs(points[last + 1].dissonance, here)) last++;
        const before = at - 1;
        const after = last + 1;
        const dipsFromTheLeft = before >= 0 && points[before].dissonance > here;
        const dipsFromTheRight = after < points.length && points[after].dissonance > here;
        if (dipsFromTheLeft && dipsFromTheRight) troughs.push(points[(at + last) >> 1]);
        at = last + 1;
    }
    return troughs;
};
