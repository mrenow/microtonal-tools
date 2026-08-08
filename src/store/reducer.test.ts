import { describe, expect, it } from 'vitest';
import { DEFAULT_NOTE_VOLUME } from '../lib/chordPlayer';
import { MAX_PINNED } from '../lib/seriesColors';
import { activeTabOf, initialState } from './reducer';
import { apply } from './statesUnderTest';
import type { Action, AppState } from './rememberedState';

const withTabs = (count: number): AppState =>
    apply(initialState(), ...Array.from({ length: count - 1 }, () => ({ type: 'addTab' }) as Action));

const names = (state: AppState) => state.tabs.map((tab) => tab.id);
const chordsOf = (state: AppState) => activeTabOf(state).enteredChords.map((entry) => entry.chordText);
const activeIndex = (state: AppState) =>
    state.tabs.findIndex((tab) => tab.id === state.activeTabId);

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

    it('opens a new tab on an empty field, keeping how to search', () => {
        const typed = apply(
            initialState(),
            { type: 'setChordText', chordText: '0, 386, 702' },
            { type: 'setIntegerLimit', integerLimit: 96 },
            { type: 'setReferenceText', referenceText: 'A4' },
            { type: 'setBeats', beats: '2' },
        );
        const added = apply(typed, { type: 'addTab' });

        expect(activeTabOf(added).chordText).toBe('');
        expect(activeTabOf(added).integerLimit).toBe(96);
        expect(activeTabOf(added).referenceText).toBe('A4');
        expect(activeTabOf(added).beats).toBe('2');
        expect(activeTabOf(added).name).toBeNull();
        expect(activeTabOf(added).enteredChords).toEqual([]);
        expect(added.tabs[0].enteredChords.at(-1)).toEqual({
            chordText: '0 386 702',
            referenceText: 'A4',
        });
    });

    it('opens the first tab of a first visit on an example chord', () => {
        expect(activeTabOf(initialState()).chordText).toBe('100, 150, 500, 1200');
    });

    it('gives each tab its own colour', () => {
        const state = withTabs(3);
        expect(new Set(state.tabs.map((tab) => tab.colorSlot)).size).toBe(3);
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
        expect(activeTabOf(state).enteredChordsIndex).toBe(2);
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

    it('records a chord returned to after another', () => {
        expect(entered(entering('0, 700', '0, 400', '0, 700'))).toEqual(['0 700', '0 400', '0 700']);
    });

    it('steps back to the previous chord and forward again', () => {
        const state = entering('0, 700', '0, 400', '0, 500');

        const undone = apply(state, { type: 'stepEnteredChords', by: -1 });
        expect(activeTabOf(undone).chordText).toBe('0 400');

        const twice = apply(undone, { type: 'stepEnteredChords', by: -1 });
        expect(activeTabOf(twice).chordText).toBe('0 700');

        const redone = apply(twice, { type: 'stepEnteredChords', by: 1 });
        expect(activeTabOf(redone).chordText).toBe('0 400');
    });

    it('stays put at either end', () => {
        const state = entering();
        expect(apply(state, { type: 'stepEnteredChords', by: -1 })).toBe(state);
        expect(apply(state, { type: 'stepEnteredChords', by: 1 })).toBe(state);
    });

    it('records nothing for the chord arrived at by stepping back', () => {
        const stepped = apply(entering('0, 700', '0, 400'), { type: 'stepEnteredChords', by: -1 });
        const settled = apply(stepped, { type: 'setChordText', chordText: '0,700' });

        expect(entered(settled)).toEqual(['0 700', '0 400']);
        expect(activeTabOf(settled).enteredChordsIndex).toBe(1);
    });

    it('drops the chords ahead once a new one is typed after stepping back', () => {
        const stepped = apply(entering('0, 700', '0, 400', '0, 500'), {
            type: 'stepEnteredChords',
            by: -1,
        });
        const edited = apply(stepped, { type: 'setChordText', chordText: '0, 300' });

        expect(entered(edited)).toEqual(['0 700', '0 400', '0 300']);
        // With the chord that was ahead dropped there is nothing to step forward to.
        expect(apply(edited, { type: 'stepEnteredChords', by: 1 })).toBe(edited);
    });

    it('drops the oldest entries past its limit', () => {
        const state = entering(...Array.from({ length: 50 }, (_unused, index) => `0, ${index + 1}`));
        const record = chordsOf(state);
        expect(record).toHaveLength(40);
        expect(record[0]).toBe('0 11');
        expect(record[39]).toBe('0 50');
    });
});

