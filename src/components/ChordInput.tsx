import { useEffect, useRef } from 'react';
import { FIELD_ENTRIES } from '../store/fieldEntry';
import { EXAMPLE_CHORD } from '../store/reducer';
import { useShowNumber } from '../hooks/useShowNumber';
import { useDrafting } from '../hooks/useDrafting';
import { useActiveTab, useAppState, useDispatch } from '../store/useStore';
import { EnteredChordsMenu } from './EnteredChordsMenu';
import { CommittedInput } from './CommittedInput';
import { PlayButton } from './PlayButton';

type ChordInputProps = {
    /** Hertz the reference reads as, or null while it cannot be read. */
    referenceHz: number | null;
    /** True while the typed chord is the one making sound. */
    sounding: boolean;
    /** True while the sound no longer matches what the field now holds. */
    stale: boolean;
    /** True while the field holds no chord to play. */
    nothingToPlay: boolean;
    onPlay: () => void;
};

export function ChordInput({ referenceHz, sounding, stale, nothingToPlay, onPlay }: ChordInputProps) {
    const tab = useActiveTab();
    const { openedTabId } = useAppState();
    const dispatch = useDispatch();
    const show = useShowNumber();
    const field = useRef<HTMLInputElement | null>(null);

    const draftingTheChord = useDrafting('chord');
    const draftingThePitch = useDrafting('referencePitch');
    const draftingTheBeats = useDrafting('beats');

    // A tab just opened is waiting to be typed into, so the caret goes to its chord field with the
    // whole chord selected, and the page is told the field has taken it.
    useEffect(() => {
        if (openedTabId !== tab.id) return;
        field.current?.focus();
        field.current?.select();
        dispatch({ type: 'takeOpenedFocus' });
    }, [openedTabId, tab.id, dispatch]);

    return (
        <div className="controls">
            {/* Not a label around its input: the play and record controls sit in the same row, and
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
                        nothingToPlay={nothingToPlay}
                        onToggle={onPlay}
                    />
                    <CommittedInput
                        ref={field}
                        id="chord-in-cents"
                        value={tab.chordText}
                        onCommit={(chordText) => dispatch({ type: 'setChordText', chordText })}
                        drafting={draftingTheChord}
                        placeholder={`${EXAMPLE_CHORD} · C4, E4, G4 · 4:5:6`}
                        spellCheck={false}
                        autoComplete="off"
                        data-testid="chord-input"
                    />
                    <EnteredChordsMenu />
                </span>
            </div>

            <label className="field field--reference">
                <span className="field__label">
                    0 cents ={' '}
                    {referenceHz !== null && (
                        <span className="field__reading" data-testid="reference-reading">
                            {show.plain(referenceHz)} Hz
                        </span>
                    )}
                </span>
                <CommittedInput
                    value={tab.referenceText}
                    onCommit={(referenceText) => dispatch({ type: 'setReferenceText', referenceText })}
                    drafting={draftingThePitch}
                    placeholder="C4 or 261.63"
                    spellCheck={false}
                    autoComplete="off"
                    data-testid="reference-pitch"
                />
            </label>

            <label className="field field--beats">
                <span className="field__label">Beats</span>
                <CommittedInput
                    value={tab.beats}
                    readTyped={FIELD_ENTRIES.beats.readTyped}
                    drafting={draftingTheBeats}
                    onCommit={(beats) => dispatch({ type: 'setBeats', beats })}
                    placeholder="1 or 3/2"
                    spellCheck={false}
                    autoComplete="off"
                    data-testid="beats"
                />
            </label>
        </div>
    );
}
