import { useDrafting } from '../hooks/useDrafting';
import { FIELD_ENTRIES } from '../store/fieldEntry';
import { useActiveTab, useDispatch } from '../store/useStore';
import { CommittedInput } from './CommittedInput';

/** How wide a net the ratio-chord search casts, and the scale the chord is played on. */
export function SearchSettings() {
    const tab = useActiveTab();
    const dispatch = useDispatch();
    const draftingTheLimit = useDrafting('lowestNumberLimit');
    const draftingTheDivisions = useDrafting('divisions');
    const draftingTheTolerance = useDrafting('toleranceCents');

    return (
        <div className="search-settings">
            <label className="field field--number">
                <span className="field__label">Lowest number limit</span>
                <CommittedInput
                    type="number"
                    min={FIELD_ENTRIES.lowestNumberLimit.range?.lowest}
                    max={FIELD_ENTRIES.lowestNumberLimit.range?.highest}
                    step={1}
                    value={String(tab.lowestNumberLimit)}
                    readTyped={FIELD_ENTRIES.lowestNumberLimit.readTyped}
                    drafting={draftingTheLimit}
                    onCommit={(limit) =>
                        dispatch({
                            type: 'setLowestNumberLimit',
                            lowestNumberLimit: Number(limit),
                        })
                    }
                    data-testid="lowest-number-limit"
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
