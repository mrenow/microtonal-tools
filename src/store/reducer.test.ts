import { describe, expect, it } from 'vitest';
import { DEFAULT_NOTE_VOLUME } from '../lib/chordPlayer';
import { findChordRatios } from '../lib/findChordRatios';
import { centsOfNotes, parseChordInput as parseChordInputAgainst } from '../lib/parseChordInput';
import { readFixedNoteExpression as readFixedNoteExpressionAgainst } from '../lib/noteExpression';
import { MAX_PINNED } from '../lib/seriesColors';
import { activeTabOf, enteredChordOf, initialState } from './reducer';
import { MAJOR_TRIAD, apply } from './statesUnderTest';
import type { Action, AppState } from './rememberedState';
import type { FieldReading } from '../lib/parseChordInput';

/** What the note name A4 stands at while these tests read and write note names. */
const CONCERT_PITCH_HZ = 440;

const parseChordInput = (text: string, referenceHz: number | null, reading?: FieldReading) =>
    parseChordInputAgainst(text, referenceHz, CONCERT_PITCH_HZ, reading);
const readFixedNoteExpression = (text: string) =>
    readFixedNoteExpressionAgainst(text, CONCERT_PITCH_HZ);


const withTabs = (count: number): AppState =>
    apply(initialState(), ...Array.from({ length: count - 1 }, () => ({ type: 'addTab' }) as Action));

const names = (state: AppState) => state.tabs.map((tab) => tab.id);
const chordsOf = (state: AppState) => activeTabOf(state).enteredChords.map((entry) => entry.chordText);
const activeIndex = (state: AppState) =>
    state.tabs.findIndex((tab) => tab.id === state.activeTabId);

/** A tab worked on in every way one can be, so that a twin of it has everything to carry. */
const workedInEveryWay = (): AppState =>
    apply(
        initialState(),
        { type: 'setChordText', chordText: '0, 386, 702' },
        { type: 'setLowestNumberLimit', lowestNumberLimit: 96 },
        { type: 'setLimitAtMost', limitAtMost: 13 },
        { type: 'setRatioSearchText', ratioSearchText: '3:4, 6:5' },
        { type: 'setToleranceCents', toleranceCents: 11 },
        { type: 'setAnchorNote', anchorNote: 2 },
        { type: 'setDivisions', divisions: 19 },
        { type: 'setReferenceText', referenceText: 'A4' },
        { type: 'setBeats', beats: '2' },
        { type: 'setNoteVolume', note: 1, volume: 0.8 },
        { type: 'setChordVolume', chordVolume: 0.7 },
        { type: 'setBendCents', bendCents: -3.5 },
        { type: 'setEnding', ending: 'stop' },
        { type: 'togglePinned', chord: MAJOR_TRIAD },
        { type: 'setLastPlayed', chord: MAJOR_TRIAD },
        { type: 'setTabColor', colorSlot: 2 },
        { type: 'setTabName', name: 'verse' },
    );

describe("how a tab's chord ends when another chord follows it", () => {
    it('opens every tab gliding out', () => {
        expect(activeTabOf(initialState()).ending).toBe('glide out');
        expect(activeTabOf(apply(initialState(), { type: 'addTab' })).ending).toBe('glide out');
    });

    it('is set to stopping and back again on the tab in front', () => {
        const struck = apply(initialState(), { type: 'setEnding', ending: 'stop' });
        expect(activeTabOf(struck).ending).toBe('stop');
        expect(
            activeTabOf(apply(struck, { type: 'setEnding', ending: 'glide out' })).ending,
        ).toBe('glide out');
    });

    it('is set to staccato on the tab in front', () => {
        expect(
            activeTabOf(apply(initialState(), { type: 'setEnding', ending: 'staccato' })).ending,
        ).toBe('staccato');
    });

    it('is carried into a twin, as everything else the tab holds is', () => {
        const worked = workedInEveryWay();
        expect(activeTabOf(apply(worked, { type: 'addTab' })).ending).toBe('stop');
    });
});

describe('the note the answers stand on', () => {
    it('opens every tab on the first note of its chord', () => {
        expect(activeTabOf(initialState()).anchorNote).toBe(0);
        expect(
            activeTabOf(apply(initialState(), { type: 'addTab' })).anchorNote,
        ).toBe(0);
    });

    it('is carried into a twin, as the other search settings are', () => {
        const worked = workedInEveryWay();
        expect(activeTabOf(apply(worked, { type: 'addTab' })).anchorNote).toBe(2);
    });

    it('is named by its place in the chord, or by no note at all', () => {
        const held = apply(initialState(), { type: 'setAnchorNote', anchorNote: 1 });
        expect(activeTabOf(held).anchorNote).toBe(1);
        expect(
            activeTabOf(apply(held, { type: 'setAnchorNote', anchorNote: null })).anchorNote,
        ).toBeNull();
    });
});

describe('the highest limit the answers may have', () => {
    it('opens every tab with no limit at all', () => {
        expect(activeTabOf(initialState()).limitAtMost).toBeNull();
        expect(activeTabOf(apply(initialState(), { type: 'addTab' })).limitAtMost).toBeNull();
    });

    it('is set and cleared again, each being a change of its own', () => {
        const bounded = apply(initialState(), { type: 'setLimitAtMost', limitAtMost: 7 });
        expect(activeTabOf(bounded).limitAtMost).toBe(7);

        const cleared = apply(bounded, { type: 'setLimitAtMost', limitAtMost: null });
        expect(activeTabOf(cleared).limitAtMost).toBeNull();
        expect(cleared).not.toBe(bounded);
    });

    it('is carried into a twin, as the other search settings are', () => {
        const worked = workedInEveryWay();
        expect(activeTabOf(apply(worked, { type: 'addTab' })).limitAtMost).toBe(13);
    });
});

describe('the ratios the answers must hold', () => {
    it('opens every tab with the box empty', () => {
        expect(activeTabOf(initialState()).ratioSearchText).toBe('');
        expect(activeTabOf(apply(initialState(), { type: 'addTab' })).ratioSearchText).toBe('');
    });

    it('is set and emptied again, each being a change of its own', () => {
        const searching = apply(initialState(), {
            type: 'setRatioSearchText',
            ratioSearchText: '3:4, 6:5',
        });
        expect(activeTabOf(searching).ratioSearchText).toBe('3:4, 6:5');

        const emptied = apply(searching, { type: 'setRatioSearchText', ratioSearchText: '' });
        expect(activeTabOf(emptied).ratioSearchText).toBe('');
        expect(emptied).not.toBe(searching);
    });

    it('keeps text naming no ratio exactly as it was typed', () => {
        const typed = apply(initialState(), { type: 'setRatioSearchText', ratioSearchText: '3:4, x' });
        expect(activeTabOf(typed).ratioSearchText).toBe('3:4, x');
    });

    it('is carried into a twin, as the other search settings are', () => {
        const worked = workedInEveryWay();
        expect(activeTabOf(apply(worked, { type: 'addTab' })).ratioSearchText).toBe('3:4, 6:5');
    });
});

