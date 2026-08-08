import { DEFAULT_BEATS } from '../lib/beats';
import { canonicalChordText } from '../lib/canonicalChord';
import { DEFAULT_NOTE_VOLUME, DEFAULT_PLAYER_SETTINGS } from '../lib/chordPlayer';
import { noteCountOfKey } from '../lib/chordKey';
import { FIELD_ENTRIES, FINISHES_A_FIELD } from './fieldEntry';
import { parseChordInput } from '../lib/parseChordInput';
import { parseReferencePitch } from '../lib/parseReferencePitch';
import { MAX_PINNED } from '../lib/seriesColors';
import type { Action, AppState, ChordTab, FieldName, EnteredChord, TabId } from './rememberedState';

/** Chord entries one tab keeps before the oldest drop off. */
const MOST_ENTERED_CHORDS = 40;

/** Steps the octave is divided into for a tab that has not said otherwise. */
export const DEFAULT_DIVISIONS = 12;

/** Decimals every number is shown to until the reader says otherwise, and the range on offer. */
export const DEFAULT_DECIMALS = 2;
export const FEWEST_DECIMALS = 0;
export const MOST_DECIMALS = 6;

/** How fast the tabs play in turn until the reader says otherwise, and the range they may play at. */
export const DEFAULT_BEATS_PER_MINUTE = 100;
export const SLOWEST_BEATS_PER_MINUTE = 20;
export const FASTEST_BEATS_PER_MINUTE = 400;

const emptyPins = (): (string | null)[] => Array.from({ length: MAX_PINNED }, () => null);

let fallbackTabNumber = 0;

/** An id no tab restored from a previous visit can carry. */
const freshTabId = (): TabId =>
    typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `tab-${Date.now()}-${++fallbackTabNumber}`;

/** Colours keep advancing past the tabs already open, cycling once they run out. */
const freshColorSlot = (existing: ChordTab[]): number =>
    existing.reduce((highest, tab) => Math.max(highest, tab.colorSlot), -1) + 1;

const newTab = (chordText: string, settings: TabSettings, existing: ChordTab[]): ChordTab => ({
    id: freshTabId(),
    name: null,
    chordText,
    ...settings,
    pinnedChords: emptyPins(),
    noteVolumes: [],
    lastPlayed: null,
    enteredChords: [],
    colorSlot: freshColorSlot(existing),
});

/** What a tab carries over to the next one: how to search, against which pitch, and how long. */
type TabSettings = Pick<
    ChordTab,
    'integerLimit' | 'toleranceCents' | 'divisions' | 'referenceText' | 'beats'
>;

const DEFAULT_SETTINGS: TabSettings = {
    integerLimit: 64,
    toleranceCents: 25,
    divisions: DEFAULT_DIVISIONS,
    referenceText: 'C4',
    beats: DEFAULT_BEATS,
};

const settingsOf = (tab: ChordTab): TabSettings => ({
    integerLimit: tab.integerLimit,
    toleranceCents: tab.toleranceCents,
    divisions: tab.divisions,
    referenceText: tab.referenceText,
    beats: tab.beats,
});

/**
 * The chord a first visit opens on, there to show what the field takes.
 *
 * A supermajor seventh chord, written in cents the way somebody reading a tuner would write it, so
 * the page opens on the search answering it with 14:18:21:27 rather than on a chord already given
 * as whole numbers, which would answer itself.
 */
const EXAMPLE_CHORD = '0, 435, 702, 1137';

export function initialState(): AppState {
    const first = withChordEntered(newTab(EXAMPLE_CHORD, DEFAULT_SETTINGS, []));
    return {
        tabs: [first],
        activeTabId: first.id,
        selectedTabIds: [first.id],
        copiedTabs: [],
        projectName: null,
        sortColumn: 'rms',
        decimals: DEFAULT_DECIMALS,
        playOnTabChange: false,
        beatsPerMinute: DEFAULT_BEATS_PER_MINUTE,
        player: DEFAULT_PLAYER_SETTINGS,
        waveformWindowSeconds: DEFAULT_WAVEFORM_WINDOW_SECONDS,
        draft: null,
        focusDraftField: null,
    };
}

const DEFAULT_WAVEFORM_WINDOW_SECONDS = 0.1;
export const SHORTEST_WAVEFORM_WINDOW_SECONDS = 0.005;
export const LONGEST_WAVEFORM_WINDOW_SECONDS = 0.5;

export const activeTabOf = (state: AppState): ChordTab =>
    state.tabs.find((tab) => tab.id === state.activeTabId) ?? state.tabs[0];

