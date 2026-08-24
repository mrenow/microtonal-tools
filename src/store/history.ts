import { keepThePickedWhole, reducer } from './reducer';
import type { Action, AppState, FieldName } from './rememberedState';

/** Changes kept behind the page at most, being about as far back as a reader means to reach. */
const MOST_CHANGES_KEPT = 200;

/** Quiet time that ends a burst, so that what follows it is a change of its own. */
export const BURST_PAUSE_MS = 500;

const WORK_FIELDS = ['tabs', 'activeTabId', 'draft', 'sounds'] as const;

/**
 * The part of the page taking back a change puts back.
 *
 * Which tab is in front is part of it, so taking back a change made on another tab brings that tab
 * forward to show it happening. Everything outside it is a setting, and stays where the reader put
 * it however far back they go.
 */
export type Work = Pick<AppState, (typeof WORK_FIELDS)[number]>;

/** Every field of the page, told apart by what taking back a change does to it. */
export const WHAT_UNDO_DOES_TO_EACH_FIELD = {
    work: ['tabs', 'activeTabId', 'draft', 'sounds'],
    settings: [
        'copiedTabs',
        'projectName',
        'sortColumn',
        'decimals',
        'concertPitchHz',
        'anchorInBaseNoteField',
        'resultCount',
        'listsTheNearestSemitoneChord',
        'listsTheNearestQuarterToneChord',
        'playOnTabChange',
        'soundFollowsTheField',
        'beatsPerMinute',
        'player',
        'waveformWindowSeconds',
        'editingSoundId',
        'screen',
    ],
    // Restoring the picking would drag the picked-out tabs back from wherever the reader has
    // since put them, and the caret is asked for by a restore, or by a tab being opened, rather
    // than carried through one.
    settledByARestore: ['selectedTabIds', 'focusDraftField', 'openedTabId'],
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

const workOf = ({ tabs, activeTabId, draft, sounds }: AppState): Work => ({
    tabs,
    activeTabId,
    draft,
    sounds,
});

const pageWithWork = (page: AppState, work: Work): AppState =>
    keepThePickedWhole({
        ...page,
        ...work,
        // A restored entry is only there to be read with the caret in it, and only the field it
        // belongs to can take one. One waiting on another tab is asked for nothing.
        focusDraftField:
            work.draft?.tabId === work.activeTabId ? (work.draft?.field ?? null) : null,
        // Only a tab being opened asks the chord field for the caret, which a restore is not.
        openedTabId: null,
    });

const sameWork = (page: AppState, work: Work): boolean =>
    WORK_FIELDS.every((field) => page[field] === work[field]);

/** What an action does to the history: it is written into it, or it leaves it as it stands. */
type ChangeKind = 'recorded' | 'recordsNothing';

/**
 * What each action does to the history.
 *
 * An action added later fails to compile until it is named here, so a change to the page cannot
 * quietly fall outside what Ctrl+Z reaches. Opening a project is not among them: it puts other work
 * on the page, and is answered before this is read.
 */
const changeKindOf: Record<Exclude<Action['type'], 'replaceState'>, ChangeKind> = {
    addTab: 'recorded',
    closeActiveTab: 'recorded',
    moveActiveTab: 'recorded',
    moveTab: 'recorded',
    setTabColor: 'recorded',
    pasteTabs: 'recorded',
    togglePinned: 'recorded',
    pickEnteredChord: 'recorded',
    setTabName: 'recorded',
    setChordText: 'recorded',
    putChordInFields: 'recorded',
    setReferenceText: 'recorded',
    setBeats: 'recorded',
    // How a tab's chord ends is part of that tab's work, as its beats are.
    setEnding: 'recorded',
    setNoteVolume: 'recorded',
    setChordVolume: 'recorded',
    setBendCents: 'recorded',
    setLowestNumberLimit: 'recorded',
    setLimitAtMost: 'recorded',
    setRatioSearchText: 'recorded',
    setToleranceCents: 'recorded',
    setAnchorNote: 'recorded',
    setDivisions: 'recorded',
    typeInField: 'recorded',
    // The chord a tab sounds is part of its work, so what it will sound on arrival can be taken
    // back. Nothing here touches the audio, so taking it back leaves the sound as it is.
    setLastPlayed: 'recorded',
    putFieldBack: 'recorded',
    discardDraft: 'recorded',
    // A sound the reader built is part of the project's work, as its tabs are, so every harmonic
    // placed and every sound added or dropped is a change Ctrl+Z reaches.
    addSoundCopiedFrom: 'recorded',
    renameSound: 'recorded',
    deleteSound: 'recorded',
    addHarmonic: 'recorded',
    placeHarmonic: 'recorded',
    deleteHarmonic: 'recorded',

    // Moving between tabs is not an edit, and a run through the tabs moves once a beat.
    selectTab: 'recordsNothing',
    stepTab: 'recordsNothing',
    visitTab: 'recordsNothing',
    // Fills the clipboard and changes nothing on the page.
    copySelectedTabs: 'recordsNothing',
    // A field saying it has taken the caret a change taken back, or a tab opening, asked it to take.
    takeDraftFocus: 'recordsNothing',
    takeOpenedFocus: 'recordsNothing',
    // Settings, which taking back a change leaves alone.
    setSortColumn: 'recordsNothing',
    setDecimals: 'recordsNothing',
    setConcertPitch: 'recordsNothing',
    setAnchorInBaseNoteField: 'recordsNothing',
    setResultCount: 'recordsNothing',
    setListsTheNearestSemitoneChord: 'recordsNothing',
    setListsTheNearestQuarterToneChord: 'recordsNothing',
    setPlayOnTabChange: 'recordsNothing',
    setSoundFollowsTheField: 'recordsNothing',
    setBeatsPerMinute: 'recordsNothing',
    setPlayerSettings: 'recordsNothing',
    setWaveformWindowSeconds: 'recordsNothing',
    setProjectName: 'recordsNothing',
    // Which screen is in front, and which sound is open on the Sounds screen, are where the reader
    // is rather than what they have made.
    showScreen: 'recordsNothing',
    editSound: 'recordsNothing',
};

/** What a recorded action folds into, so that a run of them makes one change and two runs make two. */
type Burst = { joins: string; whateverThePause: boolean };

/**
 * Which run of changes an action belongs to, or null for one that stands alone.
 *
 * The volume of one note on one tab, a tab's chord volume, and a tab's bend are each their own run:
 * the action names no tab, so the tab is read off the page as it stood before the action. Keeping a field belongs to the typing that led to it,
 * whatever the pause, since the wait before pressing Enter is the reader thinking rather than a
 * fresh edit — but only where a draft was open, which is what tells a typed entry from the same
 * action dispatched by a button.
 */
const burstOf = (page: AppState, action: Action): Burst | null => {
    switch (action.type) {
        case 'setNoteVolume':
            return { joins: `volume:${page.activeTabId}:${action.note}`, whateverThePause: false };
        case 'setChordVolume':
            return { joins: `chordVolume:${page.activeTabId}`, whateverThePause: false };
        case 'setBendCents':
            // The slider and the field beside it make the same change, so a bend typed into the
            // field belongs to that typing and a bend dragged is a run of its own.
            return (
                foldingIntoTheDraft(page, 'bend') ?? {
                    joins: `bend:${page.activeTabId}`,
                    whateverThePause: false,
                }
            );
        case 'placeHarmonic':
            // One drag of one harmonic is one change, wherever the drag carries it.
            return { joins: `harmonic:${action.id}:${action.at}`, whateverThePause: false };
        case 'renameSound':
            return { joins: `soundName:${action.id}`, whateverThePause: false };
        case 'typeInField':
            return { joins: `field:${action.field}`, whateverThePause: false };
        case 'setChordText':
            return foldingIntoTheDraft(page, 'chord');
        case 'setReferenceText':
            return foldingIntoTheDraft(page, 'referencePitch');
        case 'setBeats':
            return foldingIntoTheDraft(page, 'beats');
        case 'setLowestNumberLimit':
            return foldingIntoTheDraft(page, 'lowestNumberLimit');
        case 'setLimitAtMost':
            return foldingIntoTheDraft(page, 'limitAtMost');
        case 'setRatioSearchText':
            return foldingIntoTheDraft(page, 'ratioSearch');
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

const foldingIntoTheDraft = (page: AppState, field: FieldName | undefined): Burst | null =>
    field !== undefined && page.draft?.field === field
        ? { joins: `field:${field}`, whateverThePause: true }
        : null;

const continuesTheChangeBefore = (history: History, burst: Burst, at: number): boolean =>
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

    // A page asked for what it already shows has nothing to take back.
    const was = workOf(history.page);
    if (sameWork(page, was)) return { ...history, page };

    const burst = burstOf(history.page, action);

    // Keeping a field ends the run it belongs to: pressing Enter is the reader saying this entry is
    // finished, so what they type next is a fresh change however soon it comes.
    const carriesOn = burst && !burst.whateverThePause ? { joins: burst.joins, at } : null;

    // The change already behind the page is the one to go back to, so this adds none of its own.
    if (burst && continuesTheChangeBefore(history, burst, at)) {
        return { ...history, page, lastChange: carriesOn };
    }

    return {
        page,
        behind: [...history.behind, was].slice(-MOST_CHANGES_KEPT),
        ahead: [],
        lastChange: carriesOn,
    };
}
