import { useMemo, useState } from 'react';
import { supportedAccidentalStyle } from '../lib/accidentalGlyphs';
import { sameChord } from '../lib/canonicalChord';
import { baseNoteAnchor, chordRepresentationOf } from '../lib/chordRepresentation';
import { CHORD_WITH_NO_WRITTEN_FORM, YOUR_CHORD } from '../lib/soundedChord';
import { noteFrequencies } from '../lib/chordPlayer';
import {
    nearestGridChordRow,
    ratioChordRow,
    scaleChordRow,
    type ChordRow,
    type HeadOfTheTable,
    type NearestGridKind,
} from '../lib/chordRow';
import { nearestGridChord } from '../lib/nearestGridChord';
import { QUARTER_TONES, SEMITONES, type NameGrid } from '../lib/pitchNames';
import { drawnChordOfRepresentation, type DrawnChord, type PinnedChord } from '../lib/drawnChord';
import type { NoteWritten } from '../lib/noteRepresentation';
import { findChordRatios, type SearchResult } from '../lib/findChordRatios';
import {
    centsOfNotes,
    notesInPitchOrder,
    parseChordInput,
    type ChordInputParse,
    type ParsedNote,
} from '../lib/parseChordInput';
import { readFixedNoteExpression, type FixedNoteExpressionReading } from '../lib/noteExpression';
import { readRatioSearch, type RatioSearch } from '../lib/ratioSearch';
import { fitChordInScale } from '../lib/scaleFit';
import { useActiveTab, useAppState } from '../store/useStore';

/**
 * What the chord card's pin control can do with the chord in the field, and why it can do neither.
 *
 * It puts the chord on the plot while nothing there names its pitches, takes that pin away while
 * something does, and is unavailable while the field holds text that will not read, while the chord
 * has no written form, or while the plot holds as many chords as it has colours for. An empty field
 * is a chord of no notes and is pinned like any other.
 */
export type PinningTheFieldsChord =
    | { state: 'pin'; chord: string }
    | { state: 'unpin'; chord: string }
    | { state: 'noChord' }
    | { state: 'noWrittenForm' }
    | { state: 'plotFull' };

/**
 * What holds a chord in the strip apart from any pin.
 *
 * A chord one of these holds is drawn or listed without spending a colour, so taking its pin away
 * leaves it where the slot puts it.
 */
export type HeldBySlots = {
    /** The chord field holds it. */
    inTheField: boolean;
    /** The tab sounds it on arrival. */
    soundedOnArrival: boolean;
    /** It is what is sounding now. */
    nowSounding: boolean;
};

/** Why pressing what a chord is written as puts nothing on the plot. */
export type PinRefused = 'plotFull' | 'noWrittenForm';

/**
 * How an entry names its chord: one run of text, or the chord field's notes named one by one.
 *
 * The chord in the field is named by the term that placed each of its notes, so a note landing on
 * the base note is called by the base note; every other chord is named by its own written form.
 */
export type EntryName =
    | { kind: 'chord'; written: string }
    | { kind: 'notes'; notes: NoteWritten[] };

/**
 * One chord in the strip above the plot: what it is written as, what holds it, and what a press on
 * it would do.
 *
 * One chord takes one entry however many reasons there are to show it, so what the strip lists and
 * what the plot draws cannot drift apart.
 */
export type ChordInTheStrip = {
    /** The chord written out in full, as this entry writes it, or null while it has no written form. */
    representation: string | null;
    /** The chord on its own notes, or null while the chord in the field is drawn from the field. */
    chord: DrawnChord | null;
    name: EntryName;
    /** What the player calls this chord, which is the chord field itself for the field's own entry. */
    soundsAs: string;
    /** Where its notes sound. */
    frequencies: number[];
    /** Pin order fixing its colour, or -1 while no pin holds it. */
    pinSlot: number;
    held: HeldBySlots;
    /** Why pressing what it is written as puts nothing on the plot, or null while a press pins it. */
    pinRefused: PinRefused | null;
};

/**
 * Whether the plot draws a row of its own for this entry.
 *
 * A pinned chord takes a row on its colour and the chord the tab sounds takes the row kept beneath
 * them; the chord in the field is drawn as its reference lines and ticks, and a chord sounding that
 * nothing else holds is listed without being drawn.
 */
export const takesALane = (entry: ChordInTheStrip): boolean =>
    entry.pinSlot >= 0 || (entry.held.soundedOnArrival && !entry.held.inTheField);

