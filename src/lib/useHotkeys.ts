import { useEffect, useRef } from 'react';
import { hotkeyActionOf, type HotkeyAction } from './hotkeys';

export type HotkeyHandlers = Partial<Record<HotkeyAction, () => void>>;

/**
 * Answers the app's shortcuts while the page has focus.
 *
 * A press the shortcut list answers to is taken from the browser; every other press is left to it
 * untouched, which is what keeps the browser's own copying and pasting working over the page.
 */
export function useHotkeys(handlers: HotkeyHandlers): void {
    const latest = useRef(handlers);
    latest.current = handlers;

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            const action = hotkeyActionOf(event);
            if (!action) return;

            const handler = latest.current[action];
            if (!handler) return;

            event.preventDefault();
            handler();
        };

        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, []);
}
