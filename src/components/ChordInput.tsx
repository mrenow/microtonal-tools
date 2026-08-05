import { useActiveTab, useDispatch } from '../store/context';
import type { ChordTab } from '../store/types';

type ChordInputProps = {
    /** Hertz the reference reads as, or null while it cannot be read. */
    referenceHz: number | null;
};

export function ChordInput({ referenceHz }: ChordInputProps) {
    const tab = useActiveTab();
    const dispatch = useDispatch();
    const patch = (change: Partial<Omit<ChordTab, 'id' | 'colorSlot'>>) =>
        dispatch({ type: 'patchActiveTab', patch: change });

    return (
        <div className="controls">
            <label className="field field--chord">
                <span className="field__label">Chord in cents</span>
                <input
                    value={tab.chordText}
                    onChange={(event) => patch({ chordText: event.target.value })}
                    placeholder="100, 150, 500, 1200"
                    spellCheck={false}
                    autoComplete="off"
                    data-testid="chord-input"
                />
            </label>

            <label className="field field--number">
                <span className="field__label">Integer limit</span>
                <input
                    type="number"
                    min={1}
                    max={512}
                    step={1}
                    value={tab.integerLimit}
                    onChange={(event) => patch({ integerLimit: Number(event.target.value) })}
                    data-testid="integer-limit"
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
                    onChange={(event) => patch({ toleranceCents: Number(event.target.value) })}
                    data-testid="tolerance"
                />
            </label>

            <label className="field field--reference">
                <span className="field__label">
                    0 cents ={' '}
                    {referenceHz !== null && (
                        <span className="field__reading" data-testid="reference-reading">
                            {referenceHz.toFixed(2)} Hz
                        </span>
                    )}
                </span>
                <input
                    value={tab.referenceText}
                    onChange={(event) => patch({ referenceText: event.target.value })}
                    placeholder="C4 or 261.63"
                    spellCheck={false}
                    autoComplete="off"
                    data-testid="reference-pitch"
                />
            </label>
        </div>
    );
}
