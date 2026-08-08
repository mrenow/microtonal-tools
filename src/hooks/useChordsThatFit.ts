import { useMemo } from 'react';
import { sameChord } from '../lib/canonicalChord';
import { baseNoteAnchor, chordRepresentationOf } from '../lib/chordRepresentation';
import { YOUR_CHORD } from '../lib/soundedChord';
import { noteFrequencies } from '../lib/chordPlayer';
import { ratioChordRow, scaleChordRow, worstDeviation, type ChordRow } from '../lib/chordRow';
import { drawnChordOfRepresentation, type DrawnChord, type PinnedChord } from '../lib/drawnChord';
import { findChordRatios, type SearchResult } from '../lib/findChordRatios';
import {
    centsOfNotes,
    notesInPitchOrder,
    parseChordInput,
    type ChordInputParse,
    type ParsedNote,
} from '../lib/parseChordInput';
import { readFixedNoteExpression, type FixedNoteExpressionReading } from '../lib/noteExpression';
import { fitChordInScale } from '../lib/scaleFit';
import type { SortColumn } from '../store/rememberedState';
import { useActiveTab, useAppState } from '../store/useStore';

/** Where a row stands under one ranking, lower coming first. */
const rankOf = (row: ChordRow, sortColumn: SortColumn): number => {
    switch (sortColumn) {
        case 'rms':
            return row.rmsCents;
        case 'complexity':
            return row.complexity ?? Number.POSITIVE_INFINITY;
        case 'limit':
            return row.limit ?? Number.POSITIVE_INFINITY;
        case 'deviation':
            return worstDeviation(row.deviation);
    }
};

/** Ratio chords listed at most, the rest being too far off to be worth reading. */
const MAX_RESULTS = 40;

/**
 * What the chord card's pin control can do with the chord in the field, and why it can do neither.
 *
 * It puts the chord on the plot while nothing there names its pitches, takes that pin away while
 * something does, and is unavailable while the field holds no chord that reads, while the chord has
 * no written form, or while the plot holds as many chords as it has colours for.
 */
export type PinningTheFieldsChord =
    | { state: 'pin'; chord: string }
    | { state: 'unpin'; chord: string }
    | { state: 'noChord' }
    | { state: 'noWrittenForm' }
    | { state: 'plotFull' };

/** What the chord in the field comes to: how it reads, which chords fit it, and what is drawn. */
export type ChordsThatFit = {
    reference: FixedNoteExpressionReading;
    parsed: ChordInputParse;
    /** The notes in the field, in the order its terms are written. */
    yourNotes: ParsedNote[];
    /** Cents of those notes, in that same order. */
    noteCents: number[] | null;
    /** Frequencies the chord in the field sounds at, in that same order. */
    yourFrequencies: number[];
    /** Every chord that fits, chords played on the scale first. */
    rows: ChordRow[];
    /** How many rows are chords played on the scale, those being the ones that stand first. */
    scaleChordCount: number;
    /** Ratio chords found, or null while there is nothing to search. */
    search: SearchResult | null;
    /** Chords held on the plot, each on its own notes and its own pitch. */
    pinned: PinnedChord[];
    /**
     * The chord this tab sounds on arrival, on its own notes, when nothing on the plot already
     * holds it and it is a chord rather than the chord field's stand-in.
     */
    selectedOffPlot: DrawnChord | null;
    /** Pin order of each row, or -1 when it is not on the plot. */
    pinSlots: number[];
    /** Whether the plot holds as many chords as it has colours for. */
    plotFull: boolean;
    /** The chord in the field written out in full, or null while it has no written form. */
    yourChordRepresentation: string | null;
    /** What the chord card's pin control can do with the chord in the field. */
    pinningTheFieldsChord: PinningTheFieldsChord;
};

/**
 * Reads the chord in front of the reader and works out every chord that fits it.
 *
 * Chords pinned to the plot are drawn from what each is written as rather than looked up among the
 * results, so neither narrowing the search nor editing the chord in the field takes one off the
 * plot. A pinned chord is let go only when its × is pressed.
 */
