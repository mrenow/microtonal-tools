import './App.css';
import { CandidateTable } from './components/CandidateTable';
import { CentsPlot, PlotPlaceholder } from './components/CentsPlot';
import { ChordInput } from './components/ChordInput';
import { ChordVolume } from './components/ChordVolume';
import { NoteVolumes } from './components/NoteVolumes';
import { TabFields } from './components/TabFields';
import { CloseTabButton } from './components/CloseTabButton';
import { HelpMenu } from './components/HelpMenu';
import { ProjectMenu } from './components/ProjectMenu';
import { ProjectWord } from './components/ProjectWord';
import { NearestChords } from './components/NearestChords';
import { ResultsCaption } from './components/ResultsCaption';
import { SettingsMenu } from './components/SettingsMenu';
import { SearchSettings } from './components/SearchSettings';
import { SoundView } from './components/SoundView';
import { SoundBar } from './components/SoundBar';
import { ScreenTabs } from './components/ScreenTabs';
import { SoundsScreen } from './components/SoundsScreen';
import { TabStrip } from './components/TabStrip';
import { UndoButtons } from './components/UndoButtons';
import { useArrivalSound } from './hooks/useArrivalSound';
import { useAutoplay } from './hooks/useAutoplay';
import { useSoundFollowsTheField } from './hooks/useSoundFollowsTheField';
import { useSoundKeepsItsChord } from './hooks/useSoundKeepsItsChord';
import { useSoundTabInFront } from './hooks/useSoundTabInFront';
import { useStartChord } from './hooks/useStartChord';
import { drawsANote, useChordsThatFit } from './hooks/useChordsThatFit';
import { useDisplayText } from './hooks/useDisplayText';
import { useProjectMessage } from './hooks/useProjectMessage';
import { useTabNames } from './hooks/useTabNames';
import { chordInTheFields } from './lib/chordRepresentation';
import { noteFrequencies, RETUNE_SECONDS } from './lib/chordPlayer';
import { sameSoundedChord, YOUR_CHORD } from './lib/soundedChord';
import { useHotkeys } from './lib/useHotkeys';
import { usePlayer } from './lib/usePlayer';
import { loudnessOf } from './store/rememberedState';
import { useActiveTab, useAppState, useChangesEitherSide, useDispatch } from './store/useStore';

/**
 * Why the table lists nothing: the settings that found no chord, and the note every chord was held
 * on where one was named.
 *
 * Where ratios are searched for, they are named among the settings to loosen: chords do fit, and
 * emptying that box is what brings them back, so telling the reader to raise the tolerance alone
 * would name the wrong setting.
 */
const nothingFits = (
    toleranceCents: number,
    lowestNumberLimit: number,
    heldOn: string | null,
    filteredOnRatios: boolean,
): string => {
    const held = heldOn === null ? '' : ` while held on ${heldOn},`;
    const settings = `within ${toleranceCents} cents${held} from a lowest whole number up to ${lowestNumberLimit}`;
    const alsoTheNote = heldOn === null ? '' : ', or choose No note';
    return filteredOnRatios
        ? `No ratio chord ${settings} holds your ratios. Empty the ratios box, or raise the tolerance or the lowest number limit${alsoTheNote}.`
        : `No ratio chord fits ${settings}. Raise either one${alsoTheNote}.`;
};

