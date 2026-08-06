import type { Player } from '../lib/usePlayer';
import { turnsOver } from '../lib/waveformCircle';
import { useAppState, useDispatch } from '../store/useStore';
import {
    LONGEST_WAVEFORM_WINDOW_SECONDS,
    SHORTEST_WAVEFORM_WINDOW_SECONDS,
} from '../store/reducer';
import { useShowNumber } from '../hooks/useShowNumber';
import { WaveformCircle } from './WaveformCircle';

/** The sound as it is being made, drawn on a circle that turns at the lowest note sounding. */
export function SoundView({ player }: { player: Player }) {
    const windowSeconds = useAppState().waveformWindowSeconds;
    const dispatch = useDispatch();
    const baseHz = player.soundingFrequencies[0] ?? null;
    const show = useShowNumber();

    return (
        <div className="card waveform">
            <WaveformCircle
                readWaveform={player.readWaveform}
                baseHz={baseHz}
                windowSeconds={windowSeconds}
            />
            <div className="waveform__foot">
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
                <span className="waveform__reading">
                    {baseHz &&
                        `${show.plain(baseHz)} Hz · ${show.plain(turnsOver(windowSeconds, baseHz))} turns`}
                </span>
            </div>
        </div>
    );
}
