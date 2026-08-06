import { DEFAULT_PLAYER_SETTINGS } from '../lib/chordPlayer';
import { noteCountOfKey } from '../lib/chordKey';
import { MAX_PINNED } from '../lib/seriesColors';
import type { Action, AppState, ChordTab, RecordedChord, TabId } from './rememberedState';

/** Chord entries one tab keeps before the oldest drop off. */
const HISTORY_LIMIT = 40;

/** Steps the octave is divided into for a tab that has not said otherwise. */
export const DEFAULT_DIVISIONS = 12;

const emptyPins = (): (string | null)[] => Array.from({ length: MAX_PINNED }, () => null);

let fallbackTabNumber = 0;

/** Ids are drawn at random so that tabs restored from a previous visit cannot collide with new ones. */
const freshTabId = (): TabId =>
    typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `tab-${Date.now()}-${++fallbackTabNumber}`;

/** Colours keep advancing past the tabs already open, cycling once they run out. */
const freshColorSlot = (existing: ChordTab[]): number =>
    existing.reduce((highest, tab) => Math.max(highest, tab.colorSlot), -1) + 1;

const newTab = (chordText: string, settings: TabSettings, existing: ChordTab[]): ChordTab => ({
    id: freshTabId(),
    chordText,
    ...settings,
    pinnedChords: emptyPins(),
    lastPlayed: null,
    history: [],
    historyIndex: -1,
    colorSlot: freshColorSlot(existing),
});

/** What a tab carries over to the next one: how to search, and against which pitch. */
type TabSettings = Pick<
    ChordTab,
    'integerLimit' | 'toleranceCents' | 'divisions' | 'referenceText' | 'sortColumn'
>;

const DEFAULT_SETTINGS: TabSettings = {
    integerLimit: 64,
    toleranceCents: 25,
    divisions: DEFAULT_DIVISIONS,
    referenceText: 'C4',
    sortColumn: 'rms',
};

const settingsOf = (tab: ChordTab): TabSettings => ({
    integerLimit: tab.integerLimit,
    toleranceCents: tab.toleranceCents,
    divisions: tab.divisions,
    referenceText: tab.referenceText,
    sortColumn: tab.sortColumn,
});

/** The chord a first visit opens on, there to show what the field takes. */
const EXAMPLE_CHORD = '100, 150, 500, 1200';

export function initialState(): AppState {
    const first = newTab(EXAMPLE_CHORD, DEFAULT_SETTINGS, []);
    return {
        tabs: [first],
        activeTabId: first.id,
        projectName: null,
        playOnTabChange: false,
        player: DEFAULT_PLAYER_SETTINGS,
        waveformWindowSeconds: DEFAULT_WAVEFORM_WINDOW_SECONDS,
    };
}

const DEFAULT_WAVEFORM_WINDOW_SECONDS = 0.1;
export const SHORTEST_WAVEFORM_WINDOW_SECONDS = 0.005;
export const LONGEST_WAVEFORM_WINDOW_SECONDS = 0.5;

export const activeTabOf = (state: AppState): ChordTab =>
    state.tabs.find((tab) => tab.id === state.activeTabId) ?? state.tabs[0];

/** Wraps an index into the tab list, so stepping past either end lands on the other. */
const wrap = (index: number, length: number): number => ((index % length) + length) % length;

export function reducer(state: AppState, action: Action): AppState {
    switch (action.type) {
        // An opened project takes the place of everything on the page, tabs and settings alike.
        case 'replaceState':
            return action.state;

        case 'addTab': {
            // An added tab opens on an empty field, carrying over only how to search. It takes the
            // place just after the tab it was added from, or the end of the strip when asked for.
            const added = newTab('', settingsOf(activeTabOf(state)), state.tabs);
            const beside = state.tabs.findIndex((tab) => tab.id === state.activeTabId);
            const at = action.where === 'end' || beside < 0 ? state.tabs.length : beside + 1;
            const tabs = [...state.tabs];
            tabs.splice(at, 0, added);
            return { ...state, tabs, activeTabId: added.id };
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

        case 'setChordText':
            return patchTab(state, { chordText: action.chordText });

        case 'setReferenceText':
            return patchTab(state, { referenceText: action.referenceText });

        case 'setIntegerLimit':
            return patchTab(state, { integerLimit: action.integerLimit });

        case 'setToleranceCents':
            return patchTab(state, { toleranceCents: action.toleranceCents });

        case 'setDivisions':
            return patchTab(state, { divisions: action.divisions });

        case 'setSortColumn':
            return patchTab(state, { sortColumn: action.sortColumn });

        case 'setLastPlayed':
            return patchTab(state, { lastPlayed: action.chord });

        case 'recordHistory':
            return patchActive(state, (tab) => {
                // Arriving at a chord by undoing is not a new edit, so it records nothing and the
                // chords ahead stay available to redo.
                if (sameEntry(tab.history[tab.historyIndex], action.entry)) return tab;

                // A fresh edit made after undoing drops the chords that were ahead.
                const kept = tab.history.slice(0, tab.historyIndex + 1);
                const history = [...kept, action.entry].slice(-HISTORY_LIMIT);
                return { ...tab, history, historyIndex: history.length - 1 };
            });

        case 'stepHistory':
            return patchActive(state, (tab) => {
                const to = tab.historyIndex + action.by;
                if (to < 0 || to >= tab.history.length) return tab;
                return { ...tab, historyIndex: to, ...heldBy(tab.history[to]) };
            });

        case 'goToHistory':
            return patchActive(state, (tab) => {
                if (action.index < 0 || action.index >= tab.history.length) return tab;
                return { ...tab, historyIndex: action.index, ...heldBy(tab.history[action.index]) };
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

        // A pinned chord carries one part per note, so a chord of a different length releases it.
        case 'releasePinsOfOtherNoteCount':
            return patchActive(state, (tab) => {
                const pinnedChords = tab.pinnedChords.map((chord) =>
                    chord && noteCountOfKey(chord) === action.noteCount ? chord : null,
                );
                return pinnedChords.some((chord, index) => chord !== tab.pinnedChords[index])
                    ? { ...tab, pinnedChords }
                    : tab;
            });

        case 'setProjectName':
            return { ...state, projectName: action.projectName };

        case 'setPlayOnTabChange':
            return { ...state, playOnTabChange: action.playOnTabChange };

        case 'setPlayerSettings':
            return { ...state, player: action.player };

        case 'setWaveformWindowSeconds':
            return {
                ...state,
                waveformWindowSeconds: Math.max(
                    SHORTEST_WAVEFORM_WINDOW_SECONDS,
                    Math.min(action.seconds, LONGEST_WAVEFORM_WINDOW_SECONDS),
                ),
            };
    }
}

/** Whether a chord was entered against the same pitch as the one recorded before it. */
const sameEntry = (recorded: RecordedChord | undefined, entry: RecordedChord): boolean =>
    recorded !== undefined &&
    recorded.chordText === entry.chordText &&
    recorded.referenceText === entry.referenceText;

/** What the fields hold when a recorded chord is put back in front of the reader. */
const heldBy = (entry: RecordedChord) => ({
    chordText: entry.chordText,
    referenceText: entry.referenceText,
});

/** Changes some fields of the tab in front, leaving every other tab alone. */
const patchTab = (state: AppState, patch: Partial<ChordTab>): AppState =>
    patchActive(state, (tab) => ({ ...tab, ...patch }));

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