describe('putting a chord back in the fields', () => {
    it('writes the chord field alone where no pitch was lifted out of it', () => {
        const put = apply(initialState(), {
            type: 'putChordInFields',
            chordText: '4:5:6',
            referenceText: null,
        });
        expect(activeTabOf(put).chordText).toBe('4:5:6');
        expect(activeTabOf(put).referenceText).toBe('C4');
    });

    it('writes both fields at once where the pitch goes into the base note field', () => {
        const put = apply(initialState(), {
            type: 'putChordInFields',
            chordText: '6:4:5',
            referenceText: '(700)@C4',
        });
        expect(activeTabOf(put).chordText).toBe('6:4:5');
        expect(activeTabOf(put).referenceText).toBe('(700)@C4');
    });

    it('takes the bend back to none, the pitch written carrying it', () => {
        const bent = apply(initialState(), { type: 'setBendCents', bendCents: 7 });
        const put = apply(bent, {
            type: 'putChordInFields',
            chordText: '4:5:6@263.2798Hz',
            referenceText: null,
        });
        expect(activeTabOf(put).bendCents).toBe(0);
    });

    it('clears a chord standing half typed, as keeping one in the field does', () => {
        const typing = apply(initialState(), {
            type: 'typeInField',
            field: 'chord',
            text: '0, 40',
        });
        const put = apply(typing, {
            type: 'putChordInFields',
            chordText: '4:5:6',
            referenceText: null,
        });
        expect(put.draft).toBeNull();
    });

    it('joins the record of the tab, the chord being one the reader settled on', () => {
        const put = apply(initialState(), {
            type: 'putChordInFields',
            chordText: '6:4:5',
            referenceText: '(700)@C4',
        });
        // The pitch beside the chord joins the record in the one written form, as the chord does.
        expect(activeTabOf(put).enteredChords.at(-1)).toEqual({
            chordText: '6:4:5',
            referenceText: '700@C4',
        });
    });
});

describe('tabs', () => {
    it('starts with one tab in front', () => {
        const state = initialState();
        expect(state.tabs).toHaveLength(1);
        expect(activeTabOf(state)).toBe(state.tabs[0]);
    });

    it('adds a tab just after the one it was added from and moves to it', () => {
        const start = initialState();
        const state = apply(start, { type: 'addTab' });
        expect(state.tabs).toHaveLength(2);
        expect(activeIndex(state)).toBe(1);
        expect(state.tabs[0].id).toBe(start.tabs[0].id);
    });

    it('adds a tab beside the one in front rather than at the end', () => {
        const three = withTabs(3);
        const order = names(three);
        const state = apply(three, { type: 'selectTab', id: order[0] }, { type: 'addTab' });

        expect(activeIndex(state)).toBe(1);
        expect(names(state).slice(2)).toEqual([order[1], order[2]]);
    });

    it('adds a tab at the end when the end is asked for', () => {
        const three = withTabs(3);
        const order = names(three);
        const state = apply(
            three,
            { type: 'selectTab', id: order[0] },
            { type: 'addTab', where: 'end' },
        );

        expect(activeIndex(state)).toBe(3);
        expect(names(state).slice(0, 3)).toEqual(order);
    });

    it('opens a new tab as a twin of the tab in front', () => {
        const worked = workedInEveryWay();
        const source = activeTabOf(worked);
        const twin = activeTabOf(apply(worked, { type: 'addTab' }));

        expect(twin.id).not.toBe(source.id);
        expect({
            ...twin,
            id: source.id,
            name: source.name,
            enteredChords: source.enteredChords,
        }).toEqual(source);
    });

    it('gives a twin no name of its own, so the chord in it names it', () => {
        const worked = workedInEveryWay();
        expect(activeTabOf(worked).name).toBe('verse');
        expect(activeTabOf(apply(worked, { type: 'addTab' })).name).toBeNull();
    });

    it('starts a twin on an empty record, which fills from the chord next settled on in it', () => {
        const worked = workedInEveryWay();
        const added = apply(worked, { type: 'addTab' });
        expect(activeTabOf(added).enteredChords).toEqual([]);

        const typed = apply(added, { type: 'setChordText', chordText: '0, 700' });
        expect(activeTabOf(typed).enteredChords).toEqual([
            { chordText: '0 700', referenceText: 'A4' },
        ]);
        expect(typed.tabs[0].enteredChords.at(-1)).toEqual({
            chordText: '0 386 702',
            referenceText: 'A4',
        });
    });

    it('leaves the tab a twin came from untouched by everything done to the twin', () => {
        const worked = workedInEveryWay();
        const source = activeTabOf(worked);
        const edited = apply(
            worked,
            { type: 'addTab' },
            { type: 'setChordText', chordText: '0, 700' },
            { type: 'togglePinned', chord: MAJOR_TRIAD },
            { type: 'setTabName', name: 'chorus' },
            { type: 'setTabColor', colorSlot: 5 },
        );

        expect(edited.tabs[0]).toEqual(source);
    });

    it('asks the chord field for the caret on opening a tab, and lets it go once taken', () => {
        const added = apply(initialState(), { type: 'addTab' });
        expect(added.openedTabId).toBe(added.activeTabId);
        expect(apply(added, { type: 'takeOpenedFocus' }).openedTabId).toBeNull();
    });

    it('asks for the caret nowhere on a first visit', () => {
        expect(initialState().openedTabId).toBeNull();
    });

    it('opens the first tab of a first visit on an example chord', () => {
        expect(activeTabOf(initialState()).chordText).toBe('0, 435, 702, 1137');
    });

    it('opens a first visit, and a tab added to it, at a lowest number limit of 24', () => {
        expect(activeTabOf(initialState()).lowestNumberLimit).toBe(24);
        expect(activeTabOf(apply(initialState(), { type: 'addTab' })).lowestNumberLimit).toBe(24);
    });

    it('opens on a chord the search answers under the settings that come with it', () => {
        const tab = activeTabOf(initialState());
        const reference = readFixedNoteExpression(tab.referenceText);
        const parsed = parseChordInput(tab.chordText, reference.hz);
        expect(parsed.notes).not.toBeNull();

        const { candidates } = findChordRatios(centsOfNotes(parsed.notes ?? []), {
            lowestNumberLimit: tab.lowestNumberLimit,
            limitAtMost: tab.limitAtMost,
            heldRatios: null,
            toleranceCents: tab.toleranceCents,
            referenceHz: reference.hz ?? 0,
            resultCount: 5,
            rankBy: 'deviation',
            anchorNote: tab.anchorNote,
        });

        expect(candidates[0].integers.join(':')).toBe('14:18:21:27');
        for (const off of candidates[0].residualsCents) expect(Math.abs(off)).toBeLessThan(0.1);
    });

    it('gives a run of tabs opened one from the next the colour they all came from', () => {
        const state = withTabs(4);
        expect(state.tabs.map((tab) => tab.colorSlot)).toEqual([0, 0, 0, 0]);
    });

    it('takes a colour chosen by hand into every tab opened from that one afterwards', () => {
        const chosen = apply(initialState(), { type: 'setTabColor', colorSlot: 3 });
        const run = apply(chosen, { type: 'addTab' }, { type: 'addTab' });
        expect(run.tabs.map((tab) => tab.colorSlot)).toEqual([3, 3, 3]);
    });

    it('keeps the edits made in one tab out of the others', () => {
        const two = withTabs(2);
        const state = apply(
            two,
            { type: 'setChordText', chordText: 'second' },
            { type: 'selectTab', id: two.tabs[0].id },
            { type: 'setChordText', chordText: 'first' },
        );
        expect(state.tabs[0].chordText).toBe('first');
        expect(state.tabs[1].chordText).toBe('second');
    });

    it('steps forward and back, looping at both ends', () => {
        let state = withTabs(3);
        expect(activeIndex(state)).toBe(2);

        state = apply(state, { type: 'stepTab', by: 1 });
        expect(activeIndex(state)).toBe(0);

        state = apply(state, { type: 'stepTab', by: -1 });
        expect(activeIndex(state)).toBe(2);
    });

    it('reorders tabs by moving the one in front', () => {
        const start = withTabs(3);
        const order = names(start);

        const moved = apply(start, { type: 'moveActiveTab', by: -1 });
        expect(names(moved)).toEqual([order[0], order[2], order[1]]);
        // The moved tab stays in front.
        expect(moved.activeTabId).toBe(order[2]);
    });

    it('wraps a tab moved past either end round to the other', () => {
        const start = withTabs(3);
        const order = names(start);
        expect(names(apply(start, { type: 'moveActiveTab', by: 1 }))).toEqual([
            order[2],
            order[0],
            order[1],
        ]);
    });

    it('reorders a tab dropped onto another position', () => {
        const start = withTabs(3);
        const order = names(start);
        expect(names(apply(start, { type: 'moveTab', id: order[0], toIndex: 2 }))).toEqual([
            order[1],
            order[2],
            order[0],
        ]);
    });

    it('closes the tab in front and puts a neighbour there', () => {
        const start = withTabs(3);
        const order = names(start);
        const closed = apply(start, { type: 'closeActiveTab' });
        expect(names(closed)).toEqual([order[0], order[1]]);
        expect(closed.activeTabId).toBe(order[1]);
    });

    it('keeps the last tab open', () => {
        const state = initialState();
        expect(apply(state, { type: 'closeActiveTab' })).toBe(state);
    });
});

