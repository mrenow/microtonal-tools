import { useMemo, useState } from 'react';
import { supportedAccidentalStyle } from '../lib/accidentalGlyphs';
import { centsToHz } from '../lib/cents';
import { parseChordInput } from '../lib/parseChordInput';
import { readFixedNoteExpression } from '../lib/noteExpression';
import { nearestPitchName, QUARTER_TONES, type AccidentalStyle } from '../lib/pitchNames';
import type { ChordTab } from '../store/rememberedState';
import { useAppState } from '../store/useStore';

/** What a tab is called while its chord will not read. */
const NO_CHORD = 'no chord';

/** What a tab is called while its chord field is empty. */
const REST = 'rest';

/**
 * Each tab named after the notes its chord spans, so the strip reads as a progression.
 *
 * A tab the reader has named keeps that name whatever its chord becomes.
 */
export function useTabNames(): Record<string, string> {
    const state = useAppState();
    const [accidentalStyle] = useState(supportedAccidentalStyle);

    return useMemo(() => {
        const names: Record<string, string> = {};
        for (const tab of state.tabs) {
            names[tab.id] =
                tab.name ?? spanOfChord(tab, state.concertPitchHz, accidentalStyle);
        }
        return names;
    }, [state.tabs, state.concertPitchHz, accidentalStyle]);
}

/**
 * The lowest note of a tab's chord and its highest, as `C4-G4`, or one name for a single note.
 *
 * The notes are the tab's chord as it sounds, so the name follows the tab's bend. An empty chord
 * field is a rest whatever the tab's base note reads as, since a rest names no note to count from
 * that pitch.
 */
function spanOfChord(
    tab: ChordTab,
    concertPitchHz: number,
    accidentalStyle: AccidentalStyle,
): string {
    const hz = readFixedNoteExpression(tab.referenceText, concertPitchHz).hz;
    const parsed = parseChordInput(tab.chordText, hz, concertPitchHz, { bendCents: tab.bendCents });
    if (parsed.rest) return REST;

    const notes = parsed.notes;
    if (!notes || hz === null) return NO_CHORD;

    const named = (cents: number) =>
        nearestPitchName(centsToHz(cents, hz), QUARTER_TONES, concertPitchHz, accidentalStyle);
    const cents = notes.map((note) => note.cents).sort((one, other) => one - other);
    const bottom = named(cents[0]);
    const top = named(cents[cents.length - 1]);
    if (bottom === null || top === null) return NO_CHORD;
    return bottom === top ? bottom : `${bottom}-${top}`;
}
