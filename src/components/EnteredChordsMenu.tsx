import { useState } from 'react';
import { fixedPitchOf } from '../lib/chordRepresentation';
import { useDismiss } from '../lib/useDismiss';
import { useDisplayText } from '../hooks/useDisplayText';
import { enteredChordOf } from '../store/reducer';
import { useActiveTab, useAppState, useDispatch } from '../store/useStore';

/**
 * Opens this tab's chord history for picking, newest first.
 *
 * Each entry is drawn as its display text, with the pitch it was written against beside it as a
 * display name, and gives both of them written out in full on hovering. Picking one puts those
 * written forms back in the fields, and makes it the newest of the history. The entry the fields are
 * showing is marked.
 */
export function EnteredChordsMenu() {
    const tab = useActiveTab();
    const { concertPitchHz } = useAppState();
    const dispatch = useDispatch();
    const showChord = useDisplayText();
    const [open, setOpen] = useState(false);
    const menu = useDismiss<HTMLDivElement>(open, () => setOpen(false));

    const entries = tab.enteredChords.map((recorded, index) => ({ recorded, index })).reverse();

    // The fields are compared by what they come to as an entry, so a base note or a note letter
    // typed the reader's own way still finds the entry it was recorded as.
    const showing = enteredChordOf(tab.chordText, tab.referenceText);
    const inTheFields = entries.find(
        ({ recorded }) =>
            recorded.chordText === showing.chordText &&
            recorded.referenceText === showing.referenceText,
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
                    {entries.map(({ recorded, index }) => {
                        // Each entry is drawn against its own pitch rather than against the tab's,
                        // that pitch being what the chord was written from.
                        const entryHz = fixedPitchOf(recorded.referenceText, concertPitchHz);
                        return (
                            <li key={`${index}:${recorded.chordText}`}>
                                <button
                                    type="button"
                                    className="entered-chords__entry"
                                    aria-current={index === inTheFields?.index}
                                    title={`${recorded.chordText} @${recorded.referenceText}`}
                                    onClick={() => {
                                        dispatch({ type: 'pickEnteredChord', index });
                                        setOpen(false);
                                    }}
                                >
                                    {showChord.written(recorded.chordText, entryHz)}
                                    <span className="entered-chords__pitch">
                                        @{showChord.written(recorded.referenceText, entryHz)}
                                    </span>
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}
