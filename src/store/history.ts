import { keepThePickedWhole, reducer } from './reducer';
import type { Action, AppState } from './rememberedState';

/** Changes kept behind the page at most, being about as far back as a reader means to reach. */
const MOST_CHANGES_KEPT = 200;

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

/** The page as it stands, with the work to go back to and the work to come forward to. */
export type History = {
    page: AppState;
    behind: Work[];
    ahead: Work[];
};

export const startingFrom = (page: AppState): History => ({ page, behind: [], ahead: [] });

const workOf = ({ tabs, activeTabId }: AppState): Work => ({ tabs, activeTabId });

const pageWithWork = (page: AppState, work: Work): AppState =>
    keepThePickedWhole({ ...page, ...work });

const sameWork = (page: AppState, work: Work): boolean =>
    page.tabs === work.tabs && page.activeTabId === work.activeTabId;

/** What an action does to the history. */
type ChangeKind =
    /** One press of Ctrl+Z takes it back. */
    | 'ownChange'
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
    stepEnteredChords: 'ownChange',
    setTabName: 'ownChange',
    setChordText: 'ownChange',
    setReferenceText: 'ownChange',
    setBeats: 'ownChange',
    setNoteVolume: 'ownChange',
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
 * Holds the page and the work behind and ahead of it, so that any run of changes can be walked back.
 *
 * Undo puts the work as it stands onto what lies ahead before replacing it, so the same number of
 * redo presses brings back exactly the page that was there — including whatever was changed since
 * the last change was recorded.
 */
export function historyReducer(history: History, action: StoreAction): History {
    if (action.type === 'undo') {
        const back = history.behind.at(-1);
        if (!back) return history;
        return {
            page: pageWithWork(history.page, back),
            behind: history.behind.slice(0, -1),
            ahead: [workOf(history.page), ...history.ahead],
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
        };
    }

    const page = reducer(history.page, action);

    // Opening a project puts other work on the page, which nothing recorded before it belongs to.
    if (action.type === 'replaceState') return startingFrom(page);

    if (changeKindOf[action.type] === 'recordsNothing') return { ...history, page };

    // A page asked for what it already shows has nothing to take back.
    const was = workOf(history.page);
    if (sameWork(page, was)) return { ...history, page };

    return { page, behind: [...history.behind, was].slice(-MOST_CHANGES_KEPT), ahead: [] };
}