describe('the record of chords entered', () => {
    /** A page whose field has settled on each of these chords in turn. */
    const entering = (...chords: string[]) =>
        apply(
            initialState(),
            ...chords.map((chordText) => ({ type: 'setChordText', chordText }) as Action),
        );

    /** The chords entered after the example a first visit opens on. */
    const entered = (state: AppState) => chordsOf(state).slice(1);

    it('keeps entries oldest first', () => {
        const state = entering('0, 700', '0, 386, 702');
        expect(entered(state)).toEqual(['0 700', '0 386 702']);
    });

    it('records a chord the one way every chord is kept', () => {
        expect(entered(entering('0,   386 ,702'))).toEqual(['0 386 702']);
    });

    it('records nothing for a chord that will not read', () => {
        expect(entered(entering('not a chord'))).toEqual([]);
    });

    it('does not record the same chord twice running', () => {
        expect(entered(entering('0, 700', '0,700'))).toEqual(['0 700']);
    });

    it('moves a chord returned to after another to the newest end, adding no second copy', () => {
        expect(entered(entering('0, 700', '0, 400', '0, 700'))).toEqual(['0 400', '0 700']);
    });

    it('leaves the rest out, the record holding what was written as a chord of notes', () => {
        expect(entered(entering('0, 700', '', '   '))).toEqual(['0 700']);
    });

    it('drops the oldest entries past its limit', () => {
        const state = entering(...Array.from({ length: 50 }, (_unused, index) => `0, ${index + 1}`));
        const record = chordsOf(state);
        expect(record).toHaveLength(40);
        expect(record[0]).toBe('0 11');
        expect(record[39]).toBe('0 50');
    });
});

describe('pinned chords', () => {
    it('pins into the first free colour and unpins on a second toggle', () => {
        const pinned = apply(initialState(), { type: 'togglePinned', chord: MAJOR_TRIAD });
        expect(activeTabOf(pinned).pinnedChords[0]).toBe(MAJOR_TRIAD);

        const unpinned = apply(pinned, { type: 'togglePinned', chord: MAJOR_TRIAD });
        expect(activeTabOf(unpinned).pinnedChords[0]).toBeNull();
    });

    it('pins the rest into the first free colour and takes it off on a second toggle', () => {
        const pinned = apply(initialState(), { type: 'togglePinned', chord: '' });
        expect(activeTabOf(pinned).pinnedChords[0]).toBe('');

        const unpinned = apply(pinned, { type: 'togglePinned', chord: '' });
        expect(activeTabOf(unpinned).pinnedChords[0]).toBeNull();
    });

    it('holds the rest once, and leaves the colours behind it free', () => {
        const twice = apply(
            initialState(),
            { type: 'togglePinned', chord: '' },
            { type: 'togglePinned', chord: '   ' },
        );
        expect(activeTabOf(twice).pinnedChords[0]).toBeNull();

        const beside = apply(
            initialState(),
            { type: 'togglePinned', chord: '' },
            { type: 'togglePinned', chord: MAJOR_TRIAD },
        );
        expect(activeTabOf(beside).pinnedChords[0]).toBe('');
        expect(activeTabOf(beside).pinnedChords[1]).toBe(MAJOR_TRIAD);
    });

    it('holds the same chord once, however it was written', () => {
        const twice = apply(
            initialState(),
            { type: 'togglePinned', chord: '19(0 6 11)@261.625565Hz' },
            { type: 'togglePinned', chord: '19(0, 6, 11)@261.625565Hz' },
        );
        expect(activeTabOf(twice).pinnedChords.filter((chord) => chord !== null)).toHaveLength(0);
    });

    it('takes off the pin naming the same pitches, however differently it is written', () => {
        const twice = apply(
            initialState(),
            { type: 'togglePinned', chord: '4:5:6@C4' },
            { type: 'togglePinned', chord: '(1/1 5/4 3/2)@C4' },
        );
        expect(activeTabOf(twice).pinnedChords.filter((chord) => chord !== null)).toHaveLength(0);
    });

    it('pins the chord in the field as it is written out in full', () => {
        const pinned = apply(
            initialState(),
            { type: 'setChordText', chordText: '0, 400, 700' },
            { type: 'togglePinned', chord: '(0 400 700)@C4' },
        );
        expect(activeTabOf(pinned).pinnedChords[0]).toBe('(0 400 700)@C4');
    });

    it('pins the chord the tab sounds without touching what it sounds', () => {
        const pinned = apply(
            initialState(),
            { type: 'setLastPlayed', chord: MAJOR_TRIAD },
            { type: 'togglePinned', chord: MAJOR_TRIAD },
        );
        expect(activeTabOf(pinned).pinnedChords[0]).toBe(MAJOR_TRIAD);
        expect(activeTabOf(pinned).lastPlayed).toBe(MAJOR_TRIAD);
    });

    it('leaves the tab sounding that chord when its pin is taken away again', () => {
        const unpinned = apply(
            initialState(),
            { type: 'setLastPlayed', chord: MAJOR_TRIAD },
            { type: 'togglePinned', chord: MAJOR_TRIAD },
            { type: 'togglePinned', chord: MAJOR_TRIAD },
        );
        expect(activeTabOf(unpinned).pinnedChords[0]).toBeNull();
        expect(activeTabOf(unpinned).lastPlayed).toBe(MAJOR_TRIAD);
    });

    it('holds the same whole numbers at another pitch as a second chord', () => {
        const both = apply(
            initialState(),
            { type: 'togglePinned', chord: MAJOR_TRIAD },
            { type: 'togglePinned', chord: '4:5:6@262.217374Hz' },
        );
        expect(activeTabOf(both).pinnedChords.slice(0, 2)).toEqual([
            MAJOR_TRIAD,
            '4:5:6@262.217374Hz',
        ]);
    });

    it('leaves the remaining colours alone when one chord is unpinned', () => {
        const state = apply(
            initialState(),
            { type: 'togglePinned', chord: 'a' },
            { type: 'togglePinned', chord: 'b' },
            { type: 'togglePinned', chord: 'a' },
        );
        expect(activeTabOf(state).pinnedChords[1]).toBe('b');
    });

    it('refuses a chord past the chords the plot holds', () => {
        const full = apply(
            initialState(),
            ...Array.from(
                { length: MAX_PINNED },
                (_, index) => ({ type: 'togglePinned', chord: `chord ${index}` }) as Action,
            ),
        );
        const refused = apply(full, { type: 'togglePinned', chord: 'one too many' });
        expect(activeTabOf(refused).pinnedChords).not.toContain('one too many');
    });

    it('keeps a pinned chord the search settings no longer reach', () => {
        const state = apply(
            initialState(),
            { type: 'setChordText', chordText: '0, 386, 702' },
            { type: 'togglePinned', chord: MAJOR_TRIAD },
            { type: 'setLowestNumberLimit', lowestNumberLimit: 4 },
            { type: 'setLimitAtMost', limitAtMost: 2 },
            { type: 'setRatioSearchText', ratioSearchText: '51:52:53' },
            { type: 'setToleranceCents', toleranceCents: 0 },
        );
        expect(activeTabOf(state).pinnedChords[0]).toBe(MAJOR_TRIAD);
    });

    it('keeps every pinned chord through anything typed into the fields', () => {
        const pinned = apply(
            initialState(),
            { type: 'setChordText', chordText: '0, 386, 702' },
            { type: 'togglePinned', chord: MAJOR_TRIAD },
            { type: 'togglePinned', chord: '19@261.625565Hz(0 6 11)' },
        );

        const edited = apply(
            pinned,
            // A chord of another count of notes, a retuning, an empty field, and another base note.
            { type: 'setChordText', chordText: '0, 386, 702, 1200' },
            { type: 'setChordText', chordText: '0, 400, 700' },
            { type: 'setChordText', chordText: '' },
            { type: 'setReferenceText', referenceText: 'A4' },
        );
        expect(activeTabOf(edited).pinnedChords.slice(0, 2)).toEqual([
            MAJOR_TRIAD,
            '19@261.625565Hz(0 6 11)',
        ]);
    });

    it('keeps every pinned chord when a chord is picked out of the chord history', () => {
        const pinned = apply(
            initialState(),
            { type: 'setChordText', chordText: '0, 386, 702' },
            { type: 'togglePinned', chord: MAJOR_TRIAD },
            { type: 'setChordText', chordText: '0, 700' },
        );
        const picked = apply(pinned, { type: 'pickEnteredChord', index: 1 });

        expect(activeTabOf(picked).chordText).toBe('0 386 702');
        expect(activeTabOf(picked).pinnedChords[0]).toBe(MAJOR_TRIAD);
    });
});

