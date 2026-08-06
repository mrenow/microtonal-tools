import type { Autoplay } from '../hooks/useAutoplay';
import { hotkeyTextFor } from '../lib/hotkeys';
import { wholeNumberIn } from '../lib/wholeNumberIn';
import { FASTEST_BEATS_PER_MINUTE, SLOWEST_BEATS_PER_MINUTE } from '../store/reducer';
import { useAppState, useDispatch } from '../store/useStore';
import { CommittedInput } from './CommittedInput';

const TEMPO = wholeNumberIn(SLOWEST_BEATS_PER_MINUTE, FASTEST_BEATS_PER_MINUTE);

/** Plays the picked-out tabs in turn, and sets how fast they go. */
export function AutoplayControls({ autoplay }: { autoplay: Autoplay }) {
    const { beatsPerMinute, selectedTabIds } = useAppState();
    const dispatch = useDispatch();

    const what = `${selectedTabIds.length} picked-out tab${selectedTabIds.length === 1 ? '' : 's'}`;
    const label = autoplay.running ? 'Stop playing the tabs' : `Play the ${what} in turn`;

    return (
        <div className="autoplay">
            <button
                type="button"
                className="autoplay__button"
                aria-pressed={autoplay.running}
                aria-label={label}
                title={`${label} (${hotkeyTextFor('playFromTheStart')} from the first)`}
                onClick={autoplay.toggle}
                data-testid="autoplay"
            >
                <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false">
                    {autoplay.running ? (
                        <rect x={2.5} y={2.5} width={7} height={7} rx={1} />
                    ) : (
                        <path d="M3.5 2.2 L10 6 L3.5 9.8 Z" />
                    )}
                </svg>
            </button>

            <label className="field field--number field--tempo">
                <span className="field__label">Beats a minute</span>
                <CommittedInput
                    type="number"
                    min={SLOWEST_BEATS_PER_MINUTE}
                    max={FASTEST_BEATS_PER_MINUTE}
                    step={1}
                    value={String(beatsPerMinute)}
                    readTyped={TEMPO}
                    onCommit={(typed) =>
                        dispatch({ type: 'setBeatsPerMinute', beatsPerMinute: Number(typed) })
                    }
                    data-testid="beats-per-minute"
                />
            </label>
        </div>
    );
}
