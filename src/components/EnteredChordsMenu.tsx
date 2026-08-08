import { useState } from 'react';
import { canonicalChordText } from '../lib/chordRepresentation';
import { useDismiss } from '../lib/useDismiss';
import { useActiveTab, useDispatch } from '../store/useStore';

/**
 * Opens this tab's chord history for picking, newest first.
 *
 * Picking one puts it and the pitch it was written against back in the fields, and makes it the
 * newest of the history. The entry the fields are showing is marked.
 */
export function EnteredChordsMenu() {
    const tab = useActiveTab();
    const dispatch = useDispatch();
    const [open, setOpen] = useState(false);
    const menu = useDismiss<HTMLDivElement>(open, () => setOpen(false));

    const entries = tab.enteredChords.map((recorded, index) => ({ recorded, index })).reverse();

    const inTheFields = entries.find(
        ({ recorded }) =>
            recorded.chordText === canonicalChordText(tab.chordText) &&
            recorded.referenceText === tab.referenceText.trim(),
    );

    return (
        <div className="entered-chords" ref={menu}>
            <button
                type="button"
                className="entered-chords__button"
                aria-expanded={open}
                aria-label="Chord history"
                title={
                    entries.length > 0
                        ? "This tab's chord history"
                        : "This tab's chord history is empty"
                }
                disabled={entries.length === 0}
                onClick={() => setOpen(!open)}
                data-testid="entered-chords"
            >
                {/* A clock turning back: the chords entered before this one. */}
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <polyline points="2 4 2 10 8 10" />
                    <path d="M4.6 15.2a9 9 0 1 0 1.9-9.5L2 10" />
                    <polyline points="12 8.5 12 12.5 15 14.5" />
                </svg>
            </button>

            {open && (
                <ul className="entered-chords__list" data-testid="entered-chords-list">
                    {entries.map(({ recorded, index }) => (
                        <li key={`${index}:${recorded.chordText}`}>
                            <button
                                type="button"
                                className="entered-chords__entry"
                                aria-current={index === inTheFields?.index}
                                onClick={() => {
                                    dispatch({ type: 'pickEnteredChord', index });
                                    setOpen(false);
                                }}
                            >
                                {recorded.chordText}
                                <span className="entered-chords__pitch">
                                    @{recorded.referenceText}
                                </span>
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
