import { keepThePickedWhole, reducer } from './reducer';
import type { Action, AppState, FieldName } from './rememberedState';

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
export type Work = Pick<AppState, 'tabs' | 'activeTabId' | 'draft'>;

/**
 * Every field of the page, told apart by what taking back a change does to it.
 *
 * Two are in neither list. Restoring the picking would drag the picked-out tabs back from wherever
 * the reader has since put them, so it is mended after a restore rather than restored. Which field
 * the caret belongs in is asked for by a restore and answered once, so restoring it would pull the
 * caret into a field the reader is not in every time a later change landed on the same page.
 */
export const FIELDS_OF_THE_PAGE = {
    work: ['tabs', 'activeTabId', 'draft'],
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
    neitherWorkNorSetting: ['selectedTabIds', 'focusDraftField'],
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

const workOf = ({ tabs, activeTabId, draft }: AppState): Work => ({ tabs, activeTabId, draft });

/** A restored draft is only there to be read with the caret in it, so the field is asked to take it. */
const pageWithWork = (page: AppState, work: Work): AppState =>
    keepThePickedWhole({ ...page, ...work, focusDraftField: work.draft?.field ?? null });

const sameWork = (page: AppState, work: Work): boolean =>
    page.tabs === work.tabs && page.activeTabId === work.activeTabId && page.draft === work.draft;

/** What an action does to the history. */
type ChangeKind =
    /** It is recorded, either as a change of its own or folded into the one before it. */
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
    setTabName: 'ownChange',
    setChordText: 'ownChange',
    setReferenceText: 'ownChange',
    setBeats: 'ownChange',
    setNoteVolume: 'ownChange',
    setIntegerLimit: 'ownChange',
    setToleranceCents: 'ownChange',
    setDivisions: 'ownChange',
    typeInField: 'ownChange',
    putFieldBack: 'ownChange',
    discardDraft: 'ownChange',

    // Moving between tabs is not an edit, and a run through the tabs moves once a beat.
    selectTab: 'recordsNothing',
    stepTab: 'recordsNothing',
    visitTab: 'recordsNothing',
    // Playback bookkeeping, written by every play button.
    setLastPlayed: 'recordsNothing',
    // Fills the clipboard and changes nothing on the page.
    copySelectedTabs: 'recordsNothing',
    // A field saying it has taken the caret a change taken back asked it to take.
    takeDraftFocus: 'recordsNothing',
    // Settings, which taking back a change leaves alone.
    setSortColumn: 'recordsNothing',
    setDecimals: 'recordsNothing',
    setPlayOnTabChange: 'recordsNothing',
    setBeatsPerMinute: 'recordsNothing',
    setPlayerSettings: 'recordsNothing',
    setWaveformWindowSeconds: 'recordsNothing',
    setProjectName: 'recordsNothing',
};

/** What a recorded action folds into, so that a run of them makes one change and two runs make two. */
type Burst = { joins: string; whateverThePause: boolean } | null;

/**
 * Which run of changes an action belongs to, or null for one that stands alone.
 *
 * The volume of one note on one tab is its own run: the action names no tab, so the tab is read off
 * the page as it stood before the action. Keeping a field belongs to the typing that led to it,
 * whatever the pause, since the wait before pressing Enter is the reader thinking rather than a
 * fresh edit — but only where a draft was open, which is what tells a typed entry from the same
 * action dispatched by a button.
 */
const burstOf = (page: AppState, action: Action): Burst => {
    switch (action.type) {
        case 'setNoteVolume':
            return { joins: `volume:${page.activeTabId}:${action.note}`, whateverThePause: false };
        case 'typeInField':
            return { joins: `field:${action.field}`, whateverThePause: false };
        case 'setChordText':
            return foldingIntoTheDraft(page, 'chord');
        case 'setReferenceText':
            return foldingIntoTheDraft(page, 'referencePitch');
        case 'setBeats':
            return foldingIntoTheDraft(page, 'beats');
        case 'setIntegerLimit':
            return foldingIntoTheDraft(page, 'integerLimit');
        case 'setDivisions':
            return foldingIntoTheDraft(page, 'divisions');
        case 'setToleranceCents':
            return foldingIntoTheDraft(page, 'toleranceCents');
        case 'putFieldBack':
            return foldingIntoTheDraft(page, page.draft?.field);
        default:
            return null;
    }
};

const foldingIntoTheDraft = (page: AppState, field: FieldName | undefined): Burst =>
    field !== undefined && page.draft?.field === field
        ? { joins: `field:${field}`, whateverThePause: true }
        : null;

const continuesTheChangeBefore = (history: History, burst: NonNullable<Burst>, at: number): boolean =>
    history.lastChange !== null &&
    history.lastChange.joins === burst.joins &&
    (burst.whateverThePause || at - history.lastChange.at < BURST_PAUSE_MS);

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

    // Leaving the last change as it stands, so that a play button pressed part-way through typing
    // neither puts what lies ahead out of reach, nor wipes the draft, nor breaks the burst in two.
    // Another tab coming to the front does end the run: what is typed next belongs to that tab.
    if (changeKindOf[action.type] === 'recordsNothing') {
        const movedTab = page.activeTabId !== history.page.activeTabId;
        return { ...history, page, lastChange: movedTab ? null : history.lastChange };
    }

    // Anything recorded settles the field it came from, one keystroke aside.
    const settled = action.type === 'typeInField' ? page : withNoDraft(page);

    // A page asked for what it already shows has nothing to take back.
    const was = workOf(history.page);
    if (sameWork(settled, was)) return { ...history, page: settled };

    const burst = burstOf(history.page, action);

    // Keeping a field ends the run it belongs to: pressing Enter is the reader saying this entry is
    // finished, so what they type next is a fresh change however soon it comes.
    const carriesOn = burst && !burst.whateverThePause ? { joins: burst.joins, at } : null;

    // The change already behind the page is the one to go back to, so this adds none of its own.
    if (burst && continuesTheChangeBefore(history, burst, at)) {
        return { ...history, page: settled, lastChange: carriesOn };
    }

    return {
        page: settled,
        behind: [...history.behind, was].slice(-MOST_CHANGES_KEPT),
        ahead: [],
        lastChange: carriesOn,
    };
}

/** A draft waiting on another tab is that tab's, so a change made here leaves it standing. */
const withNoDraft = (page: AppState): AppState =>
    page.draft === null || page.draft.tabId !== page.activeTabId
        ? page
        : { ...page, draft: null };
