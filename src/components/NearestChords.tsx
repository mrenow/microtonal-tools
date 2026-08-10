import { useAppState, useDispatch } from '../store/useStore';

/**
 * Whether the chords of the nearest semitones and the nearest quarter tones head the results table.
 *
 * Each chord is your own notes moved to the nearest pitches the note names stand on, so both stand
 * beside the search rather than in it: neither changes which ratio chords are found.
 */
export function NearestChords() {
    const { listsTheNearestSemitoneChord, listsTheNearestQuarterToneChord } = useAppState();
    const dispatch = useDispatch();

    return (
        <div className="nearest-chords" data-testid="nearest-chords">
            <label className="nearest-chords__setting">
                <input
                    type="checkbox"
                    checked={listsTheNearestSemitoneChord}
                    onChange={(event) =>
                        dispatch({
                            type: 'setListsTheNearestSemitoneChord',
                            listsTheNearestSemitoneChord: event.target.checked,
                        })
                    }
                    data-testid="lists-the-nearest-semitone-chord"
                />
                Nearest semitone chord
            </label>

            <label className="nearest-chords__setting">
                <input
                    type="checkbox"
                    checked={listsTheNearestQuarterToneChord}
                    onChange={(event) =>
                        dispatch({
                            type: 'setListsTheNearestQuarterToneChord',
                            listsTheNearestQuarterToneChord: event.target.checked,
                        })
                    }
                    data-testid="lists-the-nearest-quarter-tone-chord"
                />
                Nearest quarter-tone chord
            </label>
        </div>
    );
}