/**
 * Whether the plot draws a note of its own for this entry.
 *
 * A chord of no notes takes its row and puts nothing on it, so a plot holding nothing else has no
 * note anywhere and falls back to its message.
 */
export const drawsANote = (entry: ChordInTheStrip): boolean =>
    takesALane(entry) && entry.chord !== null && entry.chord.frequencies.length > 0;

/**
 * The note of your own chord every answer stands on: where it sits among the notes read lowest
 * first, and what that note is called in full.
 */
export type HeldOnYourNote = { place: number | null; note: string | null };

/** No note of your chord named, so every answer slides to where it fits best. */
const NO_NOTE_NAMED: HeldOnYourNote = { place: null, note: null };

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
    /** Every chord that fits, the chords the search did not find first. */
    rows: ChordRow[];
    /** What stands at the head of the table, above every ratio chord. */
    headOfTheTable: HeadOfTheTable;
    /** Ratio chords found, or null while there is nothing to search. */
    search: SearchResult | null;
    /** The ratios every ratio chord found holds one of, and any text that named no ratio. */
    ratioSearch: RatioSearch;
    /** The note of your chord every ratio chord found stands on. */
    heldOn: HeldOnYourNote;
    /** Chords held on the plot, each on its own notes and its own pitch. */
    pinned: PinnedChord[];
    /**
     * Every chord the strip lists, one entry per chord, claimed by the chord in the field first,
     * then in pin order, then by the chord the tab sounds and the chord now sounding.
     */
    entries: ChordInTheStrip[];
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
 * The rows given, with any naming pitches a row before it already names left out.
 *
 * Two of the chords at the head of the table are commonly one chord — a chord already standing on the
 * semitones is its own nearest quarter-tone chord — and one chord takes one row, so it is listed once
 * and lights once when it is pinned.
 */
function onlyOneRowPerChord(rows: ChordRow[], concertPitchHz: number): ChordRow[] {
    const kept: ChordRow[] = [];
    for (const row of rows) {
        const already = kept.some((listed) =>
            sameChord(listed.chord.representation, row.chord.representation, concertPitchHz),
        );
        if (!already) kept.push(row);
    }
    return kept;
}

/** Everything the strip is worked out from, gathered so one chord takes one entry. */
type WhatTheStripLists = {
    referenceHz: number | null;
    /**
     * The notes in the field, in the order its terms are written, or null while the field holds text
     * that will not read. An empty field carries no notes, being a chord of no notes.
     */
    fieldNotes: ParsedNote[] | null;
    yourChordRepresentation: string | null;
    yourFrequencies: number[];
    pinned: PinnedChord[];
    /** What the tab sounds on arrival, which may point at the chord field. */
    soundedOnArrival: string | null;
    /** What the player calls the sound now running. */
    soundingChord: string | null;
    /** That same sound where it is a chord written out in full. */
    soundingRepresentation: string | null;
    plotFull: boolean;
    concertPitchHz: number;
};

/**
 * Every chord the strip lists, one entry per chord.
 *
 * A chord is claimed by the first thing that shows it — the chord in the field, then pin order, then
 * the chord the tab sounds, then the chord now sounding — so a chord shown for several reasons is
 * listed once and says all of them.
 */
