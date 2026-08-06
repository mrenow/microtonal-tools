import { useEffect, useMemo, useRef, useState } from 'react';
import './App.css';
import { CandidateTable } from './components/CandidateTable';
import { CentsPlot, PlotPlaceholder, type PinnedChord } from './components/CentsPlot';
import { ChordInput } from './components/ChordInput';
import { CloseTabButton } from './components/CloseTabButton';
import { PlayerControls } from './components/PlayerControls';
import { ProjectMenu, type ProjectSaying } from './components/ProjectMenu';
import { ShortcutList } from './components/ShortcutList';
import { TabStrip } from './components/TabStrip';
import { WaveformCircle } from './components/WaveformCircle';
import { turnsOver } from './lib/waveformCircle';
import { candidateChordText } from './lib/candidateChordText';
import { canonicalChordText } from './lib/canonicalChord';
import { audibleOnly, noteFrequencies, YOUR_CHORD } from './lib/chordPlayer';
import { findChordRatios } from './lib/findChordRatios';
import { frequenciesOfChord, sameFrequencies } from './lib/soundedChord';
import { drawnChordOfKey, ratioChordKey } from './lib/drawnChord';
import { fitChordInScale, scaleChordKey, scaleChordText } from './lib/scaleFit';
import { SearchSettings } from './components/SearchSettings';
import { supportedAccidentalStyle } from './lib/glyphSupport';
import { MAX_PINNED } from './lib/laneColors';
import { parseChordInput } from './lib/parseChordInput';
import { parseReferencePitch } from './lib/parseReferencePitch';
import { formatPitchName } from './lib/pitchNames';
import { useHotkeys } from './lib/useHotkeys';
import { usePlayer } from './lib/usePlayer';
import { useActiveTab, useAppState, useDispatch } from './store/context';
import {
    LONGEST_WAVEFORM_WINDOW_SECONDS,
    SHORTEST_WAVEFORM_WINDOW_SECONDS,
} from './store/reducer';
import { centsToHz } from './lib/cents';

const MAX_RESULTS = 40;

/** How long word of a project being saved or opened stays on the page. */
const SAYING_SECONDS = 6;

