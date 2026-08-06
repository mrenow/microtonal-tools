import { useActiveTab, useDispatch } from '../store/context';
import type { ChordTab } from '../store/types';
import { ChordHistoryMenu } from './ChordHistoryMenu';
import { CommittedInput } from './CommittedInput';
import { PlayButton } from './PlayButton';

type ChordInputProps = {
    /** Hertz the reference reads as, or null while it cannot be read. */
    referenceHz: number | null;
    /** True while the typed chord is the one making sound. */
    sounding: boolean;
    /** True while the sound no longer matches what the field now holds. */
    stale: boolean;
    onPlay: () => void;
};

export function ChordInput({ referenceHz, sounding, stale, onPlay }: ChordInputProps) {
    const tab = useActiveTab();
    const dispatch = useDispatch();
    const patch = (change: Partial<Omit<ChordTab, 'id' | 'colorSlot'>>) =>
        dispatch({ type: 'patchActiveTab', patch: change });

    return (
        <div className="controls">
            {/* Not a label around its input: the play and history controls sit in the same row, and
                a click on either must not be forwarded to the field. */}
            <div className="field field--chord">
                <label className="field__label" htmlFor="chord-in-cents">
                    Chord in cents, notes, or whole numbers
                </label>
                <span className="chord-field">
                    <PlayButton
                        chord="your chord"
                        sounding={sounding}
                        stale={stale}
                        onToggle={onPlay}
                    />
                    <CommittedInput
                        id="chord-in-cents"
                        value={tab.chordText}
                        onCommit={(chordText) => patch({ chordText })}
                        placeholder="100, 150, 500, 1200 · C4, E4, G4 · 4:5:6"
                        spellCheck={false}
                        autoComplete="off"
                        data-testid="chord-input"
                    />
                    <ChordHistoryMenu />
                </span>
            </div>

            <label className="field field--reference">
                <span className="field__label">
                    0 cents ={' '}
                    {referenceHz !== null && (
                        <span className="field__reading" data-testid="reference-reading">
                            {referenceHz.toFixed(2)} Hz
                        </span>
                    )}
                </span>
                <CommittedInput
                    value={tab.referenceText}
                    onCommit={(referenceText) => patch({ referenceText })}
                    placeholder="C4 or 261.63"
                    spellCheck={false}
                    autoComplete="off"
                    data-testid="reference-pitch"
                />
            </label>
        </div>
    );
}
