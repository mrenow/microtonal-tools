import type { ReactNode } from 'react';
import { sameChord } from '../lib/canonicalChord';
import type { ChordRow } from '../lib/chordRow';

import { useShowNumber } from '../hooks/useShowNumber';
import { useDisplayText } from '../hooks/useDisplayText';
import { seriesColor } from '../lib/seriesColors';
import type { SortColumn } from '../store/rememberedState';
import { ChordName } from './ChordName';
import { PlayButton } from './PlayButton';
import { PutInFieldButton } from './PutInFieldButton';

type CandidateTableProps = {
    /** Every chord that fits, chords played on the scale first. */
    rows: ChordRow[];
    /** Pin order of each row, or -1 when it is not on the plot. */
    pinSlots: number[];
    /** The pitch bare steps are counted from, or null while the base note names none. */
    referenceHz: number | null;
    sortColumn: SortColumn;
    onSortColumnChange: (column: SortColumn) => void;
    soundingChord: string | null;
    onPin: (chord: string) => void;
    onPlay: (chord: string, frequencies: number[]) => void;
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
    referenceHz,
    sortColumn,
    onSortColumnChange,
    soundingChord,
    onPin,
    onPlay,
    onPutInField,
    emptyMessage,
}: CandidateTableProps) {
    const show = useShowNumber();
    const showChord = useDisplayText();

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
                        <th scope="col">
                            <button
                                type="button"
                                aria-sort={sortColumn === 'complexity' ? 'ascending' : 'none'}
                                onClick={() => onSortColumnChange('complexity')}
                            >
                                Complexity
                            </button>
                        </th>
                        <th scope="col">
                            <button
                                type="button"
                                aria-sort={sortColumn === 'limit' ? 'ascending' : 'none'}
                                onClick={() => onSortColumnChange('limit')}
                            >
                                Limit
                            </button>
                        </th>
                        <th scope="col">
                            <button
                                type="button"
                                aria-sort={sortColumn === 'deviation' ? 'ascending' : 'none'}
                                onClick={() => onSortColumnChange('deviation')}
                                title="Ranked by how far the chord misses at its worst, whichever side that is"
                            >
                                Deviation (cents)
                            </button>
                        </th>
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
                                key={chord.representation}
                                className={`${playedOnAScale ? 'scale-row' : ''}${pinned ? ' is-pinned' : ''}`.trim()}
                                // The button cells are not part of the pin target, including the
                                // padding around the buttons.
                                onClick={(event) => {
                                    if ((event.target as HTMLElement).closest('.row-actions')) return;
                                    onPin(chord.representation);
                                }}
                                aria-selected={pinned}
                            >
                                <td className="row-actions">
                                    <PlayButton
                                        chord={showChord.name(chord, referenceHz)}
                                        sounding={
                                            soundingChord !== null &&
                                            sameChord(soundingChord, chord.representation)
                                        }
                                        onToggle={() => onPlay(chord.representation, chord.frequencies)}
                                    />
                                </td>
                                <td>
                                    <span className="chord-cell">
                                        <span
                                            className="chord-cell__key"
                                            style={pinned ? { background: seriesColor(slot) } : undefined}
                                        />
                                        <ChordName
                                            steps={showChord.written(chord.steps, referenceHz)}
                                            scale={chord.scale}
                                            title={chord.representation}
                                        />
                                    </span>
                                </td>
                                <td>{show.plain(row.rmsCents)}</td>
                                <td>{row.complexity ?? NOTHING_TO_SAY}</td>
                                <td>{row.limit ?? NOTHING_TO_SAY}</td>
                                <td>
                                    {show.plain(row.deviation.lowest)} –{' '}
                                    {show.plain(row.deviation.highest)}
                                </td>
                                <td className="row-actions">
                                    <PutInFieldButton
                                        chord={chord}
                                        name={showChord.name(chord, referenceHz)}
                                        onPutInField={onPutInField}
                                    />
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
