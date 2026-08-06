/**
 * Every keyboard shortcut the app answers to.
 *
 * This list is the only place a shortcut is declared: the handler that listens for keys and the
 * list shown to the reader both read it, so a shortcut cannot work without being documented or be
 * documented without working.
 */

export type HotkeyAction =
    | 'previousTab'
    | 'nextTab'
    | 'newTab'
    | 'toggleSound'
    | 'playFromTheStart'
    | 'moveTabEarlier'
    | 'moveTabLater'
    | 'undoChord'
    | 'redoChord'
    | 'copyTabs'
    | 'pasteTabs';

export type Hotkey = {
    action: HotkeyAction;
    /** Keys that trigger it, matched without regard to case or keyboard layout shifts. */
    keys: string[];
    alt?: boolean;
    shift?: boolean;
    /** Control on any platform, or Command on a Mac. */
    mod?: boolean;
    /**
     * True for a shortcut the reader's own field claims first.
     *
     * Copying and pasting mean the text under the cursor while a field has it, so a shortcut marked
     * this way stands aside for the field and acts only when the reader is not typing.
     */
    standsAsideForFields?: boolean;
    /** What the shortcut does, in the reader's words. */
    description: string;
};

export const HOTKEYS: Hotkey[] = [
    { action: 'previousTab', keys: ['[', '{'], mod: true, description: 'Previous tab' },
    { action: 'nextTab', keys: [']', '}'], mod: true, description: 'Next tab' },
    {
        action: 'moveTabEarlier',
        // Holding shift on these keys produces the brace, which is the same physical key.
        keys: ['[', '{'],
        mod: true,
        shift: true,
        description: 'Move this tab earlier',
    },
    {
        action: 'moveTabLater',
        keys: [']', '}'],
        mod: true,
        shift: true,
        description: 'Move this tab later',
    },
    { action: 'newTab', keys: ['Enter'], mod: true, description: 'New tab' },
    { action: 'toggleSound', keys: ['k'], mod: true, description: 'Start or stop the sound' },
    {
        action: 'playFromTheStart',
        keys: ['k'],
        mod: true,
        shift: true,
        description: 'Play the picked-out tabs from the first',
    },
    {
        action: 'copyTabs',
        keys: ['c'],
        mod: true,
        standsAsideForFields: true,
        description: 'Copy the picked-out tabs',
    },
    {
        action: 'pasteTabs',
        keys: ['v'],
        mod: true,
        standsAsideForFields: true,
        description: 'Paste the copied tabs',
    },
    { action: 'undoChord', keys: ['z'], mod: true, description: 'Back to the previous chord' },
    {
        action: 'redoChord',
        keys: ['z'],
        mod: true,
        shift: true,
        description: 'Forward to the chord undone',
    },
];

const pressesMod = (event: KeyboardEvent): boolean => event.ctrlKey || event.metaKey;

const matches = (hotkey: Hotkey, event: KeyboardEvent): boolean =>
    hotkey.keys.some((key) => key.toLowerCase() === event.key.toLowerCase()) &&
    Boolean(hotkey.alt) === event.altKey &&
    Boolean(hotkey.shift) === event.shiftKey &&
    Boolean(hotkey.mod) === pressesMod(event);

/** Whether the keypress landed somewhere the reader is typing, where a field's own keys win. */
const whileTyping = (event: KeyboardEvent): boolean => {
    const on = event.target as HTMLElement | null;
    if (!on) return false;
    return (
        on.isContentEditable ||
        on.tagName === 'INPUT' ||
        on.tagName === 'TEXTAREA' ||
        on.tagName === 'SELECT'
    );
};

/** What a keypress asks for, or null when it asks for nothing. */
export function hotkeyActionOf(event: KeyboardEvent): HotkeyAction | null {
    const hotkey = HOTKEYS.find((each) => matches(each, event));
    if (!hotkey) return null;
    if (hotkey.standsAsideForFields && whileTyping(event)) return null;
    return hotkey.action;
}

const onAppleKeyboard = (): boolean =>
    typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.userAgent);

/** How a shortcut is written for the reader, using the symbols their keyboard carries. */
export function writeHotkey(hotkey: Hotkey): string {
    const apple = onAppleKeyboard();
    const parts: string[] = [];
    if (hotkey.mod) parts.push(apple ? '⌘' : 'Ctrl');
    if (hotkey.alt) parts.push(apple ? '⌥' : 'Alt');
    if (hotkey.shift) parts.push(apple ? '⇧' : 'Shift');
    parts.push(writeKey(hotkey.keys[0]));
    return parts.join(apple ? '' : '+');
}

/** A key as the reader sees it on their keyboard: one character in capitals, or a named key. */
const writeKey = (key: string): string =>
    key.length === 1 ? key.toUpperCase() : key[0].toUpperCase() + key.slice(1).toLowerCase();

/** How one action's shortcut is written, for a control that does the same thing. */
export function hotkeyTextFor(action: HotkeyAction): string {
    const hotkey = HOTKEYS.find((each) => each.action === action);
    return hotkey ? writeHotkey(hotkey) : '';
}
