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
    /** Which entry the chord field is showing, moved by undo and redo. */
    enteredChordsIndex: number;
    /** Fixes the tab's colour for as long as it exists. */
    colorSlot: number;
};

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
    | { type: 'recordEnteredChord'; entry: RecordedChord }
    | { type: 'stepEnteredChords'; by: number }
    | { type: 'pickEnteredChord'; index: number }
    | { type: 'togglePinned'; chord: string }
    | { type: 'releasePinsOfOtherNoteCount'; noteCount: number }
    | { type: 'setProjectName'; projectName: string | null }
    | { type: 'setPlayOnTabChange'; playOnTabChange: boolean }
    | { type: 'setBeatsPerMinute'; beatsPerMinute: number }
    | { type: 'setDecimals'; decimals: number }
    /** Puts a tab in front, leaving the picked-out tabs as they are. */
    | { type: 'visitTab'; id: TabId }
    | { type: 'setPlayerSettings'; player: PlayerSettings }
    | { type: 'setWaveformWindowSeconds'; seconds: number };
