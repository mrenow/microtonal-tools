import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { FIXED_FUNDAMENTAL_HZ, type CurvePoint } from '../lib/dissonanceCurve';
import type { GraphView } from '../hooks/useGraphView';
import type { DrawnCurve } from '../hooks/useDissonanceCurve';
import { useShowNumber } from '../hooks/useShowNumber';

type DissonanceCurveProps = {
    /** How rough the sound is against a copy of itself over the stretch shown, and where its troughs stand. */
    curve: DrawnCurve;
    /** The stretch of intervals the panel is showing, in cents. */
    view: GraphView;
    /** Where every note now sounding stands above the playing tab's base note, and none while nothing sounds. */
    soundingCents: number[];
    /** Moves the view along by a share of its own width. */
    onPan: (shareOfWidth: number) => void;
    /** The wheel over the panel, with the pointer's place across the graph worked out. */
    onWheel: (event: {
        deltaX: number;
        deltaY: number;
        shiftKey: boolean;
        atShareOfWidth: number;
    }) => void;
};

const VIEW_WIDTH = 960;
const GUTTER = 16;
const PAD_RIGHT = 16;
const PLOT_WIDTH = VIEW_WIDTH - GUTTER - PAD_RIGHT;

const PLOT_TOP = 12;
const PLOT_BOTTOM = 180;
/** Room under the axis for the cents each tick stands at. */
const AXIS_BASELINE = PLOT_BOTTOM + 18;
const VIEW_HEIGHT = AXIS_BASELINE + 8;

const NICE_STEPS = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000];

/** Tick spacing that keeps the axis under roughly nine numbers. */
const tickStep = (span: number): number =>
    NICE_STEPS.find((step) => span / step <= 9) ?? NICE_STEPS[NICE_STEPS.length - 1];

const ticksAcross = (leftEdge: number, rightEdge: number): number[] => {
    const step = tickStep(rightEdge - leftEdge);
    const ticks: number[] = [];
    const first = Math.max(0, Math.ceil(leftEdge / step) * step);
    for (let tick = first; tick <= rightEdge; tick += step) ticks.push(tick);
    return ticks;
};

/**
 * How rough the sound being built is against a copy of itself, over a stretch of intervals it may
 * be moved along on its own.
 *
 * It is read at one fixed pitch, which the panel says, so the picture is the same wherever the
 * reader is working and two sounds can be held against each other. Pressing a trough reads out the
 * interval it stands at and sounds nothing; nothing here moves a note onto a trough.
 *
 * While a chord is sounding its notes are ruled in where they stand above that tab's base note. A
 * note outside the stretch shown is left undrawn rather than marked at an edge, since a mark at the
 * edge would say a note stands somewhere it does not.
 */
