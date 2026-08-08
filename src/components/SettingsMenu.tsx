import { useState } from 'react';
import { wholeNumberIn } from '../lib/wholeNumberIn';
import { FEWEST_DECIMALS, MOST_DECIMALS } from '../store/reducer';
import { useAppState, useDispatch } from '../store/useStore';
import { CommittedInput } from './CommittedInput';
import { Modal } from './Modal';

const DECIMALS = wholeNumberIn(FEWEST_DECIMALS, MOST_DECIMALS);

/** How the page is shown, as against what it holds. */
export function SettingsMenu() {
    const { decimals } = useAppState();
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
                </Modal>
            )}
        </>
    );
}
