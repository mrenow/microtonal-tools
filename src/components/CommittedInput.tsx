import { useState, type InputHTMLAttributes, type Ref } from 'react';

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
    /** The field itself, for a caller that puts the cursor in it. */
    ref?: Ref<HTMLInputElement>;
};

/**
 * A field that keeps what is typed only once the reader has finished: on Enter, or on leaving it.
 *
 * Escape puts back what the field held. Typing on the way to an entry changes nothing, so a chord
 * half typed neither searches nor is recorded.
 */
export function CommittedInput({ value, onCommit, readTyped, ref, ...rest }: CommittedInputProps) {
    const [typed, setTyped] = useState(value);
    const [held, setHeld] = useState(value);

    // A change from elsewhere — undoing, opening a project, moving tab — takes the field with it.
    if (value !== held) {
        setHeld(value);
        setTyped(value);
    }

    const commit = () => {
        const toKeep = readTyped ? readTyped(typed) : typed;
        if (toKeep === null || toKeep === value) {
            // Nothing to keep, or nothing new: the field goes back to what it holds.
            setTyped(value);
            return;
        }
        onCommit(toKeep);
    };

    return (
        <input
            {...rest}
            ref={ref}
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
            onBlur={commit}
            onKeyDown={(event) => {
                if (event.key === 'Enter') {
                    event.preventDefault();
                    commit();
                }
                if (event.key === 'Escape') setTyped(value);
            }}
        />
    );
}
