import { HOTKEYS, writeHotkey } from '../lib/hotkeys';

/** The shortcuts, read straight from the list the key handler uses. */
export function ShortcutList() {
    return (
        <ul className="shortcuts" data-testid="shortcuts">
            {HOTKEYS.map((hotkey) => (
                <li className="shortcuts__item" key={hotkey.action}>
                    <kbd>{writeHotkey(hotkey)}</kbd>
                    {hotkey.description}
                </li>
            ))}
        </ul>
    );
}
