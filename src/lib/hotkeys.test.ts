import { describe, expect, it } from 'vitest';
import {
    HOTKEYS,
    hotkeyActionOf,
    hotkeyTextFor,
    labelNamingHotkey,
    writeHotkey,
    type HotkeyAction,
} from './hotkeys';

type Press = {
    key: string;
    altKey?: boolean;
    shiftKey?: boolean;
    ctrlKey?: boolean;
    metaKey?: boolean;
    /** What the press landed on, which decides whether it landed on a tab in the strip. */
    target?: { getAttribute: (name: string) => string | null };
};

/** Something a press can land on, answering the one question the shortcut list asks of it. */
const landingOn = (role: string | null) => ({ getAttribute: () => role });

const press = (event: Press): HotkeyAction | null =>
    hotkeyActionOf({
        altKey: false,
        shiftKey: false,
        ctrlKey: false,
        metaKey: false,
        ...event,
    } as unknown as KeyboardEvent);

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

    it('undoes and redoes on Z, under Control or Command alike', () => {
        expect(press({ key: 'z', ctrlKey: true })).toBe('undo');
        expect(press({ key: 'z', metaKey: true })).toBe('undo');
        expect(press({ key: 'Z', ctrlKey: true, shiftKey: true })).toBe('redo');
        expect(press({ key: 'z', metaKey: true, shiftKey: true })).toBe('redo');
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

    const onATab = landingOn('tab');
    const inAField = landingOn(null);
    const onThePage = landingOn(null);
    const onAControlInTheStrip = landingOn('button');

    it('copies and pastes the tabs for a press landing on a tab in the strip', () => {
        expect(press({ key: 'c', metaKey: true, target: onATab })).toBe('copyTabs');
        expect(press({ key: 'v', metaKey: true, target: onATab })).toBe('pasteTabs');
    });

    it('leaves copying and pasting to the browser anywhere but a tab', () => {
        for (const target of [inAField, onThePage, onAControlInTheStrip]) {
            expect(press({ key: 'c', metaKey: true, target })).toBeNull();
            expect(press({ key: 'v', metaKey: true, target })).toBeNull();
        }
    });

    it('leaves copying and pasting to the browser with nothing focused at all', () => {
        expect(press({ key: 'c', metaKey: true })).toBeNull();
        expect(press({ key: 'v', metaKey: true })).toBeNull();
    });

    it('keeps undo reaching the page while the reader is typing in a field', () => {
        expect(press({ key: 'z', metaKey: true, target: inAField })).toBe('undo');
    });

    it('keeps every other shortcut working wherever the reader is', () => {
        for (const target of [inAField, onThePage, onATab]) {
            expect(press({ key: '[', metaKey: true, target })).toBe('previousTab');
            expect(press({ key: 'k', metaKey: true, target })).toBe('toggleSound');
            expect(press({ key: 'Enter', metaKey: true, target })).toBe('newTab');
        }
    });

    it('names the shortcut a control shares its job with', () => {
        expect(hotkeyTextFor('nextTab')).toMatch(/\]/);
        expect(hotkeyTextFor('previousTab')).toMatch(/\[/);
    });
});

describe('what a control says when a shortcut does the same thing', () => {
    it('ends in that shortcut as the shortcut list writes it', () => {
        expect(labelNamingHotkey('Undo', 'undo')).toBe(`Undo (${hotkeyTextFor('undo')})`);
        expect(labelNamingHotkey('Next chord tab', 'nextTab')).toMatch(/\]\)$/);
    });

    it('keeps what the control does word for word at the front', () => {
        expect(labelNamingHotkey('Play the 3 picked-out tabs from the first', 'playFromTheStart'))
            .toMatch(/^Play the 3 picked-out tabs from the first \(/);
    });

    it('carries the condition a shortcut acts under inside the same brackets, after the key', () => {
        expect(labelNamingHotkey('Copy 3 tabs', 'copyTabs', 'after pressing a tab')).toBe(
            `Copy 3 tabs (${hotkeyTextFor('copyTabs')} after pressing a tab)`,
        );
    });
});
