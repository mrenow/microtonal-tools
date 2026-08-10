import { useDrafting } from '../hooks/useDrafting';
import { FIELD_ENTRIES, NO_DIVISIONS, NO_LIMIT_AT_MOST } from '../store/fieldEntry';
import { useActiveTab, useDispatch } from '../store/useStore';
import { CommittedInput } from './CommittedInput';

type SearchSettingsProps = {
    /** What each note of the chord in the field is called, in the order its terms are written. */
    noteNames: string[];
};

/** What the dropdown says while the answers stand on no note of your chord. */
const NO_NOTE = 'none';

/** What the highest-limit box says while no chord is turned away for its limit. */
const ANY_LIMIT = 'any';

/** What the ratios box says while every chord is offered whatever ratios it holds. */
const ANY_RATIOS = 'any';

/** What the divisions box says while the tab offers no chord on a scale. */
const NO_SCALE = 'none';

/** Which note the answers stand on, how wide a net the search casts, and the scale it plays on. */
export function SearchSettings({ noteNames }: SearchSettingsProps) {
    const tab = useActiveTab();
    const dispatch = useDispatch();
    const draftingTheLimit = useDrafting('lowestNumberLimit');
    const draftingTheDivisions = useDrafting('divisions');
    const draftingTheTolerance = useDrafting('toleranceCents');
    const draftingTheHighestLimit = useDrafting('limitAtMost');
    const draftingTheRatios = useDrafting('ratioSearch');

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
                    placeholder={NO_SCALE}
                    value={tab.divisions === null ? NO_DIVISIONS : String(tab.divisions)}
                    readTyped={FIELD_ENTRIES.divisions.readTyped}
                    drafting={draftingTheDivisions}
                    onCommit={(divisions) =>
                        dispatch({
                            type: 'setDivisions',
                            divisions: divisions === NO_DIVISIONS ? null : Number(divisions),
                        })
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

            <label className="field field--number">
                <span className="field__label">Limit at most</span>
                <CommittedInput
                    type="number"
                    min={FIELD_ENTRIES.limitAtMost.range?.lowest}
                    max={FIELD_ENTRIES.limitAtMost.range?.highest}
                    step={1}
                    placeholder={ANY_LIMIT}
                    value={tab.limitAtMost === null ? NO_LIMIT_AT_MOST : String(tab.limitAtMost)}
                    readTyped={FIELD_ENTRIES.limitAtMost.readTyped}
                    drafting={draftingTheHighestLimit}
                    onCommit={(limit) =>
                        dispatch({
                            type: 'setLimitAtMost',
                            limitAtMost: limit === NO_LIMIT_AT_MOST ? null : Number(limit),
                        })
                    }
                    data-testid="limit-at-most"
                />
            </label>

            <label className="field field--ratios">
                <span className="field__label">Holds ratios</span>
                <CommittedInput
                    type="text"
                    placeholder={ANY_RATIOS}
                    value={tab.ratioSearchText}
                    drafting={draftingTheRatios}
                    onCommit={(ratioSearchText) =>
                        dispatch({ type: 'setRatioSearchText', ratioSearchText })
                    }
                    data-testid="holds-ratios"
                />
            </label>

            <label className="field">
                <span className="field__label">Anchor note</span>
                <select
                    // The place chosen is kept as it stands; a chord with no note there reads as no
                    // note named, so the choice comes back when the chord does.
                    value={
                        tab.anchorNote !== null && tab.anchorNote < noteNames.length
                            ? String(tab.anchorNote)
                            : NO_NOTE
                    }
                    disabled={noteNames.length === 0}
                    onChange={(event) =>
                        dispatch({
                            type: 'setAnchorNote',
                            anchorNote:
                                event.target.value === NO_NOTE ? null : Number(event.target.value),
                        })
                    }
                    data-testid="anchor-note"
                >
                    <option value={NO_NOTE}>No note</option>
                    {noteNames.map((name, note) => (
                        <option key={note} value={note}>
                            {name}
                        </option>
                    ))}
                </select>
            </label>
        </div>
    );
}
