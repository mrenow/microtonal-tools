import { useMemo } from 'react';
import {
    dissonanceCurveOf,
    troughsOf,
    FIXED_FUNDAMENTAL_HZ,
    type CurvePoint,
} from '../lib/dissonanceCurve';
import type { Partial } from '../lib/sounds';
import type { GraphView } from './useGraphView';

/** What the dissonance panel draws: how rough the sound is against a copy of itself, and where its troughs stand. */
export type DrawnCurve = { points: CurvePoint[]; troughs: CurvePoint[] };

/**
 * How many even samples the sweep takes over the stretch shown.
 *
 * A reading costs one pass over every pair of harmonics, so this many keeps a curve of thirty-odd
 * harmonics at around twenty milliseconds a sweep — near enough a frame that a drag stays smooth —
 * while drawing every wiggle a panel a thousand pixels wide can show.
 */
const SAMPLES_ACROSS_THE_VIEW = 400;

/**
 * How rough the sound being edited is against a copy of itself, over the stretch of intervals shown.
 *
 * It is read at one fixed pitch, so every sound's curve is always the same picture and two sounds
 * can be held against each other. The sweep is taken again when the harmonics, the pitch, or the
 * stretch shown moves, so the harmonics given must be the same array while they are unchanged.
 */
export function useDissonanceCurve(
    partials: Partial[],
    view: GraphView,
    fundamentalHz: number = FIXED_FUNDAMENTAL_HZ,
): DrawnCurve {
    return useMemo(() => {
        const points = dissonanceCurveOf(
            partials,
            view.leftEdge,
            view.leftEdge + view.span,
            SAMPLES_ACROSS_THE_VIEW,
            fundamentalHz,
        );
        return { points, troughs: troughsOf(points) };
    }, [partials, view.leftEdge, view.span, fundamentalHz]);
}
