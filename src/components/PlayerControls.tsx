import type { PlayerSettings, Waveform } from '../lib/chordPlayer';

const WAVEFORMS: Waveform[] = ['sine', 'triangle', 'sawtooth', 'square'];

type PlayerControlsProps = {
    settings: PlayerSettings;
    onChange: (settings: PlayerSettings) => void;
};

export function PlayerControls({ settings, onChange }: PlayerControlsProps) {
    const update = (patch: Partial<PlayerSettings>) => onChange({ ...settings, ...patch });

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
                <span className="field__label">Decay {settings.decaySeconds.toFixed(2)} s</span>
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
        </div>
    );
}
