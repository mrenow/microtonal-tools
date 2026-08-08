import { useState } from 'react';
import { numberIn } from '../lib/numberIn';
import { wholeNumberIn } from '../lib/wholeNumberIn';
import {
    CONCERT_PITCH_DECIMALS,
    FEWEST_DECIMALS,
    FEWEST_RESULTS,
    HIGHEST_CONCERT_PITCH_HZ,
    LOWEST_CONCERT_PITCH_HZ,
    MOST_DECIMALS,
    MOST_RESULTS,
} from '../store/reducer';
import { useAppState, useDispatch } from '../store/useStore';
import { CommittedInput } from './CommittedInput';
import { Modal } from './Modal';

const DECIMALS = wholeNumberIn(FEWEST_DECIMALS, MOST_DECIMALS);
const RESULTS = wholeNumberIn(FEWEST_RESULTS, MOST_RESULTS);
const CONCERT_PITCH = numberIn(
    LOWEST_CONCERT_PITCH_HZ,
    HIGHEST_CONCERT_PITCH_HZ,
    CONCERT_PITCH_DECIMALS,
);

/** The smallest step the field moves by, as fine as it reads. */
const CONCERT_PITCH_STEP = 1 / 10 ** CONCERT_PITCH_DECIMALS;

/** How the page is shown, as against what it holds. */
export function SettingsMenu() {
    const { decimals, concertPitchHz, resultCount, anchorInBaseNoteField } = useAppState();
    const dispatch = useDispatch();
    const [open, setOpen] = useState(false);

    return (
        <>
            <button
                type="button"
                className="project__button"
                aria-expanded={open}
                onClick={() => setOpen(true)}
                data-testid="settings"
            >
                Settings
            </button>

            {open && (
                <Modal title="Settings" onClose={() => setOpen(false)}>
                    <label className="field field--number">
                        <span className="field__label">Decimals shown</span>
                        <CommittedInput
                            type="number"
                            min={FEWEST_DECIMALS}
                            max={MOST_DECIMALS}
                            step={1}
                            value={String(decimals)}
                            readTyped={DECIMALS}
                            onCommit={(typed) =>
                                dispatch({ type: 'setDecimals', decimals: Number(typed) })
                            }
                            data-testid="decimals"
                        />
                    </label>
                    <p className="help__aside">
                        Every number, chord, and note the page shows reads to this many decimals,
                        cut rather than padded, with a pitch already standing on the base note left
                        off. Hovering anything shortened gives it back in full, and a chord handed
                        back to the chord field is handed in full, whatever is shown.
                    </p>

                    <label className="field field--number">
                        <span className="field__label">A4 (Hz)</span>
                        <CommittedInput
                            type="number"
                            min={LOWEST_CONCERT_PITCH_HZ}
                            max={HIGHEST_CONCERT_PITCH_HZ}
                            step={CONCERT_PITCH_STEP}
                            value={String(concertPitchHz)}
                            readTyped={CONCERT_PITCH}
                            onCommit={(typed) =>
                                dispatch({ type: 'setConcertPitch', hz: Number(typed) })
                            }
                            data-testid="concert-pitch"
                        />
                    </label>
                    <p className="help__aside">
                        What pitch the note name A4 stands at, from 380 to 500 Hz. Every note name is
                        read and written against it, so a chord typed as names moves with it, while a
                        pitch written in hertz stays where it is and the intervals of a chord never
                        move. It is kept with the project, and a chord already sounding is played
                        again at its new pitches.
                    </p>

                    <label className="field field--number">
                        <span className="field__label">Results shown</span>
                        <CommittedInput
                            type="number"
                            min={FEWEST_RESULTS}
                            max={MOST_RESULTS}
                            step={1}
                            value={String(resultCount)}
                            readTyped={RESULTS}
                            onCommit={(typed) =>
                                dispatch({ type: 'setResultCount', resultCount: Number(typed) })
                            }
                            data-testid="results-shown"
                        />
                    </label>
                    <p className="help__aside">
                        How many ratio chords the search keeps, from one to two hundred. It keeps
                        them by whichever column the results are ranked by, so changing the ranking
                        searches again rather than re-ordering what was already found.
                    </p>

                    <label className="modal__setting">
                        <input
                            type="checkbox"
                            checked={anchorInBaseNoteField}
                            onChange={(event) =>
                                dispatch({
                                    type: 'setAnchorInBaseNoteField',
                                    anchorInBaseNoteField: event.target.checked,
                                })
                            }
                            data-testid="anchor-in-base-note-field"
                        />
                        Put the anchor note in the base note field
                    </label>
                    <p className="help__aside">
                        Where a chord put back in the fields stands on a pitch of its own, that pitch
                        goes into the base note field and the chord field takes its terms alone. Both
                        fields move together, so one press of Ctrl+Z puts both back. With this off, the
                        pitch stays in the chord text and the base note field is left as it is.
                    </p>
                </Modal>
            )}
        </>
    );
}
