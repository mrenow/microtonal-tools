import { keepThePickedWhole, reducer } from './reducer';
import type { Action, AppState } from './rememberedState';

/** Changes kept behind the page at most, being about as far back as a reader means to reach. */
const MOST_CHANGES_KEPT = 200;

/** Quiet time that ends a burst, so that what follows it is a change of its own. */
export const BURST_PAUSE_MS = 500;

/**
 * The part of the page taking back a change puts back.
 *
 * Which tab is in front is part of it, so taking back a change made on another tab brings that tab
 * forward to show it happening. Everything outside it is a setting, and stays where the reader put
 * it however far back they go.
 */
export type Work = Pick<AppState, 'tabs' | 'activeTabId'>;

/**
 * Every field of the page, told apart by what taking back a change does to it.
 *
 * The picking is in neither list: restoring it would drag the picked-out tabs back from wherever
 * the reader has since put them, so it is mended after a restore rather than restored.
 */
export const FIELDS_OF_THE_PAGE = {
    work: ['tabs', 'activeTabId'],
    settings: [
        'copiedTabs',
        'projectName',
        'sortColumn',
        'decimals',
        'playOnTabChange',
        'beatsPerMinute',
        'player',
        'waveformWindowSeconds',
    ],
    mendedRatherThanRestored: ['selectedTabIds'],
} satisfies Record<string, (keyof AppState)[]>;

/** What the store takes: a change to the page, or a move along the changes behind it. */
export type StoreAction = Action | { type: 'undo' } | { type: 'redo' };

/** An action with the moment it arrived, which is what tells a burst from a change of its own. */
export type Arriving = { action: StoreAction; at: number };

/**
 * Stamps each action with the moment it arrives, so that the reducer needs no clock of its own.
 *
 * A test hands the reducer its own times, and so reads the same however fast it runs.
 */
export const stamping =
    (stamp: (arriving: Arriving) => void): ((action: StoreAction) => void) =>
    (action) =>
        stamp({ action, at: Date.now() });

/** The page as it stands, with the work to go back to and the work to come forward to. */
export type History = {
    page: AppState;
    behind: Work[];
    ahead: Work[];
    /** What the last change was made of, and when, so a burst can tell whether it continues one. */
    lastChange: { joins: string; at: number } | null;
};

export const startingFrom = (page: AppState): History => ({
    page,
    behind: [],
    ahead: [],
    lastChange: null,
});

const workOf = ({ tabs, activeTabId }: AppState): Work => ({ tabs, activeTabId });

const pageWithWork = (page: AppState, work: Work): AppState =>
    keepThePickedWhole({ ...page, ...work });

const sameWork = (page: AppState, work: Work): boolean =>
    page.tabs === work.tabs && page.activeTabId === work.activeTabId;

/** What an action does to the history. */
type ChangeKind =
    /** One press of Ctrl+Z takes it back. */
    | 'ownChange'
    /** A run of them close enough together makes one change. */
    | 'burst'
    /** It changes the page and leaves the history as it stands. */
    | 'recordsNothing';

/**
 * What each action does to the history.
 *
 * An action added later fails to compile until it is named here, so a change to the page cannot
 * quietly fall outside what Ctrl+Z reaches. Opening a project is not among them: it puts other work
 * on the page, and is answered before this is read.
 */
const changeKindOf: Record<Exclude<Action['type'], 'replaceState'>, ChangeKind> = {
    addTab: 'ownChange',
    closeActiveTab: 'ownChange',
    moveActiveTab: 'ownChange',
    moveTab: 'ownChange',
    setTabColor: 'ownChange',
    pasteTabs: 'ownChange',
    togglePinned: 'ownChange',
    pickEnteredChord: 'ownChange',
    setTabName: 'ownChange',
    setChordText: 'ownChange',
    setReferenceText: 'ownChange',
    setBeats: 'ownChange',
    // A drag emits one of these per pixel crossed, so a drag is one change rather than hundreds.
    setNoteVolume: 'burst',
    setIntegerLimit: 'ownChange',
    setToleranceCents: 'ownChange',
    setDivisions: 'ownChange',

    // Moving between tabs is not an edit, and a run through the tabs moves once a beat.
    selectTab: 'recordsNothing',
    stepTab: 'recordsNothing',
    visitTab: 'recordsNothing',
    // Playback bookkeeping, written by every play button.
    setLastPlayed: 'recordsNothing',
    // Fills the clipboard and changes nothing on the page.
    copySelectedTabs: 'recordsNothing',
    // Settings, which taking back a change leaves alone.
    setSortColumn: 'recordsNothing',
    setDecimals: 'recordsNothing',
    setPlayOnTabChange: 'recordsNothing',
    setBeatsPerMinute: 'recordsNothing',
    setPlayerSettings: 'recordsNothing',
    setWaveformWindowSeconds: 'recordsNothing',
    setProjectName: 'recordsNothing',
};

/**
 * What a burst of an action joins, so that a run of them makes one change and two runs make two.
 *
 * The volume of one note on one tab is its own run: the action names no tab, so the tab is read off
 * the page as it stood before it.
 */
const burstJoins = (page: AppState, action: Action): string => {
    switch (action.type) {
        case 'setNoteVolume':
            return `volume:${page.activeTabId}:${action.note}`;
        default:
            return action.type;
    }
};

const continuesTheChangeBefore = (history: History, joins: string, at: number): boolean =>
    history.lastChange !== null &&
    history.lastChange.joins === joins &&
    at - history.lastChange.at < BURST_PAUSE_MS;

/**
 * Holds the page and the work behind and ahead of it, so that any run of changes can be walked back.
 *
 * Undo puts the work as it stands onto what lies ahead before replacing it, so the same number of
 * redo presses brings back exactly the page that was there — including whatever was changed since
 * the last change was recorded.
 */
export function historyReducer(history: History, { action, at }: Arriving): History {
    if (action.type === 'undo') {
        const back = history.behind.at(-1);
        if (!back) return history;
        return {
            page: pageWithWork(history.page, back),
            behind: history.behind.slice(0, -1),
            ahead: [workOf(history.page), ...history.ahead],
            lastChange: null,
        };
    }

    if (action.type === 'redo') {
        const [forward, ...rest] = history.ahead;
        if (!forward) return history;
        return {
            // Coming back the way you went is not itself a change, so this push is not capped.
            page: pageWithWork(history.page, forward),
            behind: [...history.behind, workOf(history.page)],
            ahead: rest,
            lastChange: null,
        };
    }

    const page = reducer(history.page, action);

    // Opening a project puts other work on the page, which nothing recorded before it belongs to.
    if (action.type === 'replaceState') return startingFrom(page);

    const kind = changeKindOf[action.type];

    // Leaving the last change as it stands, so that a play button pressed part-way through typing
    // neither puts what lies ahead out of reach nor breaks the burst in two.
    if (kind === 'recordsNothing') return { ...history, page };

    // A page asked for what it already shows has nothing to take back.
    const was = workOf(history.page);
    if (sameWork(page, was)) return { ...history, page };

    const joins = kind === 'burst' ? burstJoins(history.page, action) : null;

    // The change already behind the page is the one to go back to, so this adds none of its own.
    if (joins !== null && continuesTheChangeBefore(history, joins, at)) {
        return { ...history, page, lastChange: { joins, at } };
    }

    return {
        page,
        behind: [...history.behind, was].slice(-MOST_CHANGES_KEPT),
        ahead: [],
        lastChange: joins === null ? null : { joins, at },
    };
}
