import { useEffect, useMemo } from 'react';
import { YOUR_CHORD } from '../lib/chordKey';
import { noteFrequencies } from '../lib/chordPlayer';
import { ratioChordRow, scaleChordRow, type ChordRow } from '../lib/chordRow';
import { drawnChordOfKey, type DrawnChord, type PinnedChord } from '../lib/drawnChord';
import { findChordRatios, type SearchResult } from '../lib/findChordRatios';
import { parseChordInput, type ChordInputParse } from '../lib/parseChordInput';
import { parseReferencePitch, type ReferencePitchParse } from '../lib/parseReferencePitch';
import { fitChordInScale } from '../lib/scaleFit';
import { useActiveTab, useAppState, useDispatch } from '../store/useStore';

/** Ratio chords listed at most, the rest being too far off to be worth reading. */
const MAX_RESULTS = 40;

/** What the chord in the field comes to: how it reads, which chords fit it, and what is drawn. */
export type ChordsThatFit = {
    reference: ReferencePitchParse;
    parsed: ChordInputParse;
    /** Frequencies the chord in the field sounds at. */
    yourFrequencies: number[];
    /** Every chord that fits, chords played on the scale first. */
    rows: ChordRow[];
    /** How many rows are chords played on the scale, those being the ones that stand first. */
    scaleChordCount: number;
    /** Ratio chords found, or null while there is nothing to search. */
    search: SearchResult | null;
    /** Chords held on the plot, each laid over the notes now in the field. */
    pinned: PinnedChord[];
    /**
     * The chord this tab sounds on arrival, laid over the notes now in the field, when nothing on
     * the plot already carries it.
     */
    selectedOffPlot: DrawnChord | null;
    /** Pin order of each row, or -1 when it is not on the plot. */
    pinSlots: number[];
    /** Whether the plot holds as many chords as it has colours for. */
    plotFull: boolean;
};

/**
 * Reads the chord in front of the reader and works out every chord that fits it.
 *
 * Chords pinned to the plot are drawn from what each is made of rather than looked up among the
 * results, so narrowing the search never takes one off the plot. A pinned chord is let go only when
 * the chord in the field takes a different count of notes.
 */
export function useChordsThatFit(): ChordsThatFit {
    const tab = useActiveTab();
    const { sortColumn } = useAppState();
    const dispatch = useDispatch();

    const reference = useMemo(() => parseReferencePitch(tab.referenceText), [tab.referenceText]);
    const parsed = useMemo(
        () => parseChordInput(tab.chordText, reference.hz),
        [tab.chordText, reference.hz],
    );

    const search = useMemo(() => {
        if (!parsed.notes || reference.hz === null) return null;
        return findChordRatios(parsed.notes, {
            integerLimit: tab.integerLimit,
            toleranceCents: tab.toleranceCents,
            referenceHz: reference.hz,
            maxResults: MAX_RESULTS,
        });
    }, [parsed.notes, tab.integerLimit, tab.toleranceCents, reference.hz]);

    // How the chord is played on the scale, which stands above the ratio chords as the answer for
    // someone playing on an instrument tuned to it.
    const scaleFits = useMemo(
        () =>
            parsed.notes && reference.hz !== null
                ? fitChordInScale(parsed.notes, tab.divisions, reference.hz)
                : [],
        [parsed.notes, tab.divisions, reference.hz],
    );

    const rows: ChordRow[] = useMemo(() => {
        const notes = parsed.notes;
        const hz = reference.hz;
        if (!notes || hz === null) return [];

        const ordered = [...(search?.candidates ?? [])];
        if (sortColumn === 'complexity') {
            ordered.sort((a, b) => a.complexity - b.complexity || a.rmsCents - b.rmsCents);
        }
        return [
            ...scaleFits.map((fit) => scaleChordRow(fit, hz)),
            ...ordered.map((candidate) => ratioChordRow(candidate, notes)),
        ];
    }, [search, scaleFits, sortColumn, parsed.notes, reference.hz]);

    useEffect(() => {
        if (!parsed.notes) return;
        dispatch({ type: 'releasePinsOfOtherNoteCount', noteCount: parsed.notes.length });
    }, [parsed.notes, dispatch]);

    const pinned: PinnedChord[] = useMemo(() => {
        const notes = parsed.notes;
        const hz = reference.hz;
        if (!notes || hz === null) return [];
        return tab.pinnedChords.flatMap((key, slot) => {
            const chord = key ? drawnChordOfKey(key, notes, hz) : null;
            return chord ? [{ chord, slot }] : [];
        });
    }, [tab.pinnedChords, parsed.notes, reference.hz]);

    const selectedOffPlot = useMemo(() => {
        const notes = parsed.notes;
        const hz = reference.hz;
        const key = tab.lastPlayed;
        if (!notes || hz === null || key === null || key === YOUR_CHORD) return null;
        if (tab.pinnedChords.includes(key)) return null;
        return drawnChordOfKey(key, notes, hz);
    }, [tab.lastPlayed, tab.pinnedChords, parsed.notes, reference.hz]);

    const yourFrequencies = useMemo(
        () =>
            parsed.notes && reference.hz !== null ? noteFrequencies(parsed.notes, reference.hz) : [],
        [parsed.notes, reference.hz],
    );

    return {
        reference,
        parsed,
        yourFrequencies,
        rows,
        scaleChordCount: scaleFits.length,
        search,
        pinned,
        selectedOffPlot,
        pinSlots: rows.map((row) => tab.pinnedChords.indexOf(row.chord.key)),
        plotFull: tab.pinnedChords.every((chord) => chord !== null),
    };
}
