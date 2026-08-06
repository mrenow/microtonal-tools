import './App.css';
import { CandidateTable } from './components/CandidateTable';
import { CentsPlot, PlotPlaceholder } from './components/CentsPlot';
import { ChordInput } from './components/ChordInput';
import { CloseTabButton } from './components/CloseTabButton';
import { PlayerControls } from './components/PlayerControls';
import { ProjectMenu } from './components/ProjectMenu';
import { SearchSettings } from './components/SearchSettings';
import { ShortcutList } from './components/ShortcutList';
import { TabStrip } from './components/TabStrip';
import { WaveformCircle } from './components/WaveformCircle';
import { useArrivalSound } from './hooks/useArrivalSound';
import { useChordRecording } from './hooks/useChordRecording';
import { useChordsThatFit } from './hooks/useChordsThatFit';
import { useProjectSaying } from './hooks/useProjectSaying';
import { useTabNames } from './hooks/useTabNames';
import { YOUR_CHORD } from './lib/chordKey';
import { audibleOnly } from './lib/chordPlayer';
import { MAX_PINNED } from './lib/laneColors';
import { sameFrequencies } from './lib/soundedChord';
import { useHotkeys } from './lib/useHotkeys';
import { usePlayer } from './lib/usePlayer';
import { turnsOver } from './lib/waveformCircle';
import { useActiveTab, useAppState, useDispatch } from './store/context';
import {
    LONGEST_WAVEFORM_WINDOW_SECONDS,
    SHORTEST_WAVEFORM_WINDOW_SECONDS,
} from './store/reducer';

