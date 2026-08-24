/**
 * Every keyboard shortcut the app answers to.
 *
 * This list is the only place a shortcut is declared: the handler that listens for keys and the
 * list shown to the reader both read it, so a shortcut cannot work without being documented or be
 * documented without working. How a control on the page names the shortcut that does the same
 * thing is settled here too, so every control that names one names it in the same shape.
 */

export type HotkeyAction =
    | 'previousTab'
    | 'nextTab'
    | 'newTab'
    | 'toggleSound'
    | 'playFromTheStart'
    | 'moveTabEarlier'
    | 'moveTabLater'
    | 'undo'
    | 'redo'
    | 'copyTabs'
    | 'pasteTabs'
    | 'deleteHarmonic';

export type Hotkey = {
    action: HotkeyAction;
    /** Keys that trigger it, matched without regard to case or keyboard layout shifts. */
    keys: string[];
    alt?: boolean;
    shift?: boolean;
    /** Control on any platform, or Command on a Mac. */
    mod?: boolean;
    /**
     * True for a shortcut that acts only while a tab in the strip holds the keyboard focus.
     *
     * Copying and pasting mean the browser's own copying and pasting everywhere else — in a field,
     * over anything selected on the page, and with nothing focused at all — so a shortcut marked
     * this way is there while tabs are being worked on and out of the way the rest of the time.
     */
    onlyOnAFocusedTab?: boolean;
    /**
     * True for a shortcut that acts only while a harmonic on the sound being built is picked out.
     *
     * Backspace means what it always means everywhere else — a character in a field, a step back in
     * the browser — so a shortcut marked this way is there while a harmonic is picked out and out of
     * the way the rest of the time.
     */
    onlyOnAPickedOutHarmonic?: boolean;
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
    { action: 'newTab', keys: ['Enter'], mod: true, description: 'New tab from this one' },
    { action: 'toggleSound', keys: ['k'], mod: true, description: 'Start or stop the sound' },
    {
        action: 'playFromTheStart',
        keys: ['k'],
        mod: true,
        shift: true,
        description: 'Play the tabs from the first',
    },
    {
        action: 'copyTabs',
        keys: ['c'],
        mod: true,
        onlyOnAFocusedTab: true,
        description: 'Copy the picked-out tabs, after pressing a tab',
    },
    {
        action: 'pasteTabs',
        keys: ['v'],
        mod: true,
        onlyOnAFocusedTab: true,
        description: 'Paste the copied tabs, after pressing a tab',
    },
    {
        action: 'deleteHarmonic',
        keys: ['Backspace'],
        mod: true,
        onlyOnAPickedOutHarmonic: true,
        description: 'Delete the harmonic picked out, on the sound being built',
    },
    { action: 'undo', keys: ['z'], mod: true, description: 'Take back the last change' },
    { action: 'redo', keys: ['z'], mod: true, shift: true, description: 'Bring the change forward' },
];

const pressesMod = (event: KeyboardEvent): boolean => event.ctrlKey || event.metaKey;

const matches = (hotkey: Hotkey, event: KeyboardEvent): boolean =>
    hotkey.keys.some((key) => key.toLowerCase() === event.key.toLowerCase()) &&
    Boolean(hotkey.alt) === event.altKey &&
    Boolean(hotkey.shift) === event.shiftKey &&
    Boolean(hotkey.mod) === pressesMod(event);

/**
 * Whether the keypress landed on a tab in the strip itself.
 *
 * The tab is what takes the focus when it is pressed. A field for renaming it, the colour beside
 * its name, and the strip's own controls all sit elsewhere, so none of them counts as the tab.
 */
const onATabInTheStrip = (event: KeyboardEvent): boolean => {
    const on = event.target as HTMLElement | null;
    return on?.getAttribute('role') === 'tab';
};

/**
 * The mark a panel carries while one of its harmonics is picked out.
 *
 * The panel puts it on itself, and a shortcut over a harmonic acts only on a press landing inside
 * something carrying it, so the one place a harmonic can be deleted from is the panel showing it.
 */
export const HOLDS_A_PICKED_OUT_HARMONIC = 'data-holds-a-picked-out-harmonic';

/** Whether the keypress landed inside a panel with one of its harmonics picked out. */
const whereAHarmonicIsPickedOut = (event: KeyboardEvent): boolean => {
    const on = event.target as Element | null;
    return (
        typeof on?.closest === 'function' &&
        on.closest(`[${HOLDS_A_PICKED_OUT_HARMONIC}]`) !== null
    );
};

/** What a keypress asks for, or null when it asks for nothing. */
export function hotkeyActionOf(event: KeyboardEvent): HotkeyAction | null {
    const hotkey = HOTKEYS.find((each) => matches(each, event));
    if (!hotkey) return null;
    if (hotkey.onlyOnAFocusedTab && !onATabInTheStrip(event)) return null;
    if (hotkey.onlyOnAPickedOutHarmonic && !whereAHarmonicIsPickedOut(event)) return null;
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

/**
 * What a control says on hover and is called aloud, where a shortcut does the same thing as it.
 *
 * The one string serves both, so what a reader points at and what a reader hears cannot drift
 * apart. A shortcut that acts only under some condition names that condition inside the same
 * brackets, after the key.
 */
export function labelNamingHotkey(
    whatTheControlDoes: string,
    action: HotkeyAction,
    whenTheShortcutActs?: string,
): string {
    const key = hotkeyTextFor(action);
    return `${whatTheControlDoes} (${whenTheShortcutActs ? `${key} ${whenTheShortcutActs}` : key})`;
}
