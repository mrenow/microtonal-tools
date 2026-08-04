import { useEffect, useMemo, useState } from 'react';
import './App.css';
import { CandidateTable, type SortColumn } from './components/CandidateTable';
import { CentsPlot, PlotPlaceholder, type PinnedChord } from './components/CentsPlot';
import { ChordInput, type SearchSettings } from './components/ChordInput';
import { PlayerControls } from './components/PlayerControls';
import { findChordRatios } from './lib/findChordRatios';
import { MAX_PINNED } from './lib/laneColors';
import { parseChordInput } from './lib/parseChordInput';
import { parseReferencePitch } from './lib/parseReferencePitch';
import { usePlayer } from './lib/usePlayer';

const MAX_RESULTS = 40;

const INITIAL_SETTINGS: SearchSettings = {
    chordText: '100, 150, 500, 1200',
    integerLimit: 64,
    toleranceCents: 25,
    referenceText: 'C4',
};

/** One pin slot per plot colour; a chord holds its slot until it is unpinned. */
type PinSlots = (string | null)[];

const EMPTY_SLOTS: PinSlots = Array.from({ length: MAX_PINNED }, () => null);

export default function App() {
    const [settings, setSettings] = useState(INITIAL_SETTINGS);
    const [sortColumn, setSortColumn] = useState<SortColumn>('rms');
    const [pinSlots, setPinSlots] = useState<PinSlots>(EMPTY_SLOTS);
    const player = usePlayer();

    const parsed = useMemo(() => parseChordInput(settings.chordText), [settings.chordText]);
    const reference = useMemo(
        () => parseReferencePitch(settings.referenceText),
        [settings.referenceText],
    );

    const result = useMemo(() => {
        if (!parsed.notes || reference.hz === null) return null;
        return findChordRatios(parsed.notes, {
            integerLimit: settings.integerLimit,
            toleranceCents: settings.toleranceCents,
            referenceHz: reference.hz,
            maxResults: MAX_RESULTS,
        });
    }, [parsed.notes, settings.integerLimit, settings.toleranceCents, reference.hz]);

    const candidates = useMemo(() => result?.candidates ?? [], [result]);

    const shown = useMemo(() => {
        const ordered = [...candidates];
        if (sortColumn === 'largestInteger') {
            ordered.sort((a, b) => a.largestInteger - b.largestInteger || a.rmsCents - b.rmsCents);
        }
        return ordered;
    }, [candidates, sortColumn]);

    // A chord that falls out of the results when the search settings change releases its slot.
    useEffect(() => {
        setPinSlots((slots) => {
            const available = new Set(candidates.map((candidate) => candidate.integers.join(':')));
            const kept = slots.map((chord) => (chord && available.has(chord) ? chord : null));
            return kept.some((chord, index) => chord !== slots[index]) ? kept : slots;
        });
    }, [candidates]);

    const togglePin = (chord: string) => {
        setPinSlots((slots) => {
            const held = slots.indexOf(chord);
            const next = [...slots];
            if (held >= 0) {
                next[held] = null;
                return next;
            }
            const free = slots.indexOf(null);
            if (free < 0) return slots;
            next[free] = chord;
            return next;
        });
    };

    const pinned: PinnedChord[] = pinSlots.flatMap((chord, slot) => {
        const candidate = chord && candidates.find((each) => each.integers.join(':') === chord);
        return candidate ? [{ candidate, slot }] : [];
    });

    const slotOfShown = shown.map((candidate) => pinSlots.indexOf(candidate.integers.join(':')));
    const plotFull = pinSlots.every((chord) => chord !== null);

    // One slot holds every message, so the page does not shift as they come and go.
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
            No ratio chord fits within {settings.toleranceCents} cents using integers up to{' '}
            {settings.integerLimit}. Raise either one.
        </span>
    ) : null;

    return (
        <div className="app">
            <header>
                <h1>Chord ratio finder</h1>
                <p className="app__intro">
                    Type a chord as cent values. Every just-intonation ratio chord that fits, slid to
                    whatever pitch matches your notes best, ranked by how far it misses.
                </p>
            </header>

            <section>
                <div className="card controls-card">
                    <ChordInput
                        settings={settings}
                        referenceHz={reference.hz}
                        onChange={setSettings}
                    />
                    <PlayerControls settings={player.settings} onChange={player.changeSettings} />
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
                    sortColumn={sortColumn}
                    onSortColumnChange={setSortColumn}
                    pinSlots={slotOfShown}
                    onToggle={(index) => togglePin(shown[index].integers.join(':'))}
                    soundingChord={player.sounding}
                    onPlay={player.toggle}
                />
            </section>
        </div>
    );
}