describe('pinned ratio chords', () => {
    it('pins into the first free colour and unpins on a second toggle', () => {
        const pinned = apply(initialState(), { type: 'togglePinned', chord: '4:5:6' });
        expect(activeTabOf(pinned).pinnedChords[0]).toBe('4:5:6');

        const unpinned = apply(pinned, { type: 'togglePinned', chord: '4:5:6' });
        expect(activeTabOf(unpinned).pinnedChords[0]).toBeNull();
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

    it('refuses a chord past the colours available', () => {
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
            { type: 'togglePinned', chord: '4:5:6' },
            { type: 'setIntegerLimit', integerLimit: 4 },
            { type: 'setToleranceCents', toleranceCents: 0 },
        );
        expect(activeTabOf(state).pinnedChords[0]).toBe('4:5:6');
    });

    it('releases a pinned chord once the chord in the field takes another count of notes', () => {
        const state = apply(
            initialState(),
            { type: 'setChordText', chordText: '0, 386, 702' },
            { type: 'togglePinned', chord: '4:5:6' },
            { type: 'togglePinned', chord: '4:5:6:8' },
            { type: 'setChordText', chordText: '0, 386, 702, 1200' },
        );
        expect(activeTabOf(state).pinnedChords[0]).toBeNull();
        expect(activeTabOf(state).pinnedChords[1]).toBe('4:5:6:8');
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

    it('comes back with the chord when stepping back', () => {
        const state = apply(
            initialState(),
            { type: 'setChordText', chordText: '4:5:6' },
            { type: 'setReferenceText', referenceText: 'A4' },
            { type: 'setChordText', chordText: '0, 700' },
            { type: 'stepEnteredChords', by: -1 },
        );
        expect(activeTabOf(state).chordText).toBe('4:5:6');
        expect(activeTabOf(state).referenceText).toBe('A4');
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

describe('picking a chord out of the record', () => {
    const three = () =>
        apply(
            initialState(),
            { type: 'setChordText', chordText: '0, 700' },
            { type: 'setChordText', chordText: '0, 400' },
            { type: 'setChordText', chordText: '0, 500' },
        );

    it('puts that chord in the field and steps on from there', () => {
        const picked = apply(three(), { type: 'pickEnteredChord', index: 1 });
        expect(activeTabOf(picked).chordText).toBe('0 700');

        const forward = apply(picked, { type: 'stepEnteredChords', by: 1 });
        expect(activeTabOf(forward).chordText).toBe('0 400');
    });

    it('adds nothing to the record, the chord picked already being in it', () => {
        const picked = apply(three(), { type: 'pickEnteredChord', index: 1 });
        expect(chordsOf(picked)).toEqual(chordsOf(three()));
    });

    it('stays put on an entry the record does not hold', () => {
        const state = three();
        expect(apply(state, { type: 'pickEnteredChord', index: 9 })).toBe(state);
        expect(apply(state, { type: 'pickEnteredChord', index: -1 })).toBe(state);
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

    it('starts empty on a new tab', () => {
        expect(activeTabOf(initialState()).lastPlayed).toBeNull();
        expect(activeTabOf(apply(initialState(), { type: 'addTab' })).lastPlayed).toBeNull();
    });
});

describe('output settings', () => {
    it('holds the player settings and the play-on-arrival setting for every tab', () => {
        const state = apply(
            withTabs(2),
            { type: 'setPlayOnTabChange', playOnTabChange: true },
            { type: 'setPlayerSettings', player: { volume: 0.2, waveform: 'square', decaySeconds: 1 } },
        );
        expect(state.playOnTabChange).toBe(true);
        expect(state.player.waveform).toBe('square');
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

        expect(state.tabs.map((tab) => tab.colorSlot)).toEqual([4, 1, 4]);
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
        );
        expect(activeTabOf(state).noteVolumes).toEqual([0.2, 0.8]);
    });

    it('starts a tab with no volume set, so every note stands at its usual', () => {
        expect(activeTabOf(initialState()).noteVolumes).toEqual([]);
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
        { type: 'setChordText', chordText: '100, 150, 500, 1200' },
        { type: 'setReferenceText', referenceText: 'C4' },
        { type: 'setBeats', beats: '1' },
        { type: 'setTabName', name: null },
        { type: 'setIntegerLimit', integerLimit: 64 },
        { type: 'setToleranceCents', toleranceCents: 25 },
        { type: 'setDivisions', divisions: 12 },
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
});
