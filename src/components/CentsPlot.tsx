import { useState } from 'react';
import { chordFrequencies, noteFrequencies } from '../lib/chordPlayer';
import type { Candidate } from '../lib/findChordRatios';
import { laneColor, MAX_PINNED } from '../lib/laneColors';
import { YOUR_CHORD } from '../lib/usePlayer';
import { PlayButton } from './PlayButton';

export type PinnedChord = {
    candidate: Candidate;
    /** Position in pin order, fixing the chord's colour. */
    slot: number;
};

type CentsPlotProps = {
    noteCents: number[];
    pinned: PinnedChord[];
    referenceHz: number;
    soundingChord: string | null;
    onPlay: (chord: string, frequencies: number[]) => void;
};

const VIEW_WIDTH = 960;
const GUTTER = 124;
const PAD_RIGHT = 30;
const PLOT_WIDTH = VIEW_WIDTH - GUTTER - PAD_RIGHT;

/** Rows are reserved for the most chords the plot can hold, so pinning never resizes it. */
const RESERVED_ROWS = MAX_PINNED;

const AXIS_BASELINE = 14;
const PLOT_TOP = 26;

const LANE_HEIGHT = 30;
const INPUT_ROW_Y = 46;
const LANE_TOP = 66;
const PITCH_MAP_BOTTOM = LANE_TOP + RESERVED_ROWS * LANE_HEIGHT;
const PITCH_MAP_HEIGHT = PITCH_MAP_BOTTOM + 10;

const ROW_HEIGHT = 32;
const ROWS_TOP = PLOT_TOP + 6;
const DEVIATION_BOTTOM = ROWS_TOP + RESERVED_ROWS * ROW_HEIGHT;
const DEVIATION_HEIGHT = DEVIATION_BOTTOM + 10;

/**
 * Width-to-height ratio of each panel, in drawing order.
 *
 * Panels scale with the container, so an empty plot reserves its space with these ratios rather
 * than a pixel height that would only hold at one width.
 */
const PANEL_ASPECTS = [VIEW_WIDTH / PITCH_MAP_HEIGHT, VIEW_WIDTH / DEVIATION_HEIGHT];

const NICE_STEPS = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000];

const signed = (cents: number) => `${cents >= 0 ? '+' : '−'}${Math.abs(cents).toFixed(1)}`;
const chordOf = (candidate: Candidate) => candidate.integers.join(':');

/** Tick spacing that keeps the axis under roughly nine labels. */
function tickStep(span: number): number {
    for (const step of NICE_STEPS) if (span / step <= 9) return step;
    return NICE_STEPS[NICE_STEPS.length - 1];
}

function ticksAcross(min: number, max: number): number[] {
    const step = tickStep(max - min);
    const ticks: number[] = [];
    for (let tick = Math.ceil(min / step) * step; tick <= max; tick += step) ticks.push(tick);
    return ticks;
}

type HoverRow = { color?: string; text: string };
type Hover = { left: number; top: number; value: string; rows: HoverRow[] };

/** Pixel anchor of a mark within the plot container, so a tooltip can sit above it. */
function anchorWithinPlot(mark: SVGElement): { left: number; top: number } | null {
    const container = mark.closest('.plot');
    if (!container) return null;
    const markBox = mark.getBoundingClientRect();
    const containerBox = container.getBoundingClientRect();
    return {
        left: markBox.left + markBox.width / 2 - containerBox.left,
        top: markBox.top + markBox.height / 2 - containerBox.top - 10,
    };
}