export default function App() {
    const state = useAppState();
    const tab = useActiveTab();
    const dispatch = useDispatch();
    const player = usePlayer(state.player);

    const [saying, setSaying] = useProjectSaying();
    const namesById = useTabNames();
    const {
        reference,
        parsed,
        yourFrequencies,
        rows,
        scaleChordCount,
        search,
        pinned,
        pinSlots,
        plotFull,
    } = useChordsThatFit();

    useChordRecording(parsed.notes);
    useArrivalSound(parsed.notes, reference.hz, player);
    useHotkeys({
        previousTab: () => dispatch({ type: 'stepTab', by: -1 }),
        nextTab: () => dispatch({ type: 'stepTab', by: 1 }),
        moveTabEarlier: () => dispatch({ type: 'moveActiveTab', by: -1 }),
        moveTabLater: () => dispatch({ type: 'moveActiveTab', by: 1 }),
        undoChord: () => dispatch({ type: 'stepHistory', by: -1 }),
        redoChord: () => dispatch({ type: 'stepHistory', by: 1 }),
    });

    // The button beside the field is the transport for the sound: it plays the chord typed there,
    // and stops whatever is sounding once that is something else.
    const soundIsYourChord =
        player.sounding === YOUR_CHORD &&
        sameFrequencies(audibleOnly(yourFrequencies), player.soundingFrequencies);

    const playChord = (chord: string, frequencies: number[]) => {
        player.toggle(chord, frequencies);
        if (chord !== tab.lastPlayed) {
            dispatch({ type: 'patchActiveTab', patch: { lastPlayed: chord } });
        }
    };

    // The circle turns at the lowest note sounding, whichever chord that came from.
    const baseHz = player.soundingFrequencies[0] ?? null;

    const notice = saying ? (
        <span
            className={`notice${saying.problem ? ' notice--error' : ''}`}
            data-testid="project-saying"
        >
            {saying.text}
        </span>
    ) : parsed.error ? (
        <span className="notice notice--error" data-testid="input-error">
            {parsed.error}
        </span>
    ) : reference.error ? (
        <span className="notice notice--error" data-testid="reference-error">
            {reference.error}
        </span>
    ) : search?.truncated ? (
        <span className="notice" data-testid="truncation-warning">
            The search hit its work limit, so some ratio chords were never examined. Lower the integer
            limit or the tolerance to cover the whole range.
        </span>
    ) : null;

    // The table window carries its own empty state, so the reason nothing is listed sits where the
    // list would be.
    const emptyMessage =
        !parsed.notes || reference.hz === null ? (
            <span data-testid="nothing-to-search">
                Type a chord in cents, against a reference pitch that reads, to search.
            </span>
        ) : (
            <span data-testid="no-results">
                No ratio chord fits within {tab.toleranceCents} cents using integers up to{' '}
                {tab.integerLimit}. Raise either one.
            </span>
        );

    return (
        <div className="app">
            <header className="app__header">
                <div>
                    <h1>Chord ratio finder</h1>
                    <p className="app__intro">
                        Type a chord as cent values, note names, or whole numbers — <code>0, 386.3, 702</code>,{' '}
                        <code>C4, E4, G4</code>, <code>4:5:6</code>. Every just-intonation ratio chord that
                        fits, slid to whatever pitch matches your notes best, ranked by how far it misses.
                        Each tab holds its own chord, named after the note it is built on.
                    </p>
                </div>
                <div className="app__settings">
                    <label className="app__setting">
                        <input
                            type="checkbox"
                            checked={state.playOnTabChange}
                            onChange={(event) =>
                                dispatch({ type: 'setPlayOnTabChange', playOnTabChange: event.target.checked })
                            }
                            data-testid="play-on-tab-change"
                        />
                        Play the chord on moving tab
                    </label>
                    <ProjectMenu onSay={setSaying} />
                </div>
            </header>

            <TabStrip namesById={namesById} />

            <section>
                <div className="input-row">
                    <div className="card controls-card">
                        <CloseTabButton
                            tabName={namesById[tab.id] ?? 'current'}
                            canClose={state.tabs.length > 1}
                            onClose={() => dispatch({ type: 'closeActiveTab' })}
                        />
                        <ChordInput
                            referenceHz={reference.hz}
                            sounding={player.sounding !== null}
                            stale={player.sounding !== null && !soundIsYourChord}
                            onPlay={() => {
                                if (player.sounding !== null) {
                                    player.stop();
                                    return;
                                }
                                if (yourFrequencies.length > 0) playChord(YOUR_CHORD, yourFrequencies);
                            }}
                        />
                        <PlayerControls
                            settings={state.player}
                            onChange={(settings) =>
                                dispatch({ type: 'setPlayerSettings', player: settings })
                            }
                        />
                    </div>

                    <div className="card waveform">
                        <h2 className="waveform__title">The sound itself</h2>
                        <WaveformCircle
                            readWaveform={player.readWaveform}
                            baseHz={baseHz}
                            windowSeconds={state.waveformWindowSeconds}
                        />
                        <div className="waveform__foot">
                            <span className="waveform__reading">
                                {baseHz
                                    ? `${baseHz.toFixed(1)} Hz · ${turnsOver(
                                          state.waveformWindowSeconds,
                                          baseHz,
                                      ).toFixed(1)} turns`
                                    : 'Play a chord to see it'}
                            </span>
                            <label className="waveform__window">
                                <span className="visually-hidden">Sound drawn, in seconds</span>
                                <input
                                    type="range"
                                    min={SHORTEST_WAVEFORM_WINDOW_SECONDS}
                                    max={LONGEST_WAVEFORM_WINDOW_SECONDS}
                                    step={0.005}
                                    value={state.waveformWindowSeconds}
                                    onChange={(event) =>
                                        dispatch({
                                            type: 'setWaveformWindowSeconds',
                                            seconds: Number(event.target.value),
                                        })
                                    }
                                    title={`Drawing the last ${(state.waveformWindowSeconds * 1000).toFixed(0)} ms`}
                                    data-testid="waveform-window"
                                />
                                <span className="waveform__reading">
                                    {(state.waveformWindowSeconds * 1000).toFixed(0)} ms
                                </span>
                            </label>
                        </div>
                    </div>
                </div>
                <div className="notice-slot">{notice}</div>
            </section>

            <section className="card">
                <h2>Frequency comparison</h2>
                {parsed.notes && reference.hz !== null ? (
                    <CentsPlot
                        noteCents={parsed.notes}
                        pinned={pinned}
                        referenceHz={reference.hz}
                        soundingChord={player.sounding}
                        onPlay={playChord}
                        onUnpin={(chord) => dispatch({ type: 'togglePinned', chord })}
                        onSoundNote={player.soundNote}
                    />
                ) : (
                    <PlotPlaceholder message="Nothing to draw until the chord and the reference pitch both read." />
                )}
            </section>

            <section className="card results">
                <div className="results__head">
                    <h2>Chords that fit</h2>
                    <SearchSettings />
                </div>
                <p className="results__caption">
                    {scaleChordCount > 0 &&
                        `${
                            scaleChordCount > 1
                                ? `${scaleChordCount} ways of playing it`
                                : 'How it is played'
                        } on ${tab.divisions} divisions of the octave, then `}
                    {search && search.totalFound > 0
                        ? `${search.totalFound} ratio chord${search.totalFound === 1 ? '' : 's'} found${
                              search.totalFound > rows.length - scaleChordCount
                                  ? `, closest ${rows.length - scaleChordCount} shown`
                                  : ''
                          }. Click a row to draw it.${
                              plotFull ? ` The plot holds ${MAX_PINNED}; unpin one to add another.` : ''
                          }`
                        : 'no ratio chord fits.'}
                </p>
                <CandidateTable
                    rows={rows}
                    pinSlots={pinSlots}
                    sortColumn={tab.sortColumn}
                    onSortColumnChange={(sortColumn) =>
                        dispatch({ type: 'patchActiveTab', patch: { sortColumn } })
                    }
                    soundingChord={player.sounding}
                    onPin={(chord) => dispatch({ type: 'togglePinned', chord })}
                    onPlay={playChord}
                    onPutInField={(chordText) =>
                        dispatch({ type: 'patchActiveTab', patch: { chordText } })
                    }
                    emptyMessage={emptyMessage}
                />
            </section>

            <footer className="card">
                <h2>Shortcuts</h2>
                <ShortcutList />
            </footer>
        </div>
    );
}
