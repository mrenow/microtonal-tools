import type { ReactNode } from 'react';
import { chordFrequencies } from '../lib/chordPlayer';
import type { Candidate } from '../lib/findChordRatios';
import { laneColor } from '../lib/laneColors';
import { scaleChordKey, scaleChordName, scaleLabel, scaleSteps, type ScaleFit } from '../lib/scaleFit';
import { ChordName } from './ChordName';
import { PlayButton } from './PlayButton';

export type SortColumn = 'rms' | 'largestInteger';

type CandidateTableProps = {
    candidates: Candidate[];
    /** How the chord is played on the scale, at the top of the table, best first. */
    scaleFits: ScaleFit[];
    /** Pin order of each realization, or -1 when it is not on the plot. */
    scalePinSlots: number[];
    onToggleScale: (index: number) => void;
    /** Puts a realization's own steps into the chord field. */
    onLoadScale: (index: number) => void;
    sortColumn: SortColumn;
    onSortColumnChange: (column: SortColumn) => void;
    /** Pin order of each shown chord, or -1 when it is not on the plot. */
    pinSlots: number[];
    onToggle: (index: number) => void;
    soundingChord: string | null;
    onPlay: (chord: string, frequencies: number[]) => void;
    /** Puts a ratio chord's own cent values into the chord field. */
    onLoad: (index: number) => void;
    /** What the table window shows while no ratio chord is listed. */
    emptyMessage: ReactNode;
};

const signed = (cents: number) => `${cents >= 0 ? '+' : '−'}${Math.abs(cents).toFixed(1)}`;

export function CandidateTable({
    candidates,
    scaleFits,
    scalePinSlots,
    onToggleScale,
    onLoadScale,
    sortColumn,
    onSortColumnChange,
    pinSlots,
    onToggle,
    soundingChord,
    onPlay,
    onLoad,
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
                    {scaleFits.map((fit, index) => {
                        const chord = scaleChordKey(fit);
                        const name = scaleChordName(fit.divisions, fit.degrees);
                        const slot = scalePinSlots[index];
                        const pinned = slot >= 0;
                        return (
                            <tr
                                key={chord}
                                className={`scale-row${pinned ? ' is-pinned' : ''}`}
                                onClick={(event) => {
                                    if ((event.target as HTMLElement).closest('.row-actions')) return;
                                    onToggleScale(index);
                                }}
                                aria-selected={pinned}
                            >
                                <td className="row-actions">
                                    <PlayButton
                                        chord={name}
                                        sounding={soundingChord === chord}
                                        onToggle={() => onPlay(chord, fit.frequencies)}
                                    />
                                </td>
                                <td>
                                    <span className="chord-cell">
                                        <span
                                            className="chord-cell__key"
                                            style={pinned ? { background: laneColor(slot) } : undefined}
                                        />
                                        <ChordName
                                            steps={scaleSteps(fit.degrees)}
                                            scale={scaleLabel(fit.divisions)}
                                        />
                                    </span>
                                </td>
                                <td>{fit.rmsCents.toFixed(2)}</td>
                                <td>—</td>
                                <td>—</td>
                                <td>{fit.frequencies[0].toFixed(2)}</td>
                                <td className="row-actions">
                                    <button
                                        type="button"
                                        className="load-button"
                                        aria-label={`Put ${name} in the chord field`}
                                        title={`Put ${name} in the chord field as its own steps`}
                                        onClick={() => onLoadScale(index)}
                                    >
                                        ↦
                                    </button>
                                </td>
                            </tr>
                        );
                    })}

                    {candidates.map((candidate, index) => {
                        const chord = candidate.integers.join(':');
                        const slot = pinSlots[index];
                        const pinned = slot >= 0;
                        return (
                            <tr
                                key={chord}
                                className={pinned ? 'is-pinned' : undefined}
                                // The button cell is not part of the pin target, including the
                                // padding around the buttons.
                                onClick={(event) => {
                                    if ((event.target as HTMLElement).closest('.row-actions')) return;
                                    onToggle(index);
                                }}
                                aria-selected={pinned}
                            >
                                <td className="row-actions">
                                    <PlayButton
                                        chord={chord}
                                        sounding={soundingChord === chord}
                                        onToggle={() => onPlay(chord, chordFrequencies(candidate))}
                                    />
                                </td>
                                <td>
                                    <span className="chord-cell">
                                        <span
                                            className="chord-cell__key"
                                            style={pinned ? { background: laneColor(slot) } : undefined}
                                        />
                                        <ChordName steps={chord} />
                                    </span>
                                </td>
                                <td>{candidate.rmsCents.toFixed(2)}</td>
                                <td>{signed(candidate.offsetCents)}</td>
                                <td>{candidate.largestInteger}</td>
                                <td>{candidate.fundamentalHz.toFixed(2)}</td>
                                <td className="row-actions">
                                    <button
                                        type="button"
                                        className="load-button"
                                        aria-label={`Put ${chord} in the chord field`}
                                        title={`Put ${chord} in the chord field as its own cent values`}
                                        onClick={(event) => {
                                            event.stopPropagation();
                                            onLoad(index);
                                        }}
                                    >
                                        ↦
                                    </button>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
            {candidates.length === 0 && scaleFits.length === 0 && (
                <div className="table-empty">{emptyMessage}</div>
            )}
        </div>
    );
}
