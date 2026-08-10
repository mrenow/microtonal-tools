import type { Autoplay } from '../hooks/useAutoplay';
import { labelNamingHotkey } from '../lib/hotkeys';
import { wholeNumberIn } from '../lib/wholeNumberIn';
import { FASTEST_BEATS_PER_MINUTE, SLOWEST_BEATS_PER_MINUTE } from '../store/reducer';
import { useAppState, useDispatch } from '../store/useStore';
import { CommittedInput } from './CommittedInput';
import { PlayerControls } from './PlayerControls';

const TEMPO = wholeNumberIn(SLOWEST_BEATS_PER_MINUTE, FASTEST_BEATS_PER_MINUTE);

/**
 * Everything about the output, which one chord at a time comes through: playing the tabs in turn,
 * how fast, how loud, with what sound, and what happens on arriving at a tab.
 */
export function SoundBar({ autoplay }: { autoplay: Autoplay }) {
    const { beatsPerMinute, selectedTabIds, playOnTabChange, soundFollowsTheField } = useAppState();
    const dispatch = useDispatch();

    // With one tab picked out a run covers them all, since moving to a tab picks out that tab alone.
    const what = selectedTabIds.length > 1 ? `${selectedTabIds.length} picked-out tabs` : 'tabs';
    const label = autoplay.running
        ? 'Stop playing the tabs'
        : `Play the ${what} in turn from this one`;
    const fromTheFirst = labelNamingHotkey(`Play the ${what} from the first`, 'playFromTheStart');

    return (
        <div className="sound-bar" data-testid="sound-bar">
            <div className="sound-bar__transport-group">
                <button
                    type="button"
                    className="sound-bar__transport"
                    aria-label={fromTheFirst}
                    title={fromTheFirst}
                    onClick={autoplay.fromTheStart}
                    data-testid="autoplay-from-start"
                >
                    <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false">
                        <rect x={2} y={2.2} width={1.6} height={7.6} rx={0.6} />
                        <path d="M10 2.2 L4.6 6 L10 9.8 Z" />
                    </svg>
                </button>

                <button
                    type="button"
                    className="sound-bar__transport sound-bar__play"
                    aria-pressed={autoplay.running}
                    aria-label={label}
                    title={label}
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
            </div>

            <label className="field field--number field--tempo">
                <span className="field__label">bpm</span>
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

            <PlayerControls />

            <div className="sound-bar__settings">
                <label className="sound-bar__setting">
                    <input
                        type="checkbox"
                        checked={playOnTabChange}
                        onChange={(event) =>
                            dispatch({
                                type: 'setPlayOnTabChange',
                                playOnTabChange: event.target.checked,
                            })
                        }
                        data-testid="play-on-tab-change"
                    />
                    Play the chord on moving tab
                </label>

                <label className="sound-bar__setting">
                    <input
                        type="checkbox"
                        checked={soundFollowsTheField}
                        onChange={(event) =>
                            dispatch({
                                type: 'setSoundFollowsTheField',
                                soundFollowsTheField: event.target.checked,
                            })
                        }
                        data-testid="sound-follows-the-field"
                    />
                    Follow the chord field while playing
                </label>
            </div>
        </div>
    );
}