describe('the pitch a chord was written against', () => {
    it('is recorded beside the chord', () => {
        const state = apply(
            initialState(),
            { type: 'setReferenceText', referenceText: 'A4' },
            { type: 'setChordText', chordText: '4:5:6' },
        );
        expect(activeTabOf(state).enteredChords.at(-1)).toEqual({
            chordText: '4:5:6',
            referenceText: 'A4',
        });
    });

    it('records the same chord again once it is written against another pitch', () => {
        const state = apply(
            initialState(),
            { type: 'setChordText', chordText: '4:5:6' },
            { type: 'setReferenceText', referenceText: 'A4' },
        );
        expect(activeTabOf(state).enteredChords.slice(-2)).toEqual([
            { chordText: '4:5:6', referenceText: 'C4' },
            { chordText: '4:5:6', referenceText: 'A4' },
        ]);
    });

    it('comes back with the chord when one is picked out of the record', () => {
        const state = apply(
            initialState(),
            { type: 'setReferenceText', referenceText: 'G3' },
            { type: 'setChordText', chordText: '4:5:6' },
            { type: 'setChordText', chordText: '0, 700' },
            { type: 'pickEnteredChord', index: 2 },
        );
        expect(activeTabOf(state).chordText).toBe('4:5:6');
        expect(activeTabOf(state).referenceText).toBe('G3');
    });
});

describe('picking a chord out of the chord history', () => {
    const three = () =>
        apply(
            initialState(),
            { type: 'setChordText', chordText: '0, 700' },
            { type: 'setChordText', chordText: '0, 400' },
            { type: 'setChordText', chordText: '0, 500' },
        );

    it('puts that chord in the field', () => {
        const picked = apply(three(), { type: 'pickEnteredChord', index: 1 });
        expect(activeTabOf(picked).chordText).toBe('0 700');
    });

    it('moves an older entry to the newest end, adding none', () => {
        const before = chordsOf(three());
        const picked = apply(three(), { type: 'pickEnteredChord', index: 1 });
        expect(chordsOf(picked)).toEqual([...before.slice(0, 1), ...before.slice(2), before[1]]);
    });

    it('leaves the page as it stands on the newest entry, the fields already showing it', () => {
        const state = apply(three(), { type: 'setChordText', chordText: '0 500' });
        const picked = apply(state, {
            type: 'pickEnteredChord',
            index: activeTabOf(state).enteredChords.length - 1,
        });
        expect(picked).toBe(state);
    });

    it('leaves the fields showing the newest entry, which the control marks', () => {
        const picked = apply(three(), { type: 'pickEnteredChord', index: 1 });
        const tab = activeTabOf(picked);
        expect(tab.enteredChords.at(-1)).toEqual({
            chordText: tab.chordText,
            referenceText: tab.referenceText,
        });
    });

    it('stays put on an entry the chord history does not hold', () => {
        const state = three();
        expect(apply(state, { type: 'pickEnteredChord', index: 9 })).toBe(state);
        expect(apply(state, { type: 'pickEnteredChord', index: -1 })).toBe(state);
    });
});

describe('the chord history holding each chord-and-pitch once', () => {
    it('leaves the same chord written against another pitch where it stands', () => {
        const state = apply(
            initialState(),
            { type: 'setChordText', chordText: '4:5:6' },
            { type: 'setReferenceText', referenceText: 'A4' },
            { type: 'setReferenceText', referenceText: 'C4' },
        );
        expect(activeTabOf(state).enteredChords.slice(-2)).toEqual([
            { chordText: '4:5:6', referenceText: 'A4' },
            { chordText: '4:5:6', referenceText: 'C4' },
        ]);
    });

    it('files two chords that sound alike but were written differently as two entries', () => {
        const state = apply(
            initialState(),
            { type: 'setChordText', chordText: '4:5:6' },
            { type: 'setChordText', chordText: '1/1 5/4 3/2' },
        );
        expect(activeTabOf(state).enteredChords.slice(-2)).toEqual([
            { chordText: '4:5:6', referenceText: 'C4' },
            { chordText: '1/1 5/4 3/2', referenceText: 'C4' },
        ]);
    });

    it('files one chord against two spellings of one base note as two entries', () => {
        const state = apply(
            initialState(),
            { type: 'setChordText', chordText: '4:5:6' },
            { type: 'setReferenceText', referenceText: '261.625565' },
        );
        expect(activeTabOf(state).enteredChords.slice(-2)).toEqual([
            { chordText: '4:5:6', referenceText: 'C4' },
            { chordText: '4:5:6', referenceText: '261.625565' },
        ]);
    });

    it('keeps one entry for one chord typed with commas and then with spaces', () => {
        const state = apply(
            initialState(),
            { type: 'setChordText', chordText: '0, 400, 700' },
            { type: 'setChordText', chordText: '0 400 700' },
        );
        expect(activeTabOf(state).enteredChords.filter((entry) => entry.chordText === '0 400 700'))
            .toHaveLength(1);
    });

    it('loses none of its forty when a chord already in it is settled on again', () => {
        const filled = apply(
            initialState(),
            ...Array.from(
                { length: 45 },
                (_, index) => ({ type: 'setChordText', chordText: `0, ${100 + index}` }) as Action,
            ),
        );
        const before = chordsOf(filled);
        expect(before).toHaveLength(40);

        const again = apply(filled, { type: 'setChordText', chordText: before[0] });
        expect(chordsOf(again)).toEqual([...before.slice(1), before[0]]);
    });
});

