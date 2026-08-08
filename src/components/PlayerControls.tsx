import {
    LONGEST_GLIDE_MS,
    NO_GLIDE_MS,
    WAVEFORMS,
    type PlayerSettings,
    type Waveform,
} from '../lib/chordPlayer';
import { useShowNumber } from '../hooks/useShowNumber';
import { useAppState, useDispatch } from '../store/useStore';

/** The step the slide length moves by, fine enough to place it and coarse enough to hit round numbers. */
const GLIDE_STEP_MS = 10;

/**
 * How loud every chord on the page sounds, with what sound, how long it takes to fade, and how long
 * it takes to slide into the chord after it.
 */
export function PlayerControls() {
    const settings = useAppState().player;
    const dispatch = useDispatch();
    const show = useShowNumber();
    const update = (patch: Partial<PlayerSettings>) =>
        dispatch({ type: 'setPlayerSettings', player: { ...settings, ...patch } });

    return (
        <div className="player-controls">
            <label className="field field--slider">
                <span className="field__label">Volume</span>
                <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={settings.volume}
                    onChange={(event) => update({ volume: Number(event.target.value) })}
                    data-testid="volume"
                />
            </label>

            <label className="field">
                <span className="field__label">Sound</span>
                <select
                    value={settings.waveform}
                    onChange={(event) => update({ waveform: event.target.value as Waveform })}
                    data-testid="waveform"
                >
                    {WAVEFORMS.map((waveform) => (
                        <option key={waveform} value={waveform}>
                            {waveform}
                        </option>
                    ))}
                </select>
            </label>

            <label className="field field--slider">
                <span className="field__label">Decay {show.plain(settings.decaySeconds)} s</span>
                <input
                    type="range"
                    min={0}
                    max={2}
                    step={0.05}
                    value={settings.decaySeconds}
                    onChange={(event) => update({ decaySeconds: Number(event.target.value) })}
                    data-testid="decay"
                />
            </label>

            <label className="field field--slider">
                {/* Whole milliseconds, the slide moving in steps of ten. */}
                <span className="field__label">Glide {settings.glideMilliseconds} ms</span>
                <input
                    type="range"
                    min={NO_GLIDE_MS}
                    max={LONGEST_GLIDE_MS}
                    step={GLIDE_STEP_MS}
                    value={settings.glideMilliseconds}
                    onChange={(event) =>
                        update({ glideMilliseconds: Number(event.target.value) })
                    }
                    data-testid="glide"
                />
            </label>
        </div>
    );
}
