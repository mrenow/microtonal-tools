import { useDrafting } from '../hooks/useDrafting';
import {
    DRAFTED_FIELDS,
    FEWEST_DIVISIONS,
    FEWEST_INTEGERS,
    MOST_DIVISIONS,
    MOST_INTEGERS,
    NO_TOLERANCE,
    WIDEST_TOLERANCE,
} from '../store/draftedField';
import { useActiveTab, useDispatch } from '../store/useStore';
import { CommittedInput } from './CommittedInput';

/** How wide a net the ratio-chord search casts, and the scale the chord is played on. */
export function SearchSettings() {
    const tab = useActiveTab();
    const dispatch = useDispatch();
    const draftingTheLimit = useDrafting('integerLimit');
    const draftingTheDivisions = useDrafting('divisions');
    const draftingTheTolerance = useDrafting('toleranceCents');

    return (
        <div className="search-settings">
            <label className="field field--number">
                <span className="field__label">Integer limit</span>
                <CommittedInput
                    type="number"
                    min={FEWEST_INTEGERS}
                    max={MOST_INTEGERS}
                    step={1}
                    value={String(tab.integerLimit)}
                    readTyped={DRAFTED_FIELDS.integerLimit.readTyped}
                    drafting={draftingTheLimit}
                    onCommit={(integerLimit) =>
                        dispatch({ type: 'setIntegerLimit', integerLimit: Number(integerLimit) })
                    }
                    data-testid="integer-limit"
                />
            </label>

            <label className="field field--number">
                <span className="field__label">Divisions of the octave</span>
                <CommittedInput
                    type="number"
                    min={FEWEST_DIVISIONS}
                    max={MOST_DIVISIONS}
                    step={1}
                    value={String(tab.divisions)}
                    readTyped={DRAFTED_FIELDS.divisions.readTyped}
                    drafting={draftingTheDivisions}
                    onCommit={(divisions) =>
                        dispatch({ type: 'setDivisions', divisions: Number(divisions) })
                    }
                    data-testid="divisions"
                />
            </label>

            <label className="field field--number">
                <span className="field__label">Tolerance (cents)</span>
                <CommittedInput
                    type="number"
                    min={NO_TOLERANCE}
                    max={WIDEST_TOLERANCE}
                    step={1}
                    value={String(tab.toleranceCents)}
                    readTyped={DRAFTED_FIELDS.toleranceCents.readTyped}
                    drafting={draftingTheTolerance}
                    onCommit={(toleranceCents) =>
                        dispatch({ type: 'setToleranceCents', toleranceCents: Number(toleranceCents) })
                    }
                    data-testid="tolerance"
                />
            </label>
        </div>
    );
}
