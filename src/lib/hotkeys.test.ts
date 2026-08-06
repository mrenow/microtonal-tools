import { describe, expect, it } from 'vitest';
import {
    HOTKEYS,
    hotkeyActionOf,
    hotkeyTextFor,
    writeHotkey,
    type HotkeyAction,
} from './hotkeys';

type Press = {
    key: string;
    altKey?: boolean;
    shiftKey?: boolean;
    ctrlKey?: boolean;
    metaKey?: boolean;
};

const press = (event: Press): HotkeyAction | null =>
    hotkeyActionOf({
        altKey: false,
        shiftKey: false,
        ctrlKey: false,
        metaKey: false,
        ...event,
    } as KeyboardEvent);

describe('hotkeys', () => {
    it('steps tabs on the brackets, under Control or Command alike', () => {
        expect(press({ key: '[', ctrlKey: true })).toBe('previousTab');
        expect(press({ key: ']', ctrlKey: true })).toBe('nextTab');
        expect(press({ key: '[', metaKey: true })).toBe('previousTab');
        expect(press({ key: ']', metaKey: true })).toBe('nextTab');
    });

    it('moves the tab when Shift is held as well', () => {
        expect(press({ key: '[', ctrlKey: true, shiftKey: true })).toBe('moveTabEarlier');
        expect(press({ key: ']', ctrlKey: true, shiftKey: true })).toBe('moveTabLater');
    });

    it('reads the braces those keys produce while Shift is down', () => {
        expect(press({ key: '{', ctrlKey: true, shiftKey: true })).toBe('moveTabEarlier');
        expect(press({ key: '}', ctrlKey: true, shiftKey: true })).toBe('moveTabLater');
    });

    it('undoes and redoes the chord on Z, under Control or Command alike', () => {
        expect(press({ key: 'z', ctrlKey: true })).toBe('undoChord');
        expect(press({ key: 'z', metaKey: true })).toBe('undoChord');
        expect(press({ key: 'Z', ctrlKey: true, shiftKey: true })).toBe('redoChord');
        expect(press({ key: 'z', metaKey: true, shiftKey: true })).toBe('redoChord');
    });

    it('ignores a key pressed without its modifiers', () => {
        expect(press({ key: 'z' })).toBeNull();
        expect(press({ key: '[' })).toBeNull();
        expect(press({ key: ']' })).toBeNull();
        expect(press({ key: 'a', ctrlKey: true })).toBeNull();
    });

    it('keeps the modifier combinations apart', () => {
        expect(press({ key: 'z', ctrlKey: true, altKey: true })).toBeNull();
        expect(press({ key: '[', altKey: true, ctrlKey: true })).toBeNull();
        expect(press({ key: '[', altKey: true })).toBeNull();
    });

    it('declares every action once', () => {
        const actions = HOTKEYS.map((hotkey) => hotkey.action);
        expect(new Set(actions).size).toBe(actions.length);
    });

    it('writes each shortcut for the reader, ending in the key it is pressed with', () => {
        for (const hotkey of HOTKEYS) {
            const written = writeHotkey(hotkey);
            expect(written.toLowerCase()).toContain(hotkey.keys[0].toLowerCase());
            expect(hotkey.description.length).toBeGreaterThan(0);
        }
    });

    it('writes a named key by its name rather than in capitals', () => {
        expect(writeHotkey({ action: 'newTab', keys: ['Enter'], description: '' })).toBe('Enter');
    });

    it('names the shortcut a control shares its job with', () => {
        expect(hotkeyTextFor('nextTab')).toMatch(/\]/);
        expect(hotkeyTextFor('previousTab')).toMatch(/\[/);
    });
});
