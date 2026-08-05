import { MAX_PINNED } from '../lib/laneColors';
import type { Waveform } from '../lib/chordPlayer';
import {
    LONGEST_WAVEFORM_WINDOW_SECONDS,
    SHORTEST_WAVEFORM_WINDOW_SECONDS,
} from './reducer';
import type { AppState, ChordTab } from './types';

const STORAGE_KEY = 'microtonal-tools/chord-ratio-finder';

/**
 * Shape of the stored state.
 *
 * A stored entry written under a different number is discarded rather than migrated, so a changed
 * shape costs the reader one visit's work instead of risking a broken page.
 */
const STORAGE_VERSION = 3;

const WAVEFORMS: Waveform[] = ['sine', 'triangle', 'sawtooth', 'square'];

/**
 * Reads back the state saved on a previous visit.
 *
 * Returns null when nothing is saved, when the browser refuses storage, or when what is there does
 * not match the shape the app expects — anything unreadable is treated as a first visit.
 */
export function loadState(storage: Storage | null = browserStorage()): AppState | null {
    if (!storage) return null;

    let stored: unknown;
    try {
        const text = storage.getItem(STORAGE_KEY);
        if (text === null) return null;
        stored = JSON.parse(text);
    } catch {
        return null;
    }

    if (!isRecord(stored) || stored.version !== STORAGE_VERSION) return null;
    return readState(stored.state);
}

/** Writes the state for the next visit, and does nothing when the browser refuses storage. */
export function saveState(state: AppState, storage: Storage | null = browserStorage()): void {
    if (!storage) return;
    try {
        storage.setItem(STORAGE_KEY, JSON.stringify({ version: STORAGE_VERSION, state }));
    } catch {
        // A browser with storage switched off or full keeps working, without remembering anything.
    }
}

export function clearState(storage: Storage | null = browserStorage()): void {
    try {
        storage?.removeItem(STORAGE_KEY);
    } catch {
        // Nothing to clear if storage cannot be reached.
    }
}

function browserStorage(): Storage | null {
    try {
        return typeof localStorage === 'undefined' ? null : localStorage;
    } catch {
        // Reaching localStorage itself throws when the browser blocks storage for the page.
        return null;
    }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null && !Array.isArray(value);

const isFiniteNumber = (value: unknown): value is number =>
    typeof value === 'number' && Number.isFinite(value);

const isStringArray = (value: unknown): value is string[] =>
    Array.isArray(value) && value.every((entry) => typeof entry === 'string');

function readState(value: unknown): AppState | null {
    if (!isRecord(value)) return null;

    const tabs: ChordTab[] = [];
    if (!Array.isArray(value.tabs)) return null;
    for (const entry of value.tabs) {
        const tab = readTab(entry);
        if (!tab) return null;
        tabs.push(tab);
    }
    if (tabs.length === 0) return null;

    const player = readPlayer(value.player);
    if (!player) return null;

    if (typeof value.playOnTabChange !== 'boolean') return null;

    if (
        !isFiniteNumber(value.waveformWindowSeconds) ||
        value.waveformWindowSeconds < SHORTEST_WAVEFORM_WINDOW_SECONDS ||
        value.waveformWindowSeconds > LONGEST_WAVEFORM_WINDOW_SECONDS
    ) {
        return null;
    }

    // A tab in front that is no longer among the tabs is repaired rather than thrown away.
    const activeTabId =
        typeof value.activeTabId === 'string' && tabs.some((tab) => tab.id === value.activeTabId)
            ? value.activeTabId
            : tabs[0].id;

    return {
        tabs,
        activeTabId,
        playOnTabChange: value.playOnTabChange,
        player,
        waveformWindowSeconds: value.waveformWindowSeconds,
    };
}

function readTab(value: unknown): ChordTab | null {
    if (!isRecord(value)) return null;
    if (typeof value.id !== 'string' || value.id.length === 0) return null;
    if (typeof value.chordText !== 'string' || typeof value.referenceText !== 'string') return null;
    if (!isFiniteNumber(value.integerLimit) || !isFiniteNumber(value.toleranceCents)) return null;
    if (!isFiniteNumber(value.colorSlot) || value.colorSlot < 0) return null;
    if (value.sortColumn !== 'rms' && value.sortColumn !== 'largestInteger') return null;
    if (!isStringArray(value.history)) return null;
    if (!isFiniteNumber(value.historyIndex)) return null;
    if (
        !Array.isArray(value.pinnedChords) ||
        value.pinnedChords.length !== MAX_PINNED ||
        !value.pinnedChords.every((chord) => chord === null || typeof chord === 'string')
    ) {
        return null;
    }
    if (value.lastPlayed !== null && typeof value.lastPlayed !== 'string') return null;

    return {
        id: value.id,
        chordText: value.chordText,
        integerLimit: value.integerLimit,
        toleranceCents: value.toleranceCents,
        referenceText: value.referenceText,
        pinnedChords: value.pinnedChords as (string | null)[],
        lastPlayed: value.lastPlayed,
        sortColumn: value.sortColumn,
        history: value.history,
        // Stepping through chords needs a position the list actually holds.
        historyIndex: Math.max(-1, Math.min(value.historyIndex, value.history.length - 1)),
        colorSlot: value.colorSlot,
    };
}

function readPlayer(value: unknown): AppState['player'] | null {
    if (!isRecord(value)) return null;
    if (!isFiniteNumber(value.volume) || value.volume < 0 || value.volume > 1) return null;
    if (!isFiniteNumber(value.decaySeconds) || value.decaySeconds < 0) return null;
    if (!WAVEFORMS.includes(value.waveform as Waveform)) return null;

    return {
        volume: value.volume,
        waveform: value.waveform as Waveform,
        decaySeconds: value.decaySeconds,
    };
}