/** Which tabs are picked out once one is put in front, by a plain press, a widening, or a run. */
function pickedAfter(
    state: AppState,
    id: TabId,
    add: boolean | undefined,
    through: boolean | undefined,
): TabId[] {
    if (through) {
        const from = state.tabs.findIndex((tab) => tab.id === state.activeTabId);
        const to = state.tabs.findIndex((tab) => tab.id === id);
        return state.tabs
            .slice(Math.min(from, to), Math.max(from, to) + 1)
            .map((tab) => tab.id);
    }

    if (!add) return [id];
    return state.selectedTabIds.includes(id) ? state.selectedTabIds : [...state.selectedTabIds, id];
}

/** Wraps an index into the tab list, so stepping past either end lands on the other. */
const wrap = (index: number, length: number): number => ((index % length) + length) % length;

/**
 * Actions by which the reader themselves leaves the tab they are on.
 *
 * A run through the tabs is not among them: it moves the tab in front without the reader having
 * left anything, so what they are typing waits for its own tab rather than being kept on a beat.
 */
const LEAVING_THE_TAB: ReadonlySet<Action['type']> = new Set([
    'selectTab',
    'stepTab',
    'addTab',
    'closeActiveTab',
    'pasteTabs',
]);

export function reducer(state: AppState, action: Action): AppState {
    const from = LEAVING_THE_TAB.has(action.type) ? withTheFieldSettled(state) : state;
    return keepThePickedWhole(withNothingHalfTypedIn(action, changed(from, action)));
}

/**
 * Keeps what stands half typed in a field before another tab comes to the front.
 *
 * Leaving a tab is leaving the field, so an entry lands on the tab it was typed in and comes to
 * exactly what pressing Enter would have made of it — it makes the field's own change. An entry the
 * field will not keep is thrown away, as it is on leaving the field any other way.
 */
function withTheFieldSettled(state: AppState): AppState {
    if (state.draft === null || state.draft.tabId !== state.activeTabId) return state;

    const { readTyped, keptBy } = FIELD_ENTRIES[state.draft.field];
    const kept = readTyped ? readTyped(state.draft.text) : state.draft.text;
    const settled: AppState = { ...state, draft: null };
    return kept === null ? settled : changed(settled, keptBy(kept));
}

/**
 * Clears what stands half typed in a field once that field is finished with.
 *
 * Only the field's own change settles it. Anything else the page does — a chord sounding, a run
 * moving to the next tab, a tab moved along the strip — leaves an entry standing where the reader
 * left it, and an entry belonging to another tab is that tab's to settle.
 */
const withNothingHalfTypedIn = (action: Action, state: AppState): AppState =>
    FINISHES_A_FIELD.has(action.type) && state.draft?.tabId === state.activeTabId
        ? { ...state, draft: null }
        : state;

/**
 * Keeps the picked-out tabs to tabs that are still open, and always among them the tab in front.
 *
 * Every change to the tabs runs through this, so no part of the reducer has to remember to mend the
 * picking after closing a tab or opening a project.
 */
export function keepThePickedWhole(state: AppState): AppState {
    const open = state.selectedTabIds.filter((id) => state.tabs.some((tab) => tab.id === id));
    if (!open.includes(state.activeTabId)) return { ...state, selectedTabIds: [state.activeTabId] };
    return open.length === state.selectedTabIds.length ? state : { ...state, selectedTabIds: open };
}

