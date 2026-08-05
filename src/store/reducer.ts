import { DEFAULT_PLAYER_SETTINGS } from '../lib/chordPlayer';
import { MAX_PINNED } from '../lib/laneColors';
import type { Action, AppState, ChordTab, TabId } from './types';

/** Chord entries one tab keeps before the oldest drop off. */
const HISTORY_LIMIT = 40;

const emptyPins = (): (string | null)[] => Array.from({ length: MAX_PINNED }, () => null);

let nextTabNumber = 0;
const freshTabId = (): TabId => `tab-${++nextTabNumber}`;

const newTab = (from?: ChordTab): ChordTab => ({
    id: freshTabId(),
    // A new tab starts from the chord in front of you, since the next chord of a progression is
    // usually an edit of the last rather than a blank field.
    chordText: from?.chordText ?? '100, 150, 500, 1200',
    integerLimit: from?.integerLimit ?? 64,
    toleranceCents: from?.toleranceCents ?? 25,
    referenceText: from?.referenceText ?? 'C4',
    pinnedChords: emptyPins(),
    sortColumn: from?.sortColumn ?? 'rms',
    history: [],
    historyIndex: -1,
    colorSlot: nextTabNumber - 1,
});

export function initialState(): AppState {
    const first = newTab();
    return {
        tabs: [first],
        activeTabId: first.id,
        playOnTabChange: false,
        player: DEFAULT_PLAYER_SETTINGS,
    };
}

export const activeTabOf = (state: AppState): ChordTab =>
    state.tabs.find((tab) => tab.id === state.activeTabId) ?? state.tabs[0];

/** Wraps an index into the tab list, so stepping past either end lands on the other. */
const wrap = (index: number, length: number): number => ((index % length) + length) % length;

export function reducer(state: AppState, action: Action): AppState {
    switch (action.type) {
        case 'addTab': {
            const added = newTab(activeTabOf(state));
            return { ...state, tabs: [...state.tabs, added], activeTabId: added.id };
        }

        case 'closeActiveTab': {
            if (state.tabs.length === 1) return state;
            const index = state.tabs.findIndex((tab) => tab.id === state.activeTabId);
            const tabs = state.tabs.filter((tab) => tab.id !== state.activeTabId);
            return { ...state, tabs, activeTabId: tabs[Math.min(index, tabs.length - 1)].id };
        }

        case 'selectTab':
            return state.tabs.some((tab) => tab.id === action.id)
                ? { ...state, activeTabId: action.id }
                : state;

        case 'stepTab': {
            const index = state.tabs.findIndex((tab) => tab.id === state.activeTabId);
            return { ...state, activeTabId: state.tabs[wrap(index + action.by, state.tabs.length)].id };
        }

        case 'moveActiveTab': {
            const index = state.tabs.findIndex((tab) => tab.id === state.activeTabId);
            return moveTab(state, index, wrap(index + action.by, state.tabs.length));
        }

        case 'moveTab': {
            const index = state.tabs.findIndex((tab) => tab.id === action.id);
            if (index < 0) return state;
            return moveTab(state, index, Math.max(0, Math.min(action.toIndex, state.tabs.length - 1)));
        }

        case 'patchActiveTab':
            return patchActive(state, (tab) => ({ ...tab, ...action.patch }));

        case 'recordHistory':
            return patchActive(state, (tab) => {
                // Arriving at a chord by undoing is not a new edit, so it records nothing and the
                // chords ahead stay available to redo.
                if (tab.history[tab.historyIndex] === action.chordText) return tab;

                // A fresh edit made after undoing drops the chords that were ahead.
                const kept = tab.history.slice(0, tab.historyIndex + 1);
                const history = [...kept, action.chordText].slice(-HISTORY_LIMIT);
                return { ...tab, history, historyIndex: history.length - 1 };
            });

        case 'stepHistory':
            return patchActive(state, (tab) => {
                const to = tab.historyIndex + action.by;
                if (to < 0 || to >= tab.history.length) return tab;
                return { ...tab, historyIndex: to, chordText: tab.history[to] };
            });

        case 'togglePinned':
            return patchActive(state, (tab) => {
                const held = tab.pinnedChords.indexOf(action.chord);
                const pinnedChords = [...tab.pinnedChords];
                if (held >= 0) {
                    pinnedChords[held] = null;
                    return { ...tab, pinnedChords };
                }
                const free = pinnedChords.indexOf(null);
                if (free < 0) return tab;
                pinnedChords[free] = action.chord;
                return { ...tab, pinnedChords };
            });

        case 'releaseMissingPins':
            return patchActive(state, (tab) => {
                const available = new Set(action.available);
                const pinnedChords = tab.pinnedChords.map((chord) =>
                    chord && available.has(chord) ? chord : null,
                );
                return pinnedChords.some((chord, index) => chord !== tab.pinnedChords[index])
                    ? { ...tab, pinnedChords }
                    : tab;
            });

        case 'setPlayOnTabChange':
            return { ...state, playOnTabChange: action.playOnTabChange };

        case 'setPlayerSettings':
            return { ...state, player: action.player };
    }
}

function patchActive(state: AppState, change: (tab: ChordTab) => ChordTab): AppState {
    let changed = false;
    const tabs = state.tabs.map((tab) => {
        if (tab.id !== state.activeTabId) return tab;
        const next = change(tab);
        changed = next !== tab;
        return next;
    });
    return changed ? { ...state, tabs } : state;
}

function moveTab(state: AppState, from: number, to: number): AppState {
    if (from < 0 || from === to) return state;
    const tabs = [...state.tabs];
    const [moved] = tabs.splice(from, 1);
    tabs.splice(to, 0, moved);
    return { ...state, tabs };
}
