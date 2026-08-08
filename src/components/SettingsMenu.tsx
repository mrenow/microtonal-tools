import { useState } from 'react';
import { numberIn } from '../lib/numberIn';
import type { NameGrid } from '../lib/pitchNames';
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

/** What the dropdown holds for a table spelling no chord in letters. */
const OFF = 'off';

/** The smallest step the field moves by, as fine as it reads. */
const CONCERT_PITCH_STEP = 1 / 10 ** CONCERT_PITCH_DECIMALS;

/** How the page is shown, as against what it holds. */
export function SettingsMenu() {
    const { decimals, concertPitchHz, resultCount, nearestNames, anchorInBaseNoteField } =
        useAppState();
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

                    <label className="field">
                        <span className="field__label">Nearest names</span>
                        <select
                            value={nearestNames === null ? OFF : String(nearestNames)}
                            onChange={(event) =>
                                dispatch({
                                    type: 'setNearestNames',
                                    nearestNames:
                                        event.target.value === OFF
                                            ? null
                                            : (Number(event.target.value) as NameGrid),
                                })
                            }
                            data-testid="nearest-names"
                        >
                            <option value={OFF}>Off</option>
                            <option value="12">12-tone</option>
                            <option value="24">24-tone</option>
                        </select>
                    </label>
                    <p className="help__aside">
                        Which grid the chords that fit are spelled on in letters, in a column of
                        their own beside each chord. It is a way of reading the answers: it changes
                        nothing about which chords are found, how they are kept, or what any note of
                        one is called. The chord standing on that grid is the realization at the head
                        of the table when the divisions of the octave are set to 12 or to 24.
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