export default function App() {
    const state = useAppState();
    const tab = useActiveTab();
    const dispatch = useDispatch();
    const player = usePlayer(state.player, state.sounds);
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
        headOfTheTable,
        search,
        ratioSearch,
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

    // While the tabs are playing in turn, the sounding of each one is theirs to do. Arriving at a
    // tab by hand is the reader asking to hear its chord, so it plays as a sample.
    useArrivalSound(state.playOnTabChange && !autoplay.running, () =>
        soundTabInFront('as a sample'),
    );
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
            soundTabInFront('as a sample');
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
            state.concertPitchHz,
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
        const already =
            tab.lastPlayed !== null &&
            sameSoundedChord(chord, tab.lastPlayed, state.concertPitchHz);
        if (!already) {
            dispatch({ type: 'setLastPlayed', chord });
        }
    };

    // One line above the chord field carries anything about what the chord sounds, the chord field's
    // own reading coming first where the base note field has something to say as well.
    const chordProblem = parsed.error ?? reference.error;

    // The plot draws whatever there is to draw: the chord in the field, the pinned chords, and the
    // chord this tab sounds. A plot with no note on it anywhere falls back to its message, so a rest
    // with nothing but rests pinned still says the tab is a rest.
    const somethingToDraw = parsed.notes !== null || entries.some(drawsANote);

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
                    ratioSearch.ratios !== null,
                )}
            </span>
        );

    return (
        <div className="app">
            <header className="app__header">
                <div className="app__header-row">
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
                </div>
                <ProjectWord message={message} />
            </header>

            <ScreenTabs />

            <SoundBar autoplay={autoplay} />

            {state.screen === 'sounds' ? (
                <SoundsScreen player={player} />
            ) : (
                <>
                <TabStrip namesById={namesById} />

                <div className="input-row">
                    <div className="card controls-card">
                        <CloseTabButton
                            tabName={namesById[tab.id] ?? 'current'}
                            canClose={state.tabs.length > 1}
                            onClose={() => dispatch({ type: 'closeActiveTab' })}
                        />
                        <ChordInput
                            sounding={player.sounding !== null}
                            stale={player.sounding !== null && !soundIsYourChord}
                            nothingToPlay={yourFrequencies.length === 0}
                            rest={parsed.rest}
                            pinning={pinningTheFieldsChord}
                            problem={chordProblem}
                            onTogglePinned={(chord) => dispatch({ type: 'togglePinned', chord })}
                            onPlay={() => {
                                autoplay.interrupt();
                                // The rest is played rather than stopped from: playing a chord with no
                                // notes is that same silence, and it also hands the tab back to its own
                                // chord field.
                                if (parsed.rest) {
                                    playChord(YOUR_CHORD, yourFrequencies);
                                    return;
                                }
                                if (player.sounding !== null) {
                                    player.stop();
                                    return;
                                }
                                if (yourFrequencies.length > 0) playChord(YOUR_CHORD, yourFrequencies);
                            }}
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
                            <TabFields referenceHz={reference.hz} onBend={soundAtBend} />
                        </div>
                    </div>

                    <SoundView player={player} />
                </div>

                <section className="card">
                    <h2>Frequency comparison</h2>
                    {reference.hz === null ? (
                        <PlotPlaceholder message="Nothing to draw until the pitch reads." />
                    ) : (
                        <CentsPlot
                            yourNotes={yourNotes}
                            entries={entries}
                            referenceHz={reference.hz}
                            concertPitchHz={state.concertPitchHz}
                            onPlay={playChord}
                            onPin={(chord) => dispatch({ type: 'togglePinned', chord })}
                            onUnpin={(chord) => dispatch({ type: 'togglePinned', chord })}
                            onPutInField={putChordInFields}
                            onSoundNote={player.soundNote}
                            message={
                                somethingToDraw
                                    ? null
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
                        <div className="results__controls">
                            <SearchSettings
                                noteNames={yourNotes.map((note) =>
                                    showChord.written(note.written.display, reference.hz),
                                )}
                            />
                            <NearestChords />
                        </div>
                    </div>
                    <ResultsCaption
                        headOfTheTable={headOfTheTable}
                        divisions={tab.divisions}
                        limitAtMost={tab.limitAtMost}
                        ratioSearch={ratioSearch}
                        search={search}
                        sortColumn={state.sortColumn}
                        plotFull={plotFull}
                    />
                    <CandidateTable
                        rows={rows}
                        pinSlots={pinSlots}
                        referenceHz={reference.hz}
                        concertPitchHz={state.concertPitchHz}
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
                </>
            )}

        </div>
    );
}
