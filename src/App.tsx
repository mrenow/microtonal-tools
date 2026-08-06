import './App.css';
import { CandidateTable } from './components/CandidateTable';
import { CentsPlot, PlotPlaceholder } from './components/CentsPlot';
import { ChordInput } from './components/ChordInput';
import { CloseTabButton } from './components/CloseTabButton';
import { PlayerControls } from './components/PlayerControls';
import { ProjectMenu } from './components/ProjectMenu';
import { SearchSettings } from './components/SearchSettings';
import { ShortcutList } from './components/ShortcutList';
import { SoundView } from './components/SoundView';
import { AutoplayControls } from './components/AutoplayControls';
import { TabStrip } from './components/TabStrip';
import { useArrivalSound } from './hooks/useArrivalSound';
import { useAutoplay } from './hooks/useAutoplay';
import { useSoundTabInFront } from './hooks/useSoundTabInFront';
import { useChordRecording } from './hooks/useChordRecording';
import { useChordsThatFit } from './hooks/useChordsThatFit';
import { useProjectMessage } from './hooks/useProjectMessage';
import { useTabNames } from './hooks/useTabNames';
import { YOUR_CHORD } from './lib/chordKey';
import { audibleOnly } from './lib/chordPlayer';
import { canonicalChordText } from './lib/canonicalChord';
import { MAX_PINNED } from './lib/seriesColors';
import { sameFrequencies } from './lib/soundedChord';
import { useHotkeys } from './lib/useHotkeys';
import { usePlayer } from './lib/usePlayer';
import { useActiveTab, useAppState, useDispatch } from './store/useStore';

export default function App() {
    const state = useAppState();
    const tab = useActiveTab();
    const dispatch = useDispatch();
    const player = usePlayer(state.player);

    const [message, setMessage] = useProjectMessage();
    const namesById = useTabNames();
    const {
        reference,
        parsed,
        yourFrequencies,
        rows,
        scaleChordCount,
        search,
        pinned,
        selectedOffPlot,
        pinSlots,
        plotFull,
    } = useChordsThatFit();

    useChordRecording(parsed.notes);
    const soundTabInFront = useSoundTabInFront(parsed.notes, reference.hz, player);
    const autoplay = useAutoplay(soundTabInFront, player);
    // While the tabs are playing in turn, the sounding of each one is theirs to do.
    useArrivalSound(state.playOnTabChange && !autoplay.running, soundTabInFront);
    useHotkeys({
        previousTab: () => dispatch({ type: 'stepTab', by: -1 }),
        nextTab: () => dispatch({ type: 'stepTab', by: 1 }),
        moveTabEarlier: () => dispatch({ type: 'moveActiveTab', by: -1 }),
        moveTabLater: () => dispatch({ type: 'moveActiveTab', by: 1 }),
        newTab: () => dispatch({ type: 'addTab' }),
        toggleSound: () => {
            if (autoplay.running) {
                autoplay.stop();
                return;
            }
            if (player.sounding !== null) {
                player.stop();
                return;
            }
            soundTabInFront();
        },
        playFromTheStart: autoplay.fromTheStart,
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
            dispatch({ type: 'setLastPlayed', chord });
        }
    };

    const notice = message ? (
        <span
            className={`notice${message.problem ? ' notice--error' : ''}`}
            data-testid="project-message"
        >
            {message.text}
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
                    <AutoplayControls autoplay={autoplay} />
                    <ProjectMenu onMessage={setMessage} />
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
                            chordName={namesById[tab.id] ?? ''}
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
                        <PlayerControls />
                    </div>

                    <SoundView player={player} />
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
                        selectedChord={tab.lastPlayed}
                        selectedOffPlot={selectedOffPlot}
                        yourChordText={canonicalChordText(tab.chordText)}
                        onPlay={playChord}
                        onUnpin={(chord) => dispatch({ type: 'togglePinned', chord })}
                        onPutInField={(chordText) => dispatch({ type: 'setChordText', chordText })}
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
                    sortColumn={state.sortColumn}
                    onSortColumnChange={(sortColumn) =>
                        dispatch({ type: 'setSortColumn', sortColumn })
                    }
                    soundingChord={player.sounding}
                    onPin={(chord) => dispatch({ type: 'togglePinned', chord })}
                    onPlay={playChord}
                    onPutInField={(chordText) =>
                        dispatch({ type: 'setChordText', chordText })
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