describe('the chord a tab last sounded', () => {
    it('is remembered per tab', () => {
        const two = withTabs(2);
        const state = apply(
            two,
            { type: 'setLastPlayed', chord: '4:5:6' },
            { type: 'selectTab', id: two.tabs[0].id },
            { type: 'setLastPlayed', chord: 'your chord' },
        );
        expect(state.tabs[0].lastPlayed).toBe('your chord');
        expect(state.tabs[1].lastPlayed).toBe('4:5:6');
    });

    it('is empty on the first tab of a first visit', () => {
        expect(activeTabOf(initialState()).lastPlayed).toBeNull();
    });

    it('records the rest, as playing any chord is recorded', () => {
        const state = apply(
            initialState(),
            { type: 'setLastPlayed', chord: MAJOR_TRIAD },
            { type: 'setLastPlayed', chord: 'your chord' },
        );
        expect(activeTabOf(state).lastPlayed).toBe('your chord');
    });

    it('records a pinned rest, so a tab holding a chord is still silent on arrival', () => {
        const state = apply(
            initialState(),
            { type: 'togglePinned', chord: '' },
            { type: 'setLastPlayed', chord: '' },
        );
        expect(activeTabOf(state).lastPlayed).toBe('');
        expect(activeTabOf(state).chordText).not.toBe('');
    });

    it('is carried into a twin, so a twin sounds what the tab it came from sounded', () => {
        const sounded = apply(initialState(), { type: 'setLastPlayed', chord: MAJOR_TRIAD });
        expect(activeTabOf(apply(sounded, { type: 'addTab' })).lastPlayed).toBe(MAJOR_TRIAD);
    });
});

describe('how many ratio chords are shown', () => {
    it('opens at forty, and is the same in every tab', () => {
        const state = apply(withTabs(2), { type: 'setResultCount', resultCount: 120 });
        expect(initialState().resultCount).toBe(40);
        expect(state.resultCount).toBe(120);
        expect(apply(state, { type: 'stepTab', by: 1 }).resultCount).toBe(120);
    });

    it('keeps a count within the span the field offers', () => {
        expect(apply(initialState(), { type: 'setResultCount', resultCount: 0 }).resultCount).toBe(1);
        expect(apply(initialState(), { type: 'setResultCount', resultCount: 900 }).resultCount)
            .toBe(200);
    });
});

describe('the chords of the nearest semitones and quarter tones', () => {
    it('both head the table until the reader says otherwise, in every tab', () => {
        const state = apply(withTabs(2), {
            type: 'setListsTheNearestSemitoneChord',
            listsTheNearestSemitoneChord: false,
        });

        expect(initialState().listsTheNearestSemitoneChord).toBe(true);
        expect(initialState().listsTheNearestQuarterToneChord).toBe(true);
        expect(state.listsTheNearestSemitoneChord).toBe(false);
        expect(apply(state, { type: 'stepTab', by: 1 }).listsTheNearestSemitoneChord).toBe(false);
    });

    it('is asked for one at a time, each leaving the other where it stands', () => {
        const state = apply(initialState(), {
            type: 'setListsTheNearestQuarterToneChord',
            listsTheNearestQuarterToneChord: false,
        });

        expect(state.listsTheNearestQuarterToneChord).toBe(false);
        expect(state.listsTheNearestSemitoneChord).toBe(true);
    });
});

describe('how finely a tab divides its octave', () => {
    it('opens on no divisions at all, so no chord on a scale is offered', () => {
        expect(initialState().tabs[0].divisions).toBeNull();
    });

    it('opens a new tab on no divisions either', () => {
        expect(apply(initialState(), { type: 'addTab' }).tabs[1].divisions).toBeNull();
    });

    it('keeps twelve and twenty-four as readily as any other number', () => {
        for (const divisions of [12, 19, 24]) {
            expect(apply(initialState(), { type: 'setDivisions', divisions }).tabs[0].divisions)
                .toBe(divisions);
        }
    });

    it('offers no chord on a scale again once the box is emptied', () => {
        const state = apply(
            initialState(),
            { type: 'setDivisions', divisions: 19 },
            { type: 'setDivisions', divisions: null },
        );
        expect(state.tabs[0].divisions).toBeNull();
    });
});

describe('output settings', () => {
    it('opens a new project at an output volume that leaves room for a large chord', () => {
        expect(initialState().player.volume).toBe(0.45);
    });

    it('holds the player settings and the play-on-arrival setting for every tab', () => {
        const state = apply(
            withTabs(2),
            { type: 'setPlayOnTabChange', playOnTabChange: true },
            {
                type: 'setPlayerSettings',
                player: {
                    volume: 0.2,
                    sound: 'square',
                    glideMilliseconds: 0,
                    staccatoPercent: 50,
                },
            },
        );
        expect(state.playOnTabChange).toBe(true);
        expect(state.player.sound).toBe('square');
        expect(state.player.staccatoPercent).toBe(50);
    });

    it('leaves the sound following the chord field only once that is turned on', () => {
        expect(initialState().soundFollowsTheField).toBe(false);
        expect(
            apply(initialState(), { type: 'setSoundFollowsTheField', soundFollowsTheField: true })
                .soundFollowsTheField,
        ).toBe(true);
    });

    it('holds how much sound the circle plot draws', () => {
        expect(initialState().waveformWindowSeconds).toBe(0.1);
        expect(
            apply(initialState(), { type: 'setWaveformWindowSeconds', seconds: 0.25 })
                .waveformWindowSeconds,
        ).toBe(0.25);
    });

    it('keeps that stretch within what can be drawn', () => {
        expect(
            apply(initialState(), { type: 'setWaveformWindowSeconds', seconds: 99 })
                .waveformWindowSeconds,
        ).toBe(0.5);
        expect(
            apply(initialState(), { type: 'setWaveformWindowSeconds', seconds: -1 })
                .waveformWindowSeconds,
        ).toBe(0.005);
    });
});

describe('picking out several tabs', () => {
    it('picks out only the tab put in front', () => {
        const three = withTabs(3);
        const order = names(three);
        const state = apply(three, { type: 'selectTab', id: order[0] });

        expect(state.selectedTabIds).toEqual([order[0]]);
    });

    it('widens onto another tab, putting it in front', () => {
        const three = withTabs(3);
        const order = names(three);
        const state = apply(
            three,
            { type: 'selectTab', id: order[0] },
            { type: 'selectTab', id: order[2], add: true },
        );

        expect(state.selectedTabIds).toEqual([order[0], order[2]]);
        expect(state.activeTabId).toBe(order[2]);
    });

    it('drops a tab already picked out, leaving the tab in front where it is', () => {
        const three = withTabs(3);
        const order = names(three);
        const state = apply(
            three,
            { type: 'selectTab', id: order[0] },
            { type: 'selectTab', id: order[1], add: true },
            { type: 'selectTab', id: order[0], add: true },
        );

        expect(state.selectedTabIds).toEqual([order[1]]);
        expect(state.activeTabId).toBe(order[1]);
    });

    it('picks out every tab in a run', () => {
        const four = withTabs(4);
        const order = names(four);
        const state = apply(
            four,
            { type: 'selectTab', id: order[3] },
            { type: 'selectTab', id: order[1], through: true },
        );

        expect(state.selectedTabIds).toEqual([order[1], order[2], order[3]]);
    });

    it('always holds the tab in front among those picked out', () => {
        const three = withTabs(3);
        const order = names(three);
        const state = apply(
            three,
            { type: 'selectTab', id: order[0] },
            { type: 'selectTab', id: order[1], add: true },
            { type: 'stepTab', by: 1 },
        );

        expect(state.selectedTabIds).toEqual([state.activeTabId]);
    });

    it('lets go of a tab that closes', () => {
        const three = withTabs(3);
        const order = names(three);
        const state = apply(
            three,
            { type: 'selectTab', id: order[0] },
            { type: 'selectTab', id: order[1], add: true },
            { type: 'closeActiveTab' },
        );

        expect(state.selectedTabIds).not.toContain(order[1]);
        expect(state.selectedTabIds).toContain(state.activeTabId);
    });

    it('gives every picked-out tab the same colour', () => {
        const three = withTabs(3);
        const order = names(three);
        const state = apply(
            three,
            { type: 'selectTab', id: order[0] },
            { type: 'selectTab', id: order[2], add: true },
            { type: 'setTabColor', colorSlot: 4 },
        );

        expect(state.tabs.map((tab) => tab.colorSlot)).toEqual([4, 0, 4]);
    });
});

