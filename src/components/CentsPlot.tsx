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
    /** Takes a ratio chord off the plot. */
    onUnpin: (chord: string) => void;
    /** Rings one note, alongside whatever chord is already sounding. */
    onSoundNote: (hz: number) => void;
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

/**
 * Width-to-height ratio of the pitch map.
 *
 * It scales with the container, so an empty plot reserves its space with this ratio rather than a
 * pixel height that would only hold at one width.
 */
const PITCH_MAP_ASPECT = VIEW_WIDTH / PITCH_MAP_HEIGHT;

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
    onUnpin,
    onSoundNote,
}: CentsPlotProps) {
    const [hover, setHover] = useState<Hover | null>(null);

    const yourFrequencies = noteFrequencies(noteCents, referenceHz);

    return (
        <div className="plot" onPointerLeave={() => setHover(null)} data-testid="cents-plot">
            <ul className="strip">
                <li className="strip__item">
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
                            <button
                                type="button"
                                className="strip__unpin"
                                aria-label={`Take ${chord} off the plot`}
                                title={`Take ${chord} off the plot`}
                                onClick={() => onUnpin(chord)}
                            >
                                ×
                            </button>
                        </li>
                    );
                })}
            </ul>

            <PitchMap
                noteCents={noteCents}
                pinned={pinned}
                yourFrequencies={yourFrequencies}
                onHover={setHover}
                onSoundNote={onSoundNote}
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
            <div className="panel-slot" style={{ aspectRatio: PITCH_MAP_ASPECT }}>
                <p className="plot__hint">{message}</p>
            </div>
        </div>
    );
}

type PanelProps = {
    noteCents: number[];
    pinned: PinnedChord[];
    yourFrequencies: number[];
    onHover: (hover: Hover | null) => void;
    onSoundNote: (hz: number) => void;
};

/**
 * A hit area wider than its mark, reporting the same readout on hover and on focus.
 *
 * Pressing it rings the note it stands for, which sounds alongside any chord already playing.
 */
function HitTarget({
    cx,
    cy,
    value,
    rows,
    hz,
    onHover,
    onSoundNote,
}: {
    cx: number;
    cy: number;
    value: string;
    rows: HoverRow[];
    /** Frequency this note sounds at. */
    hz: number;
    onHover: (hover: Hover | null) => void;
    onSoundNote: (hz: number) => void;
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
            role="button"
            aria-label={`Sound ${value}`}
            onPointerEnter={(event) => show(event.currentTarget)}
            onFocus={(event) => show(event.currentTarget)}
            onBlur={() => onHover(null)}
            onClick={() => onSoundNote(hz)}
            onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onSoundNote(hz);
                }
            }}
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
function PitchMap({ noteCents, pinned, yourFrequencies, onHover, onSoundNote }: PanelProps) {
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
                        hz={yourFrequencies[index]}
                        onHover={onHover}
                        onSoundNote={onSoundNote}
                    />
                </g>
            ))}

            {pinned.length === 0 && (
                <text x={GUTTER} y={LANE_TOP + 24} className="axis-title">
                    Pick a ratio chord below to draw it against your notes. Hover a note for its
                    frequency and how far it misses, and click it to hear it on its own.
                </text>
            )}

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
                                    <HitTarget
                                        cx={toX(fitted)}
                                        cy={y}
                                        {...readout}
                                        hz={candidate.fundamentalHz * candidate.integers[index]}
                                        onHover={onHover}
                                        onSoundNote={onSoundNote}
                                    />
                                </g>
                            );
                        })}
                    </g>
                );
            })}
        </svg>
    );
}
