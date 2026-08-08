import { useState } from 'react';
import { canonicalChordText } from '../lib/canonicalChord';
import { useDismiss } from '../lib/useDismiss';
import { useActiveTab, useDispatch } from '../store/useStore';

/**
 * Opens this tab's recorded chords for picking, newest first.
 *
 * Picking one puts it and the pitch it was written against back in the fields. The entry the fields
 * are showing is marked; where the same chord was entered more than once, the most recent is.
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
                aria-label="Chords entered in this tab"
                title={
                    entries.length > 0
                        ? 'Chords entered in this tab'
                        : 'No chord has been recorded in this tab yet'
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