function stripEntries({
    referenceHz,
    fieldNotes,
    yourChordRepresentation,
    yourFrequencies,
    pinned,
    soundedOnArrival,
    soundingChord,
    soundingRepresentation,
    plotFull,
    concertPitchHz,
}: WhatTheStripLists): ChordInTheStrip[] {
    if (referenceHz === null) return [];

    const entries: ChordInTheStrip[] = [];
    const listing = (representation: string): ChordInTheStrip | undefined =>
        entries.find(
            (entry) =>
                entry.representation !== null &&
                sameChord(entry.representation, representation, concertPitchHz),
        );

    if (fieldNotes) {
        entries.push({
            representation: yourChordRepresentation,
            chord: null,
            name: { kind: 'notes', notes: fieldNotes.map((note) => note.written) },
            soundsAs: YOUR_CHORD,
            frequencies: yourFrequencies,
            pinSlot: -1,
            held: { inTheField: true, soundedOnArrival: false, nowSounding: false },
            pinRefused: null,
        });
    }

    for (const { chord, slot } of pinned) {
        const shown = listing(chord.representation);
        if (shown) {
            shown.pinSlot = slot;
            shown.chord = chord;
            continue;
        }
        entries.push({
            representation: chord.representation,
            chord,
            name: { kind: 'chord', written: chord.representation },
            soundsAs: chord.representation,
            frequencies: chord.frequencies,
            pinSlot: slot,
            held: { inTheField: false, soundedOnArrival: false, nowSounding: false },
            pinRefused: null,
        });
    }

    // The chord field's own marker points at the field, so the entry the arrival slot holds is the
    // field's own rather than one of its own.
    if (soundedOnArrival === YOUR_CHORD) {
        if (entries[0]?.held.inTheField) entries[0].held.soundedOnArrival = true;
    } else if (soundedOnArrival !== null) {
        const shown = listing(soundedOnArrival);
        if (shown) shown.held.soundedOnArrival = true;
        else {
            const chord = drawnChordOfRepresentation(soundedOnArrival, referenceHz, concertPitchHz);
            if (chord) {
                entries.push({
                    representation: chord.representation,
                    chord,
                    name: { kind: 'chord', written: chord.representation },
                    soundsAs: chord.representation,
                    frequencies: chord.frequencies,
                    pinSlot: -1,
                    held: { inTheField: false, soundedOnArrival: true, nowSounding: false },
                    pinRefused: null,
                });
            }
        }
    }

    const sounded = (entry: ChordInTheStrip) =>
        soundingChord !== null &&
        (soundingChord === entry.soundsAs ||
            (entry.representation !== null &&
                sameChord(soundingChord, entry.representation, concertPitchHz)));

    for (const entry of entries) entry.held.nowSounding = sounded(entry);

    // A chord belonging to no field and no pin is listed while it sounds, that entry being the only
    // handle on it.
    if (soundingRepresentation !== null && !entries.some((entry) => entry.held.nowSounding)) {
        const chord = drawnChordOfRepresentation(
            soundingRepresentation,
            referenceHz,
            concertPitchHz,
        );
        if (chord) {
            entries.push({
                representation: chord.representation,
                chord,
                name: { kind: 'chord', written: chord.representation },
                soundsAs: soundingRepresentation,
                frequencies: chord.frequencies,
                pinSlot: -1,
                held: { inTheField: false, soundedOnArrival: false, nowSounding: true },
                pinRefused: null,
            });
        }
    }

    for (const entry of entries) {
        entry.pinRefused =
            entry.pinSlot >= 0
                ? null
                : entry.representation === null
                  ? 'noWrittenForm'
                  : plotFull
                    ? 'plotFull'
                    : null;
    }

    return entries;
}

/**
 * Reads the chord in front of the reader and works out every chord that fits it.
 *
 * Chords pinned to the plot are drawn from what each is written as rather than looked up among the
 * results, so neither narrowing the search nor editing the chord in the field takes one off the
 * plot. A pinned chord is let go only when its × or its minus is pressed.
 *
 * The chord now sounding is told here so that a chord belonging to no field and no pin is listed
 * while it sounds.
 */
