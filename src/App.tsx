import './App.css';
import { CandidateTable } from './components/CandidateTable';
import { CentsPlot, PlotPlaceholder } from './components/CentsPlot';
import { ChordInput } from './components/ChordInput';
import { ChordVolume } from './components/ChordVolume';
import { NoteVolumes } from './components/NoteVolumes';
import { CloseTabButton } from './components/CloseTabButton';
import { HelpMenu } from './components/HelpMenu';
import { ProjectMenu } from './components/ProjectMenu';
import { SettingsMenu } from './components/SettingsMenu';
import { SearchSettings } from './components/SearchSettings';
import { SoundView } from './components/SoundView';
import { SoundBar } from './components/SoundBar';
import { TabStrip } from './components/TabStrip';
import { UndoButtons } from './components/UndoButtons';
import { useArrivalSound } from './hooks/useArrivalSound';
import { useAutoplay } from './hooks/useAutoplay';
import { useSoundFollowsTheField } from './hooks/useSoundFollowsTheField';
import { useSoundKeepsItsChord } from './hooks/useSoundKeepsItsChord';
import { useSoundTabInFront } from './hooks/useSoundTabInFront';
import { useStartChord } from './hooks/useStartChord';
import { takesALane, useChordsThatFit } from './hooks/useChordsThatFit';
import { useDisplayText } from './hooks/useDisplayText';
import { useProjectMessage } from './hooks/useProjectMessage';
import { useTabNames } from './hooks/useTabNames';
import { chordInTheFields } from './lib/chordRepresentation';
import { noteFrequencies, RETUNE_SECONDS } from './lib/chordPlayer';
import { sameSoundedChord, YOUR_CHORD } from './lib/soundedChord';
import { MAX_PINNED } from './lib/seriesColors';
import { useHotkeys } from './lib/useHotkeys';
import { usePlayer } from './lib/usePlayer';
import type { SearchResult } from './lib/findChordRatios';
import { loudnessOf, type SortColumn } from './store/rememberedState';
import { useActiveTab, useAppState, useChangesEitherSide, useDispatch } from './store/useStore';

/** What the ratio chords listed were kept by, in the words of the column they are ranked by. */
const KEPT_BY: Record<SortColumn, string> = {
    deviation: 'closest',
    complexity: 'simplest',
    cycle: 'soonest-repeating',
};

/**
 * What the caption says of the ratio chords listed: how many, and what they were kept by.
 *
 * A search that finished without filling the list has every chord that fits on the page, and says
 * so rather than naming a ranking that left nothing out.
 */
function ratioChordsKept(search: SearchResult | null, sortColumn: SortColumn): string {
    if (!search || search.candidates.length === 0) return 'no ratio chord fits.';
    const kept = search.candidates.length;
    const chords = `ratio chord${kept === 1 ? '' : 's'}`;
    return search.allThatFit
        ? `${kept} ${chords}, all that fit.`
        : `the ${kept} ${KEPT_BY[sortColumn]} ${chords} that fit.`;
}

/**
 * Why the table lists nothing: the settings that found no chord, and the note every chord was held
 * on where one was named.
 */
const nothingFits = (
    toleranceCents: number,
    lowestNumberLimit: number,
    heldOn: string | null,
): string =>
    heldOn === null
        ? `No ratio chord fits within ${toleranceCents} cents from a lowest whole number up to ${lowestNumberLimit}. Raise either one.`
        : `No ratio chord fits within ${toleranceCents} cents while held on ${heldOn}, from a lowest whole number up to ${lowestNumberLimit}. Raise either one, or choose No note.`;

