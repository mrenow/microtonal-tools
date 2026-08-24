import { useCallback, useMemo, useState } from 'react';

/** The stretch of the axis a panel is showing: where its left edge stands and how wide it is. */
export type GraphView = { leftEdge: number; span: number };

export type GraphViewLimits = {
    /** The widest the view may be opened out to. */
    widestSpan: number;
    /** The narrowest the view may be closed in to. */
    narrowestSpan: number;
};

export type GraphViewControls = {
    view: GraphView;
    /**
     * Zooms about a place in the view, given where the pointer stands as a share of the panel's width.
     *
     * The span is multiplied by the amount given, so under one closes the view in and over one opens
     * it out, and the value under that place stays under it.
     */
    zoomAt: (by: number, atShareOfWidth: number) => void;
    /** Moves the view along by a share of its own width. */
    panBy: (shareOfWidth: number) => void;
    /** Opens the view out, or moves it along, until this value stands inside it. */
    bringIntoView: (value: number) => void;
    /** What the wheel over the panel does: it zooms about the pointer, and pans while shift is held. */
    onWheel: (event: {
        deltaX: number;
        deltaY: number;
        shiftKey: boolean;
        atShareOfWidth: number;
    }) => void;
};

/** How much of the span one pixel of wheel travel closes the view in by, as a share of the span. */
const ZOOM_PER_WHEEL_PIXEL = 0.002;

/** How far one pixel of wheel travel moves the view along, as a share of its own width. */
const PAN_PER_WHEEL_PIXEL = 0.002;

/** The view held to the limits, with its left edge standing at zero or above. */
const withinLimits = (view: GraphView, limits: GraphViewLimits): GraphView => {
    const span = Math.min(Math.max(view.span, limits.narrowestSpan), limits.widestSpan);
    return { leftEdge: Math.max(view.leftEdge, 0), span };
};

/**
 * A window over a number line, moved and opened out by the panel showing it.
 *
 * The left edge never passes zero and the span stays between the narrowest and the widest asked for,
 * so a panel drawing the view never has to check what it was handed. Nothing here listens for a
 * pointer: a drag over the graph reaches it as a pan by the share of the width the pointer moved.
 */
export function useGraphView(limits: GraphViewLimits, opensAt?: GraphView): GraphViewControls {
    const { widestSpan, narrowestSpan } = limits;
    const [view, setView] = useState<GraphView>(() =>
        withinLimits(opensAt ?? { leftEdge: 0, span: widestSpan }, { widestSpan, narrowestSpan }),
    );

    const move = useCallback(
        (from: (view: GraphView) => GraphView) =>
            setView((standing) => {
                const moved = withinLimits(from(standing), { widestSpan, narrowestSpan });
                // A move that comes to the same stretch leaves the panel drawing what it drew.
                return moved.leftEdge === standing.leftEdge && moved.span === standing.span
                    ? standing
                    : moved;
            }),
        [widestSpan, narrowestSpan],
    );

    const zoomAt = useCallback(
        (by: number, atShareOfWidth: number) =>
            move((standing) => {
                const under = standing.leftEdge + atShareOfWidth * standing.span;
                const span = Math.min(
                    Math.max(standing.span * by, narrowestSpan),
                    widestSpan,
                );
                return { leftEdge: under - atShareOfWidth * span, span };
            }),
        [move, widestSpan, narrowestSpan],
    );

    const panBy = useCallback(
        (shareOfWidth: number) =>
            move((standing) => ({
                leftEdge: standing.leftEdge + shareOfWidth * standing.span,
                span: standing.span,
            })),
        [move],
    );

    const bringIntoView = useCallback(
        (value: number) =>
            move((standing) => {
                const rightEdge = standing.leftEdge + standing.span;
                if (value >= standing.leftEdge && value <= rightEdge) return standing;
                if (value > rightEdge) {
                    // Opening out holds the left edge where it stands, and once the view is as wide
                    // as it goes the value is brought to the right edge.
                    const span = Math.min(value - standing.leftEdge, widestSpan);
                    return { leftEdge: Math.max(standing.leftEdge, value - span), span };
                }
                // A value below the left edge is reached by opening out from the right edge, and
                // then by moving the view down onto it.
                const span = Math.min(rightEdge - value, widestSpan);
                return { leftEdge: Math.min(rightEdge - span, value), span };
            }),
        [move, widestSpan],
    );

    const onWheel = useCallback(
        (event: { deltaX: number; deltaY: number; shiftKey: boolean; atShareOfWidth: number }) => {
            if (event.shiftKey) {
                panBy((event.deltaX + event.deltaY) * PAN_PER_WHEEL_PIXEL);
                return;
            }
            zoomAt(Math.exp(event.deltaY * ZOOM_PER_WHEEL_PIXEL), event.atShareOfWidth);
        },
        [panBy, zoomAt],
    );

    return useMemo(
        () => ({ view, zoomAt, panBy, bringIntoView, onWheel }),
        [view, zoomAt, panBy, bringIntoView, onWheel],
    );
}
