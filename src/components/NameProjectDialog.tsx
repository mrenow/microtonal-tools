import { useState } from 'react';
import { readableName } from '../store/projectLibrary';
import { Modal } from './Modal';

type NameProjectDialogProps = {
    title: string;
    /** What the field starts on, which the reader is free to replace. */
    suggested: string;
    confirmLabel: string;
    /** Name the work is kept under now, which a new name takes over from. */
    keptAs: string | null;
    /** Names this browser already holds a project under. */
    takenNames: string[];
    onConfirm: (name: string) => void;
    onClose: () => void;
};

/** Asks what to keep a project under, saying so when the name is already taken. */
export function NameProjectDialog({
    title,
    suggested,
    confirmLabel,
    keptAs,
    takenNames,
    onConfirm,
    onClose,
}: NameProjectDialogProps) {
    const [typed, setTyped] = useState(suggested);

    const name = readableName(typed);
    const taken = name !== null && takenNames.includes(name);
    const forkedFrom = keptAs !== null && name !== null && name !== keptAs ? keptAs : null;

    return (
        <Modal title={title} onClose={onClose}>
            <form
                className="modal__stack"
                onSubmit={(event) => {
                    event.preventDefault();
                    if (name) onConfirm(name);
                }}
            >
                <label className="field">
                    <span className="field__label">Project name</span>
                    <input
                        value={typed}
                        onChange={(event) => setTyped(event.target.value)}
                        placeholder="A name you will know it by"
                        spellCheck={false}
                        autoComplete="off"
                        autoFocus
                        data-testid="project-name"
                    />
                </label>

                <p className="modal__note" data-testid="name-note">
                    {taken
                        ? `A project called "${name}" is already kept. Saving replaces it.`
                        : 'Projects are kept in this browser, one per name.'}
                </p>
                {forkedFrom && (
                    <p className="modal__note" data-testid="fork-note">
                        The work on the page carries on under the new name, and "{forkedFrom}" keeps what
                        it holds now.
                    </p>
                )}

                <div className="modal__actions">
                    <button type="button" className="project__button" onClick={onClose}>
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="project__button project__button--go"
                        disabled={name === null}
                        data-testid="confirm-name"
                    >
                        {taken ? `Replace ${confirmLabel.toLowerCase()}` : confirmLabel}
                    </button>
                </div>
            </form>
        </Modal>
    );
}
