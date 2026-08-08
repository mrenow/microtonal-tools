import { useState } from 'react';
import { centsToHz } from '../lib/cents';
import type { DrawnChord, PinnedChord } from '../lib/drawnChord';
import { noteRepresentation } from '../lib/noteRepresentation';
import type { ParsedNote } from '../lib/parseChordInput';
import { formatPitchName } from '../lib/pitchNames';
import type { ShowNumber } from '../lib/showNumber';
import { useShowNumber } from '../hooks/useShowNumber';
import { useDisplayText } from '../hooks/useDisplayText';
import { supportedAccidentalStyle } from '../lib/accidentalGlyphs';
import type { AccidentalStyle } from '../lib/pitchNames';
import { seriesColor, MAX_PINNED } from '../lib/seriesColors';
import { sameChord, sameNote } from '../lib/canonicalChord';
import { YOUR_CHORD } from '../lib/soundedChord';
import { ChordName } from './ChordName';
import { PlayButton } from './PlayButton';
import { PutInFieldButton } from './PutInFieldButton';

type CentsPlotProps = {
    /**
     * The notes in the field, in the order its terms are written, or none while the field holds no
     * chord that reads.
     */
    yourNotes: ParsedNote[];
    pinned: PinnedChord[];
    referenceHz: number;
    soundingChord: string | null;
    /** Chord this tab sounds on arrival, which the strip carries whether or not it is drawn. */
    selectedChord: string | null;
    /** The chord sounded on arrival, on its own notes, when nothing on the plot carries it. */
    selectedOffPlot: DrawnChord | null;
    /** The chord in the field, written the one way a chord is written. */
    yourChordText: string;
    onPlay: (chord: string, frequencies: number[]) => void;
    /** Takes a chord off the plot. */
    onUnpin: (chord: string) => void;
    /** Puts a chord's own notes into the chord field. */
    onPutInField: (text: string) => void;
    /** Rings one note, alongside whatever chord is already sounding. */
    onSoundNote: (hz: number) => void;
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
    yourNotes,
    pinned,
    referenceHz,
    soundingChord,
    selectedChord,
    selectedOffPlot,
    yourChordText,
    onPlay,
    onUnpin,
    onPutInField,
    onSoundNote,
}: CentsPlotProps) {
    const [hover, setHover] = useState<Hover | null>(null);
    const [accidentalStyle] = useState(supportedAccidentalStyle);
    const show = useShowNumber();
    const showChord = useDisplayText();

    // Everything drawn here is drawn against this tab's own base note, which is what decides
    // whether an anchor says anything.
    const drawn = (written: string) => showChord.written(written, referenceHz);
    const nameOf = (chord: DrawnChord) => showChord.name(chord, referenceHz);

    const naming: Naming = { quarterToneStyle: accidentalStyle, show, drawn };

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
    const yourFrequencies = yourNotes.map((note) => centsToHz(note.cents, referenceHz));

    // The chord in the field is called by its own notes, in the order its terms are written, so the
    // strip and the plot say what is there rather than that it is yours.
    const yourChordName = yourNotes.map((note) => drawn(note.written.display)).join(' ');
    const yourChordRepresentation = yourNotes.map((note) => note.written.representation).join(' ');

    const sounds = (chord: DrawnChord) =>
        selectedChord !== null && sameChord(selectedChord, chord.representation);

    // Two chords naming the same pitches sound alike, so the control that started one shows a stop
    // whichever of the two spellings is playing.
    const makesTheSound = (representation: string) =>
        soundingChord !== null && sameChord(soundingChord, representation);

    // Two chords reading alike in the strip are told apart by their pitch, and a chord standing on
    // the tab's own base note is the one that needs no telling apart.
    const yourBaseNote = noteRepresentation(referenceHz);
    const carriesItsPitch = (chord: DrawnChord) =>
        pinned.filter(({ chord: other }) => readsAlike(other, chord)).length > 1 &&
        !sameNote(noteRepresentation(chord.baseHz), yourBaseNote, referenceHz);

    // The chord a tab sounds on arrival reads as the notes it is made of, so what will be heard is
    // written out in full rather than named.
    const stripLabel = (chord: DrawnChord) =>
        sounds(chord) ? (
            <span className="strip__notation" title={chord.representation}>
                {drawn(chord.representation)}
            </span>
        ) : (
            <>
                <ChordName
                    steps={drawn(chord.steps)}
                    scale={chord.scale}
                    title={chord.representation}
                />
                {carriesItsPitch(chord) && (
                    <span className="strip__pitch">{show.plain(chord.baseHz)} Hz</span>
                )}
            </>
        );

    const stripItemClass = (selected: boolean) =>
        `strip__item${selected ? ' strip__item--selected' : ''}`;

    // The chord sounded on arrival is drawn below the pinned chords, in no colour of its own, so
    // the plot shows what the tab will play without spending one of the plot's colours on it.
    const lanes: Lane[] = [
        ...pinned.map(({ chord, slot }) => ({ chord, color: seriesColor(slot) })),
        ...(selectedOffPlot ? [{ chord: selectedOffPlot, color: OFF_PLOT_COLOR }] : []),
    ];

    return (
        <div className="plot" onPointerLeave={() => setHover(null)} data-testid="cents-plot">
            <ul className="strip">
                {plotted.length > 0 && (
                    <li className={stripItemClass(selectedChord === YOUR_CHORD)}>
                        <PlayButton
                            chord={yourChordName}
                            sounding={soundingChord === YOUR_CHORD}
                            onToggle={() => onPlay(YOUR_CHORD, yourFrequencies)}
                        />
                        <span className="strip__key strip__key--yours" />
                        <span
                            className="strip__notation"
                            title={
                                selectedChord === YOUR_CHORD ? yourChordText : yourChordRepresentation
                            }
                        >
                            {selectedChord === YOUR_CHORD ? drawn(yourChordText) : yourChordName}
                        </span>
                    </li>
                )}
                {pinned.map(({ chord, slot }) => (
                    <li className={stripItemClass(sounds(chord))} key={chord.representation}>
                        <PlayButton
                            chord={nameOf(chord)}
                            sounding={makesTheSound(chord.representation)}
                            onToggle={() => onPlay(chord.representation, chord.frequencies)}
                        />
                        <span className="strip__key" style={{ background: seriesColor(slot) }} />
                        {stripLabel(chord)}
                        <PutInFieldButton
                            chord={chord}
                            name={nameOf(chord)}
                            onPutInField={onPutInField}
                        />
                        <button
                            type="button"
                            className="strip__unpin"
                            aria-label={`Take ${nameOf(chord)} off the plot`}
                            title={`Take ${nameOf(chord)} off the plot`}
                            onClick={() => onUnpin(chord.representation)}
                        >
                            ×
                        </button>
                    </li>
                ))}
                {selectedOffPlot && (
                    <li className={stripItemClass(sounds(selectedOffPlot))} data-testid="selected-chord">
                        <PlayButton
                            chord={nameOf(selectedOffPlot)}
                            sounding={makesTheSound(selectedOffPlot.representation)}
                            onToggle={() =>
                                onPlay(selectedOffPlot.representation, selectedOffPlot.frequencies)
                            }
                        />
                        <span className="strip__key strip__key--off-plot" />
                        {stripLabel(selectedOffPlot)}
                        <PutInFieldButton
                            chord={selectedOffPlot}
                            name={nameOf(selectedOffPlot)}
                            onPutInField={onPutInField}
                        />
                    </li>
                )}
            </ul>

            <PitchMap
                plotted={plotted}
                yourChordName={yourChordName}
                yourChordRepresentation={yourChordRepresentation}
                naming={naming}
                lanes={lanes}
                soundingChord={soundingChord}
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

/** Whether two chords read the same in the strip, where only their notes and scale are given. */
const readsAlike = (one: DrawnChord, other: DrawnChord): boolean =>
    one.steps === other.steps && one.scale === other.scale;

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
type Lane = { chord: DrawnChord; color: string };

type PanelProps = {
    /** The notes in the field lowest first, each carrying the place its term stands in the chord. */
    plotted: PlottedNote[];
    /** What the chord in the field is called, which is its notes named one after another. */
    yourChordName: string;
    /** The same chord as the representations of its notes, which its label gives on hovering. */
    yourChordRepresentation: string;
    naming: Naming;
    lanes: Lane[];
    /** Chord making sound, whose row is drawn heavier than the rest. */
    soundingChord: string | null;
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
): { value: string; rows: HoverRow[] } {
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
function beneathTheName(hz: number, naming: Naming): HoverRow[] {
    const nearest = formatPitchName(hz, naming.quarterToneStyle);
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
    naming,
    lanes,
    soundingChord,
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
                <g className={soundingChord === YOUR_CHORD ? 'lane lane--sounding' : 'lane'}>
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

            {lanes.map(({ chord, color }, lane) => {
                const y = LANE_TOP + lane * LANE_HEIGHT + LANE_HEIGHT / 2;
                const sounding = soundingChord !== null && sameChord(soundingChord, chord.representation);
                // A chord carrying one note per note of yours is read against them note by note;
                // one carrying another count of notes stands on its own.
                const alongside = chord.centsPerNote.length === plotted.length;
                return (
                    <g key={chord.representation} className={sounding ? 'lane lane--sounding' : 'lane'}>
                        <text x={GUTTER - 12} y={y + 4} className="lane-label" textAnchor="end">
                            <title>{chord.representation}</title>
                            {naming.drawn(chord.steps)}
                            {chord.scale && <tspan className="lane-label__scale"> {chord.scale}</tspan>}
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
