import { beatsIn, writeBeats } from '../lib/beats';
import { useActiveTab, useDispatch } from '../store/useStore';
import { ChordHistoryMenu } from './ChordHistoryMenu';
import { CommittedInput } from './CommittedInput';
import { PlayButton } from './PlayButton';
import { TabColorPicker } from './TabColorPicker';

type ChordInputProps = {
    /** Hertz the reference reads as, or null while it cannot be read. */
    referenceHz: number | null;
    /** What the chord in this tab calls it, shown while the tab carries no name of its own. */
    chordName: string;
    /** True while the typed chord is the one making sound. */
    sounding: boolean;
    /** True while the sound no longer matches what the field now holds. */
    stale: boolean;
    onPlay: () => void;
};

export function ChordInput({ referenceHz, chordName, sounding, stale, onPlay }: ChordInputProps) {
    const tab = useActiveTab();
    const dispatch = useDispatch();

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
                        onCommit={(chordText) => dispatch({ type: 'setChordText', chordText })}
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
                    onCommit={(referenceText) => dispatch({ type: 'setReferenceText', referenceText })}
                    placeholder="C4 or 261.63"
                    spellCheck={false}
                    autoComplete="off"
                    data-testid="reference-pitch"
                />
            </label>

            <label className="field field--tab-name">
                <span className="field__label">Tab name</span>
                <CommittedInput
                    value={tab.name ?? ''}
                    // An empty field hands the tab back to the chord in it.
                    onCommit={(typed) => dispatch({ type: 'setTabName', name: typed.trim() || null })}
                    placeholder={chordName}
                    spellCheck={false}
                    autoComplete="off"
                    data-testid="tab-name"
                />
            </label>

            <TabColorPicker />

            <label className="field field--beats">
                <span className="field__label">Beats</span>
                <CommittedInput
                    value={writeBeats(tab.beats)}
                    readTyped={beatsIn}
                    onCommit={(beats) => dispatch({ type: 'setBeats', beats: Number(beats) })}
                    placeholder="1 or 3/2"
                    spellCheck={false}
                    autoComplete="off"
                    data-testid="beats"
                />
            </label>
        </div>
    );
}
