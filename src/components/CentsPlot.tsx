import { useState } from 'react';
import { centsToHz } from '../lib/cents';
import { REST, type DrawnChord } from '../lib/drawnChord';
import type { ParsedNote } from '../lib/parseChordInput';
import { nearestPitchName, QUARTER_TONES } from '../lib/pitchNames';
import type { ShowNumber } from '../lib/showNumber';
import { useShowNumber } from '../hooks/useShowNumber';
import { useDisplayText } from '../hooks/useDisplayText';
import { takesALane, type ChordInTheStrip } from '../hooks/useChordsThatFit';
import { supportedAccidentalStyle } from '../lib/accidentalGlyphs';
import type { AccidentalStyle } from '../lib/pitchNames';
import { seriesColor, MAX_PINNED } from '../lib/seriesColors';
import { StripEntry } from './StripEntry';
import { Tooltip, type TooltipRow } from './Tooltip';

type CentsPlotProps = {
    /**
     * The notes in the field, in the order its terms are written, or none while the field holds no
     * chord that reads.
     */
    yourNotes: ParsedNote[];
    /** Every chord the strip lists, one entry per chord, in the order they are claimed. */
    entries: ChordInTheStrip[];
    referenceHz: number;
    /** What pitch the note name A4 stands at, which the nearest quarter tone is named against. */
    concertPitchHz: number;
    onPlay: (chord: string, frequencies: number[]) => void;
    /** Puts a chord on the plot on the first free colour. */
    onPin: (chord: string) => void;
    /** Takes a chord's pin away. */
    onUnpin: (chord: string) => void;
    /** Puts a chord's own notes into the chord field. */
    onPutInField: (text: string) => void;
    /** Rings one note, alongside whatever chord is already sounding. */
    onSoundNote: (hz: number) => void;
    /**
     * Why there is no note to draw, which stands where the pitch map would, or null while there is
     * one.
     *
     * The strip is listed either way, so every chord the page holds keeps its play control while
     * the plot itself has nothing on it.
     */
    message?: string | null;
};

const VIEW_WIDTH = 960;
const GUTTER = 124;
const PAD_RIGHT = 30;
const PLOT_WIDTH = VIEW_WIDTH - GUTTER - PAD_RIGHT;

/**
 * Rows are reserved for the most chords the plot can hold, so pinning never resizes it.
 *
 * One row past the plot's colours belongs to the chord a tab sounds on arrival, which is drawn
 * whether or not it is pinned.
 */
const RESERVED_ROWS = MAX_PINNED + 1;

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

/** The chord sounded on arrival holds no plot colour, so it is drawn in the page's own ink. */
const OFF_PLOT_COLOR = 'var(--text-muted)';

const NICE_STEPS = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000];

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