describe('copying tabs', () => {
    const twoNamed = (): AppState => {
        const two = withTabs(2);
        const order = names(two);
        return apply(
            two,
            { type: 'selectTab', id: order[0] },
            { type: 'setTabName', name: 'first' },
            { type: 'selectTab', id: order[1] },
            { type: 'setTabName', name: 'second' },
        );
    };

    const namesOfTabs = (state: AppState) => state.tabs.map((tab) => tab.name);

    it('pastes a copy of each taken tab after the last picked out', () => {
        const two = twoNamed();
        const order = names(two);
        const state = apply(
            two,
            { type: 'selectTab', id: order[0] },
            { type: 'copySelectedTabs' },
            { type: 'selectTab', id: order[1] },
            { type: 'pasteTabs' },
        );

        expect(namesOfTabs(state)).toEqual(['first', 'second', 'first']);
    });

    it('gives each copy an id of its own', () => {
        const two = twoNamed();
        const order = names(two);
        const state = apply(two, { type: 'copySelectedTabs' }, { type: 'pasteTabs' });

        expect(new Set(names(state)).size).toBe(state.tabs.length);
        expect(names(state).slice(0, 2)).toEqual(order);
    });

    it('picks out the copies and puts the first of them in front', () => {
        const two = twoNamed();
        const order = names(two);
        const state = apply(
            two,
            { type: 'selectTab', id: order[0] },
            { type: 'selectTab', id: order[1], through: true },
            { type: 'copySelectedTabs' },
            { type: 'pasteTabs' },
        );

        expect(state.selectedTabIds).toHaveLength(2);
        expect(state.selectedTabIds).not.toContain(order[0]);
        expect(state.activeTabId).toBe(state.selectedTabIds[0]);
    });

    it('pastes nothing while nothing has been taken', () => {
        const two = twoNamed();
        expect(apply(two, { type: 'pasteTabs' }).tabs).toHaveLength(2);
    });
});

describe('how loud each note of a chord is', () => {
    it('gives a note the volume it is set to, leaving the notes below it at their usual', () => {
        const state = apply(initialState(), { type: 'setNoteVolume', note: 2, volume: 0.9 });
        expect(activeTabOf(state).noteVolumes).toEqual([0.5, 0.5, 0.9]);
    });

    it('keeps a volume already set while another is moved', () => {
        const state = apply(
            initialState(),
            { type: 'setNoteVolume', note: 0, volume: 0.2 },
            { type: 'setNoteVolume', note: 1, volume: 0.8 },
        { type: 'setChordVolume', chordVolume: 0.7 },
        { type: 'setBendCents', bendCents: -3.5 },
        );
        expect(activeTabOf(state).noteVolumes).toEqual([0.2, 0.8]);
    });

    it('starts a tab with no volume set, so every note stands at its usual', () => {
        expect(activeTabOf(initialState()).noteVolumes).toEqual([]);
    });
});

describe('how loud a whole chord is', () => {
    it('opens halfway, where the chord sounds as loud as its notes alone make it', () => {
        expect(activeTabOf(initialState()).chordVolume).toBe(0.5);
    });

    it('keeps what the fader was moved to', () => {
        const state = apply(initialState(), { type: 'setChordVolume', chordVolume: 0.8 });
        expect(activeTabOf(state).chordVolume).toBe(0.8);
    });

    it('leaves the page exactly as it stands when asked for the value it already holds', () => {
        const start = initialState();
        expect(apply(start, { type: 'setChordVolume', chordVolume: 0.5 })).toBe(start);
    });

    it('belongs to the tab, so another tab keeps its own', () => {
        const state = apply(
            initialState(),
            { type: 'setChordVolume', chordVolume: 0.8 },
            { type: 'addTab' },
            { type: 'setChordVolume', chordVolume: 0.2 },
        );
        expect(state.tabs.map((tab) => tab.chordVolume)).toEqual([0.8, 0.2]);
    });

    it('is carried by a tab opened as a twin of the tab in front', () => {
        const state = apply(
            initialState(),
            { type: 'setChordVolume', chordVolume: 0.8 },
            { type: 'addTab' },
        );
        expect(activeTabOf(state).chordVolume).toBe(0.8);
    });
});

describe('how far a chord is bent', () => {
    it('opens unbent', () => {
        expect(activeTabOf(initialState()).bendCents).toBe(0);
    });

    it('keeps what the bend was moved to', () => {
        const state = apply(initialState(), { type: 'setBendCents', bendCents: -3.5 });
        expect(activeTabOf(state).bendCents).toBe(-3.5);
    });

    it('leaves the page exactly as it stands when asked for the value it already holds', () => {
        const start = initialState();
        expect(apply(start, { type: 'setBendCents', bendCents: 0 })).toBe(start);
    });

    it('belongs to the tab, so another tab keeps its own', () => {
        const state = apply(
            initialState(),
            { type: 'setBendCents', bendCents: 7 },
            { type: 'addTab' },
            { type: 'setBendCents', bendCents: -2 },
        );
        expect(state.tabs.map((tab) => tab.bendCents)).toEqual([7, -2]);
    });

    it('is carried by a tab opened as a twin of the tab in front', () => {
        const state = apply(
            initialState(),
            { type: 'setBendCents', bendCents: 7 },
            { type: 'addTab' },
        );
        expect(activeTabOf(state).bendCents).toBe(7);
    });

    it('leaves the chord field and the tab record exactly as they were', () => {
        const typed = apply(initialState(), { type: 'setChordText', chordText: '0, 400, 700' });
        const bent = apply(typed, { type: 'setBendCents', bendCents: 7 });
        expect(activeTabOf(bent).chordText).toBe(activeTabOf(typed).chordText);
        expect(activeTabOf(bent).enteredChords).toEqual(activeTabOf(typed).enteredChords);
    });
});

describe('decimals every number is shown to', () => {
    it('starts at two', () => {
        expect(initialState().decimals).toBe(2);
    });

    it('holds a count within the range on offer', () => {
        expect(apply(initialState(), { type: 'setDecimals', decimals: 9 }).decimals).toBe(6);
        expect(apply(initialState(), { type: 'setDecimals', decimals: -1 }).decimals).toBe(0);
    });

    it('belongs to the page rather than to a tab', () => {
        const state = apply(
            initialState(),
            { type: 'setDecimals', decimals: 4 },
            { type: 'addTab' },
        );
        expect(state.decimals).toBe(4);
    });
});

describe('a page asked for what it already shows', () => {
    const asking: Action[] = [
        { type: 'setChordText', chordText: '0, 435, 702, 1137' },
        { type: 'setReferenceText', referenceText: 'C4' },
        { type: 'setBeats', beats: '1' },
        { type: 'setTabName', name: null },
        { type: 'setLowestNumberLimit', lowestNumberLimit: 24 },
        { type: 'setLimitAtMost', limitAtMost: null },
        { type: 'setRatioSearchText', ratioSearchText: '' },
        { type: 'setToleranceCents', toleranceCents: 25 },
        { type: 'setDivisions', divisions: null },
        { type: 'setLastPlayed', chord: 'your chord' },
        { type: 'setTabColor', colorSlot: 0 },
        { type: 'setNoteVolume', note: 2, volume: DEFAULT_NOTE_VOLUME },
    ];

    it.each(asking)('hands the same page back for $type', (action) => {
        const state = apply(initialState(), { type: 'setLastPlayed', chord: 'your chord' });
        expect(apply(state, action)).toBe(state);
    });

    it('still changes the page when a field is asked for something else', () => {
        const state = initialState();
        expect(apply(state, { type: 'setDivisions', divisions: 19 })).not.toBe(state);
        expect(apply(state, { type: 'setTabColor', colorSlot: 3 })).not.toBe(state);
        expect(apply(state, { type: 'setNoteVolume', note: 2, volume: 0.9 })).not.toBe(state);
    });

    it('leaves a tab that is not picked out at the colour it wears', () => {
        const two = withTabs(2);
        const coloured = apply(two, { type: 'setTabColor', colorSlot: 7 });
        expect(coloured.tabs[0]).toBe(two.tabs[0]);
        expect(coloured.tabs[1].colorSlot).toBe(7);
    });

    it('takes any of the sixteen colours a tab may wear, up to the last', () => {
        const two = withTabs(2);
        const coloured = apply(two, { type: 'setTabColor', colorSlot: 15 });
        expect(coloured.tabs[1].colorSlot).toBe(15);
    });
});

