import { beforeEach, describe, expect, it } from 'vitest';
import {
    deleteProject,
    holdsProject,
    listProjects,
    readSavedProject,
    readableName,
    saveProject,
} from './projectLibrary';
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
}

const apply = (state: AppState, ...actions: Action[]): AppState => actions.reduce(reducer, state);

const withChord = (chordText: string): AppState =>
    apply(initialState(), { type: 'patchActiveTab', patch: { chordText } });

let storage: MemoryStorage;

beforeEach(() => {
    storage = new MemoryStorage();
});

describe('keeping projects by name', () => {
    it('reads back the work kept under a name', () => {
        const state = withChord('4:5:6');
        saveProject('just triad', state, storage);

        const opened = readSavedProject('just triad', storage);
        expect(opened?.tabs[0].chordText).toBe('4:5:6');
        expect(opened?.projectName).toBe('just triad');
    });

    it('keeps projects apart, one per name', () => {
        saveProject('one', withChord('4:5:6'), storage);
        saveProject('another', withChord('0, 700'), storage);

        expect(readSavedProject('one', storage)?.tabs[0].chordText).toBe('4:5:6');
        expect(readSavedProject('another', storage)?.tabs[0].chordText).toBe('0, 700');
    });

    it('replaces what a name held when it is saved again', () => {
        saveProject('one', withChord('4:5:6'), storage);
        saveProject('one', withChord('0, 700'), storage);

        expect(listProjects(storage)).toHaveLength(1);
        expect(readSavedProject('one', storage)?.tabs[0].chordText).toBe('0, 700');
    });

    it('says whether a name is already held', () => {
        saveProject('one', initialState(), storage);
        expect(holdsProject('one', storage)).toBe(true);
        expect(holdsProject('another', storage)).toBe(false);
    });

    it('reads nothing back for a name nothing is held under', () => {
        expect(readSavedProject('never saved', storage)).toBeNull();
    });

    it('throws a project away without touching the others', () => {
        saveProject('one', withChord('4:5:6'), storage);
        saveProject('another', withChord('0, 700'), storage);

        deleteProject('one', storage);
        expect(readSavedProject('one', storage)).toBeNull();
        expect(readSavedProject('another', storage)?.tabs[0].chordText).toBe('0, 700');
    });

    it('names the project it read, whatever name the entry itself carries', () => {
        const state = { ...withChord('4:5:6'), projectName: 'the name it had' };
        saveProject('the name it is under', state, storage);
        expect(readSavedProject('the name it is under', storage)?.projectName).toBe(
            'the name it is under',
        );
    });

    it('reads nothing back from an entry that is not a project', () => {
        storage.setItem('microtonal-tools/projects/broken', 'not json');
        expect(readSavedProject('broken', storage)).toBeNull();
    });

    it('says so when the browser will not keep a project', () => {
        const refusing = new MemoryStorage();
        refusing.setItem = () => {
            throw new Error('quota');
        };
        expect(saveProject('one', initialState(), refusing)).toBe(false);
        expect(saveProject('one', initialState(), null)).toBe(false);
    });
});

describe('listing what is kept', () => {
    it('lists every project with when it was written, the newest first', () => {
        saveProject('older', initialState(), storage);
        // The stamp comes from the document, so an older one is written in place for this test.
        const key = 'microtonal-tools/projects/older';
        const document = JSON.parse(storage.getItem(key)!) as Record<string, unknown>;
        storage.setItem(key, JSON.stringify({ ...document, savedAt: '2020-01-01T00:00:00.000Z' }));
        saveProject('newer', initialState(), storage);

        expect(listProjects(storage).map((project) => project.name)).toEqual(['newer', 'older']);
        expect(listProjects(storage)[1].savedAt).toBe('2020-01-01T00:00:00.000Z');
    });

    it('lists nothing when nothing is kept', () => {
        expect(listProjects(storage)).toEqual([]);
        expect(listProjects(null)).toEqual([]);
    });

    it('leaves entries that are not projects out of the count of when they were saved', () => {
        storage.setItem('microtonal-tools/projects/broken', 'not json');
        expect(listProjects(storage)).toEqual([{ name: 'broken', savedAt: null }]);
    });

    it('pays no attention to entries kept under other keys', () => {
        storage.setItem('microtonal-tools/chord-ratio-finder', '{}');
        storage.setItem('something else', '{}');
        expect(listProjects(storage)).toEqual([]);
    });
});

describe('readableName', () => {
    it('takes any name with something in it, without its surrounding space', () => {
        expect(readableName('  just triad ')).toBe('just triad');
    });

    it('turns down a name with nothing in it', () => {
        expect(readableName('   ')).toBeNull();
        expect(readableName('')).toBeNull();
    });
});
