import { useDrafting } from '../hooks/useDrafting';
import { BEND, BEND_DECIMALS, FIELD_ENTRIES } from '../store/fieldEntry';
import { useActiveTab, useDispatch } from '../store/useStore';
import { CommittedInput } from './CommittedInput';

type ChordBendProps = {
    /** Moves what is sounding onto the notes as this bend leaves them, so the bend is heard as it moves. */
    onBend: (bendCents: number) => void;
};

/** The smallest step the slider moves by, a tenth of a cent. */
const STEP = 1 / 10 ** BEND_DECIMALS;

/**
 * How far every note of this tab's chord is moved once its own pitch has been worked out, as a
 * slider and a number field holding the one value.
 *
 * The chord field is never rewritten by it, so a chord's written form, its pins and the tab's chord
 * history are what they were whatever the bend reads.
 */
export function ChordBend({ onBend }: ChordBendProps) {
    const tab = useActiveTab();
    const dispatch = useDispatch();
    const draftingTheBend = useDrafting('bend');

    const bend = (bendCents: number) => {
        dispatch({ type: 'setBendCents', bendCents });
        onBend(bendCents);
    };

    return (
        <div className="field field--bend">
            <label className="field__label" htmlFor="bend-cents">
                Bend (c)
            </label>
            <div className="bend">
                <input
                    type="range"
                    min={BEND.lowest}
                    max={BEND.highest}
                    step={STEP}
                    value={tab.bendCents}
                    aria-label="Bend (c)"
                    onChange={(event) => bend(Number(event.target.value))}
                    data-testid="bend"
                />
                <CommittedInput
                    id="bend-cents"
                    type="number"
                    min={BEND.lowest}
                    max={BEND.highest}
                    step={STEP}
                    value={String(tab.bendCents)}
                    readTyped={FIELD_ENTRIES.bend.readTyped}
                    drafting={draftingTheBend}
                    onCommit={(kept) => bend(Number(kept))}
                    data-testid="bend-cents"
                />
            </div>
        </div>
    );
}