describe('the pitch the note name A4 stands at', () => {
    it('opens at 440 Hz', () => {
        expect(initialState().concertPitchHz).toBe(440);
    });

    it('keeps a pitch inside the span', () => {
        expect(apply(initialState(), { type: 'setConcertPitch', hz: 432 }).concertPitchHz).toBe(432);
        expect(apply(initialState(), { type: 'setConcertPitch', hz: 442.5 }).concertPitchHz).toBe(442.5);
    });

    it('holds a pitch outside the span at the end it passed', () => {
        expect(apply(initialState(), { type: 'setConcertPitch', hz: 43 }).concertPitchHz).toBe(380);
        expect(apply(initialState(), { type: 'setConcertPitch', hz: 4400 }).concertPitchHz).toBe(500);
    });
});

describe('the chord history logs the written form of both halves of an entry', () => {
    it('keeps one entry for one chord typed in lower case and then in capitals', () => {
        const state = apply(
            initialState(),
            { type: 'setChordText', chordText: 'c4 e4 g4' },
            { type: 'setChordText', chordText: '0 400 700' },
            { type: 'setChordText', chordText: 'C4 E4 G4' },
        );
        expect(activeTabOf(state).enteredChords.filter((entry) => entry.chordText === 'C4 E4 G4'))
            .toHaveLength(1);
        expect(activeTabOf(state).enteredChords.at(-1)).toEqual({
            chordText: 'C4 E4 G4',
            referenceText: 'C4',
        });
    });

    it('keeps one entry for one chord on a base note typed in either case', () => {
        const state = apply(
            initialState(),
            { type: 'setReferenceText', referenceText: 'c4' },
            { type: 'setChordText', chordText: '4:5:6' },
            { type: 'setReferenceText', referenceText: 'C4' },
        );
        expect(activeTabOf(state).enteredChords.filter((entry) => entry.chordText === '4:5:6'))
            .toHaveLength(1);
        expect(activeTabOf(state).enteredChords.at(-1)).toEqual({
            chordText: '4:5:6',
            referenceText: 'C4',
        });
    });

    it('leaves the fields holding exactly what was typed', () => {
        const state = apply(
            initialState(),
            { type: 'setReferenceText', referenceText: 'c4' },
            { type: 'setChordText', chordText: 'c4, e4, g4' },
        );
        expect(activeTabOf(state).chordText).toBe('c4, e4, g4');
        expect(activeTabOf(state).referenceText).toBe('c4');
    });

    it('finds the entry the fields are showing when they are typed in lower case', () => {
        const state = apply(
            initialState(),
            { type: 'setReferenceText', referenceText: 'C4' },
            { type: 'setChordText', chordText: 'C4 E4 G4' },
            { type: 'setChordText', chordText: '0 400 700' },
            { type: 'setReferenceText', referenceText: 'c4' },
            { type: 'setChordText', chordText: 'c4, e4, g4' },
        );
        const tab = activeTabOf(state);
        expect(enteredChordOf(tab.chordText, tab.referenceText)).toEqual({
            chordText: 'C4 E4 G4',
            referenceText: 'C4',
        });
        expect(tab.enteredChords.filter((entry) => entry.chordText === 'C4 E4 G4')).toHaveLength(1);
    });

    it('joins nothing to the record for a chord that never reads', () => {
        const before = chordsOf(initialState());
        for (const chordText of ['zzz nope', 'c4 (']) {
            expect(chordsOf(apply(initialState(), { type: 'setChordText', chordText }))).toEqual(
                before,
            );
        }
    });

    it('files two chords that sound alike but are written differently as two entries', () => {
        const state = apply(
            initialState(),
            { type: 'setChordText', chordText: '4:5:6' },
            { type: 'setChordText', chordText: '1/1 5/4 3/2' },
        );
        expect(activeTabOf(state).enteredChords.slice(-2).map((entry) => entry.chordText)).toEqual([
            '4:5:6',
            '1/1 5/4 3/2',
        ]);
    });
});

describe('the sounds a project builds for itself', () => {
    const holdingOne = (from = 'organ'): AppState =>
        apply(initialState(), { type: 'addSoundCopiedFrom', from, name: 'My organ' });

    const onlySound = (state: AppState) => state.sounds[0];

    it('opens a project with no sound of its own, editing none, on the chords', () => {
        const opened = initialState();
        expect(opened.sounds).toEqual([]);
        expect(opened.editingSoundId).toBeNull();
        expect(opened.screen).toBe('chords');
    });

    it('puts the screen the reader asked for in front', () => {
        const sounds = apply(initialState(), { type: 'showScreen', screen: 'sounds' });
        expect(sounds.screen).toBe('sounds');
        expect(apply(sounds, { type: 'showScreen', screen: 'chords' }).screen).toBe('chords');
    });

    it('takes a copy of a built-in sound under the name it was given, and edits it', () => {
        const built = holdingOne();
        expect(built.sounds).toHaveLength(1);
        expect(onlySound(built).name).toBe('My organ');
        expect(built.editingSoundId).toBe(onlySound(built).id);
    });

    it('builds every copy with the note itself at full level, first among its harmonics', () => {
        for (const from of ['sine', 'organ', 'soft sawtooth', 'triangle']) {
            expect(onlySound(holdingOne(from)).harmonics[0]).toEqual({
                multiple: 1,
                decibels: 0,
            });
        }
    });

    it('leaves the sound a copy came from alone when the copy is worked on', () => {
        const built = holdingOne();
        const copied = apply(built, {
            type: 'addSoundCopiedFrom',
            from: onlySound(built).id,
            name: 'the copy',
        });
        const worked = apply(copied, {
            type: 'addHarmonic',
            id: copied.sounds[1].id,
            multiple: 6.5,
            decibels: -9,
        });

        expect(worked.sounds[1].harmonics).toHaveLength(
            worked.sounds[0].harmonics.length + 1,
        );
        expect(worked.sounds[0]).toEqual(onlySound(built));
    });

    it('renames a sound in place', () => {
        const built = holdingOne();
        const renamed = apply(built, {
            type: 'renameSound',
            id: onlySound(built).id,
            name: 'reeds',
        });
        expect(onlySound(renamed).name).toBe('reeds');
    });

    it('leaves a sound under the name it holds where the new name is nothing but blank space', () => {
        const built = holdingOne();
        const asked = apply(built, { type: 'renameSound', id: onlySound(built).id, name: '   ' });
        expect(onlySound(asked).name).toBe('My organ');
    });

    it('says which sound the Sounds screen is editing, and that it is editing none', () => {
        const built = holdingOne();
        const closed = apply(built, { type: 'editSound', id: null });
        expect(closed.editingSoundId).toBeNull();
        expect(apply(closed, { type: 'editSound', id: onlySound(built).id }).editingSoundId).toBe(
            onlySound(built).id,
        );
    });

    it('drops a sound the reader is done with', () => {
        const built = holdingOne();
        expect(apply(built, { type: 'deleteSound', id: onlySound(built).id }).sounds).toEqual([]);
    });

    it('hands the project back to the sound every project opens on when the sound it played goes', () => {
        const built = holdingOne();
        const played = apply(built, {
            type: 'setPlayerSettings',
            player: { ...built.player, sound: onlySound(built).id },
        });
        const dropped = apply(played, { type: 'deleteSound', id: onlySound(built).id });

        expect(played.player.sound).toBe(onlySound(built).id);
        expect(dropped.player.sound).toBe('triangle');
    });

    it('edits whatever sound is left in the place of the one being edited when it goes', () => {
        const built = holdingOne();
        const two = apply(built, { type: 'addSoundCopiedFrom', from: 'clarinet', name: 'reeds' });
        const editingFirst = apply(two, { type: 'editSound', id: two.sounds[0].id });
        const dropped = apply(editingFirst, { type: 'deleteSound', id: two.sounds[0].id });

        expect(dropped.editingSoundId).toBe(two.sounds[1].id);
        expect(apply(dropped, { type: 'deleteSound', id: two.sounds[1].id }).editingSoundId).toBeNull();
    });

    it('leaves the sound being edited alone when another sound goes', () => {
        const built = holdingOne();
        const two = apply(built, { type: 'addSoundCopiedFrom', from: 'clarinet', name: 'reeds' });
        const dropped = apply(two, { type: 'deleteSound', id: two.sounds[0].id });

        expect(dropped.editingSoundId).toBe(two.sounds[1].id);
    });
});

