import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import {
    FULL_DECIBELS,
    QUIETEST_DECIBELS,
    type Harmonic,
} from '../lib/customSound';
import { HOLDS_A_PICKED_OUT_HARMONIC } from '../lib/hotkeys';
import { useHotkeys } from '../lib/useHotkeys';
import type { GraphView } from '../hooks/useGraphView';
import { useShowNumber } from '../hooks/useShowNumber';
import { HarmonicLabel } from './HarmonicLabel';

type HarmonicViewProps = {
    /** The harmonics of the sound being built, in the order the sound holds them. */
    harmonics: Harmonic[];
    /** The stretch of multiples the panel is showing. */
    view: GraphView;
    /** Where one harmonic has been dragged to, dispatched as the pointer moves. */
    onPlace: (at: number, multiple: number, decibels: number) => void;
    onAdd: (multiple: number, decibels: number) => void;
    onDelete: (at: number) => void;
    /** Moves the view along by a share of its own width. */
    onPan: (shareOfWidth: number) => void;
    /** The wheel over the panel, with the pointer's place across the graph worked out. */
    onWheel: (event: {
        deltaX: number;
        deltaY: number;
        shiftKey: boolean;
        atShareOfWidth: number;
    }) => void;
    /** Opens the view out, and then moves it, until this multiple stands inside it. */
    onBringIntoView: (multiple: number) => void;
    /** What pitch the note name A4 stands at, which a typed position is read against. */
    concertPitchHz: number;
};

const VIEW_WIDTH = 960;
/** Room at the left for the level axis's own numbers. */
const GUTTER = 44;
const PAD_RIGHT = 16;
const PLOT_WIDTH = VIEW_WIDTH - GUTTER - PAD_RIGHT;

/** Where the top of the level axis stands, which is a harmonic at full level. */
const PLOT_TOP = 14;
/** Where the floor of the level axis stands, which is a harmonic at silence. */
const PLOT_BOTTOM = 214;
/** Room under the axis for the multiple each tick stands at. */
const AXIS_BASELINE = PLOT_BOTTOM + 18;
const VIEW_HEIGHT = AXIS_BASELINE + 8;

/** How far the level axis runs, in decibels. */
const LEVEL_SPAN = FULL_DECIBELS - QUIETEST_DECIBELS;

/** The levels the panel rules a line across. */
const LEVEL_LINES = [0, -20, -40, -60];

/** The lowest multiple a harmonic may be dragged to, the note itself standing at one. */
const SMALLEST_MULTIPLE = 1e-3;

/** Whole-number tick spacings, the axis counting multiples of the note. */
const WHOLE_STEPS = [1, 2, 5, 10, 20, 50, 100];

/** Tick spacing that keeps the axis under roughly nine numbers. */
const tickStep = (span: number): number =>
    WHOLE_STEPS.find((step) => span / step <= 9) ?? WHOLE_STEPS[WHOLE_STEPS.length - 1];

const ticksAcross = (leftEdge: number, rightEdge: number): number[] => {
    const step = tickStep(rightEdge - leftEdge);
    const ticks: number[] = [];
    const first = Math.max(0, Math.ceil(leftEdge / step) * step);
    for (let tick = first; tick <= rightEdge; tick += step) ticks.push(tick);
    return ticks;
};

/** What the pointer is doing to the panel while it is held down. */
type Drag =
    | { kind: 'harmonic'; at: number }
    | { kind: 'panning'; lastClientX: number; moved: boolean };

/**
 * The harmonics of the sound being built, one stem apiece on an axis of multiples of the note.
 *
 * A stem is dragged sideways to move its harmonic and up and down to set its level, both at once and
 * as the pointer moves, so the sound and the curve beneath follow the hand. Double-clicking clear
 * graph puts a harmonic where the pointer stands, and dragging clear graph moves the view along.
 *
 * The harmonic at the note itself is always there and stands where it is: it takes no drag, carries
 * no field under it, and cannot be deleted.
 */
