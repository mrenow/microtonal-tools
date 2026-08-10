import { render } from '@testing-library/react';
import { useReducer, type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import type { ChordRow } from '../lib/chordRow';
import { historyReducer, stamping, startingFrom } from '../store/history';
import { initialState } from '../store/reducer';
import type { Action, AppState } from '../store/rememberedState';
import { MAJOR_TRIAD, apply, storeHolding } from '../store/statesUnderTest';
import { StoreContext } from '../store/useStore';
import { CHORD_WITH_NO_WRITTEN_FORM } from '../lib/soundedChord';
import { takesALane, useChordsThatFit, type ChordsThatFit } from './useChordsThatFit';

/** Reads the hook against a page set up by these actions, once the effects have settled. */
function reading(...actions: Action[]): ChordsThatFit {
    return readingWhileSounding(null, ...actions);
}

/** The same, with a chord sounding, which the strip lists when nothing else holds it. */
function readingWhileSounding(soundingChord: string | null, ...actions: Action[]): ChordsThatFit {
    let read: ChordsThatFit | null = null;

    function Reader() {
        read = useChordsThatFit(soundingChord);
        return null;
    }

    function Page({ children }: { children: ReactNode }) {
        const [history, stamp] = useReducer(historyReducer, undefined, () =>
            startingFrom(apply(initialState(), ...actions)),
        );
        const dispatch = stamping(stamp);
        return <StoreContext.Provider value={storeHolding(history, dispatch)}>{children}</StoreContext.Provider>;
    }

    render(
        <Page>
            <Reader />
        </Page>,
    );
    return read as unknown as ChordsThatFit;
}

const justTriad: Action = { type: 'setChordText', chordText: '0, 386.31, 701.96' };
const chordOf = (row: ChordRow) => row.chord.representation;

/** How far a listed chord misses at its worst, whichever side that is. */
const worstMiss = ({ deviation }: ChordRow) =>
    Math.max(Math.abs(deviation.lowest), Math.abs(deviation.highest));

/** A ratio chord's own whole numbers, apart from the pitch the search stood it on. */
const wholeNumbersOf = (row: ChordRow) => chordOf(row).replace(/@.*$/, '');

describe('a chord typed out of pitch order', () => {
    const inOrder: Action = { type: 'setChordText', chordText: '0, 386.31, 701.96' };
    const outOfOrder: Action = { type: 'setChordText', chordText: '701.96, 0, 386.31' };
    const onNoNote: Action = { type: 'setAnchorNote', anchorNote: null };

    it('finds the same chords, ranked the same way and missing by the same amounts', () => {
        const straight = reading(inOrder, onNoNote);
        const jumbled = reading(outOfOrder, onNoNote);

        expect(jumbled.rows.map(chordOf)).toEqual(straight.rows.map(chordOf));
        expect(jumbled.rows.map((row) => row.deviation)).toEqual(
            straight.rows.map((row) => row.deviation),
        );
    });

    it('holds its answers on whichever note now stands where the anchor note was named', () => {
        expect(reading(inOrder).heldOn).toEqual({ place: 0, note: 'C4' });
        expect(reading(outOfOrder).heldOn).toEqual({ place: 2, note: '701.96@C4' });
    });

    it('hands back its notes and their names in the order its terms are written', () => {
        const { yourNotes, noteCents, yourFrequencies } = reading(outOfOrder);

        expect(noteCents).toEqual([701.96, 0, 386.31]);
        expect(yourNotes.map((note) => note.written.display)).toEqual(['701.96', 'C4', '386.31']);
        expect(yourFrequencies[1]).toBeLessThan(yourFrequencies[0]);
    });

    it('names a note by the term that placed it, base note and all', () => {
        const { yourNotes } = reading({ type: 'setChordText', chordText: '0, 5/4, G4' });

        expect(yourNotes.map((note) => note.written.representation)).toEqual([
            'C4',
            '5/4@C4',
            'G4',
        ]);
    });
});

describe('the chords that fit what is in the field', () => {
    it('lists how the scale plays the chord before any ratio chord', () => {
        const { rows, scaleChordCount } = reading(justTriad, { type: 'setDivisions', divisions: 19 });

        expect(scaleChordCount).toBe(1);
        expect(chordOf(rows[0])).toBe('19(0 6 11)@C4');
        expect(rows.slice(1).every((row) => !row.playedOnTheScale)).toBe(true);
    });

    it('lists the realization on the scale and the ratio chord 1 for a field holding one note', () => {
        const { rows, scaleChordCount } = reading({ type: 'setChordText', chordText: '4/5' });

        expect(scaleChordCount).toBe(1);
        expect(chordOf(rows[0])).toBe('12(-4)@C4');
        expect(rows.slice(1).map(wholeNumbersOf)).toEqual(['1']);
        expect(rows.every((row) => row.chord.frequencies.length === 1)).toBe(true);
    });

    it('orders the ratio chords by how far they miss', () => {
        const { rows, scaleChordCount } = reading(justTriad);
        const ratioChords = rows.slice(scaleChordCount);

        expect(wholeNumbersOf(ratioChords[0])).toBe('4:5:6');
        const missed = ratioChords.map(worstMiss);
        expect(missed).toEqual([...missed].sort((one, other) => one - other));
    });

    it('orders them by how involved they are when asked to', () => {
        const { rows, scaleChordCount } = reading(justTriad, {
            type: 'setSortColumn',
            sortColumn: 'complexity',
        });
        const complexities = rows.slice(scaleChordCount).map((row) => row.complexity!);

        expect(complexities).toEqual([...complexities].sort((one, other) => one - other));
    });

    it('orders them by how soon they come round when asked to', () => {
        const { rows, scaleChordCount } = reading(justTriad, {
            type: 'setSortColumn',
            sortColumn: 'cycle',
        });
        const cycles = rows.slice(scaleChordCount).map((row) => row.cycleOctaves!);

        expect(cycles).toEqual([...cycles].sort((one, other) => one - other));
    });

    it('searches again on a change of ranking, giving other chords and not only another order', () => {
        const wide: Action[] = [
            { type: 'setChordText', chordText: '0, 231, 497, 764, 1043' },
            { type: 'setLowestNumberLimit', lowestNumberLimit: 256 },
            { type: 'setToleranceCents', toleranceCents: 15 },
        ];
        const chordsUnder = (sortColumn: 'deviation' | 'complexity') =>
            reading(...wide, { type: 'setSortColumn', sortColumn })
                .rows.filter((row) => !row.playedOnTheScale)
                .map(wholeNumbersOf);

        const closest = chordsUnder('deviation');
        const simplest = chordsUnder('complexity');
        expect(simplest).not.toEqual([...closest].sort());
        expect(simplest.filter((chord) => closest.includes(chord)).length)
            .toBeLessThan(simplest.length);
    });

    it('lists as many ratio chords as Results shown asks for', () => {
        for (const resultCount of [3, 12]) {
            // A limit wide enough that more chords fit than are asked for, so what is listed is
            // settled by Results shown rather than by how few chords there were to find.
            const { rows, scaleChordCount } = reading(
                justTriad,
                { type: 'setLowestNumberLimit', lowestNumberLimit: 64 },
                { type: 'setResultCount', resultCount },
            );
            expect(rows.length - scaleChordCount).toBe(resultCount);
        }
    });

    it('orders them by how far they miss at their worst, whichever side that is', () => {
        const { rows, scaleChordCount } = reading(justTriad, {
            type: 'setSortColumn',
            sortColumn: 'deviation',
        });
        const worst = rows.slice(scaleChordCount).map(worstMiss);

        expect(worst).toEqual([...worst].sort((one, other) => one - other));
    });

    it('keeps the chords played on the scale at the head of the list under every ranking', () => {
        for (const sortColumn of ['deviation', 'complexity', 'cycle'] as const) {
            const { rows, scaleChordCount } = reading(
                justTriad,
                { type: 'setDivisions', divisions: 19 },
                { type: 'setSortColumn', sortColumn },
            );
            expect(rows.slice(0, scaleChordCount).every((row) => row.playedOnTheScale)).toBe(true);
            expect(rows.slice(scaleChordCount).every((row) => !row.playedOnTheScale)).toBe(true);
        }
    });

    it('says where on the plot each listed chord is held, by what the row is written as', () => {
        const listed = reading(justTriad);
        const majorTriad = listed.rows.find((row) => wholeNumbersOf(row) === '4:5:6')!;

        const { rows, pinSlots } = reading(justTriad, {
            type: 'togglePinned',
            chord: majorTriad.chord.representation,
        });
        const held = rows.findIndex((row) => wholeNumbersOf(row) === '4:5:6');

        expect(pinSlots[held]).toBe(0);
        expect(pinSlots.filter((slot) => slot >= 0)).toHaveLength(1);
    });

    it('reads a row that now fits at another pitch as unpinned', () => {
        const { rows, pinSlots } = reading(
            justTriad,
            { type: 'setAnchorNote', anchorNote: null },
            { type: 'togglePinned', chord: MAJOR_TRIAD },
            { type: 'setChordText', chordText: '0, 400, 700' },
        );
        const majorTriad = rows.findIndex((row) => wholeNumbersOf(row) === '4:5:6');

        expect(majorTriad).toBeGreaterThanOrEqual(0);
        expect(pinSlots[majorTriad]).toBe(-1);
    });

    it('draws a pinned chord the search no longer reaches', () => {
        const { pinned, rows } = reading(
            justTriad,
            { type: 'togglePinned', chord: MAJOR_TRIAD },
            { type: 'setLowestNumberLimit', lowestNumberLimit: 4 },
            { type: 'setToleranceCents', toleranceCents: 0 },
        );

        expect(rows.every((row) => wholeNumbersOf(row) !== '4:5:6')).toBe(true);
        expect(pinned.map((held) => held.chord.representation)).toEqual([MAJOR_TRIAD]);
    });

    it('draws a pinned chord on its own notes whatever the field takes', () => {
        for (const chordText of ['0, 700', '', 'not a chord']) {
            const { pinned } = reading(
                justTriad,
                { type: 'togglePinned', chord: MAJOR_TRIAD },
                { type: 'setChordText', chordText },
            );

            expect(pinned.map((held) => held.chord.representation)).toEqual([MAJOR_TRIAD]);
            expect(pinned[0].chord.centsPerNote).toHaveLength(3);
        }
    });

    it('lists nothing while the chord will not read', () => {
        const { rows, parsed } = reading({ type: 'setChordText', chordText: 'not a chord' });

        expect(parsed.error).not.toBeNull();
        expect(rows).toEqual([]);
    });

    it('says when the plot holds as many chords as it has colours for', () => {
        const empty: AppState = initialState();
        expect(empty.tabs[0].pinnedChords.every((chord) => chord === null)).toBe(true);
        expect(reading(justTriad).plotFull).toBe(false);
    });
});

describe('the chord in the field written out in full', () => {
    it('offers a written form anchored to the base note as it was written', () => {
        expect(reading({ type: 'setChordText', chordText: '0, 400, 700' }).yourChordRepresentation)
            .toBe('(0 400 700)@C4');
        expect(reading({ type: 'setChordText', chordText: '4:5:6' }).yourChordRepresentation)
            .toBe('4:5:6@C4');
    });

    it('withholds a written form while the field holds no chord that reads', () => {
        expect(reading({ type: 'setChordText', chordText: '' }).yourChordRepresentation).toBeNull();
        expect(reading({ type: 'setChordText', chordText: 'nonsense' }).yourChordRepresentation)
            .toBeNull();
    });
});

describe('the chords the strip lists', () => {
    const YOUR_TRIAD = '(0 386.31 701.96)@C4';
    const written = (fit: ChordsThatFit) => fit.entries.map((entry) => entry.representation);

    it('gives the chord in the field the first entry, behind no pin', () => {
        const fit = reading(justTriad);

        expect(written(fit)).toEqual([YOUR_TRIAD]);
        expect(fit.entries[0].held).toEqual({
            inTheField: true,
            soundedOnArrival: false,
            nowSounding: false,
        });
        expect(fit.entries[0].pinSlot).toBe(-1);
        expect(takesALane(fit.entries[0])).toBe(false);
    });

    it('keeps that one entry first, on its colour, once the field chord is pinned', () => {
        const fit = reading(justTriad, { type: 'togglePinned', chord: MAJOR_TRIAD }, {
            type: 'togglePinned',
            chord: YOUR_TRIAD,
        });

        expect(written(fit)).toEqual([YOUR_TRIAD, MAJOR_TRIAD]);
        expect(fit.entries[0].pinSlot).toBe(1);
        expect(fit.entries[0].held.inTheField).toBe(true);
        expect(takesALane(fit.entries[0])).toBe(true);
    });

    it('lists the chord the tab sounds after the pins, and draws it', () => {
        const fit = reading(
            justTriad,
            { type: 'togglePinned', chord: '4:5:6@440Hz' },
            { type: 'setLastPlayed', chord: MAJOR_TRIAD },
        );

        expect(written(fit)).toEqual([YOUR_TRIAD, '4:5:6@440Hz', MAJOR_TRIAD]);
        expect(fit.entries[2].held.soundedOnArrival).toBe(true);
        expect(fit.entries[2].pinSlot).toBe(-1);
        expect(takesALane(fit.entries[2])).toBe(true);
    });

    it('gives a pinned chord the tab sounds one entry, in pin order', () => {
        const fit = reading(
            justTriad,
            { type: 'togglePinned', chord: MAJOR_TRIAD },
            { type: 'setLastPlayed', chord: MAJOR_TRIAD },
        );

        expect(written(fit)).toEqual([YOUR_TRIAD, MAJOR_TRIAD]);
        expect(fit.entries[1].pinSlot).toBe(0);
        expect(fit.entries[1].held.soundedOnArrival).toBe(true);
    });

    it('gives the field chord and the chord the tab sounds one entry where they are one chord', () => {
        const fit = reading(justTriad, { type: 'setLastPlayed', chord: '(0 386.31 701.96)@C4' });

        expect(written(fit)).toEqual([YOUR_TRIAD]);
        expect(fit.entries[0].held).toEqual({
            inTheField: true,
            soundedOnArrival: true,
            nowSounding: false,
        });
    });

    it('takes the chord field itself as the arrival slot pointing at the first entry', () => {
        const fit = reading(justTriad, { type: 'setLastPlayed', chord: 'your chord' });

        expect(written(fit)).toEqual([YOUR_TRIAD]);
        expect(fit.entries[0].held.soundedOnArrival).toBe(true);
    });

    it('lists a chord of its own while it sounds, and draws no row for it', () => {
        const fit = readingWhileSounding(MAJOR_TRIAD, justTriad);

        expect(written(fit)).toEqual([YOUR_TRIAD, MAJOR_TRIAD]);
        expect(fit.entries[1].held).toEqual({
            inTheField: false,
            soundedOnArrival: false,
            nowSounding: true,
        });
        expect(takesALane(fit.entries[1])).toBe(false);
    });

    it('says a pinned chord is sounding on its own entry rather than adding another', () => {
        const fit = readingWhileSounding(MAJOR_TRIAD, justTriad, {
            type: 'togglePinned',
            chord: '(1/1 5/4 3/2)@C4',
        });

        expect(fit.entries).toHaveLength(2);
        expect(fit.entries[1].held.nowSounding).toBe(true);
        expect(fit.entries[1].pinSlot).toBe(0);
    });

    it('lists nothing for a sound whose written form cannot be worked out', () => {
        const fit = readingWhileSounding(CHORD_WITH_NO_WRITTEN_FORM, justTriad);

        expect(written(fit)).toEqual([YOUR_TRIAD]);
        expect(fit.entries[0].held.nowSounding).toBe(false);
    });

    it('lists nothing for a sound the chord field itself holds', () => {
        const fit = readingWhileSounding('your chord', justTriad);

        expect(written(fit)).toEqual([YOUR_TRIAD]);
        expect(fit.entries[0].held.nowSounding).toBe(true);
    });

    it('refuses a press on an unpinned chord while the plot holds every colour', () => {
        const filled = ['4:5:6@300Hz', '4:5:6@310Hz', '4:5:6@320Hz', '4:5:6@330Hz', '4:5:6@340Hz', '4:5:6@350Hz']
            .map((chord): Action => ({ type: 'togglePinned', chord }));
        const fit = reading(justTriad, ...filled);

        expect(fit.entries[0].pinRefused).toBe('plotFull');
        expect(fit.entries.slice(1).every((entry) => entry.pinRefused === null)).toBe(true);
    });
});

describe('putting the chord in the field on the plot', () => {
    it('offers to pin it while nothing on the plot names its pitches', () => {
        const { pinningTheFieldsChord } = reading({ type: 'setChordText', chordText: '0, 400, 700' });
        expect(pinningTheFieldsChord).toEqual({ state: 'pin', chord: '(0 400 700)@C4' });
    });

    it('offers to take the pin away while one names its pitches, however it is written', () => {
        const { pinningTheFieldsChord } = reading(
            { type: 'setChordText', chordText: '4:5:6' },
            { type: 'togglePinned', chord: '(1/1 5/4 3/2)@C4' },
        );
        expect(pinningTheFieldsChord).toEqual({ state: 'unpin', chord: '4:5:6@C4' });
    });

    it('offers neither while the field holds no chord that reads', () => {
        expect(reading({ type: 'setChordText', chordText: '' }).pinningTheFieldsChord).toEqual({
            state: 'noChord',
        });
    });

    it('offers neither while the plot holds as many chords as it has colours for', () => {
        const filled = [
            '4:5:6@C4',
            '4:5:6@300Hz',
            '4:5:6@310Hz',
            '4:5:6@320Hz',
            '4:5:6@330Hz',
            '4:5:6@340Hz',
        ].map((chord): Action => ({ type: 'togglePinned', chord }));

        const { pinningTheFieldsChord } = reading(
            { type: 'setChordText', chordText: '0, 400, 700' },
            ...filled,
        );
        expect(pinningTheFieldsChord).toEqual({ state: 'plotFull' });
    });
});

describe('holding the answers on one note of your chord', () => {
    const held = (chordText: string, anchorNote: number | null) =>
        reading(
            { type: 'setChordText', chordText },
            { type: 'setAnchorNote', anchorNote },
            { type: 'setLowestNumberLimit', lowestNumberLimit: 6 },
        );

    it('writes every ratio chord on the note it stands on, that note leading', () => {
        const { rows, scaleChordCount } = held('0, 400, 700', 2);
        const ratioChords = rows.slice(scaleChordCount).map(chordOf);

        expect(ratioChords).toContain('6:4:5@((700)@C4)');
        expect(ratioChords.every((written) => written.endsWith('@((700)@C4)'))).toBe(true);
    });

    it('leaves the chords played on the scale where they are, held on no note', () => {
        const { rows, scaleChordCount } = held('0, 400, 700', 2);
        expect(scaleChordCount).toBe(1);
        expect(chordOf(rows[0])).toBe('12(0 4 7)@C4');
    });

    it('reads the deviation of that note as nothing at all', () => {
        const { rows, scaleChordCount } = held('0, 400, 700', 0);
        const majorTriad = rows
            .slice(scaleChordCount)
            .find((row) => wholeNumbersOf(row) === '4:5:6')!;

        expect(majorTriad.deviation.lowest).toBeCloseTo(-13.69, 2);
        expect(majorTriad.deviation.highest).toBeCloseTo(1.96, 2);
    });

    it('slides again once the chord has no note where one was named', () => {
        const shortened = reading(
            { type: 'setChordText', chordText: '0, 400, 700' },
            { type: 'setAnchorNote', anchorNote: 2 },
            { type: 'setChordText', chordText: '0, 400' },
            { type: 'setLowestNumberLimit', lowestNumberLimit: 6 },
        );

        expect(shortened.heldOn).toEqual({ place: null, note: null });
        expect(shortened.rows.every((row) => !chordOf(row).includes('@(')))
            .toBe(true);
    });

    it('slides again once no note is named, and misses the same either side', () => {
        const { rows, scaleChordCount } = held('0, 400, 700', null);
        const majorTriad = rows
            .slice(scaleChordCount)
            .find((row) => wholeNumbersOf(row) === '4:5:6')!;

        expect(majorTriad.deviation.lowest).toBeCloseTo(-7.82, 2);
        expect(majorTriad.deviation.highest).toBeCloseTo(7.82, 2);
    });
});

describe('a chord bent by the tab', () => {
    const bentBy = (bendCents: number): Action => ({ type: 'setBendCents', bendCents });
    const inCents: Action = { type: 'setChordText', chordText: '0, 400, 700' };
    const byName: Action = { type: 'setChordText', chordText: 'C4, E4, G4' };

    /** Where C4 sounds, which is the base note every one of these pages counts from. */
    const C4 = 261.6255653005986;

    /** How far apart two runs of frequencies stand, in cents, note by note. */
    const centsApart = (moved: number[], from: number[]) =>
        moved.map((hz, note) => Math.round(1200 * Math.log2(hz / from[note]) * 1e6) / 1e6);

    it('moves every note by the bend once its own pitch has been worked out', () => {
        const unbent = reading(inCents);
        const bent = reading(inCents, bentBy(7));

        expect(bent.noteCents).toEqual([7, 407, 707]);
        expect(bent.yourFrequencies[0]).toBeCloseTo(C4 * 2 ** (7 / 1200), 6);
        expect(centsApart(bent.yourFrequencies, unbent.yourFrequencies)).toEqual([7, 7, 7]);
        expect(bent.reference.hz).toBe(unbent.reference.hz);
    });

    it('moves a chord of note names exactly as it moves a chord of cent values', () => {
        const unbent = reading(byName);
        const bent = reading(byName, bentBy(-10));

        expect(centsApart(bent.yourFrequencies, unbent.yourFrequencies)).toEqual([-10, -10, -10]);
        expect(bent.yourFrequencies[0]).toBeCloseTo(C4 * 2 ** (-10 / 1200), 6);
    });

    it('leaves the base note where it stands, so the chord is bent against it', () => {
        const bent = reading(inCents, bentBy(7));

        expect(bent.reference.hz).toBeCloseTo(261.6256, 4);
        expect(bent.yourNotes[0].written.display).toBe('C4+7');
    });

    it('finds the same chords missing by the same amounts, each at a pitch moved by the bend', () => {
        const unbent = reading(inCents);
        const bent = reading(inCents, bentBy(7));
        const ratioRows = ({ rows }: ChordsThatFit) => rows.filter((row) => !row.playedOnTheScale);

        expect(ratioRows(bent).map(wholeNumbersOf)).toEqual(ratioRows(unbent).map(wholeNumbersOf));
        for (const [index, row] of ratioRows(bent).entries()) {
            const was = ratioRows(unbent)[index].deviation;
            expect(row.deviation.lowest).toBeCloseTo(was.lowest, 4);
            expect(row.deviation.highest).toBeCloseTo(was.highest, 4);
        }
        for (const [index, row] of ratioRows(bent).entries()) {
            for (const moved of centsApart(
                row.chord.frequencies,
                ratioRows(unbent)[index].chord.frequencies,
            )) {
                expect(moved).toBeCloseTo(7, 4);
            }
        }
    });

    it('may take other steps of the scale, the scale standing still while the chord moves', () => {
        const onNineteen: Action[] = [
            { type: 'setChordText', chordText: '0, 410, 700' },
            { type: 'setDivisions', divisions: 19 },
        ];

        expect(chordOf(reading(...onNineteen).rows[0])).toBe('19(0 6 11)@C4');
        expect(chordOf(reading(...onNineteen, bentBy(10)).rows[0])).toBe('19(0 7 11)@C4');
    });

    it('leaves everything as it stands while the chord is unbent', () => {
        const unbent = reading(inCents);
        const atNone = reading(inCents, bentBy(0));

        expect(atNone.noteCents).toEqual(unbent.noteCents);
        expect(atNone.rows.map(chordOf)).toEqual(unbent.rows.map(chordOf));
        expect(atNone.yourChordRepresentation).toBe(unbent.yourChordRepresentation);
    });

    it('never rewrites what the chord in the field is written as', () => {
        expect(reading(inCents, bentBy(7)).yourChordRepresentation).toBe('(0 400 700)@C4');
    });
});

describe('the concert pitch the reader sets', () => {
    const at432: Action = { type: 'setConcertPitch', hz: 432 };
    const onC4: Action = { type: 'setReferenceText', referenceText: 'C4' };

    it('finds the same chords missing by the same amounts, whatever it stands at', () => {
        const standard = reading(onC4, justTriad);
        const baroque = reading(onC4, justTriad, at432);

        expect(baroque.rows.map(chordOf)).toEqual(standard.rows.map(chordOf));
        baroque.rows.forEach((row, at) => {
            expect(worstMiss(row)).toBeCloseTo(worstMiss(standard.rows[at]), 9);
        });
    });

    it('sounds the chord 31.77 cents lower where A4 stands at 432 Hz', () => {
        const standard = reading(onC4, justTriad);
        const baroque = reading(onC4, justTriad, at432);

        baroque.yourFrequencies.forEach((hz, note) => {
            expect(1200 * Math.log2(standard.yourFrequencies[note] / hz)).toBeCloseTo(31.77, 2);
        });
    });

    it('leaves a chord written in hertz sounding where it says it does', () => {
        const written: Action = { type: 'setChordText', chordText: '4:5:6@440Hz' };
        const standard = reading(onC4, written);
        const baroque = reading(onC4, written, at432);

        baroque.yourFrequencies.forEach((hz, note) => {
            expect(hz).toBeCloseTo(standard.yourFrequencies[note], 9);
        });
    });
});
