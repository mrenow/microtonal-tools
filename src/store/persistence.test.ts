import { beforeEach, describe, expect, it } from 'vitest';
import {
    clearState,
    loadState,
    projectFileName,
    readProjectText,
    saveState,
    writeProjectText,
} from './persistence';
import { initialState, reducer } from './reducer';
import type { Action, AppState } from './types';

/** A stand-in for the browser's own storage, so these tests never touch a real one. */
class MemoryStorage implements Storage {
    private entries = new Map<string, string>();

    get length(): number {
        return this.entries.size;
    }
    clear(): void {
        this.entries.clear();
    }
    getItem(key: string): string | null {
        return this.entries.get(key) ?? null;
    }
    key(index: number): string | null {
        return [...this.entries.keys()][index] ?? null;
    }
    removeItem(key: string): void {
        this.entries.delete(key);
    }
    setItem(key: string, value: string): void {
        this.entries.set(key, value);
    }
    /** The single key the app writes, for tests that need to reach past the public interface. */
    onlyKey(): string {
        return this.key(0)!;
    }
}

const apply = (state: AppState, ...actions: Action[]): AppState => actions.reduce(reducer, state);

const workedOn = (): AppState =>
    apply(
        initialState(),
        { type: 'patchActiveTab', patch: { chordText: '4:5:6', integerLimit: 96 } },
        { type: 'recordHistory', entry: { chordText: '4:5:6', referenceText: 'C4' } },
        { type: 'togglePinned', chord: '4:5:6' },
        { type: 'patchActiveTab', patch: { lastPlayed: '4:5:6' } },
        { type: 'addTab' },
        { type: 'patchActiveTab', patch: { chordText: '700, 1100', referenceText: 'A4' } },
        { type: 'setPlayOnTabChange', playOnTabChange: true },
        { type: 'setPlayerSettings', player: { volume: 0.2, waveform: 'square', decaySeconds: 1.5 } },
        { type: 'setWaveformWindowSeconds', seconds: 0.2 },
    );

let storage: MemoryStorage;

beforeEach(() => {
    storage = new MemoryStorage();
});

describe('saving and reading back', () => {
    it('reads back everything a visit set up', () => {
        const state = workedOn();
        saveState(state, storage);
        expect(loadState(storage)).toEqual(state);
    });

    it('reports a first visit when nothing is saved', () => {
        expect(loadState(storage)).toBeNull();
    });

    it('reports a first visit once the saved project is cleared', () => {
        saveState(initialState(), storage);
        clearState(storage);
        expect(loadState(storage)).toBeNull();
    });

    it('carries on without remembering when the browser has no storage', () => {
        expect(loadState(null)).toBeNull();
        expect(() => saveState(initialState(), null)).not.toThrow();
        expect(() => clearState(null)).not.toThrow();
    });

    it('carries on when the browser refuses to write', () => {
        const refusing = new MemoryStorage();
        refusing.setItem = () => {
            throw new Error('quota');
        };
        expect(() => saveState(initialState(), refusing)).not.toThrow();
    });

    it('treats text that is not JSON as a first visit', () => {
        saveState(initialState(), storage);
        storage.setItem(storage.onlyKey(), 'not json');
        expect(loadState(storage)).toBeNull();
    });
});

describe('a project written before the format carried its name', () => {
    /** How the app wrote its state before the project format existed, chords recorded as text alone. */
    const legacyEntry = (state: AppState, version: number) => ({
        version,
        state: {
            tabs: state.tabs.map((tab) => ({
                ...tab,
                history: tab.history.map((entry) => entry.chordText),
            })),
            activeTabId: state.activeTabId,
            playOnTabChange: state.playOnTabChange,
            player: state.player,
            waveformWindowSeconds: state.waveformWindowSeconds,
        },
    });

    it.each([1, 2, 3])('reads an entry written under version %s', (version) => {
        const state = workedOn();
        saveState(state, storage);
        storage.setItem(storage.onlyKey(), JSON.stringify(legacyEntry(state, version)));

        // Those entries knew no scale, and recorded no pitch beside a chord.
        expect(loadState(storage)).toEqual({
            ...state,
            tabs: state.tabs.map((tab) => ({
                ...tab,
                divisions: 12,
                history: tab.history.map((entry) => ({
                    chordText: entry.chordText,
                    referenceText: tab.referenceText,
                })),
            })),
        });
    });

    it('gives a tab that recorded no chord to sound none', () => {
        const state = workedOn();
        const entry = legacyEntry(state, 3);
        for (const tab of entry.state.tabs) delete (tab as { lastPlayed?: unknown }).lastPlayed;

        saveState(state, storage);
        storage.setItem(storage.onlyKey(), JSON.stringify(entry));
        expect(loadState(storage)?.tabs.every((tab) => tab.lastPlayed === null)).toBe(true);
    });

    it('treats an entry written under a number no version ever used as a first visit', () => {
        saveState(initialState(), storage);
        storage.setItem(storage.onlyKey(), JSON.stringify({ version: 99, state: {} }));
        expect(loadState(storage)).toBeNull();
    });
});

describe('a project as a file', () => {
    it('reads back everything the project holds', () => {
        const state = workedOn();
        expect(readProjectText(writeProjectText(state))).toEqual(state);
    });

    it('writes the file laid out to be read, ending in a newline', () => {
        const text = writeProjectText(initialState());
        expect(text).toContain('\n  "version"');
        expect(text.endsWith('\n')).toBe(true);
    });

    it('turns down a file that is not a project', () => {
        expect(readProjectText('not json at all')).toBeNull();
        expect(readProjectText('{"format":"something else","version":1}')).toBeNull();
    });

    it('leaves the name behind, so the reader says what to keep an opened file under', () => {
        const text = writeProjectText({ ...workedOn(), projectName: 'kept over there' });
        expect(text).toContain('kept over there');
        expect(readProjectText(text)?.projectName).toBeNull();
    });

    it('carries the project name into the file name', () => {
        expect(projectFileName('just triad')).toBe('chord-ratio-finder-just-triad.json');
        expect(projectFileName(null)).toBe('chord-ratio-finder-project.json');
    });

    it('keeps a file name to the characters a file name can hold', () => {
        expect(projectFileName('7-limit: "wide" voicings/2')).toBe(
            'chord-ratio-finder-7-limit-wide-voicings-2.json',
        );
        expect(projectFileName('///')).toBe('chord-ratio-finder-project.json');
    });
});
