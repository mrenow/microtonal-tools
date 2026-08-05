import { useState } from 'react';
import { useActiveTab, useDispatch } from '../store/context';

/**
 * Opens this tab's recorded chords for picking, newest first.
 *
 * Picking one puts it in the chord field and moves undo and redo to that point, so stepping
 * carries on from where the pick landed.
 */
export function ChordHistoryMenu() {
    const tab = useActiveTab();
    const dispatch = useDispatch();
    const [open, setOpen] = useState(false);

    const entries = tab.history.map((chordText, index) => ({ chordText, index })).reverse();

    return (
        <div
            className="history-menu"
            onKeyDown={(event) => {
                if (event.key === 'Escape') setOpen(false);
            }}
            // Leaving the menu altogether closes it, while moving between its own entries does not.
            onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
            }}
        >
            <button
                type="button"
                className="history-menu__button"
                aria-expanded={open}
                aria-label="Chords entered in this tab"
                title={
                    entries.length > 0
                        ? 'Chords entered in this tab'
                        : 'No chord has been recorded in this tab yet'
                }
                disabled={entries.length === 0}
                onClick={() => setOpen(!open)}
                data-testid="history-menu"
            >
                {/* A clock turning back: the chords entered before this one. */}
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <polyline points="2 4 2 10 8 10" />
                    <path d="M4.6 15.2a9 9 0 1 0 1.9-9.5L2 10" />
                    <polyline points="12 8.5 12 12.5 15 14.5" />
                </svg>
            </button>

            {open && (
                <ul className="history-menu__list" data-testid="history-list">
                    {entries.map(({ chordText, index }) => (
                        <li key={`${index}:${chordText}`}>
                            <button
                                type="button"
                                className="history-menu__entry"
                                aria-current={index === tab.historyIndex}
                                onClick={() => {
                                    dispatch({ type: 'goToHistory', index });
                                    setOpen(false);
                                }}
                            >
                                {chordText}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
