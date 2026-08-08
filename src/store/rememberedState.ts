import type { PlayerSettings } from '../lib/chordPlayer';

export type TabId = string;

/** Which column the ratio chords are ordered by. */
export type SortColumn = 'rms' | 'complexity' | 'limit' | 'deviation';

/** One chord as it was entered, with the pitch it was written against. */
export type RecordedChord = {
    /** The chord as it was typed, written the one way every chord is kept. */
    chordText: string;
    /** What 0 cents meant at the time, as it was typed. */
    referenceText: string;
};

/** Everything one chord tab remembers while other tabs are in front. */
export type ChordTab = {
    id: TabId;
    /** Name the reader gave this tab, or null for the name the chord in it gives it. */
    name: string | null;
    /** Beats this tab is held for while the tabs play in turn, as the reader wrote the count. */
    beats: string;
    /** How loud each note of this tab's chord stands against the others, lowest note first. */
    noteVolumes: number[];
    chordText: string;
    integerLimit: number;
    toleranceCents: number;
    /** Steps the octave is divided into for the scale the chord is played on. */
    divisions: number;
    referenceText: string;
    /**
     * One entry per plot colour; a ratio chord holds its entry until unpinned.
     *
     * A pinned chord is drawn from its integers against the chord in the field, so it stays on the
     * plot whatever the search settings are narrowed to.
     */
    pinnedChords: (string | null)[];
    /** Chord this tab sounded most recently, played again on returning to the tab. */
    lastPlayed: string | null;
    /** Chords entered in this tab that read as a chord, oldest first. */
    enteredChords: RecordedChord[];
    /** Fixes the tab's colour for as long as it exists. */
    colorSlot: number;
};

/**
 * A field whose text the page holds while it is being typed, rather than the field itself.
 *
 * Every field standing for part of the work is one of these, however short. A field left holding
 * its own draft keeps what was typed on the way out, landing a change after the reader has taken
 * one back and putting what lay ahead out of reach.
 */
export type FieldName =
    | 'chord'
    | 'referencePitch'
    | 'beats'
    | 'integerLimit'
    | 'divisions'
    | 'toleranceCents';

/**
 * Text standing in a field before Enter or blur keeps it, and where it stands.
 *
 * A draft belongs to the tab it was typed in. A run through the tabs moves the tab in front without
 * the reader having left anything, so the draft waits for its own tab to come round again rather
 * than showing against another tab's chord.
 */
export type Draft = { tabId: TabId; field: FieldName; text: string };

export type AppState = {
    tabs: ChordTab[];
    activeTabId: TabId;
    /**
     * Tabs picked out to be acted on together, always holding the tab in front.
     *
     * Colouring, copying, and playing in turn all work on these, so one tab picked out is the
     * ordinary case rather than a special one.
     */
    selectedTabIds: TabId[];
    /** Tabs taken to be pasted, kept for as long as the page is open rather than saved. */
    copiedTabs: ChordTab[];
    /** Name the work on the page is kept under, or null while it is kept under none. */
    projectName: string | null;
    /** Which column the chords that fit are ranked by, in every tab. */
    sortColumn: SortColumn;
    /** Decimals every number on the page is shown to. */
    decimals: number;
    /** Sounds a tab's chord when you move to it. */
    playOnTabChange: boolean;
    /** How fast the picked-out tabs play in turn, in beats each minute. */
    beatsPerMinute: number;
    /** Output settings, shared by every tab. */
    player: PlayerSettings;
    /** Seconds of sound the circle plot draws. */
    waveformWindowSeconds: number;
    /**
     * Text standing in a field before it is kept, or null while no field is part-way typed into.
     *
     * One slot is enough: only one field can hold the caret.
     */
    draft: Draft | null;
    /** A field the caret belongs in, put there by a change being taken back or put forward. */
    focusDraftField: FieldName | null;
};

export type Action =
    | { type: 'replaceState'; state: AppState }
    /** Opens a tab beside the one in front, or at the end of the strip. */
    | { type: 'addTab'; where?: 'afterActive' | 'end' }
    | { type: 'closeActiveTab' }
    /**
     * Puts a tab in front.
     *
     * `add` picks it out alongside those already picked, or drops it from them; `through` picks out
     * every tab between the one in front and this one. Neither leaves the tab in front unpicked.
     */
    | { type: 'selectTab'; id: TabId; add?: boolean; through?: boolean }
    /** Gives every picked-out tab the same colour. */
    | { type: 'setTabColor'; colorSlot: number }
    | { type: 'copySelectedTabs' }
    /** Puts a copy of every taken tab after the last picked-out tab, and picks out the copies. */
    | { type: 'pasteTabs' }
    | { type: 'stepTab'; by: number }
    | { type: 'moveActiveTab'; by: number }
    | { type: 'moveTab'; id: TabId; toIndex: number }
    | { type: 'setChordText'; chordText: string }
    /** Names the tab in front, or hands it back to the chord in it. */
    | { type: 'setTabName'; name: string | null }
    | { type: 'setBeats'; beats: string }
    | { type: 'setNoteVolume'; note: number; volume: number }
    | { type: 'setReferenceText'; referenceText: string }
    | { type: 'setIntegerLimit'; integerLimit: number }
    | { type: 'setToleranceCents'; toleranceCents: number }
    | { type: 'setDivisions'; divisions: number }
    | { type: 'setSortColumn'; sortColumn: SortColumn }
    /** Remembers the chord this tab sounded, to be sounded again on returning to it. */
    | { type: 'setLastPlayed'; chord: string }
    /** Puts a chord out of the tab's record back in the fields, with the pitch it was written against. */
    | { type: 'pickEnteredChord'; index: number }
    | { type: 'togglePinned'; chord: string }
    | { type: 'setProjectName'; projectName: string | null }
    | { type: 'setPlayOnTabChange'; playOnTabChange: boolean }
    | { type: 'setBeatsPerMinute'; beatsPerMinute: number }
    | { type: 'setDecimals'; decimals: number }
    /** Puts a tab in front, leaving the picked-out tabs as they are. */
    | { type: 'visitTab'; id: TabId }
    | { type: 'setPlayerSettings'; player: PlayerSettings }
    | { type: 'setWaveformWindowSeconds'; seconds: number }
    /** Holds what has been typed into a field so far, before the reader has finished with it. */
    | { type: 'typeInField'; field: FieldName; text: string }
    /** The field could not keep what was typed, or it was what the field already held. */
    | { type: 'putFieldBack'; field: FieldName }
    /** Escape in a field: what was typed is thrown away. */
    | { type: 'discardDraft'; field: FieldName }
    /** A field saying it has taken the caret that a change taken back asked it to take. */
    | { type: 'takeDraftFocus' };