export function useChordsThatFit(): ChordsThatFit {
    const tab = useActiveTab();
    const { sortColumn } = useAppState();

    const reference = useMemo(
        () => readFixedNoteExpression(tab.referenceText),
        [tab.referenceText],
    );
    // A note landing on the base note is named by the base note as the reader wrote it, so the
    // reader is told where the base note stands as well as what it sounds at.
    const parsed = useMemo(
        () =>
            parseChordInput(
                tab.chordText,
                reference.hz,
                baseNoteAnchor(tab.referenceText) ?? undefined,
            ),
        [tab.chordText, tab.referenceText, reference.hz],
    );

    const yourNotes = parsed.notes ?? [];
    const noteCents = useMemo(
        () => (parsed.notes ? centsOfNotes(parsed.notes) : null),
        [parsed.notes],
    );

    // The search and the fit onto a scale read the notes lowest first, so the order the terms were
    // typed in changes nothing about which chords are found.
    const centsInPitchOrder = useMemo(
        () => (parsed.notes ? centsOfNotes(notesInPitchOrder(parsed.notes)) : null),
        [parsed.notes],
    );

    const search = useMemo(() => {
        if (!centsInPitchOrder || reference.hz === null) return null;
        return findChordRatios(centsInPitchOrder, {
            integerLimit: tab.integerLimit,
            toleranceCents: tab.toleranceCents,
            referenceHz: reference.hz,
            maxResults: MAX_RESULTS,
        });
    }, [centsInPitchOrder, tab.integerLimit, tab.toleranceCents, reference.hz]);

    // How the chord is played on the scale, which stands above the ratio chords as the answer for
    // someone playing on an instrument tuned to it.
    const scaleFits = useMemo(
        () =>
            centsInPitchOrder && reference.hz !== null
                ? fitChordInScale(centsInPitchOrder, tab.divisions, reference.hz)
                : [],
        [centsInPitchOrder, tab.divisions, reference.hz],
    );

    const rows: ChordRow[] = useMemo(() => {
        const notes = centsInPitchOrder;
        const hz = reference.hz;
        if (!notes || hz === null) return [];

        const listed = [
            ...scaleFits.map((fit) => scaleChordRow(fit, hz, tab.referenceText.trim())),
            ...(search?.candidates ?? []).map((candidate) => ratioChordRow(candidate, notes, hz)),
        ];

        // The chords played on the scale keep their place at the head of the list, the ranking
        // being a way of reading the ratio chords against each other.
        const scaleChords = listed.slice(0, scaleFits.length);
        const ratioChords = listed.slice(scaleFits.length);
        ratioChords.sort((a, b) => rankOf(a, sortColumn) - rankOf(b, sortColumn) || a.rmsCents - b.rmsCents);
        return [...scaleChords, ...ratioChords];
    }, [search, scaleFits, sortColumn, centsInPitchOrder, reference.hz, tab.referenceText]);

    const pinned: PinnedChord[] = useMemo(() => {
        const hz = reference.hz;
        if (hz === null) return [];
        return tab.pinnedChords.flatMap((representation, slot) => {
            const chord = representation ? drawnChordOfRepresentation(representation, hz) : null;
            return chord ? [{ chord, slot }] : [];
        });
    }, [tab.pinnedChords, reference.hz]);

    const selectedOffPlot = useMemo(() => {
        const hz = reference.hz;
        const sounded = tab.lastPlayed;
        if (hz === null || sounded === null || sounded === YOUR_CHORD) return null;
        if (tab.pinnedChords.some((pin) => pin !== null && sameChord(pin, sounded))) return null;
        return drawnChordOfRepresentation(sounded, hz);
    }, [tab.lastPlayed, tab.pinnedChords, reference.hz]);

    const yourFrequencies = useMemo(
        () =>
            noteCents && reference.hz !== null ? noteFrequencies(noteCents, reference.hz) : [],
        [noteCents, reference.hz],
    );

    // The chord in the field is written against the base note as the reader wrote it, so the pin it
    // makes holds that base note rather than the frequency it reads as.
    const yourChordRepresentation = useMemo(
        () => chordRepresentationOf(tab.chordText, tab.referenceText),
        [tab.chordText, tab.referenceText],
    );

    const plotFull = tab.pinnedChords.every((chord) => chord !== null);

    const pinningTheFieldsChord = useMemo(
        (): PinningTheFieldsChord => {
            if (yourChordRepresentation !== null) {
                const held = tab.pinnedChords.some(
                    (pin) => pin !== null && sameChord(pin, yourChordRepresentation),
                );
                if (held) return { state: 'unpin', chord: yourChordRepresentation };
            }
            if (!parsed.notes) return { state: 'noChord' };
            if (yourChordRepresentation === null) return { state: 'noWrittenForm' };
            if (plotFull) return { state: 'plotFull' };
            return { state: 'pin', chord: yourChordRepresentation };
        },
        [yourChordRepresentation, tab.pinnedChords, parsed.notes, plotFull],
    );

    return {
        reference,
        parsed,
        yourNotes,
        noteCents,
        yourFrequencies,
        rows,
        scaleChordCount: scaleFits.length,
        search,
        pinned,
        selectedOffPlot,
        pinSlots: rows.map((row) =>
            tab.pinnedChords.findIndex(
                (pin) => pin !== null && sameChord(pin, row.chord.representation),
            ),
        ),
        plotFull,
        yourChordRepresentation,
        pinningTheFieldsChord,
    };
}
