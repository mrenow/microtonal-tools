import { useEffect, useRef, useState, type InputHTMLAttributes, type Ref } from 'react';

/**
 * Where the text being typed into a field is held, for a field whose draft the page keeps.
 *
 * A field given none keeps its own draft, which suits one too short for taking back a keystroke to
 * be worth anything.
 */
export type Drafting = {
    /** Text standing in the field now, or null while it holds what was last kept. */
    text: string | null;
    onType: (text: string) => void;
    /** The field could not keep what was typed, or it was what the field already held. */
    onPutBack: () => void;
    /** Escape: what was typed is thrown away. */
    onDiscard: () => void;
    /** True while the caret belongs here, a change taken back having put a draft in this field. */
    wanted: boolean;
    onTakeFocus: () => void;
};

type CommittedInputProps = Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'value' | 'onChange' | 'onKeyDown' | 'onBlur'
> & {
    /** What the field holds now, which is what it goes back to when an entry is not kept. */
    value: string;
    onCommit: (value: string) => void;
    /**
     * Turns what was typed into what the field will keep, or null to put the old value back.
     *
     * Left out, everything typed is kept as it stands, which suits a field whose reader is told
     * what is wrong with it rather than having it taken away.
     */
    readTyped?: (typed: string) => string | null;
    drafting?: Drafting;
    /** The field itself, for a caller that puts the cursor in it. */
    ref?: Ref<HTMLInputElement>;
};

/**
 * A field that keeps what is typed only once the reader has finished: on Enter, or on leaving it.
 *
 * Escape puts back what the field held. Typing on the way to an entry neither searches nor is
 * recorded, whether the draft is held here or by the page.
 */
export function CommittedInput({
    value,
    onCommit,
    readTyped,
    drafting,
    ref,
    ...rest
}: CommittedInputProps) {
    const [ownDraft, setOwnDraft] = useState(value);
    const [held, setHeld] = useState(value);

    // A change from elsewhere — a change taken back, a project opened, a tab moved to — takes a
    // field holding its own draft with it. A field whose draft the page keeps is taken with it by
    // the page.
    if (!drafting && value !== held) {
        setHeld(value);
        setOwnDraft(value);
    }

    /**
     * What a dead key or an input method is building, which is the field's own until it is finished.
     *
     * Sending each keystroke of a composition through the page cancels the composition on most
     * browsers, and a note name on a layout where the apostrophe is a dead key is one.
     */
    const [composing, setComposing] = useState<string | null>(null);

    const field = useRef<HTMLInputElement | null>(null);

    // Read through a ref rather than depended on: a caller writing this callback inline hands over
    // a new one every render, and asking for the caret again on each of them never settles.
    const sayTaken = useRef(drafting?.onTakeFocus);
    sayTaken.current = drafting?.onTakeFocus;

    const wanted = drafting?.wanted ?? false;
    useEffect(() => {
        if (!wanted) return;
        field.current?.focus();
        sayTaken.current?.();
    }, [wanted]);

    const typed = composing ?? (drafting ? (drafting.text ?? value) : ownDraft);

    const setTyped = (text: string) => {
        if (drafting) drafting.onType(text);
        else setOwnDraft(text);
    };

    const putBack = () => {
        if (drafting) drafting.onPutBack();
        else setOwnDraft(value);
    };

    const commit = () => {
        const toKeep = readTyped ? readTyped(typed) : typed;
        if (toKeep === null || toKeep === value) {
            // Nothing to keep, or nothing new: the field goes back to what it holds.
            putBack();
            return;
        }
        onCommit(toKeep);
    };

    return (
        <input
            {...rest}
            ref={(held) => {
                field.current = held;
                if (typeof ref === 'function') ref(held);
                else if (ref) ref.current = held;
            }}
            value={typed}
            onChange={(event) => {
                if (composing !== null) setComposing(event.target.value);
                else setTyped(event.target.value);
            }}
            onCompositionStart={() => setComposing(typed)}
            onCompositionEnd={(event) => {
                setComposing(null);
                setTyped(event.currentTarget.value);
            }}
            onBlur={commit}
            onKeyDown={(event) => {
                // A shortcut landing under a half-built character would act on a draft the reader
                // cannot see, so the composition keeps the key to itself.
                if (composing !== null) {
                    event.stopPropagation();
                    return;
                }
                if (event.key === 'Enter') {
                    event.preventDefault();
                    commit();
                }
                if (event.key === 'Escape') {
                    if (drafting) drafting.onDiscard();
                    else setOwnDraft(value);
                }
            }}
        />
    );
}
