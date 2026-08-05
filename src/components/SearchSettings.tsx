import { useActiveTab, useDispatch } from '../store/context';

/** How wide a net the ratio-chord search casts, set where its results are read. */
export function SearchSettings() {
    const tab = useActiveTab();
    const dispatch = useDispatch();

    return (
        <div className="search-settings">
            <label className="field field--number">
                <span className="field__label">Integer limit</span>
                <input
                    type="number"
                    min={1}
                    max={512}
                    step={1}
                    value={tab.integerLimit}
                    onChange={(event) =>
                        dispatch({
                            type: 'patchActiveTab',
                            patch: { integerLimit: Number(event.target.value) },
                        })
                    }
                    data-testid="integer-limit"
                />
            </label>

            <label className="field field--number">
                <span className="field__label">Divisions of the octave</span>
                <input
                    type="number"
                    min={1}
                    max={1200}
                    step={1}
                    value={tab.divisions}
                    onChange={(event) =>
                        dispatch({
                            type: 'patchActiveTab',
                            patch: { divisions: Number(event.target.value) },
                        })
                    }
                    data-testid="divisions"
                />
            </label>

            <label className="field field--number">
                <span className="field__label">Tolerance (cents)</span>
                <input
                    type="number"
                    min={0}
                    max={100}
                    step={1}
                    value={tab.toleranceCents}
                    onChange={(event) =>
                        dispatch({
                            type: 'patchActiveTab',
                            patch: { toleranceCents: Number(event.target.value) },
                        })
                    }
                    data-testid="tolerance"
                />
            </label>
        </div>
    );
}