export default function App() {
    const state = useAppState();
    const tab = useActiveTab();
    const dispatch = useDispatch();
    const player = usePlayer(state.player);
    const showChord = useDisplayText();

    const [message, setMessage] = useProjectMessage();
    const namesById = useTabNames();
    const {
        reference,
        parsed,
        yourNotes,
        noteCents,
        yourFrequencies,
        rows,
        scaleChordCount,
        search,
        heldOn,
        entries,
        pinSlots,
        plotFull,
        yourChordRepresentation,
        pinningTheFieldsChord,
    } = useChordsThatFit(player.sounding);

    const startChord = useStartChord(player);
    const soundTabInFront = useSoundTabInFront(noteCents, reference.hz, player, startChord);
    const autoplay = useAutoplay(soundTabInFront, player);
    // The sound changes hands before it is played again, so a sound that follows the field is
    // called the field's chord throughout rather than passing through a chord of its own.
    useSoundKeepsItsChord(noteCents, reference.hz, yourChordRepresentation, player);
    useSoundFollowsTheField(noteCents, reference.hz, player, startChord, autoplay.interrupt);

    // Taking a change back brings its tab to the front, so a run through the tabs would otherwise
    // move straight off it on the next beat.
    const changesEitherSide = useChangesEitherSide();
    const takeBack = () => {
        autoplay.interrupt();
        dispatch({ type: 'undo' });
    };
    const bringForward = () => {
        autoplay.interrupt();
        dispatch({ type: 'redo' });
    };

    // While the tabs are playing in turn, the sounding of each one is theirs to do.
    useArrivalSound(state.playOnTabChange && !autoplay.running, soundTabInFront);
    useHotkeys({
        previousTab: () => dispatch({ type: 'stepTab', by: -1 }),
        nextTab: () => dispatch({ type: 'stepTab', by: 1 }),
        moveTabEarlier: () => dispatch({ type: 'moveActiveTab', by: -1 }),
        moveTabLater: () => dispatch({ type: 'moveActiveTab', by: 1 }),
        newTab: () => dispatch({ type: 'addTab' }),
        copyTabs: () => dispatch({ type: 'copySelectedTabs' }),
        pasteTabs: () => dispatch({ type: 'pasteTabs' }),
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
        undo: takeBack,
        redo: bringForward,
    });

    // The button beside the field is the transport for the sound: it plays the chord typed there,
    // and stops whatever is sounding once that is something else. What the sound is called is kept
    // honest as the field moves, so the name alone says whether the sound is the field's chord.
    const soundIsYourChord = player.sounding === YOUR_CHORD;

    // Both fields are written as one change, so one press of Ctrl+Z puts both of them back.
    const putChordInFields = (representation: string) => {
        const fields = chordInTheFields(
            representation,
            tab.referenceText,
            state.anchorInBaseNoteField,
        );
        dispatch({
            type: 'putChordInFields',
            chordText: fields.chordText,
            referenceText: fields.baseNoteText,
        });
    };

    // A bend is heard as it moves: the notes already sounding are moved onto where the new bend
    // leaves them, with no fresh attack. The notes read here carry the bend the tab still holds, so
    // the difference between the two bends is what they move by. A sound carrying its own
    // frequencies is left exactly as it is, and a chord in the field that cannot be moved onto its
    // new notes is played there instead.
    const soundAtBend = (bendCents: number) => {
        if (!soundIsYourChord || noteCents === null || reference.hz === null) return;
        const moved = noteCents.map((cents) => cents - tab.bendCents + bendCents);
        const frequencies = noteFrequencies(moved, reference.hz);
        if (!player.soundAtFrequencies(YOUR_CHORD, frequencies, loudnessOf(tab), RETUNE_SECONDS)) {
            player.play(YOUR_CHORD, frequencies, loudnessOf(tab));
        }
    };

    // Reaching for a chord by hand is the reader taking the output back, so the walk through the
    // tabs gives way rather than talking over them.
    const playChord = (chord: string, frequencies: number[]) => {
        autoplay.interrupt();
        startChord.toggle(chord, frequencies);
        if (tab.lastPlayed === null || !sameSoundedChord(chord, tab.lastPlayed)) {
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
    ) : search?.stoppedAtWorkLimit ? (
        <span className="notice" data-testid="truncation-warning">
            The search stopped at its work limit, so the chords shown may not be the best that fit.
            Rank by deviation, or lower the lowest number limit or the tolerance.
        </span>
    ) : null;

    // The plot draws whatever there is to draw: the chord in the field, the pinned chords, and the
    // chord this tab sounds. Only a page with none of them falls back to its message.
    const somethingToDraw =
        reference.hz !== null && (parsed.notes !== null || entries.some(takesALane));

    // The table window carries its own empty state, so the reason nothing is listed sits where the
    // list would be.
    const emptyMessage =
        parsed.rest ? (
            <span data-testid="tab-is-a-rest">This tab is a rest — nothing to search.</span>
        ) : !parsed.notes || reference.hz === null ? (
            <span data-testid="nothing-to-search">Type a chord to search.</span>
        ) : (
            <span data-testid="no-results">
                {nothingFits(
                    tab.toleranceCents,
                    tab.lowestNumberLimit,
                    heldOn.note === null
                        ? null
                        : showChord.written(heldOn.note, reference.hz),
                )}
            </span>
        );

    return (
        <div className="app">
            <header className="app__header">
                <h1>Chord ratio finder</h1>
                <div className="app__menus">
                    <UndoButtons
                        changesEitherSide={changesEitherSide}
                        onUndo={takeBack}
                        onRedo={bringForward}
                    />
                    <HelpMenu />
                    <SettingsMenu />
                    <ProjectMenu onMessage={setMessage} />
                </div>
            </header>

            <SoundBar autoplay={autoplay} />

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
                            nothingToPlay={yourFrequencies.length === 0}
                            pinning={pinningTheFieldsChord}
                            onTogglePinned={(chord) => dispatch({ type: 'togglePinned', chord })}
                            onPlay={() => {
                                autoplay.interrupt();
                                if (player.sounding !== null) {
                                    player.stop();
                                    return;
                                }
                                if (yourFrequencies.length > 0) playChord(YOUR_CHORD, yourFrequencies);
                            }}
                            onBend={soundAtBend}
                        />
                        <div className="volumes-row">
                            <ChordVolume
                                frequencies={yourFrequencies}
                                onLoudnessChanged={player.soundAtVolumes}
                            />
                            <NoteVolumes
                                noteNames={yourNotes.map((note) =>
                                    showChord.written(note.written.display, reference.hz),
                                )}
                                onVolumesChanged={player.soundAtVolumes}
                            />
                        </div>
                    </div>

                    <SoundView player={player} />
                </div>
                <div className="notice-slot">{notice}</div>
            </section>

            <section className="card">
                <h2>Frequency comparison</h2>
                {somethingToDraw && reference.hz !== null ? (
                    <CentsPlot
                        yourNotes={yourNotes}
                        entries={entries}
                        referenceHz={reference.hz}
                        onPlay={playChord}
                        onPin={(chord) => dispatch({ type: 'togglePinned', chord })}
                        onUnpin={(chord) => dispatch({ type: 'togglePinned', chord })}
                        onPutInField={putChordInFields}
                        onSoundNote={player.soundNote}
                    />
                ) : (
                    <PlotPlaceholder
                        message={
                            reference.hz === null
                                ? 'Nothing to draw until the pitch reads.'
                                : parsed.rest
                                  ? 'This tab is a rest.'
                                  : 'Nothing to draw until a chord reads or one is pinned.'
                        }
                    />
                )}
            </section>

            <section className="card results">
                <div className="results__head">
                    <h2>Chords that fit</h2>
                    <SearchSettings
                        noteNames={yourNotes.map((note) =>
                            showChord.written(note.written.display, reference.hz),
                        )}
                    />
                </div>
                <p className="results__caption">
                    {scaleChordCount > 0 &&
                        `${scaleChordCount} on ${tab.divisions}-EDO, then `}
                    {ratioChordsKept(search, state.sortColumn)}
                    {plotFull && ` The plot holds ${MAX_PINNED}; unpin one to add another.`}
                </p>
                <CandidateTable
                    rows={rows}
                    pinSlots={pinSlots}
                    referenceHz={reference.hz}
                    sortColumn={state.sortColumn}
                    onSortColumnChange={(sortColumn) =>
                        dispatch({ type: 'setSortColumn', sortColumn })
                    }
                    soundingChord={player.sounding}
                    onPin={(chord) => dispatch({ type: 'togglePinned', chord })}
                    onPlay={playChord}
                    onPutInField={putChordInFields}
                    emptyMessage={emptyMessage}
                />
            </section>

        </div>
    );
}
