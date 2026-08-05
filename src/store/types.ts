import type { PlayerSettings } from '../lib/chordPlayer';
import type { SortColumn } from '../components/CandidateTable';

export type TabId = string;

/** Everything one chord tab remembers while other tabs are in front. */
export type ChordTab = {
    id: TabId;
    chordText: string;
    integerLimit: number;
    toleranceCents: number;
    referenceText: string;
    /** One entry per plot colour; a ratio chord holds its entry until unpinned. */
    pinnedChords: (string | null)[];
    sortColumn: SortColumn;
    /** Chord entries that read as cent values, oldest first. */
    history: string[];
    /** Which entry the chord field is showing, moved by undo and redo. */
    historyIndex: number;
    /** Fixes the tab's colour for as long as it exists. */
    colorSlot: number;
};

export type AppState = {
    tabs: ChordTab[];
    activeTabId: TabId;
    /** Sounds a tab's chord when you move to it. */
    playOnTabChange: boolean;
    /** Output settings, shared by every tab. */
    player: PlayerSettings;
    /** Seconds of sound the circle plot draws. */
    waveformWindowSeconds: number;
};

export type Action =
    | { type: 'addTab' }
    | { type: 'closeActiveTab' }
    | { type: 'selectTab'; id: TabId }
    | { type: 'stepTab'; by: number }
    | { type: 'moveActiveTab'; by: number }
    | { type: 'moveTab'; id: TabId; toIndex: number }
    | { type: 'patchActiveTab'; patch: Partial<Omit<ChordTab, 'id' | 'colorSlot'>> }
    | { type: 'recordHistory'; chordText: string }
    | { type: 'stepHistory'; by: number }
    | { type: 'togglePinned'; chord: string }
    | { type: 'releaseMissingPins'; available: string[] }
    | { type: 'setPlayOnTabChange'; playOnTabChange: boolean }
    | { type: 'setPlayerSettings'; player: PlayerSettings }
    | { type: 'setWaveformWindowSeconds'; seconds: number };
