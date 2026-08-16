import { useMemo, useState } from 'react';
import { supportedAccidentalStyle } from '../lib/accidentalGlyphs';
import { REST } from '../lib/drawnChord';
import { centsOfNotes, parseChordInput } from '../lib/parseChordInput';
import { readFixedNoteExpression } from '../lib/noteExpression';
import { nearestPitchName, QUARTER_TONES, type AccidentalStyle } from '../lib/pitchNames';
import { frequenciesOfChord, YOUR_CHORD } from '../lib/soundedChord';
import type { ChordTab } from '../store/rememberedState';
import { useAppState } from '../store/useStore';

/** What a tab is called while the chord it sounds will not read. */
const NO_CHORD = 'no chord';

/**
 * Each tab named after the notes the chord it sounds spans, so the strip reads as a progression.
 *
 * A tab the reader has named keeps that name whatever it comes to sound.
 */
export function useTabNames(): Record<string, string> {
    const state = useAppState();
    const [accidentalStyle] = useState(supportedAccidentalStyle);

    return useMemo(() => {
        const names: Record<string, string> = {};
        for (const tab of state.tabs) {
            names[tab.id] =
                tab.name ?? spanOfSoundedChord(tab, state.concertPitchHz, accidentalStyle);
        }
        return names;
    }, [state.tabs, state.concertPitchHz, accidentalStyle]);
}

/**
 * The lowest note of the chord a tab sounds and its highest, as `C4-G4`, or one name for a single
 * note.
 *
 * The name is read off the frequencies that chord sounds at, asked for the one way everything else
 * asks, so what a tab is called and what it plays cannot drift apart: a chord written out in full is
 * named where it stands, and the chord field is named where the tab's bend leaves its notes. A chord
 * of no notes is a rest, whatever the tab's base note reads as, since a rest names no note to count
 * from that pitch.
 */
function spanOfSoundedChord(
    tab: ChordTab,
    concertPitchHz: number,
    accidentalStyle: AccidentalStyle,
): string {
    const sounded = tab.lastPlayed ?? YOUR_CHORD;
    const hz = readFixedNoteExpression(tab.referenceText, concertPitchHz).hz;
    const field = parseChordInput(tab.chordText, hz, concertPitchHz, { bendCents: tab.bendCents });
    if (sounded === YOUR_CHORD && field.rest) return REST;

    const frequencies = frequenciesOfChord(
        sounded,
        field.notes && centsOfNotes(field.notes),
        hz,
        concertPitchHz,
    );
    if (!frequencies) return NO_CHORD;
    if (frequencies.length === 0) return REST;

    const named = (hz: number) =>
        nearestPitchName(hz, QUARTER_TONES, concertPitchHz, accidentalStyle);
    const sorted = [...frequencies].sort((one, other) => one - other);
    const bottom = named(sorted[0]);
    const top = named(sorted[sorted.length - 1]);
    if (bottom === null || top === null) return NO_CHORD;
    return bottom === top ? bottom : `${bottom}-${top}`;
}