export function useChordsThatFit(soundingChord: string | null): ChordsThatFit {
    const tab = useActiveTab();
    const {
        sortColumn,
        resultCount,
        concertPitchHz,
        listsTheNearestSemitoneChord,
        listsTheNearestQuarterToneChord,
    } = useAppState();

    const reference = useMemo(
        () => readFixedNoteExpression(tab.referenceText, concertPitchHz),
        [tab.referenceText, concertPitchHz],
    );
    // A note landing on the base note is named by the base note as the reader wrote it, so the
    // reader is told where the base note stands as well as what it sounds at. The tab's bend moves
    // every note once its own pitch is worked out, so everything below reads the bent notes and
    // nothing has to remember to bend them again.
    const parsed = useMemo(
        () =>
            parseChordInput(tab.chordText, reference.hz, concertPitchHz, {
                baseNote: baseNoteAnchor(tab.referenceText, concertPitchHz) ?? undefined,
                bendCents: tab.bendCents,
            }),
        [tab.chordText, tab.referenceText, tab.bendCents, reference.hz, concertPitchHz],
    );

    const yourNotes = parsed.notes ?? [];
    // The strip lists the field's own entry whenever the field reads. An empty field reads as the
    // chord of no notes, which carries none rather than none reading.
    const fieldNotes = useMemo(
        () => parsed.notes ?? (parsed.rest ? [] : null),
        [parsed.notes, parsed.rest],
    );
    const noteCents = useMemo(
        () => (parsed.notes ? centsOfNotes(parsed.notes) : null),
        [parsed.notes],
    );

    // The search and the fit onto a scale read the notes lowest first, so the order the terms were
    // typed in changes nothing about which chords are found.
    const notesInOrderOfPitch = useMemo(
        () => (parsed.notes ? notesInPitchOrder(parsed.notes) : null),
        [parsed.notes],
    );
    const centsInPitchOrder = useMemo(
        () => (notesInOrderOfPitch ? centsOfNotes(notesInOrderOfPitch) : null),
        [notesInOrderOfPitch],
    );

    // The reader names a note by where it is typed; the search counts notes lowest first. A chord
    // with no note where the reader named one holds its answers on no note at all.
    const heldOn = useMemo((): HeldOnYourNote => {
        const notes = parsed.notes;
        const named = tab.anchorNote;
        if (!notes || named === null || named >= notes.length) return NO_NOTE_NAMED;
        const inPitchOrder = (notesInOrderOfPitch ?? notes).indexOf(notes[named]);
        return { place: inPitchOrder, note: notes[named].written.representation };
    }, [parsed.notes, notesInOrderOfPitch, tab.anchorNote]);

    const ratioSearch = useMemo(
        () => readRatioSearch(tab.ratioSearchText),
        [tab.ratioSearchText],
    );

    const search = useMemo(() => {
        if (!centsInPitchOrder || reference.hz === null) return null;
        return findChordRatios(centsInPitchOrder, {
            lowestNumberLimit: tab.lowestNumberLimit,
            limitAtMost: tab.limitAtMost,
            heldRatios: ratioSearch.ratios,
            toleranceCents: tab.toleranceCents,
            referenceHz: reference.hz,
            resultCount,
            rankBy: sortColumn,
            anchorNote: heldOn.place,
        });
    }, [
        centsInPitchOrder,
        tab.lowestNumberLimit,
        tab.limitAtMost,
        ratioSearch.ratios,
        tab.toleranceCents,
        reference.hz,
        resultCount,
        sortColumn,
        heldOn.place,
    ]);

    // How the chord is played on the scale, which stands above the ratio chords as the answer for
    // someone playing on an instrument tuned to it.
    const scaleFits = useMemo(
        () =>
            centsInPitchOrder && reference.hz !== null
                ? fitChordInScale(centsInPitchOrder, tab.divisions, reference.hz)
                : [],
        [centsInPitchOrder, tab.divisions, reference.hz],
    );

    // The names are drawn as the browser can draw them, and the chords are built from those names,
    // so the style is read once here rather than wherever a row is listed.
    const [accidentalStyle] = useState(supportedAccidentalStyle);

    // Where the notes of your chord sound, lowest first, which is the order every answer is laid
    // against them in.
    const frequenciesInPitchOrder = useMemo(
        () =>
            centsInPitchOrder && reference.hz !== null
                ? noteFrequencies(centsInPitchOrder, reference.hz)
                : null,
        [centsInPitchOrder, reference.hz],
    );

    // The chords of the nearest named pitches, each asked for by its own checkbox. The grid stands
    // on the concert pitch, so neither of them is the realization the divisions box gives.
    const nearestGridRows: ChordRow[] = useMemo(() => {
        const hz = reference.hz;
        if (!frequenciesInPitchOrder || hz === null) return [];

        const asked: { kind: NearestGridKind; grid: NameGrid }[] = [];
        if (listsTheNearestSemitoneChord) asked.push({ kind: 'nearestSemitone', grid: SEMITONES });
        if (listsTheNearestQuarterToneChord) {
            asked.push({ kind: 'nearestQuarterTone', grid: QUARTER_TONES });
        }

        return asked.flatMap(({ kind, grid }) => {
            const nearest = nearestGridChord(
                frequenciesInPitchOrder,
                grid,
                concertPitchHz,
                accidentalStyle,
            );
            const row = nearest && nearestGridChordRow(nearest, kind, hz, concertPitchHz);
            return row ? [row] : [];
        });
    }, [
        frequenciesInPitchOrder,
        listsTheNearestSemitoneChord,
        listsTheNearestQuarterToneChord,
        reference.hz,
        concertPitchHz,
        accidentalStyle,
    ]);

    const rows: ChordRow[] = useMemo(() => {
        const notes = centsInPitchOrder;
        const hz = reference.hz;
        if (!notes || hz === null) return [];

        // The chords the search did not find keep their place at the head of the list, the ranking
        // being a way of reading the ratio chords against each other. The ratio chords stand in the
        // order the search kept them in, that ranking being what it kept them by.
        const head = onlyOneRowPerChord(
            [
                ...nearestGridRows,
                ...scaleFits.map((fit) =>
                    scaleChordRow(fit, hz, concertPitchHz, tab.referenceText.trim()),
                ),
            ],
            concertPitchHz,
        );

        return [
            ...head,
            ...(search?.candidates ?? []).map((candidate) =>
                ratioChordRow(candidate, notes, hz, concertPitchHz, heldOn.note),
            ),
        ];
    }, [
        search,
        nearestGridRows,
        scaleFits,
        centsInPitchOrder,
        reference.hz,
        tab.referenceText,
        heldOn.note,
        concertPitchHz,
    ]);

    const headOfTheTable = useMemo(
        (): HeadOfTheTable => ({
            nearestSemitoneChord: rows.some((row) => row.kind === 'nearestSemitone'),
            nearestQuarterToneChord: rows.some((row) => row.kind === 'nearestQuarterTone'),
            scaleChords: rows.filter((row) => row.kind === 'onTheTabsScale').length,
        }),
        [rows],
    );

    const pinned: PinnedChord[] = useMemo(() => {
        const hz = reference.hz;
        if (hz === null) return [];
        return tab.pinnedChords.flatMap((representation, slot) => {
            // A colour is free while its slot holds no text at all; the empty chord text is the
            // chord of no notes and holds its slot like any other chord.
            const chord =
                representation === null
                    ? null
                    : drawnChordOfRepresentation(representation, hz, concertPitchHz);
            return chord ? [{ chord, slot }] : [];
        });
    }, [tab.pinnedChords, reference.hz, concertPitchHz]);

    const yourFrequencies = useMemo(
        () =>
            noteCents && reference.hz !== null ? noteFrequencies(noteCents, reference.hz) : [],
        [noteCents, reference.hz],
    );

    // The chord in the field is written against the base note as the reader wrote it, so the pin it
    // makes holds that base note rather than the frequency it reads as.
    const yourChordRepresentation = useMemo(
        () => chordRepresentationOf(tab.chordText, tab.referenceText, concertPitchHz),
        [tab.chordText, tab.referenceText, concertPitchHz],
    );

    const plotFull = tab.pinnedChords.every((chord) => chord !== null);

    const pinningTheFieldsChord = useMemo(
        (): PinningTheFieldsChord => {
            if (yourChordRepresentation !== null) {
                const held = tab.pinnedChords.some(
                    (pin) => pin !== null && sameChord(pin, yourChordRepresentation, concertPitchHz),
                );
                if (held) return { state: 'unpin', chord: yourChordRepresentation };
            }
            if (!parsed.notes && !parsed.rest) return { state: 'noChord' };
            if (yourChordRepresentation === null) return { state: 'noWrittenForm' };
            if (plotFull) return { state: 'plotFull' };
            return { state: 'pin', chord: yourChordRepresentation };
        },
        [
            yourChordRepresentation,
            tab.pinnedChords,
            parsed.notes,
            parsed.rest,
            plotFull,
            concertPitchHz,
        ],
    );

    // The sound is called a chord written out in full only once it belongs to no field and no pin,
    // which is the one case that puts a chord in the strip on nothing but the sound.
    const soundingRepresentation =
        soundingChord !== null &&
        soundingChord !== YOUR_CHORD &&
        soundingChord !== CHORD_WITH_NO_WRITTEN_FORM
            ? soundingChord
            : null;

    const entries = useMemo(
        () =>
            stripEntries({
                referenceHz: reference.hz,
                fieldNotes,
                yourChordRepresentation,
                yourFrequencies,
                pinned,
                soundedOnArrival: tab.lastPlayed,
                soundingChord,
                soundingRepresentation,
                plotFull,
                concertPitchHz,
            }),
        [
            reference.hz,
            fieldNotes,
            yourChordRepresentation,
            yourFrequencies,
            pinned,
            tab.lastPlayed,
            soundingChord,
            soundingRepresentation,
            plotFull,
            concertPitchHz,
        ],
    );

    return {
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
        pinned,
        entries,
        pinSlots: rows.map((row) =>
            tab.pinnedChords.findIndex(
                (pin) => pin !== null && sameChord(pin, row.chord.representation, concertPitchHz),
            ),
        ),
        plotFull,
        yourChordRepresentation,
        pinningTheFieldsChord,
    };
}
