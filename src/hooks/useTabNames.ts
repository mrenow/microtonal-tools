import { useMemo, useState } from 'react';
import { centsToHz } from '../lib/cents';
import { supportedAccidentalStyle } from '../lib/accidentalGlyphs';
import { parseChordInput } from '../lib/parseChordInput';
import { parseReferencePitch } from '../lib/parseReferencePitch';
import { formatPitchName } from '../lib/pitchNames';
import { useAppState } from '../store/useStore';

/** Each tab named after the note its chord is built on, so the strip reads as a progression. */
export function useTabNames(): Record<string, string> {
    const state = useAppState();
    const [accidentalStyle] = useState(supportedAccidentalStyle);

    return useMemo(() => {
        const names: Record<string, string> = {};
        for (const tab of state.tabs) {
            const hz = parseReferencePitch(tab.referenceText).hz;
            const notes = parseChordInput(tab.chordText, hz).notes;
            names[tab.id] =
                (notes && hz !== null && formatPitchName(centsToHz(notes[0], hz), accidentalStyle)) ||
                'no chord';
        }
        return names;
    }, [state.tabs, accidentalStyle]);
}