type Hover = { left: number; top: number; value: string; rows: TooltipRow[] };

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
    yourNotes,
    entries,
    referenceHz,
    concertPitchHz,
    onPlay,
    onPin,
    onUnpin,
    onPutInField,
    onSoundNote,
    message = null,
}: CentsPlotProps) {
    const [hover, setHover] = useState<Hover | null>(null);
    const [accidentalStyle] = useState(supportedAccidentalStyle);
    const show = useShowNumber();
    const showChord = useDisplayText();

    // Everything drawn here is drawn against this tab's own base note, which is what decides
    // whether an anchor says anything.
    const drawn = (written: string) => showChord.written(written, referenceHz);

    const naming: Naming = { quarterToneStyle: accidentalStyle, concertPitchHz, show, drawn };

    // Notes are drawn and read against a chord's notes lowest first, while the place each one
    // carries is where its term stands in the chord as it was typed.
    const plotted: PlottedNote[] = [...yourNotes]
        .map((note, at) => ({
            place: at + 1,
            cents: note.cents,
            hz: centsToHz(note.cents, referenceHz),
            name: drawn(note.written.display),
            representation: note.written.representation,
        }))
        .sort((one, other) => one.cents - other.cents);

    // The chord in the field is called by its own notes, in the order its terms are written, so the
    // strip and the plot say what is there rather than that it is yours.
    const yourChordName = yourNotes.map((note) => drawn(note.written.display)).join(' ');
    const yourChordRepresentation = yourNotes.map((note) => note.written.representation).join(' ');
    const yourChordIsSounding = entries.some(
        (entry) => entry.held.inTheField && entry.held.nowSounding,
    );

    // The plot's rows come from the same list the strip is drawn from, so what is listed and what is
    // drawn cannot drift apart. A pinned chord holds the row of its colour and the chord the tab
    // sounds holds the one kept beneath them, in no colour of its own.
    const lanes: Lane[] = entries
        .filter((entry) => takesALane(entry) && entry.chord !== null)
        .sort((one, other) => laneOrder(one) - laneOrder(other))
        .map((entry) => ({
            chord: entry.chord as DrawnChord,
            color: entry.pinSlot >= 0 ? seriesColor(entry.pinSlot) : OFF_PLOT_COLOR,
            sounding: entry.held.nowSounding,
        }));

    return (
        <div className="plot" onPointerLeave={() => setHover(null)} data-testid="cents-plot">
            <ul className="strip">
                {entries.map((entry) => (
                    <StripEntry
                        key={entry.representation ?? 'the chord in the field'}
                        entry={entry}
                        drawn={drawn}
                        onPlay={onPlay}
                        onPin={onPin}
                        onUnpin={onUnpin}
                        onPutInField={onPutInField}
                    />
                ))}
            </ul>

            {message === null ? (
                <PitchMap
                    plotted={plotted}
                    yourChordName={yourChordName}
                    yourChordRepresentation={yourChordRepresentation}
                    yourChordIsSounding={yourChordIsSounding}
                    naming={naming}
                    lanes={lanes}
                    onHover={setHover}
                    onSoundNote={onSoundNote}
                />
            ) : (
                <div className="panel-slot" style={{ aspectRatio: PITCH_MAP_ASPECT }}>
                    <p className="plot__hint">{message}</p>
                </div>
            )}

            {hover && (
                <Tooltip
                    value={hover.value}
                    rows={hover.rows}
                    at={{ left: hover.left, top: hover.top }}
                    announced
                />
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

/** One chord drawn across the plot, in the colour that names it in the strip. */
type Lane = { chord: DrawnChord; color: string; sounding: boolean };

/**
 * Where a chord's row stands: pinned chords in pin order, then the row kept for the chord the tab
 * sounds, so a row means the same colour whatever else is drawn.
 */
const laneOrder = (entry: ChordInTheStrip): number =>
    entry.pinSlot >= 0 ? entry.pinSlot : MAX_PINNED;

type PanelProps = {
    /** The notes in the field lowest first, each carrying the place its term stands in the chord. */
    plotted: PlottedNote[];
    /** What the chord in the field is called, which is its notes named one after another. */
    yourChordName: string;
    /** The same chord as the representations of its notes, which its label gives on hovering. */
    yourChordRepresentation: string;
    /** True while what is sounding is the chord the field holds, whose row is drawn heavier. */
    yourChordIsSounding: boolean;
    naming: Naming;
    lanes: Lane[];
    onHover: (hover: Hover | null) => void;
    onSoundNote: (hz: number) => void;
};

/**
 * One note in the field as the plot draws it: where it sits, what it is called, and its place.
 *
 * The name is the display name as it is drawn; the representation is what hovering the note gives.
 */
type PlottedNote = {
    place: number;
    cents: number;
    hz: number;
    name: string;
    representation: string;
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
    rows: TooltipRow[];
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

/**
 * The readout for one note of a chord on the plot.
 *
 * The note leads, called by where it stands in the chord and by that note's representation, which is
 * how hovering a note gives back whatever its display name shortened; which chord it belongs to is
 * the row it is drawn on and is left unsaid. Beneath it stand the quarter tone nearest the note and
 * the frequency it lands on. Your own note and the deviation come with it only where the chord
 * carries one note per note of yours, there being nothing to read a note against otherwise.
 */
function noteReadout(
    chord: DrawnChord,
    noteIndex: number,
    yourNote: PlottedNote | null,
    naming: Naming,
): { value: string; rows: TooltipRow[] } {
    const rows = beneathTheName(chord.frequencies[noteIndex], naming);

    if (yourNote) {
        const deviation = chord.centsPerNote[noteIndex] - yourNote.cents;
        rows.push(
            {
                text: `your note ${naming.show.plain(yourNote.hz)} Hz (${naming.show.plain(yourNote.cents)} c)`,
            },
            { text: `${naming.show.signed(deviation)} c` },
        );
    }

    return { value: `${noteIndex + 1}: ${chord.noteRepresentations[noteIndex]}`, rows };
}

/** What stands under a note's own name in a readout: the quarter tone nearest it, then its pitch. */
function beneathTheName(hz: number, naming: Naming): TooltipRow[] {
    const nearest = nearestPitchName(
        hz,
        QUARTER_TONES,
        naming.concertPitchHz,
        naming.quarterToneStyle,
    );
    return [
        ...(nearest === null ? [] : [{ text: `nearest ${nearest}` }]),
        { text: `${naming.show.plain(hz)} Hz` },
    ];
}

/**
 * How the plot spells a quarter tone, writes a number, and draws a chord written down, which every
 * readout on it agrees on.
 */
type Naming = {
    quarterToneStyle: AccidentalStyle;
    /** What pitch the note name A4 stands at, which the nearest quarter tone is named against. */
    concertPitchHz: number;
    show: ShowNumber;
    /** A chord or a note written down, as it is drawn against this tab's own base note. */
    drawn: (written: string) => string;
};

/**
 * Where every note sits on an absolute cents axis.
 *
 * Deviations are far smaller than the span between notes, so this panel carries the chord's shape
 * while the deviation chart carries the size of each miss. The axis spans every note drawn, your
 * own and every chord's, so nothing drawn falls off it.
 */
function PitchMap({
    plotted,
    yourChordName,
    yourChordRepresentation,
    yourChordIsSounding,
    naming,
    lanes,
    onHover,
    onSoundNote,
}: PanelProps) {
    const plotBottom = PITCH_MAP_BOTTOM;
    const height = PITCH_MAP_HEIGHT;

    const drawnCents = [
        ...plotted.map((note) => note.cents),
        ...lanes.flatMap(({ chord }) => chord.centsPerNote),
    ];
    const lowest = drawnCents.length > 0 ? Math.min(...drawnCents) : 0;
    const highest = drawnCents.length > 0 ? Math.max(...drawnCents) : 0;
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

            {plotted.map(({ cents }) => (
                <line
                    key={cents}
                    x1={toX(cents)}
                    x2={toX(cents)}
                    y1={INPUT_ROW_Y}
                    y2={plotBottom}
                    className="reference-line"
                />
            ))}

            {plotted.length > 0 && (
                <g className={yourChordIsSounding ? 'lane lane--sounding' : 'lane'}>
                    <text x={GUTTER - 12} y={INPUT_ROW_Y + 4} className="lane-label" textAnchor="end">
                        <title>{yourChordRepresentation}</title>
                        {yourChordName}
                    </text>
                </g>
            )}
            {plotted.map((note) => (
                <g key={note.cents}>
                    <line
                        x1={toX(note.cents)}
                        x2={toX(note.cents)}
                        y1={INPUT_ROW_Y - 8}
                        y2={INPUT_ROW_Y + 8}
                        className="input-tick"
                    />
                    <HitTarget
                        cx={toX(note.cents)}
                        cy={INPUT_ROW_Y}
                        value={`${note.place}: ${note.representation}`}
                        rows={[
                            ...beneathTheName(note.hz, naming),
                            { text: `${naming.show.plain(note.cents)} c` },
                        ]}
                        hz={note.hz}
                        onHover={onHover}
                        onSoundNote={onSoundNote}
                    />
                </g>
            ))}

            {lanes.map(({ chord, color, sounding }, lane) => {
                const y = LANE_TOP + lane * LANE_HEIGHT + LANE_HEIGHT / 2;
                // A chord carrying one note per note of yours is read against them note by note;
                // one carrying another count of notes stands on its own.
                const alongside = chord.centsPerNote.length === plotted.length;
                return (
                    <g key={chord.representation} className={sounding ? 'lane lane--sounding' : 'lane'}>
                        <text x={GUTTER - 12} y={y + 4} className="lane-label" textAnchor="end">
                            <title>{chord.frequencies.length === 0 ? REST : chord.representation}</title>
                            {chord.frequencies.length === 0
                                ? REST
                                : naming.drawn(chord.representation)}
                        </text>
                        {chord.centsPerNote.map((at, index) => {
                            const readout = noteReadout(
                                chord,
                                index,
                                alongside ? plotted[index] : null,
                                naming,
                            );
                            return (
                                <g key={at}>
                                    <circle
                                        cx={toX(at)}
                                        cy={y}
                                        r={sounding ? 6 : 4.5}
                                        fill={color}
                                        className="dot"
                                    />
                                    <HitTarget
                                        cx={toX(at)}
                                        cy={y}
                                        {...readout}
                                        hz={chord.frequencies[index]}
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
