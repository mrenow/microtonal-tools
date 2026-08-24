import {
    audibleOnly,
    fullScaleChordVolume,
    peakFactorOf,
    type ChordLoudness,
} from '../lib/chordPlayer';
import { soundShapeNamed } from '../lib/customSound';
import { loudnessOf } from '../store/rememberedState';
import { useActiveTab, useAppState, useDispatch } from '../store/useStore';

type ChordVolumeProps = {
    /** Where each note of the chord in the field sounds, lowest first. */
    frequencies: number[];
    /** Resets how loud what is sounding is, so the fader is heard while it moves. */
    onLoudnessChanged: (loudness: ChordLoudness) => void;
};

/**
 * How loud everything this tab sounds is, one fader against the whole chord.
 *
 * The track carries a mark where the chord would begin to pass full scale at the volume and the
 * sound the Sound Bar is set to, and the stretch above the mark is drawn as the warning it is. A
 * sound reaching further than a sine brings the mark down the fader.
 */
export function ChordVolume({ frequencies, onLoudnessChanged }: ChordVolumeProps) {
    const tab = useActiveTab();
    const { player, sounds } = useAppState();
    const { volume: outputVolume, sound } = player;
    const dispatch = useDispatch();

    const reach = peakFactorOf(
        tab.noteVolumes,
        audibleOnly(frequencies).length,
        soundShapeNamed(sound, sounds),
    );
    const fullScaleAt = fullScaleChordVolume(outputVolume, reach);

    const change = (chordVolume: number) => {
        dispatch({ type: 'setChordVolume', chordVolume });
        onLoudnessChanged({ ...loudnessOf(tab), chord: chordVolume });
    };

    return (
        <div className="chord-volume" data-testid="chord-volume">
            <span className="field__label">Chord volume</span>
            <div className="chord-volume__track">
                {fullScaleAt !== null && (
                    <div
                        className="chord-volume__past-full-scale"
                        style={{ bottom: `${fullScaleAt * 100}%` }}
                        data-full-scale-at={fullScaleAt.toFixed(3)}
                        data-testid="chord-volume-full-scale"
                    />
                )}
                <input
                    className="chord-volume__slider"
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={tab.chordVolume}
                    aria-label="Chord volume"
                    onChange={(event) => change(Number(event.target.value))}
                    data-testid="chord-volume-slider"
                />
            </div>
        </div>
    );
}