function changed(state: AppState, action: Action): AppState {
    switch (action.type) {
        case 'replaceState':
            // A project can arrive holding a pin of a length its chord never had, hand-written or
            // saved by a release that let it happen.
            return { ...action.state, tabs: action.state.tabs.map(withPinsFittingTheChord) };

        case 'addTab': {
            const added = newTab('', settingsOf(activeTabOf(state)), state.tabs);
            const beside = state.tabs.findIndex((tab) => tab.id === state.activeTabId);
            const at = action.where === 'end' || beside < 0 ? state.tabs.length : beside + 1;
            const tabs = [...state.tabs];
            tabs.splice(at, 0, added);
            return { ...state, tabs, activeTabId: added.id, selectedTabIds: [added.id] };
        }

        case 'closeActiveTab': {
            if (state.tabs.length === 1) return state;
            const index = state.tabs.findIndex((tab) => tab.id === state.activeTabId);
            const tabs = state.tabs.filter((tab) => tab.id !== state.activeTabId);
            return { ...state, tabs, activeTabId: tabs[Math.min(index, tabs.length - 1)].id };
        }

        case 'selectTab': {
            if (!state.tabs.some((tab) => tab.id === action.id)) return state;

            // Widening onto a tab already picked out that is not in front drops it instead, the tab
            // in front staying where it is.
            if (action.add && action.id !== state.activeTabId && state.selectedTabIds.includes(action.id)) {
                return {
                    ...state,
                    selectedTabIds: state.selectedTabIds.filter((id) => id !== action.id),
                };
            }

            return {
                ...state,
                activeTabId: action.id,
                selectedTabIds: pickedAfter(state, action.id, action.add, action.through),
            };
        }

        case 'setTabColor': {
            const tabs = state.tabs.map((tab) =>
                state.selectedTabIds.includes(tab.id) && tab.colorSlot !== action.colorSlot
                    ? { ...tab, colorSlot: action.colorSlot }
                    : tab,
            );
            return tabs.some((tab, index) => tab !== state.tabs[index]) ? { ...state, tabs } : state;
        }

        case 'copySelectedTabs':
            return { ...state, copiedTabs: state.tabs.filter((tab) => state.selectedTabIds.includes(tab.id)) };

        case 'pasteTabs': {
            if (state.copiedTabs.length === 0) return state;

            let existing = state.tabs;
            const copies = state.copiedTabs.map((taken) => {
                const copy = { ...taken, id: freshTabId() };
                existing = [...existing, copy];
                return copy;
            });

            const after = state.tabs.reduce(
                (last, tab, index) => (state.selectedTabIds.includes(tab.id) ? index : last),
                state.tabs.length - 1,
            );
            const tabs = [...state.tabs];
            tabs.splice(after + 1, 0, ...copies);
            return {
                ...state,
                tabs,
                activeTabId: copies[0].id,
                selectedTabIds: copies.map((copy) => copy.id),
            };
        }

        case 'stepTab': {
            const index = state.tabs.findIndex((tab) => tab.id === state.activeTabId);
            const arrived = state.tabs[wrap(index + action.by, state.tabs.length)].id;
            return { ...state, activeTabId: arrived };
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
            return keepInTheField(state, { chordText: action.chordText });

        case 'setTabName':
            return patchTab(state, { name: action.name });

        case 'setBeats':
            return patchTab(state, { beats: action.beats });

        case 'setNoteVolume':
            return patchActive(state, (tab) => {
                // A note the tab says nothing about already stands at the volume every note starts at.
                if ((tab.noteVolumes[action.note] ?? DEFAULT_NOTE_VOLUME) === action.volume) return tab;

                const noteVolumes = [...tab.noteVolumes];
                while (noteVolumes.length <= action.note) noteVolumes.push(DEFAULT_NOTE_VOLUME);
                noteVolumes[action.note] = action.volume;
                return { ...tab, noteVolumes };
            });

        case 'setReferenceText':
            return keepInTheField(state, { referenceText: action.referenceText });

        case 'setIntegerLimit':
            return patchTab(state, { integerLimit: action.integerLimit });

        case 'setToleranceCents':
            return patchTab(state, { toleranceCents: action.toleranceCents });

        case 'setDivisions':
            return patchTab(state, { divisions: action.divisions });

        case 'setSortColumn':
            return { ...state, sortColumn: action.sortColumn };

        case 'setLastPlayed':
            return patchTab(state, { lastPlayed: action.chord });

        case 'pickEnteredChord':
            return patchActive(state, (tab) => {
                if (action.index < 0 || action.index >= tab.enteredChords.length) return tab;
                const held = heldBy(tab.enteredChords[action.index]);
                if (holdsAlready(tab, held)) return tab;
                // Picking comes to what typing the same chord comes to: the entry picked moves to
                // the newest end, so nothing is added to the record.
                return withChordEntered(withPinsFittingTheChord({ ...tab, ...held }));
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

        case 'setProjectName':
            return { ...state, projectName: action.projectName };

        case 'setPlayOnTabChange':
            return { ...state, playOnTabChange: action.playOnTabChange };

        case 'setDecimals':
            return {
                ...state,
                decimals: Math.max(FEWEST_DECIMALS, Math.min(action.decimals, MOST_DECIMALS)),
            };

        case 'setBeatsPerMinute':
            return {
                ...state,
                beatsPerMinute: Math.max(
                    SLOWEST_BEATS_PER_MINUTE,
                    Math.min(action.beatsPerMinute, FASTEST_BEATS_PER_MINUTE),
                ),
            };

        case 'visitTab':
            return state.tabs.some((tab) => tab.id === action.id)
                ? { ...state, activeTabId: action.id }
                : state;

        case 'setPlayerSettings':
            return { ...state, player: action.player };

        case 'typeInField':
            return {
                ...state,
                draft: { tabId: state.activeTabId, field: action.field, text: action.text },
            };

        case 'putFieldBack':
        case 'discardDraft':
            return holdsTheDraft(state, action.field) ? { ...state, draft: null } : state;

        case 'takeDraftFocus':
            return state.focusDraftField === null ? state : { ...state, focusDraftField: null };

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

/** Whether what stands half typed is this field's, on the tab in front. */
const holdsTheDraft = (state: AppState, field: FieldName): boolean =>
    state.draft !== null && state.draft.field === field && state.draft.tabId === state.activeTabId;

/** The notes a tab's chord comes to against the pitch it is written on, or null while it will not read. */
const notesOf = (tab: ChordTab): number[] | null =>
    parseChordInput(tab.chordText, parseReferencePitch(tab.referenceText).hz).notes;

/**
 * Keeps a chord, or the pitch it is written against, and brings the rest of the tab into line.
 *
 * What the reader settles on is a chord they meant rather than one on the way to it, so it joins
 * the tab's record; and a pin that no longer fits the notes is let go.
 */
const keepInTheField = (state: AppState, patch: Partial<ChordTab>): AppState =>
    patchActive(state, (tab) =>
        holdsAlready(tab, patch)
            ? tab
            : withChordEntered(withPinsFittingTheChord({ ...tab, ...patch })),
    );

/**
 * Lets go of every pinned chord that carries a different count of notes from the chord in the field.
 *
 * A pinned chord is drawn one part per note over the notes in the field, so a chord of another
 * length has nothing to lay it over. A chord that will not read lets nothing go: the reader is on
 * the way to one, and the pins are still theirs.
 */
function withPinsFittingTheChord(tab: ChordTab): ChordTab {
    const notes = notesOf(tab);
    if (!notes) return tab;

    const pinnedChords = tab.pinnedChords.map((chord) =>
        chord && noteCountOfKey(chord) === notes.length ? chord : null,
    );
    return pinnedChords.some((chord, index) => chord !== tab.pinnedChords[index])
        ? { ...tab, pinnedChords }
        : tab;
}

/**
 * Makes the chord now in the field the newest of the tab's record, with the pitch it was written
 * against.
 *
 * The record holds each chord-and-pitch once: a chord settled on again moves to the newest end
 * rather than a second entry being added, so going back to an old chord costs the record nothing.
 * The pitch goes in beside the chord because the same chord means other notes against another
 * pitch. Only a chord that reads joins the record.
 */
function withChordEntered(tab: ChordTab): ChordTab {
    if (!notesOf(tab)) return tab;

    const entry: EnteredChord = {
        chordText: canonicalChordText(tab.chordText),
        referenceText: tab.referenceText.trim(),
    };

    // Settling again on the chord already at the newest end leaves the record as it stands.
    if (sameEntry(tab.enteredChords.at(-1), entry)) return tab;

    const olderEntries = tab.enteredChords.filter((recorded) => !sameEntry(recorded, entry));
    return { ...tab, enteredChords: [...olderEntries, entry].slice(-MOST_ENTERED_CHORDS) };
}

/**
 * Whether two written chords are the same chord.
 *
 * A chord is kept in the one written form, so the written form is what says which chord it is.
 * This is the only place the record asks whether two chords are the same, so the written-chord
 * equality the chord library is gaining replaces this one call.
 */
const sameWrittenChord = (written: string, other: string): boolean => written === other;

/** Whether two entries are the same chord written against the same pitch. */
const sameEntry = (recorded: EnteredChord | undefined, entry: EnteredChord): boolean =>
    recorded !== undefined &&
    sameWrittenChord(recorded.chordText, entry.chordText) &&
    recorded.referenceText === entry.referenceText;

/** What the fields hold when a recorded chord is put back in front of the reader. */
const heldBy = (entry: EnteredChord) => ({
    chordText: entry.chordText,
    referenceText: entry.referenceText,
});

/**
 * Changes some fields of the tab in front, leaving every other tab alone.
 *
 * A patch every field of which the tab already holds hands the tab straight back, so that a page
 * asked for what it already shows is the same page rather than an equal one.
 */
const patchTab = (state: AppState, patch: Partial<ChordTab>): AppState =>
    patchActive(state, (tab) => (holdsAlready(tab, patch) ? tab : { ...tab, ...patch }));

const holdsAlready = (tab: ChordTab, patch: Partial<ChordTab>): boolean =>
    Object.entries(patch).every(([field, value]) => tab[field as keyof ChordTab] === value);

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
