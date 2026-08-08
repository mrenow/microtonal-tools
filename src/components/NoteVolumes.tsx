import { useState } from 'react';
import { supportedAccidentalStyle } from '../lib/accidentalGlyphs';
import { DEFAULT_NOTE_VOLUME, type ChordLoudness } from '../lib/chordPlayer';
import { noteName } from '../lib/noteName';
import { loudnessOf } from '../store/rememberedState';
import { useActiveTab, useDispatch } from '../store/useStore';

type NoteVolumesProps = {
    /** Where each note of the chord in the field sounds, lowest first. */
    frequencies: number[];
    /** Rebalances what is sounding, so a volume moved is heard while it moves. */
    onVolumesChanged: (loudness: ChordLoudness) => void;
};

/**
 * How loud each note of the chord stands against the others, one slider per note.
 *
 * A slider is labelled by where its note stands in the chord; the note's own name is there on
 * hovering that label, since the chord is read from the plot rather than from here.
 */
export function NoteVolumes({ frequencies, onVolumesChanged }: NoteVolumesProps) {
    const tab = useActiveTab();
    const dispatch = useDispatch();
    const [accidentalStyle] = useState(supportedAccidentalStyle);

    const volumeOf = (note: number) => tab.noteVolumes[note] ?? DEFAULT_NOTE_VOLUME;

    const change = (note: number, volume: number) => {
        dispatch({ type: 'setNoteVolume', note, volume });
        const notes = frequencies.map((_unused, at) => (at === note ? volume : volumeOf(at)));
        onVolumesChanged({ ...loudnessOf(tab), notes });
    };

    return (
        <div className="note-volumes" data-testid="note-volumes">
            <span className="field__label">Note volumes</span>
            <div className="note-volumes__notes">
                {frequencies.map((hz, note) => {
                    const named = noteName({ at: 'pitch', hz }, accidentalStyle);
                    return (
                        <div className="note-volume" key={note}>
                            <input
                                className="note-volume__slider"
                                type="range"
                                min={0}
                                max={1}
                                step={0.01}
                                value={volumeOf(note)}
                                aria-label={`Volume of note ${note + 1}, ${named}`}
                                onChange={(event) => change(note, Number(event.target.value))}
                                data-testid={`note-volume-${note + 1}`}
                            />
                            <span className="note-volume__place" title={named}>
                                {note + 1}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