export function CentsPlot({
    noteCents,
    pinned,
    referenceHz,
    soundingChord,
    onPlay,
}: CentsPlotProps) {
    const [hover, setHover] = useState<Hover | null>(null);

    const yourFrequencies = noteFrequencies(noteCents, referenceHz);

    return (
        <div className="plot" onPointerLeave={() => setHover(null)} data-testid="cents-plot">
            <ul className="strip">
                <li className="strip__item">
                    <PlayButton
                        chord={YOUR_CHORD}
                        sounding={soundingChord === YOUR_CHORD}
                        onToggle={() => onPlay(YOUR_CHORD, yourFrequencies)}
                    />
                    <span className="strip__key strip__key--yours" />
                    {YOUR_CHORD}
                </li>
                {pinned.map(({ candidate, slot }) => {
                    const chord = chordOf(candidate);
                    return (
                        <li className="strip__item" key={chord}>
                            <PlayButton
                                chord={chord}
                                sounding={soundingChord === chord}
                                onToggle={() => onPlay(chord, chordFrequencies(candidate))}
                            />
                            <span className="strip__key" style={{ background: laneColor(slot) }} />
                            {chord}
                            <span className="strip__note">RMS {candidate.rmsCents.toFixed(2)} c</span>
                        </li>
                    );
                })}
            </ul>

            <PitchMap
                noteCents={noteCents}
                pinned={pinned}
                yourFrequencies={yourFrequencies}
                onHover={setHover}
            />
            <DeviationChart
                noteCents={noteCents}
                pinned={pinned}
                yourFrequencies={yourFrequencies}
                onHover={setHover}
            />

            {hover && (
                <div className="tooltip" style={{ left: hover.left, top: hover.top }} role="status">
                    <div className="tooltip__value">{hover.value}</div>
                    {hover.rows.map((row) => (
                        <div className="tooltip__row" key={row.text}>
                            {row.color && <span className="tooltip__key" style={{ background: row.color }} />}
                            {row.text}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

/** Holds the plot's space when there are no notes to draw, so the card keeps its height. */
export function PlotPlaceholder({ message }: { message: string }) {
    return (
        <div className="plot">
            <ul className="strip" />
            {PANEL_ASPECTS.map((aspect, panel) => (
                <div className="panel-slot" style={{ aspectRatio: aspect }} key={aspect}>
                    {panel === 0 && <p className="plot__hint">{message}</p>}
                </div>
            ))}
        </div>
    );
}

type PanelProps = {
    noteCents: number[];
    pinned: PinnedChord[];
    yourFrequencies: number[];
    onHover: (hover: Hover | null) => void;
};

/** A hit area wider than its mark, reporting the same readout on hover and on focus. */
function HitTarget({
    cx,
    cy,
    value,
    rows,
    onHover,
}: {
    cx: number;
    cy: number;
    value: string;
    rows: HoverRow[];
    onHover: (hover: Hover | null) => void;
}) {
    const show = (mark: SVGElement) => {
        const anchor = anchorWithinPlot(mark);
        if (anchor) onHover({ ...anchor, value, rows });
    };

    return (
        <circle
            cx={cx}
            cy={cy}
            r={13}
            className="hit-target"
            tabIndex={0}
            onPointerEnter={(event) => show(event.currentTarget)}
            onFocus={(event) => show(event.currentTarget)}
            onBlur={() => onHover(null)}
        />
    );
}

/** The readout for one note of a ratio chord, shared by both panels. */
function noteReadout(
    candidate: Candidate,
    noteIndex: number,
    noteCent: number,
    yourHz: number,
    color: string,
): { value: string; rows: HoverRow[] } {
    const integer = candidate.integers[noteIndex];
    const deviation = -candidate.residualsCents[noteIndex];
    return {
        value: `${(candidate.fundamentalHz * integer).toFixed(1)} Hz`,
        rows: [
            { color, text: `${chordOf(candidate)} — integer ${integer}` },
            { text: `your note ${yourHz.toFixed(1)} Hz (${noteCent} c)` },
            { text: `${signed(deviation)} c` },
        ],
    };
}

/**
 * Where every note sits on an absolute cents axis.
 *
 * Deviations are far smaller than the span between notes, so this panel carries the chord's shape
 * while the deviation chart carries the size of each miss.
 */
function PitchMap({ noteCents, pinned, yourFrequencies, onHover }: PanelProps) {
    const plotBottom = PITCH_MAP_BOTTOM;
    const height = PITCH_MAP_HEIGHT;

    const lowest = noteCents[0];
    const highest = noteCents[noteCents.length - 1];
    const pad = Math.max((highest - lowest) * 0.06, 30);
    const min = lowest - pad;
    const max = highest + pad;
    const toX = (cents: number) => GUTTER + ((cents - min) / (max - min)) * PLOT_WIDTH;

    return (
        <svg viewBox={`0 0 ${VIEW_WIDTH} ${height}`} role="img" aria-label="Pitch map in cents">
            <text x={GUTTER - 12} y={AXIS_BASELINE} className="axis-title" textAnchor="end">
                cents
            </text>

            {ticksAcross(min, max).map((tick) => (
                <g key={tick}>
                    <line x1={toX(tick)} x2={toX(tick)} y1={PLOT_TOP} y2={plotBottom} className="gridline" />
                    <text x={toX(tick)} y={AXIS_BASELINE} className="axis-tick" textAnchor="middle">
                        {tick}
                    </text>
                </g>
            ))}

            {noteCents.map((cents) => (
                <line
                    key={cents}
                    x1={toX(cents)}
                    x2={toX(cents)}
                    y1={INPUT_ROW_Y}
                    y2={plotBottom}
                    className="reference-line"
                />
            ))}

            <text x={GUTTER - 12} y={INPUT_ROW_Y + 4} className="lane-label" textAnchor="end">
                {YOUR_CHORD}
            </text>
            {noteCents.map((cents, index) => (
                <g key={cents}>
                    <line
                        x1={toX(cents)}
                        x2={toX(cents)}
                        y1={INPUT_ROW_Y - 8}
                        y2={INPUT_ROW_Y + 8}
                        className="input-tick"
                    />
                    <HitTarget
                        cx={toX(cents)}
                        cy={INPUT_ROW_Y}
                        value={`${yourFrequencies[index].toFixed(1)} Hz`}
                        rows={[{ text: `${YOUR_CHORD} — ${cents} c` }]}
                        onHover={onHover}
                    />
                </g>
            ))}

            {pinned.map(({ candidate, slot }, lane) => {
                const y = LANE_TOP + lane * LANE_HEIGHT + LANE_HEIGHT / 2;
                const color = laneColor(slot);
                const chord = chordOf(candidate);
                return (
                    <g key={chord}>
                        <text x={GUTTER - 12} y={y + 4} className="lane-label" textAnchor="end">
                            {chord}
                        </text>
                        {noteCents.map((noteCent, index) => {
                            const fitted = noteCent - candidate.residualsCents[index];
                            const readout = noteReadout(
                                candidate,
                                index,
                                noteCent,
                                yourFrequencies[index],
                                color,
                            );
                            return (
                                <g key={noteCent}>
                                    <circle cx={toX(fitted)} cy={y} r={4.5} fill={color} className="dot" />
                                    <HitTarget cx={toX(fitted)} cy={y} {...readout} onHover={onHover} />
                                </g>
                            );
                        })}
                    </g>
                );
            })}
        </svg>
    );
}

/** How far each note misses, one row per ratio chord, at a scale the deviations set. */
function DeviationChart({ noteCents, pinned, yourFrequencies, onHover }: PanelProps) {
    const rowsTop = ROWS_TOP;
    const plotBottom = DEVIATION_BOTTOM;
    const height = DEVIATION_HEIGHT;

    const widest = Math.max(
        ...pinned.flatMap(({ candidate }) => candidate.residualsCents.map(Math.abs)),
        1,
    );
    const extent = widest * 1.3;
    const toX = (cents: number) => GUTTER + ((cents + extent) / (2 * extent)) * PLOT_WIDTH;

    return (
        <svg
            viewBox={`0 0 ${VIEW_WIDTH} ${height}`}
            role="img"
            aria-label="Deviation of each fitted note, in cents"
        >
            <text x={GUTTER - 12} y={AXIS_BASELINE} className="axis-title" textAnchor="end">
                deviation (cents)
            </text>

            {ticksAcross(-extent, extent).map((tick) => (
                <g key={tick}>
                    <line x1={toX(tick)} x2={toX(tick)} y1={PLOT_TOP} y2={plotBottom} className="gridline" />
                    <text x={toX(tick)} y={AXIS_BASELINE} className="axis-tick" textAnchor="middle">
                        {tick}
                    </text>
                </g>
            ))}

            <line x1={toX(0)} x2={toX(0)} y1={PLOT_TOP} y2={plotBottom} className="reference-line" />

            {pinned.length === 0 && (
                <text x={GUTTER} y={rowsTop + 24} className="axis-title">
                    Pick a ratio chord below to see how far each note misses.
                </text>
            )}

            {pinned.map(({ candidate, slot }, row) => {
                const y = rowsTop + row * ROW_HEIGHT + ROW_HEIGHT / 2;
                const color = laneColor(slot);
                const chord = chordOf(candidate);
                return (
                    <g key={chord}>
                        <text x={GUTTER - 12} y={y + 4} className="lane-label" textAnchor="end">
                            {chord}
                        </text>
                        <line x1={GUTTER} x2={GUTTER + PLOT_WIDTH} y1={y} y2={y} className="row-rule" />
                        {noteCents.map((noteCent, index) => {
                            const deviation = -candidate.residualsCents[index];
                            const readout = noteReadout(
                                candidate,
                                index,
                                noteCent,
                                yourFrequencies[index],
                                color,
                            );
                            return (
                                <g key={noteCent}>
                                    <circle cx={toX(deviation)} cy={y} r={5} fill={color} className="dot" />
                                    <HitTarget cx={toX(deviation)} cy={y} {...readout} onHover={onHover} />
                                </g>
                            );
                        })}
                    </g>
                );
            })}
        </svg>
    );
}
