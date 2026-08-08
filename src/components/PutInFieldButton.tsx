import type { DrawnChord } from '../lib/drawnChord';

type PutInFieldButtonProps = {
    chord: DrawnChord;
    /** What the chord is called where it is drawn, which is what this control quotes. */
    name: string;
    onPutInField: (text: string) => void;
};

/**
 * Puts a chord's own notes into the chord field, wherever the chord is shown.
 *
 * What is quoted is the chord as it is drawn; what is handed over is the chord written out in full.
 */
export function PutInFieldButton({ chord, name, onPutInField }: PutInFieldButtonProps) {
    return (
        <button
            type="button"
            className="put-in-field"
            aria-label={`Put ${name} in the chord field`}
            title={`Put ${name} in the chord field as its own notes`}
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