export default function App() {
    const state = useAppState();
    const tab = useActiveTab();
    const dispatch = useDispatch();
    const player = usePlayer(state.player);

    const [accidentalStyle] = useState(supportedAccidentalStyle);
    const [saying, setSaying] = useState<ProjectSaying | null>(null);

    // What became of the last project action clears itself once read, so it cannot sit over a message
    // about the chord in the field.
    useEffect(() => {
        if (!saying || saying.problem) return;
        const timer = setTimeout(() => setSaying(null), SAYING_SECONDS * 1000);
        return () => clearTimeout(timer);
    }, [saying]);

    const reference = useMemo(() => parseReferencePitch(tab.referenceText), [tab.referenceText]);
    const parsed = useMemo(
        () => parseChordInput(tab.chordText, reference.hz),
        [tab.chordText, reference.hz],
    );

    const result = useMemo(() => {
        if (!parsed.notes || reference.hz === null) return null;
        return findChordRatios(parsed.notes, {
            integerLimit: tab.integerLimit,
            toleranceCents: tab.toleranceCents,
            referenceHz: reference.hz,
            maxResults: MAX_RESULTS,
        });
    }, [parsed.notes, tab.integerLimit, tab.toleranceCents, reference.hz]);

    const candidates = useMemo(() => result?.candidates ?? [], [result]);

    // How the chord is played on the scale, which stands above the ratio chords as the answer for
    // someone playing on an instrument tuned to it.
    const scaleFits = useMemo(
        () =>
            parsed.notes && reference.hz !== null
                ? fitChordInScale(parsed.notes, tab.divisions, reference.hz)
                : [],
        [parsed.notes, tab.divisions, reference.hz],
    );

    const shown = useMemo(() => {
        const ordered = [...candidates];
        if (tab.sortColumn === 'largestInteger') {
            ordered.sort((a, b) => a.largestInteger - b.largestInteger || a.rmsCents - b.rmsCents);
        }
        return ordered;
    }, [candidates, tab.sortColumn]);

    // A pinned chord stays on the plot through any change of search settings, and lets go only when
    // the chord in the field takes a different count of notes.
    useEffect(() => {
        if (!parsed.notes) return;
        dispatch({ type: 'releasePinsOfOtherNoteCount', noteCount: parsed.notes.length });
    }, [parsed.notes, dispatch]);

    const yourFrequencies = useMemo(
        () =>
            parsed.notes && reference.hz !== null ? noteFrequencies(parsed.notes, reference.hz) : [],
        [parsed.notes, reference.hz],
    );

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

    // Each tab is named after the note its chord is built on, so the strip reads as a progression.
    const namesById = useMemo(() => {
        const names: Record<string, string> = {};
        for (const each of state.tabs) {
            const hz = parseReferencePitch(each.referenceText).hz;
            const notes = parseChordInput(each.chordText, hz).notes;
            names[each.id] =
                (notes && hz !== null && formatPitchName(centsToHz(notes[0], hz), accidentalStyle)) ||
                'no chord';
        }
        return names;
    }, [state.tabs, accidentalStyle]);

    // Records a chord as it is entered, with the pitch it was written against, since the same chord
    // means other notes against another pitch. The field keeps nothing until the reader has finished
    // with it, so what arrives here is a chord they meant rather than one on the way to it.
    useEffect(() => {
        if (!parsed.notes) return;
        dispatch({
            type: 'recordHistory',
            entry: {
                chord: canonicalChordText(tab.chordText),
                referencePitch: tab.referenceText.trim(),
            },
        });
    }, [tab.chordText, tab.referenceText, parsed.notes, dispatch]);

    // Moving to a tab sounds the chord it last sounded, when that setting is on. Read through a ref
    // so arriving at the tab is the only trigger — editing the chord you arrived at does not replay
    // it.
    const onArrival = useRef({ notes: parsed.notes, referenceHz: reference.hz, player, state, tab });
    onArrival.current = { notes: parsed.notes, referenceHz: reference.hz, player, state, tab };

    const tabPlayedFrom = useRef(state.activeTabId);
    useEffect(() => {
        if (tabPlayedFrom.current === state.activeTabId) return;
        tabPlayedFrom.current = state.activeTabId;

        const arrived = onArrival.current;
        const { notes, referenceHz } = arrived;
        if (!arrived.state.playOnTabChange || !notes || referenceHz === null) return;

        const wanted = arrived.tab.lastPlayed ?? YOUR_CHORD;
        const frequencies = frequenciesOfChord(wanted, notes, referenceHz);
        const chord = frequencies ? wanted : YOUR_CHORD;

        arrived.player.play(chord, frequencies ?? noteFrequencies(notes, referenceHz));
        if (chord !== arrived.tab.lastPlayed) {
            dispatch({ type: 'patchActiveTab', patch: { lastPlayed: chord } });
        }
    }, [state.activeTabId, dispatch]);

    useHotkeys({
        previousTab: () => dispatch({ type: 'stepTab', by: -1 }),
        nextTab: () => dispatch({ type: 'stepTab', by: 1 }),
        moveTabEarlier: () => dispatch({ type: 'moveActiveTab', by: -1 }),
        moveTabLater: () => dispatch({ type: 'moveActiveTab', by: 1 }),
        undoChord: () => dispatch({ type: 'stepHistory', by: -1 }),
        redoChord: () => dispatch({ type: 'stepHistory', by: 1 }),
    });

    // Each pinned chord is laid over the notes on its own, so it is drawn from what it is made of
    // whether or not the current search still reaches it.
    const pinned: PinnedChord[] = useMemo(() => {
        const notes = parsed.notes;
        const hz = reference.hz;
        if (!notes || hz === null) return [];
        return tab.pinnedChords.flatMap((key, slot) => {
            const chord = key ? drawnChordOfKey(key, notes, hz) : null;
            return chord ? [{ chord, slot }] : [];
        });
    }, [tab.pinnedChords, parsed.notes, reference.hz]);

    // The circle turns at the lowest note sounding, whichever chord that came from.
    const baseHz = player.soundingFrequencies[0] ?? null;

    const slotOfShown = shown.map((candidate) => tab.pinnedChords.indexOf(ratioChordKey(candidate)));
    const slotOfScaleFits = scaleFits.map((fit) => tab.pinnedChords.indexOf(scaleChordKey(fit)));
    const plotFull = tab.pinnedChords.every((chord) => chord !== null);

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
    ) : result?.truncated ? (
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
                    {scaleFits.length > 0 &&
                        `${
                            scaleFits.length > 1
                                ? `${scaleFits.length} ways of playing it`
                                : 'How it is played'
                        } on ${tab.divisions} divisions of the octave, then `}
                    {result && result.totalFound > 0
                        ? `${result.totalFound} ratio chord${result.totalFound === 1 ? '' : 's'} found${
                              result.totalFound > shown.length ? `, closest ${shown.length} shown` : ''
                          }. Click a row to draw it.${
                              plotFull ? ` The plot holds ${MAX_PINNED}; unpin one to add another.` : ''
                          }`
                        : 'no ratio chord fits.'}
                </p>
                <CandidateTable
                    candidates={shown}
                    scaleFits={scaleFits}
                    scalePinSlots={slotOfScaleFits}
                    onToggleScale={(index) =>
                        dispatch({ type: 'togglePinned', chord: scaleChordKey(scaleFits[index]) })
                    }
                    onLoadScale={(index) =>
                        reference.hz !== null &&
                        dispatch({
                            type: 'patchActiveTab',
                            patch: { chordText: scaleChordText(scaleFits[index], reference.hz) },
                        })
                    }
                    sortColumn={tab.sortColumn}
                    onSortColumnChange={(sortColumn) =>
                        dispatch({ type: 'patchActiveTab', patch: { sortColumn } })
                    }
                    pinSlots={slotOfShown}
                    onToggle={(index) =>
                        dispatch({ type: 'togglePinned', chord: ratioChordKey(shown[index]) })
                    }
                    soundingChord={player.sounding}
                    onPlay={playChord}
                    onLoad={(index) =>
                        dispatch({
                            type: 'patchActiveTab',
                            patch: { chordText: candidateChordText(shown[index]) },
                        })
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
