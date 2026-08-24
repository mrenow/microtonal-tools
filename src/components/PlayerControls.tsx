import {
    LONGEST_GLIDE_MS,
    LONGEST_STACCATO_PERCENT,
    NO_GLIDE_MS,
    SHORTEST_STACCATO_PERCENT,
    STACCATO_PERCENT_STEP,
    type PlayerSettings,
} from '../lib/chordPlayer';
import { SOUNDS } from '../lib/sounds';
import { useAppState, useDispatch } from '../store/useStore';

/** The step the slide length moves by, fine enough to place it and coarse enough to hit round numbers. */
const GLIDE_STEP_MS = 10;

/**
 * How loud every chord on the page sounds, with what sound, how long it takes to slide into the
 * chord after it, and what share of a staccato tab's hold is heard.
 */
export function PlayerControls() {
    const { player: settings, sounds } = useAppState();
    const dispatch = useDispatch();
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

            <label className="field field--sound">
                <span className="field__label">Sound</span>
                {/* The nine the app offers, and then the project's own by the names it gave them. */}
                <select
                    value={settings.sound}
                    onChange={(event) => update({ sound: event.target.value })}
                    data-testid="sound"
                >
                    {SOUNDS.map((sound) => (
                        <option key={sound} value={sound}>
                            {sound}
                        </option>
                    ))}
                    {sounds.map((sound) => (
                        <option key={sound.id} value={sound.id}>
                            {sound.name}
                        </option>
                    ))}
                </select>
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

            <label className="field field--slider">
                {/* The share of a staccato tab's hold that is sounded, the rest of it silence. */}
                <span className="field__label">Staccato {settings.staccatoPercent} %</span>
                <input
                    type="range"
                    min={SHORTEST_STACCATO_PERCENT}
                    max={LONGEST_STACCATO_PERCENT}
                    step={STACCATO_PERCENT_STEP}
                    value={settings.staccatoPercent}
                    onChange={(event) => update({ staccatoPercent: Number(event.target.value) })}
                    data-testid="staccato"
                />
            </label>
        </div>
    );
}
