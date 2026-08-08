import { useDrafting } from '../hooks/useDrafting';
import { wholeNumberIn } from '../lib/wholeNumberIn';
import { useActiveTab, useDispatch } from '../store/useStore';
import { CommittedInput } from './CommittedInput';

/** What each field will keep, so an entry outside it puts the old value back. */
const INTEGER_LIMIT = wholeNumberIn(1, 512);
const TOLERANCE = wholeNumberIn(0, 100);
const DIVISIONS = wholeNumberIn(1, 1200);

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
                    min={1}
                    max={512}
                    step={1}
                    value={String(tab.integerLimit)}
                    readTyped={INTEGER_LIMIT}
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
                    min={1}
                    max={1200}
                    step={1}
                    value={String(tab.divisions)}
                    readTyped={DIVISIONS}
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
                    min={0}
                    max={100}
                    step={1}
                    value={String(tab.toleranceCents)}
                    readTyped={TOLERANCE}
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
