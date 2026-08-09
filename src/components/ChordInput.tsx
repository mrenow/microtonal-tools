import { useEffect, useRef } from 'react';
import type { PinningTheFieldsChord } from '../hooks/useChordsThatFit';
import { MAX_PINNED } from '../lib/seriesColors';
import { FIELD_ENTRIES } from '../store/fieldEntry';
import { EXAMPLE_CHORD } from '../store/reducer';
import { useShowNumber } from '../hooks/useShowNumber';
import { useDrafting } from '../hooks/useDrafting';
import { useActiveTab, useAppState, useDispatch } from '../store/useStore';
import { ChordBend } from './ChordBend';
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
    /** What the pin control can do with the chord in the field. */
    pinning: PinningTheFieldsChord;
    /** What the chord field or the base note field will not read, or null while both read. */
    problem: string | null;
    /** Puts the chord in the field on the plot, or takes the pin naming its pitches off. */
    onTogglePinned: (chord: string) => void;
    onPlay: () => void;
    /** Moves what is sounding onto the notes as a bend leaves them, so a bend is heard as it moves. */
    onBend: (bendCents: number) => void;
};

/** What the pin control says it will do, or why it can do nothing. */
const PINNING_SAYS: Record<PinningTheFieldsChord['state'], string> = {
    pin: 'Put the chord in the field on the plot',
    unpin: 'Take the chord in the field off the plot',
    noChord: 'Nothing to put on the plot until a chord reads',
    noWrittenForm: 'The base note names no pitch of its own, so this chord cannot be written down',
    plotFull: `The plot holds ${MAX_PINNED}; take one off to add another`,
};

export function ChordInput({
    referenceHz,
    sounding,
    stale,
    nothingToPlay,
    pinning,
    problem,
    onTogglePinned,
    onPlay,
    onBend,
}: ChordInputProps) {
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
        <>
            {/* Directly above the chord field, and given the card's width so a message of a few
                words stands on the one line kept for it. */}
            <p
                className="chord-field__message notice notice--error"
                id="chord-field-problem"
                data-testid="chord-field-problem"
            >
                {problem}
            </p>

            <div className="controls">
                {/* Not a label around its input: the play and record controls sit in the same row, and
                    a click on either must not be forwarded to the field. */}
                <div className="field field--chord">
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
                            aria-describedby={problem === null ? undefined : 'chord-field-problem'}
                            value={tab.chordText}
                            onCommit={(chordText) => dispatch({ type: 'setChordText', chordText })}
                            drafting={draftingTheChord}
                            placeholder={`${EXAMPLE_CHORD} · C4, E4, G4 · 4:5:6`}
                            spellCheck={false}
                            autoComplete="off"
                            data-testid="chord-input"
                        />
                        <button
                            type="button"
                            className="pin-chord"
                            aria-label={PINNING_SAYS[pinning.state]}
                            title={PINNING_SAYS[pinning.state]}
                            aria-pressed={pinning.state === 'unpin'}
                            disabled={pinning.state !== 'pin' && pinning.state !== 'unpin'}
                            onClick={() => {
                                if (pinning.state === 'pin' || pinning.state === 'unpin') {
                                    onTogglePinned(pinning.chord);
                                }
                            }}
                            data-testid="pin-your-chord"
                        >
                            {pinning.state === 'unpin' ? '−' : '+'}
                        </button>
                        <EnteredChordsMenu />
                    </span>
                </div>

                <label className="chord-field__subtitle" htmlFor="chord-in-cents">
                    Chord in cents, notes, or whole numbers
                </label>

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
                        placeholder="C4 or 261.63Hz"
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

                <label className="field field--glide-in">
                    <span className="field__label">Glide in</span>
                    <span className="glide-in">
                        <input
                            type="checkbox"
                            checked={tab.glidesIn}
                            onChange={(event) =>
                                dispatch({ type: 'setGlidesIn', glidesIn: event.target.checked })
                            }
                            data-testid="glides-in"
                        />
                    </span>
                </label>

                <ChordBend onBend={onBend} />
            </div>
        </>
    );
}
