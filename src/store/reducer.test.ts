import { describe, expect, it } from 'vitest';
import { MAX_PINNED } from '../lib/laneColors';
import { activeTabOf, initialState, reducer } from './reducer';
import type { Action, AppState } from './types';

const apply = (state: AppState, ...actions: Action[]): AppState =>
    actions.reduce(reducer, state);

const withTabs = (count: number): AppState =>
    apply(initialState(), ...Array.from({ length: count - 1 }, () => ({ type: 'addTab' }) as Action));

const names = (state: AppState) => state.tabs.map((tab) => tab.id);
const activeIndex = (state: AppState) =>
    state.tabs.findIndex((tab) => tab.id === state.activeTabId);

describe('tabs', () => {
    it('starts with one tab in front', () => {
        const state = initialState();
        expect(state.tabs).toHaveLength(1);
        expect(activeTabOf(state)).toBe(state.tabs[0]);
    });

    it('adds a tab after the others and moves to it', () => {
        const state = apply(initialState(), { type: 'addTab' });
        expect(state.tabs).toHaveLength(2);
        expect(activeIndex(state)).toBe(1);
    });

    it('starts a new tab from the chord in front, with its own empty history', () => {
        const typed = apply(initialState(), {
            type: 'patchActiveTab',
            patch: { chordText: '0, 386, 702', integerLimit: 96 },
        });
        const added = apply(typed, { type: 'recordHistory', chordText: '0, 386, 702' }, { type: 'addTab' });

        expect(activeTabOf(added).chordText).toBe('0, 386, 702');
        expect(activeTabOf(added).integerLimit).toBe(96);
        expect(activeTabOf(added).history).toEqual([]);
        expect(added.tabs[0].history).toEqual(['0, 386, 702']);
    });

    it('gives each tab its own colour', () => {
        const state = withTabs(3);
        expect(new Set(state.tabs.map((tab) => tab.colorSlot)).size).toBe(3);
    });

    it('keeps the edits made in one tab out of the others', () => {
        const two = withTabs(2);
        const state = apply(
            two,
            { type: 'patchActiveTab', patch: { chordText: 'second' } },
            { type: 'selectTab', id: two.tabs[0].id },
            { type: 'patchActiveTab', patch: { chordText: 'first' } },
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

    it('wraps a tab moved past the end round to the start', () => {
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

describe('history', () => {
    it('keeps entries oldest first', () => {
        const state = apply(
            initialState(),
            { type: 'recordHistory', chordText: 'first' },
            { type: 'recordHistory', chordText: 'second' },
        );
        expect(activeTabOf(state).history).toEqual(['first', 'second']);
    });

    it('does not record the same chord twice running', () => {
        const state = apply(
            initialState(),
            { type: 'recordHistory', chordText: 'same' },
            { type: 'recordHistory', chordText: 'same' },
        );
        expect(activeTabOf(state).history).toEqual(['same']);
    });

    it('records a chord returned to after another', () => {
        const state = apply(
            initialState(),
            { type: 'recordHistory', chordText: 'a' },
            { type: 'recordHistory', chordText: 'b' },
            { type: 'recordHistory', chordText: 'a' },
        );
        expect(activeTabOf(state).history).toEqual(['a', 'b', 'a']);
    });

    it('drops the oldest entries past its limit', () => {
        const state = apply(
            initialState(),
            ...Array.from(
                { length: 50 },
                (_, index) => ({ type: 'recordHistory', chordText: `chord ${index}` }) as Action,
            ),
        );
        const history = activeTabOf(state).history;
        expect(history).toHaveLength(40);
        expect(history[0]).toBe('chord 10');
        expect(history[39]).toBe('chord 49');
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

    it('releases a pinned chord that is no longer among the results', () => {
        const state = apply(
            initialState(),
            { type: 'togglePinned', chord: 'gone' },
            { type: 'togglePinned', chord: 'kept' },
            { type: 'releaseMissingPins', available: ['kept'] },
        );
        expect(activeTabOf(state).pinnedChords[0]).toBeNull();
        expect(activeTabOf(state).pinnedChords[1]).toBe('kept');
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
});
