import { hotkeyTextFor } from '../lib/hotkeys';

type UndoButtonsProps = {
    /** Whether there is a change to go back to, and one to come forward to. */
    changesEitherSide: { behind: boolean; ahead: boolean };
    onUndo: () => void;
    onRedo: () => void;
};

/**
 * Takes back the last change made anywhere on the page, and puts it back.
 *
 * These stand on the page as well as on the keyboard because a change can be taken back out of
 * sight — a pin on a tab scrolled off the strip, a colour, a volume with nothing sounding — and
 * without them a press that reached something invisible reads the same as one that reached nothing.
 */
export function UndoButtons({ changesEitherSide, onUndo, onRedo }: UndoButtonsProps) {
    return (
        <div className="undo-buttons">
            <button
                type="button"
                className="undo-buttons__button"
                aria-label="Undo"
                title={`Undo (${hotkeyTextFor('undo')})`}
                disabled={!changesEitherSide.behind}
                onClick={onUndo}
                data-testid="undo"
            >
                {/* An arrow curving back on itself. */}
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <polyline points="8 5 3 10 8 15" />
                    <path d="M3 10h9a6 6 0 0 1 0 12h-4" />
                </svg>
            </button>

            <button
                type="button"
                className="undo-buttons__button undo-buttons__button--forward"
                aria-label="Redo"
                title={`Redo (${hotkeyTextFor('redo')})`}
                disabled={!changesEitherSide.ahead}
                onClick={onRedo}
                data-testid="redo"
            >
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <polyline points="16 5 21 10 16 15" />
                    <path d="M21 10h-9a6 6 0 0 0 0 12h4" />
                </svg>
            </button>
        </div>
    );
}