export function HarmonicView({
    harmonics,
    view,
    onPlace,
    onAdd,
    onDelete,
    onPan,
    onWheel,
    onBringIntoView,
    concertPitchHz,
}: HarmonicViewProps) {
    const show = useShowNumber();
    const panel = useRef<SVGSVGElement>(null);
    const drag = useRef<Drag | null>(null);
    /** Whether the press just let go moved the view, which is what a drag is and a double-click is not. */
    const panned = useRef(false);
    const [pickedOut, setPickedOut] = useState<number | null>(null);

    useHotkeys({
        deleteHarmonic: () => {
            if (pickedOut === null) return;
            onDelete(pickedOut);
            setPickedOut(null);
        },
    });

    const rightEdge = view.leftEdge + view.span;
    const toX = (multiple: number) =>
        GUTTER + ((multiple - view.leftEdge) / view.span) * PLOT_WIDTH;
    const toY = (decibels: number) =>
        PLOT_TOP + ((FULL_DECIBELS - decibels) / LEVEL_SPAN) * (PLOT_BOTTOM - PLOT_TOP);

    /** Where a pointer stands across the graph itself, 0 at its left edge and 1 at its right. */
    const shareAcrossTheGraph = (clientX: number): number => {
        const box = panel.current?.getBoundingClientRect();
        if (!box || box.width === 0) return 0;
        return (((clientX - box.left) / box.width) * VIEW_WIDTH - GUTTER) / PLOT_WIDTH;
    };

    const multipleAt = (clientX: number): number =>
        Math.max(SMALLEST_MULTIPLE, view.leftEdge + shareAcrossTheGraph(clientX) * view.span);

    const decibelsAt = (clientY: number): number => {
        const box = panel.current?.getBoundingClientRect();
        if (!box || box.height === 0) return FULL_DECIBELS;
        const down = ((clientY - box.top) / box.height) * VIEW_HEIGHT;
        const share = (down - PLOT_TOP) / (PLOT_BOTTOM - PLOT_TOP);
        return Math.min(
            FULL_DECIBELS,
            Math.max(QUIETEST_DECIBELS, FULL_DECIBELS - share * LEVEL_SPAN),
        );
    };

    /** How many pixels of the panel the graph itself takes, which a pan is measured against. */
    const graphPixels = (): number => {
        const box = panel.current?.getBoundingClientRect();
        return box ? box.width * (PLOT_WIDTH / VIEW_WIDTH) : 0;
    };

    const takeThePointer = (event: ReactPointerEvent<Element>) => {
        event.currentTarget.setPointerCapture?.(event.pointerId);
    };

    const onPointerMove = (event: ReactPointerEvent<SVGSVGElement>) => {
        const held = drag.current;
        if (!held) return;
        if (held.kind === 'harmonic') {
            onPlace(held.at, multipleAt(event.clientX), decibelsAt(event.clientY));
            return;
        }
        const across = graphPixels();
        const moved = event.clientX - held.lastClientX;
        if (across === 0 || moved === 0) return;
        held.lastClientX = event.clientX;
        held.moved = true;
        onPan(-moved / across);
    };

    const onPointerUp = () => {
        const held = drag.current;
        drag.current = null;
        panned.current = held?.kind === 'panning' && held.moved;
        // A press on clear graph that moved nothing is the reader putting the picked-out harmonic down.
        if (held?.kind === 'panning' && !held.moved) setPickedOut(null);
    };

    const moveTo = (at: number, multiple: number) => {
        onPlace(at, multiple, harmonics[at].decibels);
        onBringIntoView(multiple);
    };

    const inView = (multiple: number) => multiple >= view.leftEdge && multiple <= rightEdge;

    return (
        <div
            className="harmonic-view"
            data-testid="harmonic-view"
            {...(pickedOut === null ? {} : { [HOLDS_A_PICKED_OUT_HARMONIC]: 'true' })}
        >
            <svg
                ref={panel}
                className="harmonic-view__graph"
                viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
                aria-label="Harmonics of the sound being built, by multiple of the note"
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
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
                    className="harmonic-view__clear"
                    x={GUTTER}
                    y={PLOT_TOP}
                    width={PLOT_WIDTH}
                    height={PLOT_BOTTOM - PLOT_TOP}
                    data-testid="harmonic-view-clear"
                    onPointerDown={(event) => {
                        // A pan is a drag over the graph rather than a sweep over text.
                        event.preventDefault();
                        drag.current = {
                            kind: 'panning',
                            lastClientX: event.clientX,
                            moved: false,
                        };
                        takeThePointer(event);
                    }}
                    onDoubleClick={(event) => {
                        if (panned.current) return;
                        onAdd(multipleAt(event.clientX), decibelsAt(event.clientY));
                    }}
                />

                {LEVEL_LINES.map((decibels) => (
                    <g key={decibels}>
                        <line
                            x1={GUTTER}
                            x2={GUTTER + PLOT_WIDTH}
                            y1={toY(decibels)}
                            y2={toY(decibels)}
                            className="gridline"
                        />
                        <text
                            x={GUTTER - 8}
                            y={toY(decibels) + 4}
                            className="axis-tick"
                            textAnchor="end"
                        >
                            {decibels}
                        </text>
                    </g>
                ))}

                <text x={GUTTER - 8} y={AXIS_BASELINE} className="axis-title" textAnchor="end">
                    ×
                </text>

                {ticksAcross(view.leftEdge, rightEdge).map((tick) => (
                    <g key={tick}>
                        <line
                            x1={toX(tick)}
                            x2={toX(tick)}
                            y1={PLOT_BOTTOM}
                            y2={PLOT_BOTTOM + 5}
                            className="axis-line"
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

                {harmonics.map(({ multiple, decibels }, at) =>
                    !inView(multiple) ? null : (
                        <g
                            key={at}
                            className={`harmonic${at === 0 ? ' harmonic--fixed' : ''}${
                                at === pickedOut ? ' harmonic--picked-out' : ''
                            }`}
                        >
                            <line
                                x1={toX(multiple)}
                                x2={toX(multiple)}
                                y1={toY(decibels)}
                                y2={PLOT_BOTTOM}
                                className="harmonic__stem"
                            />
                            <circle
                                cx={toX(multiple)}
                                cy={toY(decibels)}
                                r={5}
                                className="harmonic__head"
                            />
                            <circle
                                cx={toX(multiple)}
                                cy={toY(decibels)}
                                r={13}
                                className="harmonic__grip"
                                role="button"
                                aria-label={`Harmonic at ${show.plain(multiple)}×, ${show.plain(decibels)} dB`}
                                data-testid={`harmonic-${at}`}
                                onPointerDown={(event) => {
                                    event.stopPropagation();
                                    // The press would otherwise carry the caret out of the label
                                    // this picking puts it in, the graph holding no caret itself.
                                    event.preventDefault();
                                    setPickedOut(at);
                                    // The note itself stands where it is, so it is picked out and
                                    // never dragged.
                                    if (at === 0) return;
                                    drag.current = { kind: 'harmonic', at };
                                    takeThePointer(event);
                                }}
                                onPointerUp={onPointerUp}
                            />
                        </g>
                    ),
                )}
            </svg>

            <div className="harmonic-view__labels">
                {harmonics.map(({ multiple }, at) =>
                    !inView(multiple) ? null : (
                        <span
                            key={at}
                            className="harmonic-view__label-at"
                            style={{ left: `${(toX(multiple) / VIEW_WIDTH) * 100}%` }}
                        >
                            <HarmonicLabel
                                multiple={multiple}
                                pickedOut={at === pickedOut}
                                fixed={at === 0}
                                concertPitchHz={concertPitchHz}
                                onMoveTo={(moved) => moveTo(at, moved)}
                                onTakeCaret={() => setPickedOut(at)}
                            />
                        </span>
                    ),
                )}
            </div>
        </div>
    );
}
