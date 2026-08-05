import { useEffect, useRef } from 'react';

/**
 * Closes something open on the page when a press lands outside it or Escape is pressed.
 *
 * Returns the ref to put on whatever counts as inside. Closing is driven by where the press landed
 * rather than by focus leaving, because a press on a control does not give it focus on every
 * browser — closing on focus would take the control out from under the press on those, and the
 * press would land on nothing.
 */
export function useDismiss<Element extends HTMLElement>(open: boolean, onDismiss: () => void) {
    const inside = useRef<Element | null>(null);
    const dismiss = useRef(onDismiss);
    dismiss.current = onDismiss;

    useEffect(() => {
        if (!open) return;

        const onPointerDown = (event: PointerEvent) => {
            const target = event.target as Node | null;
            if (target && !inside.current?.contains(target)) dismiss.current();
        };
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') dismiss.current();
        };

        document.addEventListener('pointerdown', onPointerDown);
        document.addEventListener('keydown', onKeyDown);
        return () => {
            document.removeEventListener('pointerdown', onPointerDown);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [open]);

    return inside;
}
