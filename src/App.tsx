import { useEffect, useMemo, useRef, useState } from 'react';
import './App.css';
import { CandidateTable } from './components/CandidateTable';
import { CentsPlot, PlotPlaceholder, type PinnedChord } from './components/CentsPlot';
import { ChordInput } from './components/ChordInput';
import { CloseTabButton } from './components/CloseTabButton';
import { PlayerControls } from './components/PlayerControls';
import { ShortcutList } from './components/ShortcutList';
import { TabStrip } from './components/TabStrip';
import { WaveformCircle } from './components/WaveformCircle';
import { turnsOver } from './lib/waveformCircle';
import { candidateChordText } from './lib/candidateChordText';
import { noteFrequencies, YOUR_CHORD } from './lib/chordPlayer';
import { findChordRatios } from './lib/findChordRatios';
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

/** Quiet time after typing before a chord is recorded, in milliseconds. */
const HISTORY_PAUSE_MS = 1000;

export default function App() {
    const state = useAppState();
    const tab = useActiveTab();
    const dispatch = useDispatch();
    const player = usePlayer(state.player);

    const [accidentalStyle] = useState(supportedAccidentalStyle);

    const parsed = useMemo(() => parseChordInput(tab.chordText), [tab.chordText]);
    const reference = useMemo(() => parseReferencePitch(tab.referenceText), [tab.referenceText]);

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

    const shown = useMemo(() => {
        const ordered = [...candidates];
        if (tab.sortColumn === 'largestInteger') {
            ordered.sort((a, b) => a.largestInteger - b.largestInteger || a.rmsCents - b.rmsCents);
        }
        return ordered;
    }, [candidates, tab.sortColumn]);

    // A ratio chord that falls out of the results releases its plot colour.
    useEffect(() => {
        dispatch({
            type: 'releaseMissingPins',
            available: candidates.map((candidate) => candidate.integers.join(':')),
        });
    }, [candidates, dispatch]);

    // Each tab is named after the note its chord is built on, so the strip reads as a progression.
    const namesById = useMemo(() => {
        const names: Record<string, string> = {};
        for (const each of state.tabs) {
            const notes = parseChordInput(each.chordText).notes;
            const hz = parseReferencePitch(each.referenceText).hz;
            names[each.id] =
                (notes && hz !== null && formatPitchName(centsToHz(notes[0], hz), accidentalStyle)) ||
                'no chord';
        }
        return names;
    }, [state.tabs, accidentalStyle]);

    // Records a chord once typing settles, so partial entries on the way to it are not kept.
    useEffect(() => {
        if (!parsed.notes) return;
        const chordText = tab.chordText;
        const timer = setTimeout(
            () => dispatch({ type: 'recordHistory', chordText }),
            HISTORY_PAUSE_MS,
        );
        return () => clearTimeout(timer);
    }, [tab.chordText, parsed.notes, dispatch]);

    // Moving to a tab sounds its chord, when that setting is on. Read through a ref so arriving at
    // the tab is the only trigger — editing the chord you have arrived at does not replay it.
    const onArrival = useRef({ notes: parsed.notes, referenceHz: reference.hz, player, state });
    onArrival.current = { notes: parsed.notes, referenceHz: reference.hz, player, state };

    const lastPlayedTab = useRef(state.activeTabId);
    useEffect(() => {
        if (lastPlayedTab.current === state.activeTabId) return;
        lastPlayedTab.current = state.activeTabId;

        const arrived = onArrival.current;
        if (!arrived.state.playOnTabChange || !arrived.notes || arrived.referenceHz === null) return;
        arrived.player.play(YOUR_CHORD, noteFrequencies(arrived.notes, arrived.referenceHz));
    }, [state.activeTabId]);

    useHotkeys({
        previousTab: () => dispatch({ type: 'stepTab', by: -1 }),
        nextTab: () => dispatch({ type: 'stepTab', by: 1 }),
        moveTabEarlier: () => dispatch({ type: 'moveActiveTab', by: -1 }),
        moveTabLater: () => dispatch({ type: 'moveActiveTab', by: 1 }),
        undoChord: () => dispatch({ type: 'stepHistory', by: -1 }),
        redoChord: () => dispatch({ type: 'stepHistory', by: 1 }),
    });

    const pinned: PinnedChord[] = tab.pinnedChords.flatMap((chord, slot) => {
        const candidate = chord && candidates.find((each) => each.integers.join(':') === chord);
        return candidate ? [{ candidate, slot }] : [];
    });

    // The circle turns at the lowest note sounding, whichever chord that came from.
    const baseHz = player.soundingFrequencies[0] ?? null;

    const slotOfShown = shown.map((candidate) =>
        tab.pinnedChords.indexOf(candidate.integers.join(':')),
    );
    const plotFull = tab.pinnedChords.every((chord) => chord !== null);

    const notice = parsed.error ? (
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
    ) : result?.totalFound === 0 ? (
        <span className="notice" data-testid="no-results">
            No ratio chord fits within {tab.toleranceCents} cents using integers up to{' '}
            {tab.integerLimit}. Raise either one.
        </span>
    ) : null;

    return (
        <div className="app">
            <header className="app__header">
                <div>
                    <h1>Chord ratio finder</h1>
                    <p className="app__intro">
                        Type a chord as cent values. Every just-intonation ratio chord that fits, slid to
                        whatever pitch matches your notes best, ranked by how far it misses. Each tab
                        holds its own chord, named after the note it is built on.
                    </p>
                </div>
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
                        <ChordInput referenceHz={reference.hz} />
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
                <h2>{pinned.length > 0 ? 'Your chord against the pinned ratio chords' : 'Your chord'}</h2>
                {parsed.notes && reference.hz !== null ? (
                    <CentsPlot
                        noteCents={parsed.notes}
                        pinned={pinned}
                        referenceHz={reference.hz}
                        soundingChord={player.sounding}
                        onPlay={player.toggle}
                    />
                ) : (
                    <PlotPlaceholder message="Nothing to draw until the chord and the reference pitch both read." />
                )}
            </section>

            <section className="card results">
                <h2>Ratio chords that fit</h2>
                <p className="results__caption">
                    {result && result.totalFound > 0
                        ? `${result.totalFound} found${
                              result.totalFound > shown.length ? `, closest ${shown.length} shown` : ''
                          }. Click a row to draw it.${
                              plotFull ? ` The plot holds ${MAX_PINNED}; unpin one to add another.` : ''
                          }`
                        : 'Nothing yet.'}
                </p>
                <CandidateTable
                    candidates={shown}
                    sortColumn={tab.sortColumn}
                    onSortColumnChange={(sortColumn) =>
                        dispatch({ type: 'patchActiveTab', patch: { sortColumn } })
                    }
                    pinSlots={slotOfShown}
                    onToggle={(index) =>
                        dispatch({ type: 'togglePinned', chord: shown[index].integers.join(':') })
                    }
                    soundingChord={player.sounding}
                    onPlay={player.toggle}
                    onLoad={(index) =>
                        parsed.notes &&
                        dispatch({
                            type: 'patchActiveTab',
                            patch: { chordText: candidateChordText(shown[index], parsed.notes) },
                        })
                    }
                />
            </section>

            <footer className="card">
                <h2>Shortcuts</h2>
                <ShortcutList />
            </footer>
        </div>
    );
}