export function DissonanceCurve({
    curve,
    view,
    soundingCents,
    onPan,
    onWheel,
}: DissonanceCurveProps) {
    const show = useShowNumber();
    const panel = useRef<SVGSVGElement>(null);
    const pan = useRef<{ lastClientX: number } | null>(null);
    const [readOut, setReadOut] = useState<CurvePoint | null>(null);

    const rightEdge = view.leftEdge + view.span;
    const toX = (cents: number) => GUTTER + ((cents - view.leftEdge) / view.span) * PLOT_WIDTH;

    // The curve is drawn against its own tallest reading, so a sound of few harmonics fills the
    // panel exactly as a sound of many does.
    const roughest = curve.points.reduce((most, { dissonance }) => Math.max(most, dissonance), 0);
    const toY = (dissonance: number) =>
        PLOT_BOTTOM - (roughest > 0 ? dissonance / roughest : 0) * (PLOT_BOTTOM - PLOT_TOP);

    const path = curve.points
        .map(({ cents, dissonance }, at) => `${at === 0 ? 'M' : 'L'}${toX(cents)} ${toY(dissonance)}`)
        .join(' ');

    /** Where a pointer stands across the graph itself, 0 at its left edge and 1 at its right. */
    const shareAcrossTheGraph = (clientX: number): number => {
        const box = panel.current?.getBoundingClientRect();
        if (!box || box.width === 0) return 0;
        return (((clientX - box.left) / box.width) * VIEW_WIDTH - GUTTER) / PLOT_WIDTH;
    };

    const onPointerMove = (event: ReactPointerEvent<SVGSVGElement>) => {
        const held = pan.current;
        if (!held) return;
        const box = panel.current?.getBoundingClientRect();
        const across = box ? box.width * (PLOT_WIDTH / VIEW_WIDTH) : 0;
        const moved = event.clientX - held.lastClientX;
        if (across === 0 || moved === 0) return;
        held.lastClientX = event.clientX;
        onPan(-moved / across);
    };

    const inView = (cents: number) => cents >= view.leftEdge && cents <= rightEdge;

    return (
        <div className="dissonance-curve" data-testid="dissonance-curve">
            <p className="dissonance-curve__caption">
                <span>Dissonance curve, drawn at C4 ({show.plain(FIXED_FUNDAMENTAL_HZ)} Hz)</span>
                {readOut && (
                    <span className="dissonance-curve__readout" data-testid="trough-readout">
                        {show.plain(readOut.cents)} c
                    </span>
                )}
            </p>

            <svg
                ref={panel}
                className="dissonance-curve__graph"
                viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
                aria-label="How rough the sound is against a copy of itself, over a stretch of intervals"
                onPointerMove={onPointerMove}
                onPointerUp={() => {
                    pan.current = null;
                }}
                onPointerCancel={() => {
                    pan.current = null;
                }}
                onWheel={(event) =>
                    onWheel({
                        deltaX: event.deltaX,
                        deltaY: event.deltaY,
                        shiftKey: event.shiftKey,
                        atShareOfWidth: Math.min(
                            1,
                            Math.max(0, shareAcrossTheGraph(event.clientX)),
                        ),
                    })
                }
            >
                <rect
                    className="dissonance-curve__clear"
                    x={GUTTER}
                    y={PLOT_TOP}
                    width={PLOT_WIDTH}
                    height={PLOT_BOTTOM - PLOT_TOP}
                    data-testid="dissonance-curve-clear"
                    onPointerDown={(event) => {
                        pan.current = { lastClientX: event.clientX };
                        event.currentTarget.setPointerCapture?.(event.pointerId);
                    }}
                />

                {ticksAcross(view.leftEdge, rightEdge).map((tick) => (
                    <g key={tick}>
                        <line
                            x1={toX(tick)}
                            x2={toX(tick)}
                            y1={PLOT_TOP}
                            y2={PLOT_BOTTOM}
                            className="gridline"
                        />
                        <text
                            x={toX(tick)}
                            y={AXIS_BASELINE}
                            className="axis-tick"
                            textAnchor="middle"
                        >
                            {tick}
                        </text>
                    </g>
                ))}

                {soundingCents.filter(inView).map((cents) => (
                    <line
                        key={cents}
                        x1={toX(cents)}
                        x2={toX(cents)}
                        y1={PLOT_TOP}
                        y2={PLOT_BOTTOM}
                        className="dissonance-curve__sounding-note"
                        data-testid="sounding-note"
                    />
                ))}

                <path d={path} className="dissonance-curve__line" data-testid="curve-line" />

                {curve.troughs.filter(({ cents }) => inView(cents)).map(({ cents, dissonance }) => (
                    <g key={cents}>
                        <circle
                            cx={toX(cents)}
                            cy={toY(dissonance)}
                            r={4}
                            className="dissonance-curve__trough"
                        />
                        <circle
                            cx={toX(cents)}
                            cy={toY(dissonance)}
                            r={12}
                            className="dissonance-curve__grip"
                            role="button"
                            aria-label={`Read out ${show.plain(cents)} cents`}
                            onClick={() => setReadOut({ cents, dissonance })}
                        />
                    </g>
                ))}
            </svg>
        </div>
    );
}
