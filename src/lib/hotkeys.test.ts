import { describe, expect, it } from 'vitest';
import { HOTKEYS, hotkeyActionOf, writeHotkey, type HotkeyAction } from './hotkeys';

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
    it('steps tabs on the comma and full stop with Alt', () => {
        expect(press({ key: ',', altKey: true })).toBe('previousTab');
        expect(press({ key: '.', altKey: true })).toBe('nextTab');
    });

    it('reads the shifted punctuation those keys produce on some layouts', () => {
        expect(press({ key: '<', altKey: true, shiftKey: true })).toBe('moveTabEarlier');
        expect(press({ key: '>', altKey: true, shiftKey: true })).toBe('moveTabLater');
    });

    it('moves the tab when Shift is held as well', () => {
        expect(press({ key: ',', altKey: true, shiftKey: true })).toBe('moveTabEarlier');
        expect(press({ key: '.', altKey: true, shiftKey: true })).toBe('moveTabLater');
    });

    it('undoes and redoes the chord on Z, under Control or Command alike', () => {
        expect(press({ key: 'z', ctrlKey: true })).toBe('undoChord');
        expect(press({ key: 'z', metaKey: true })).toBe('undoChord');
        expect(press({ key: 'Z', ctrlKey: true, shiftKey: true })).toBe('redoChord');
        expect(press({ key: 'z', metaKey: true, shiftKey: true })).toBe('redoChord');
    });

    it('ignores a key pressed without its modifiers', () => {
        expect(press({ key: 'z' })).toBeNull();
        expect(press({ key: ',' })).toBeNull();
        expect(press({ key: '.', ctrlKey: true })).toBeNull();
        expect(press({ key: 'a', ctrlKey: true })).toBeNull();
    });

    it('keeps the modifier combinations apart', () => {
        expect(press({ key: 'z', ctrlKey: true, altKey: true })).toBeNull();
        expect(press({ key: ',', altKey: true, ctrlKey: true })).toBeNull();
    });

    it('declares every action once', () => {
        const actions = HOTKEYS.map((hotkey) => hotkey.action);
        expect(new Set(actions).size).toBe(actions.length);
    });

    it('writes each shortcut for the reader', () => {
        for (const hotkey of HOTKEYS) {
            expect(writeHotkey(hotkey)).toMatch(/Z|,|\./);
            expect(hotkey.description.length).toBeGreaterThan(0);
        }
    });
});
