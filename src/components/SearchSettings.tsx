import { useDrafting } from '../hooks/useDrafting';
import { FIELD_ENTRIES } from '../store/fieldEntry';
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
                    min={FIELD_ENTRIES.integerLimit.range?.lowest}
                    max={FIELD_ENTRIES.integerLimit.range?.highest}
                    step={1}
                    value={String(tab.integerLimit)}
                    readTyped={FIELD_ENTRIES.integerLimit.readTyped}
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
                    min={FIELD_ENTRIES.divisions.range?.lowest}
                    max={FIELD_ENTRIES.divisions.range?.highest}
                    step={1}
                    value={String(tab.divisions)}
                    readTyped={FIELD_ENTRIES.divisions.readTyped}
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
                    min={FIELD_ENTRIES.toleranceCents.range?.lowest}
                    max={FIELD_ENTRIES.toleranceCents.range?.highest}
                    step={1}
                    value={String(tab.toleranceCents)}
                    readTyped={FIELD_ENTRIES.toleranceCents.readTyped}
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
