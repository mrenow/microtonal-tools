import { beforeEach, describe, expect, it } from 'vitest';
import { clearState, loadState, saveState } from './persistence';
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

let storage: MemoryStorage;

beforeEach(() => {
    storage = new MemoryStorage();
});

describe('saving and reading back', () => {
    it('reads back everything a visit set up', () => {
        const state = apply(
            initialState(),
            { type: 'patchActiveTab', patch: { chordText: '0, 386, 702', integerLimit: 96 } },
            { type: 'recordHistory', chordText: '0, 386, 702' },
            { type: 'togglePinned', chord: '4:5:6' },
            { type: 'addTab' },
            { type: 'patchActiveTab', patch: { chordText: '700, 1100', referenceText: 'A4' } },
            { type: 'setPlayOnTabChange', playOnTabChange: true },
            { type: 'setPlayerSettings', player: { volume: 0.2, waveform: 'square', decaySeconds: 1.5 } },
        );

        saveState(state, storage);
        expect(loadState(storage)).toEqual(state);
    });

    it('reports a first visit when nothing is saved', () => {
        expect(loadState(storage)).toBeNull();
    });

    it('reports a first visit once the saved state is cleared', () => {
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
});

describe('reading something unexpected', () => {
    const storedAs = (payload: unknown): AppState | null => {
        saveState(initialState(), storage);
        storage.setItem(storage.onlyKey(), JSON.stringify(payload));
        return loadState(storage);
    };

    const savedState = (): Record<string, unknown> => {
        saveState(initialState(), storage);
        return JSON.parse(storage.getItem(storage.onlyKey())!) as Record<string, unknown>;
    };

    it('treats text that is not JSON as a first visit', () => {
        saveState(initialState(), storage);
        storage.setItem(storage.onlyKey(), 'not json');
        expect(loadState(storage)).toBeNull();
    });

    it('treats a state written under another shape as a first visit', () => {
        const saved = savedState();
        expect(storedAs({ ...saved, version: 999 })).toBeNull();
    });

    it('refuses a state with no tabs', () => {
        const saved = savedState();
        expect(storedAs({ ...saved, state: { ...(saved.state as object), tabs: [] } })).toBeNull();
    });

    it.each([
        ['a missing chord', { chordText: undefined }],
        ['a chord that is not text', { chordText: 42 }],
        ['an integer limit that is not a number', { integerLimit: 'lots' }],
        ['an unknown sort column', { sortColumn: 'fundamental' }],
        ['a history that is not a list of chords', { history: [1, 2] }],
        ['the wrong number of plot colours', { pinnedChords: [null, null] }],
        ['a colour slot below zero', { colorSlot: -1 }],
    ])('refuses a tab with %s', (_reason, patch) => {
        const saved = savedState();
        const state = saved.state as { tabs: Record<string, unknown>[] };
        expect(
            storedAs({
                ...saved,
                state: { ...state, tabs: [{ ...state.tabs[0], ...patch }] },
            }),
        ).toBeNull();
    });

    it.each([
        ['a stretch of sound longer than can be drawn', 9],
        ['a stretch of sound shorter than anything', 0],
        ['a stretch that is not a number', 'a moment'],
    ])('refuses %s for the circle plot', (_reason, waveformWindowSeconds) => {
        const saved = savedState();
        expect(
            storedAs({
                ...saved,
                state: { ...(saved.state as object), waveformWindowSeconds },
            }),
        ).toBeNull();
    });

    it.each([
        ['a volume outside its range', { volume: 4 }],
        ['an unknown waveform', { waveform: 'trumpet' }],
        ['a decay that is not a number', { decaySeconds: null }],
    ])('refuses output settings with %s', (_reason, patch) => {
        const saved = savedState();
        const state = saved.state as { player: Record<string, unknown> };
        expect(storedAs({ ...saved, state: { ...state, player: { ...state.player, ...patch } } })).toBeNull();
    });

    it('puts the first tab in front when the saved one is gone', () => {
        const saved = savedState();
        const state = saved.state as { tabs: { id: string }[] };
        const restored = storedAs({ ...saved, state: { ...state, activeTabId: 'a tab that closed' } });
        expect(restored?.activeTabId).toBe(state.tabs[0].id);
    });

    it('pulls a saved step position back within the chords it holds', () => {
        const saved = savedState();
        const state = saved.state as { tabs: Record<string, unknown>[] };
        const restored = storedAs({
            ...saved,
            state: {
                ...state,
                tabs: [{ ...state.tabs[0], history: ['a', 'b'], historyIndex: 9 }],
            },
        });
        expect(restored?.tabs[0].historyIndex).toBe(1);
    });
});