describe('the harmonics a sound is built from', () => {
    /** A sound of the note itself alone, so every harmonic beyond it is one this test placed. */
    const holdingASine = (): AppState =>
        apply(initialState(), { type: 'addSoundCopiedFrom', from: 'sine', name: 'mine' });

    const soundOf = (state: AppState) => state.sounds[0];
    const idOf = (state: AppState) => soundOf(state).id;

    const withHarmonicsPlaced = (state: AppState, count: number): AppState =>
        apply(
            state,
            ...Array.from(
                { length: count },
                (_unused, at) =>
                    ({
                        type: 'addHarmonic',
                        id: idOf(state),
                        multiple: at + 2,
                        decibels: -6,
                    }) as Action,
            ),
        );

    it('adds a harmonic where the reader placed it, at the level they placed it at', () => {
        const built = holdingASine();
        const placed = apply(built, {
            type: 'addHarmonic',
            id: idOf(built),
            multiple: 3.01,
            decibels: -12,
        });

        expect(soundOf(placed).harmonics).toEqual([
            { multiple: 1, decibels: 0 },
            { multiple: 3.01, decibels: -12 },
        ]);
    });

    it('holds a level placed outside the span within it', () => {
        const built = holdingASine();
        const placed = apply(
            built,
            { type: 'addHarmonic', id: idOf(built), multiple: 2, decibels: 12 },
            { type: 'addHarmonic', id: idOf(built), multiple: 3, decibels: -200 },
        );

        expect(soundOf(placed).harmonics[1].decibels).toBe(0);
        expect(soundOf(placed).harmonics[2].decibels).toBe(-60);
    });

    it('adds no harmonic at a multiple that is not a positive number', () => {
        const built = holdingASine();
        for (const multiple of [0, -2, Number.NaN]) {
            const asked = apply(built, {
                type: 'addHarmonic',
                id: idOf(built),
                multiple,
                decibels: -6,
            });
            expect(soundOf(asked).harmonics).toHaveLength(1);
        }
    });

    it('takes two harmonics standing at the same multiple', () => {
        const built = holdingASine();
        const placed = apply(
            built,
            { type: 'addHarmonic', id: idOf(built), multiple: 2, decibels: -6 },
            { type: 'addHarmonic', id: idOf(built), multiple: 2, decibels: -18 },
        );

        expect(soundOf(placed).harmonics.slice(1)).toEqual([
            { multiple: 2, decibels: -6 },
            { multiple: 2, decibels: -18 },
        ]);
    });

    it('adds nothing once a sound holds as many harmonics as one may', () => {
        const full = withHarmonicsPlaced(holdingASine(), 63);
        expect(soundOf(full).harmonics).toHaveLength(64);

        const asked = apply(full, {
            type: 'addHarmonic',
            id: idOf(full),
            multiple: 99,
            decibels: -6,
        });
        expect(soundOf(asked).harmonics).toHaveLength(64);
        expect(asked).toBe(full);
    });

    it('moves a harmonic and changes how loud it is in one change', () => {
        const placed = withHarmonicsPlaced(holdingASine(), 1);
        const dragged = apply(placed, {
            type: 'placeHarmonic',
            id: idOf(placed),
            at: 1,
            multiple: 5.5,
            decibels: -20,
        });

        expect(soundOf(dragged).harmonics[1]).toEqual({ multiple: 5.5, decibels: -20 });
    });

    it('reaches the same harmonic once a drag has carried it past another', () => {
        const placed = withHarmonicsPlaced(holdingASine(), 2);
        const dragged = apply(placed, {
            type: 'placeHarmonic',
            id: idOf(placed),
            at: 1,
            multiple: 9,
            decibels: -6,
        });
        const again = apply(dragged, {
            type: 'placeHarmonic',
            id: idOf(dragged),
            at: 1,
            multiple: 11,
            decibels: -6,
        });

        expect(soundOf(again).harmonics[1]).toEqual({ multiple: 11, decibels: -6 });
        expect(soundOf(again).harmonics[2]).toEqual({ multiple: 3, decibels: -6 });
    });

    it('leaves a harmonic dragged to the floor standing where it is, silent', () => {
        const placed = withHarmonicsPlaced(holdingASine(), 1);
        const silenced = apply(placed, {
            type: 'placeHarmonic',
            id: idOf(placed),
            at: 1,
            multiple: 2,
            decibels: -60,
        });

        expect(soundOf(silenced).harmonics).toHaveLength(2);
        expect(soundOf(silenced).harmonics[1]).toEqual({ multiple: 2, decibels: -60 });
    });

    it('leaves the harmonic at the note itself exactly where it stands', () => {
        const placed = withHarmonicsPlaced(holdingASine(), 1);
        const asked = apply(placed, {
            type: 'placeHarmonic',
            id: idOf(placed),
            at: 0,
            multiple: 4,
            decibels: -30,
        });

        expect(soundOf(asked).harmonics[0]).toEqual({ multiple: 1, decibels: 0 });
        expect(asked).toBe(placed);
    });

    it('drops the harmonic the reader asked to be rid of', () => {
        const placed = withHarmonicsPlaced(holdingASine(), 2);
        const dropped = apply(placed, { type: 'deleteHarmonic', id: idOf(placed), at: 1 });

        expect(soundOf(dropped).harmonics).toEqual([
            { multiple: 1, decibels: 0 },
            { multiple: 3, decibels: -6 },
        ]);
    });

    it('keeps the harmonic at the note itself, however it is asked to go', () => {
        const placed = withHarmonicsPlaced(holdingASine(), 1);
        const asked = apply(placed, { type: 'deleteHarmonic', id: idOf(placed), at: 0 });

        expect(soundOf(asked).harmonics[0]).toEqual({ multiple: 1, decibels: 0 });
        expect(asked).toBe(placed);
    });

    it('leaves a sound alone where the place named is no harmonic of it', () => {
        const placed = withHarmonicsPlaced(holdingASine(), 1);
        expect(apply(placed, { type: 'deleteHarmonic', id: idOf(placed), at: 7 })).toBe(placed);
        expect(
            apply(placed, {
                type: 'placeHarmonic',
                id: idOf(placed),
                at: 7,
                multiple: 2,
                decibels: -6,
            }),
        ).toBe(placed);
    });

    it('leaves the page alone where the sound named is none the project holds', () => {
        const placed = withHarmonicsPlaced(holdingASine(), 1);
        expect(
            apply(placed, { type: 'addHarmonic', id: 'no such sound', multiple: 2, decibels: -6 }),
        ).toBe(placed);
        expect(apply(placed, { type: 'deleteSound', id: 'no such sound' })).toBe(placed);
    });
});
