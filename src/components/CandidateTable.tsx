import type { ReactNode } from 'react';
import type { ChordRow } from '../lib/chordRow';
import { writeSignedCents } from '../lib/writeChordText';
import { seriesColor } from '../lib/seriesColors';
import type { SortColumn } from '../store/rememberedState';
import { ChordName } from './ChordName';
import { PlayButton } from './PlayButton';

type CandidateTableProps = {
    /** Every chord that fits, chords played on the scale first. */
    rows: ChordRow[];
    /** Pin order of each row, or -1 when it is not on the plot. */
    pinSlots: number[];
    sortColumn: SortColumn;
    onSortColumnChange: (column: SortColumn) => void;
    soundingChord: string | null;
    onPin: (key: string) => void;
    onPlay: (key: string, frequencies: number[]) => void;
    /** Puts a chord's own notes into the chord field. */
    onPutInField: (text: string) => void;
    /** What the table window shows while no chord is listed. */
    emptyMessage: ReactNode;
};

/** A column this chord has no answer for. */
const NOTHING_TO_SAY = '—';

export function CandidateTable({
    rows,
    pinSlots,
    sortColumn,
    onSortColumnChange,
    soundingChord,
    onPin,
    onPlay,
    onPutInField,
    emptyMessage,
}: CandidateTableProps) {
    return (
        <div className="table-scroll">
            <table data-testid="candidate-table">
                <thead>
                    <tr>
                        <th scope="col">
                            <span className="visually-hidden">Play</span>
                        </th>
                        <th scope="col">Chord</th>
                        <th scope="col">
                            <button
                                type="button"
                                aria-sort={sortColumn === 'rms' ? 'ascending' : 'none'}
                                onClick={() => onSortColumnChange('rms')}
                            >
                                RMS (cents)
                            </button>
                        </th>
                        <th scope="col">Offset (cents)</th>
                        <th scope="col">
                            <button
                                type="button"
                                aria-sort={sortColumn === 'largestInteger' ? 'ascending' : 'none'}
                                onClick={() => onSortColumnChange('largestInteger')}
                            >
                                Largest integer
                            </button>
                        </th>
                        <th scope="col">Fundamental (Hz)</th>
                        <th scope="col">
                            <span className="visually-hidden">Put in the chord field</span>
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row, index) => {
                        const { chord } = row;
                        const slot = pinSlots[index];
                        const pinned = slot >= 0;
                        const playedOnAScale = chord.scale !== null;
                        return (
                            <tr
                                key={chord.key}
                                className={`${playedOnAScale ? 'scale-row' : ''}${pinned ? ' is-pinned' : ''}`.trim()}
                                // The button cells are not part of the pin target, including the
                                // padding around the buttons.
                                onClick={(event) => {
                                    if ((event.target as HTMLElement).closest('.row-actions')) return;
                                    onPin(chord.key);
                                }}
                                aria-selected={pinned}
                            >
                                <td className="row-actions">
                                    <PlayButton
                                        chord={chord.name}
                                        sounding={soundingChord === chord.key}
                                        onToggle={() => onPlay(chord.key, chord.frequencies)}
                                    />
                                </td>
                                <td>
                                    <span className="chord-cell">
                                        <span
                                            className="chord-cell__key"
                                            style={pinned ? { background: seriesColor(slot) } : undefined}
                                        />
                                        <ChordName steps={chord.steps} scale={chord.scale} />
                                    </span>
                                </td>
                                <td>{chord.rmsCents.toFixed(2)}</td>
                                <td>{row.offsetCents === null ? NOTHING_TO_SAY : writeSignedCents(row.offsetCents)}</td>
                                <td>{row.largestInteger ?? NOTHING_TO_SAY}</td>
                                <td>{row.fundamentalHz.toFixed(2)}</td>
                                <td className="row-actions">
                                    <button
                                        type="button"
                                        className="load-button"
                                        aria-label={`Put ${chord.name} in the chord field`}
                                        title={`Put ${chord.name} in the chord field as its own notes`}
                                        onClick={() => onPutInField(row.fieldText)}
                                    >
                                        ↦
                                    </button>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
            {rows.length === 0 && <div className="table-empty">{emptyMessage}</div>}
        </div>
    );
}
