import { useEffect, useRef } from 'react';
import { canonicalBeats } from '../lib/beats';
import { useShowNumber } from '../hooks/useShowNumber';
import type { FieldName } from '../store/rememberedState';
import { useActiveTab, useAppState, useDispatch } from '../store/useStore';
import { EnteredChordsMenu } from './EnteredChordsMenu';
import { CommittedInput, type Drafting } from './CommittedInput';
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
    const { draft, focusDraftField } = useAppState();
    const dispatch = useDispatch();
    const show = useShowNumber();
    const field = useRef<HTMLInputElement | null>(null);

    // These two fields are long enough that taking back a burst of typing is worth something, so
    // the page holds what stands in them rather than the fields themselves.
    const drafting = (field: FieldName): Drafting => ({
        text: draft?.field === field ? draft.text : null,
        onType: (text) => dispatch({ type: 'typeInField', field, text }),
        onPutBack: () => dispatch({ type: 'putFieldBack' }),
        onDiscard: () => dispatch({ type: 'discardDraft' }),
        wanted: focusDraftField === field,
        onTakeFocus: () => dispatch({ type: 'takeDraftFocus' }),
    });

    // A tab opened on an empty field is waiting to be typed into, so the cursor is put there.
    const openedOn = useRef<string | null>(null);
    useEffect(() => {
        if (openedOn.current === tab.id) return;
        openedOn.current = tab.id;
        if (tab.chordText === '') field.current?.focus();
    }, [tab.id, tab.chordText]);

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
                        onToggle={onPlay}
                    />
                    <CommittedInput
                        ref={field}
                        id="chord-in-cents"
                        value={tab.chordText}
                        onCommit={(chordText) => dispatch({ type: 'setChordText', chordText })}
                        drafting={drafting('chord')}
                        placeholder="100, 150, 500, 1200 · C4, E4, G4 · 4:5:6"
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
                    drafting={drafting('referencePitch')}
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
                    readTyped={canonicalBeats}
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
