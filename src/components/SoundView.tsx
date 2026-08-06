import type { Player } from '../lib/usePlayer';
import { turnsOver } from '../lib/waveformCircle';
import { useAppState, useDispatch } from '../store/useStore';
import {
    LONGEST_WAVEFORM_WINDOW_SECONDS,
    SHORTEST_WAVEFORM_WINDOW_SECONDS,
} from '../store/reducer';
import { WaveformCircle } from './WaveformCircle';

/** The sound as it is being made, drawn on a circle that turns at the lowest note sounding. */
export function SoundView({ player }: { player: Player }) {
    const windowSeconds = useAppState().waveformWindowSeconds;
    const dispatch = useDispatch();
    const baseHz = player.soundingFrequencies[0] ?? null;

    return (
        <div className="card waveform">
            <h2 className="waveform__title">The sound itself</h2>

            <WaveformCircle
                readWaveform={player.readWaveform}
                baseHz={baseHz}
                windowSeconds={windowSeconds}
            />
            <div className="waveform__foot">
                <span className="waveform__reading">
                    {baseHz
                        ? `${baseHz.toFixed(1)} Hz · ${turnsOver(windowSeconds, baseHz).toFixed(1)} turns`
                        : 'Play a chord to see it'}
                </span>
                <label className="waveform__window">
                    <span className="visually-hidden">Sound drawn, in seconds</span>
                    <input
                        type="range"
                        min={SHORTEST_WAVEFORM_WINDOW_SECONDS}
                        max={LONGEST_WAVEFORM_WINDOW_SECONDS}
                        step={0.005}
                        value={windowSeconds}
                        onChange={(event) =>
                            dispatch({
                                type: 'setWaveformWindowSeconds',
                                seconds: Number(event.target.value),
                            })
                        }
                        title={`Drawing the last ${(windowSeconds * 1000).toFixed(0)} ms`}
                        data-testid="waveform-window"
                    />
                    <span className="waveform__reading">{(windowSeconds * 1000).toFixed(0)} ms</span>
                </label>
            </div>
        </div>
    );
}
