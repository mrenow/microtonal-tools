import type { DrawnChord } from '../lib/drawnChord';

type PutInFieldButtonProps = {
    chord: DrawnChord;
    onPutInField: (text: string) => void;
};

/** Puts a chord's own notes into the chord field, wherever the chord is shown. */
export function PutInFieldButton({ chord, onPutInField }: PutInFieldButtonProps) {
    return (
        <button
            type="button"
            className="put-in-field"
            aria-label={`Put ${chord.name} in the chord field`}
            title={`Put ${chord.name} in the chord field as its own notes`}
            // The press is the button's alone, so a control around it does not act on it as well.
            onClick={(event) => {
                event.stopPropagation();
                onPutInField(chord.representation);
            }}
        >
            ↦
        </button>
    );
}
