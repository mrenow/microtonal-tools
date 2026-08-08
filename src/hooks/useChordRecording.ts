import { useEffect } from 'react';
import { canonicalChordText } from '../lib/canonicalChord';
import { useActiveTab, useDispatch } from '../store/useStore';

/**
 * Records a chord as it is entered, with the pitch it was written against.
 *
 * The pitch is recorded beside the chord because the same chord means other notes against another
 * pitch. The field keeps nothing until the reader has finished with it, so what arrives here is a
 * chord they meant rather than one on the way to it.
 */
export function useChordRecording(notes: number[] | null) {
    const tab = useActiveTab();
    const dispatch = useDispatch();

    useEffect(() => {
        if (!notes) return;
        dispatch({
            type: 'recordEnteredChord',
            entry: {
                chordText: canonicalChordText(tab.chordText),
                referenceText: tab.referenceText.trim(),
            },
        });
    }, [tab.chordText, tab.referenceText, notes, dispatch]);
}
