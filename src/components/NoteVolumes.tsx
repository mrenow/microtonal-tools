import { useState } from 'react';
import { DEFAULT_NOTE_VOLUME, type ChordLoudness } from '../lib/chordPlayer';
import { loudnessOf } from '../store/rememberedState';
import { useActiveTab, useDispatch } from '../store/useStore';
import { Tooltip } from './Tooltip';

type NoteVolumesProps = {
    /** What each note of the chord in the field is called, in the order its terms are written. */
    noteNames: string[];
    /** Rebalances what is sounding, so a volume moved is heard while it moves. */
    onVolumesChanged: (loudness: ChordLoudness) => void;
};

/**
 * How loud each note of the chord stands against the others, one slider per note.
 *
 * The sliders run in the order the chord's terms are written. A slider is labelled by where its note
 * stands in the chord, and that note's display name comes up at once on pointing at the number under
 * the slider and on focusing the slider itself, so a chord can be read off the panel in one sweep.
 *
 * Those are two different elements on purpose: the request asks for the number to be the thing
 * pointed at, while the number is no control and a tab stop of its own would leave one dead stop per
 * note, so the keyboard reaches the name through the slider it is already on.
 */
export function NoteVolumes({ noteNames, onVolumesChanged }: NoteVolumesProps) {
    const tab = useActiveTab();
    const dispatch = useDispatch();

    const [named, setNamed] = useState<number | null>(null);

    const volumeOf = (note: number) => tab.noteVolumes[note] ?? DEFAULT_NOTE_VOLUME;

    const change = (note: number, volume: number) => {
        dispatch({ type: 'setNoteVolume', note, volume });
        const notes = noteNames.map((_unused, at) => (at === note ? volume : volumeOf(at)));
        onVolumesChanged({ ...loudnessOf(tab), notes });
    };

    return (
        <div className="note-volumes" data-testid="note-volumes">
            <span className="field__label">Note volumes</span>
            <div className="note-volumes__notes">
                {noteNames.map((noteName, note) => {
                    return (
                        <div className="note-volume" key={note}>
                            <input
                                className="note-volume__slider"
                                type="range"
                                min={0}
                                max={1}
                                step={0.01}
                                value={volumeOf(note)}
                                aria-label={`Volume of note ${note + 1}, ${noteName}`}
                                onChange={(event) => change(note, Number(event.target.value))}
                                onFocus={() => setNamed(note)}
                                onBlur={() => setNamed(null)}
                                data-testid={`note-volume-${note + 1}`}
                            />
                            <span
                                className="note-volume__place"
                                onPointerEnter={() => setNamed(note)}
                                onPointerLeave={() => setNamed(null)}
                            >
                                {note + 1}
                                {named === note && <Tooltip value={noteName} />}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
