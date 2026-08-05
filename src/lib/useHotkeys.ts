import { useEffect, useRef } from 'react';
import { hotkeyActionOf, type HotkeyAction } from './hotkeys';

export type HotkeyHandlers = Partial<Record<HotkeyAction, () => void>>;

/**
 * Answers the app's shortcuts while the page has focus.
 *
 * A shortcut works wherever the reader is typing, since every one of them acts on the chord in
 * front of them rather than on the field's own text.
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
