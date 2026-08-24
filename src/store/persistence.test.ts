import { beforeEach, describe, expect, it } from 'vitest';
import {
    loadState,
    projectFileName,
    readProjectText,
    saveState,
    writeProjectText,
} from './persistence';
import { MemoryStorage } from './memoryStorage';
import { initialState } from './reducer';
import type { AppState } from './rememberedState';
import { workedOn } from './statesUnderTest';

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

    it('carries on without remembering when the browser has no storage', () => {
        expect(loadState(null)).toBeNull();
        expect(() => saveState(initialState(), null)).not.toThrow();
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
                // Every whole number of a chord was bounded then, under that field's own name.
                integerLimit: tab.lowestNumberLimit,
                // Each tab carried its own column, the largest whole number being one of them.
                sortColumn: state.sortColumn === 'complexity' ? 'largestInteger' : 'rms',
                history: tab.enteredChords.map((entry) => entry.chordText),
                historyIndex: tab.enteredChords.length - 1,
            })),
            activeTabId: state.activeTabId,
            playOnTabChange: state.playOnTabChange,
            // Those entries kept the sound under the word the format still uses for it.
            player: { ...state.player, waveform: state.player.sound },
            waveformWindowSeconds: state.waveformWindowSeconds,
        },
    });

    /** Entries with each chord-and-pitch left once, in the newest of the places its copies held. */
    const onceEach = (entries: { chordText: string; referenceText: string }[]) =>
        entries.filter(
            (entry, at) =>
                !entries.some(
                    (later, laterAt) =>
                        laterAt > at &&
                        later.chordText === entry.chordText &&
                        later.referenceText === entry.referenceText,
                ),
        );

    it.each([1, 2, 3])('reads an entry written under version %s', (version) => {
        const state = workedOn();
        saveState(state, storage);
        storage.setItem(storage.onlyKey(), JSON.stringify(legacyEntry(state, version)));

        // Those entries knew no scale, and the twelve divisions a scaleless tab was given is what a
        // later step empties, so such a tab opens offering no chord on a scale. They recorded no
        // pitch beside a chord, left the sound where a chord started, bent no chord, slid between
        // none of them, held every chord for the whole of its tab, and bounded every whole number
        // of a chord rather than the one under its lowest note, so their limit comes down to 24.
        // Every entry takes the pitch its tab now holds, so one chord entered against two pitches
        // comes to one entry, in the newer of the two places it held.
        expect(loadState(storage)).toEqual({
            ...state,
            soundFollowsTheField: false,
            player: { ...state.player, glideMilliseconds: 0, staccatoPercent: 50 },
            tabs: state.tabs.map((tab) => ({
                ...tab,
                divisions: null,
                bendCents: 0,
                lowestNumberLimit: 24,
                enteredChords: onceEach(
                    tab.enteredChords.map((entry) => ({
                        chordText: entry.chordText,
                        referenceText: tab.referenceText,
                    })),
                ),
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
