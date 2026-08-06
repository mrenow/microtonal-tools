import { useRef, useState } from 'react';
import { readProjectText } from '../store/persistence';
import type { AppState } from '../store/rememberedState';
import { Modal } from './Modal';

type CopyProjectDialogProps = {
    /** The whole project as text, ready to be taken somewhere else. */
    text: string;
    onClose: () => void;
};

/**
 * Shows the project as text to copy out.
 *
 * A way of keeping a project that needs neither a download nor a file picker, both of which a
 * browser can be set up to refuse.
 */
export function CopyProjectDialog({ text, onClose }: CopyProjectDialogProps) {
    const [copied, setCopied] = useState(false);
    const box = useRef<HTMLTextAreaElement | null>(null);

    const copy = async () => {
        box.current?.select();
        try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
        } catch {
            // A browser that keeps the clipboard to itself leaves the text selected to copy by hand.
            setCopied(false);
        }
    };

    return (
        <Modal title="The project as text" onClose={onClose}>
            <div className="modal__body">
                <p className="modal__note">
                    Keep this somewhere of your own. Opening it again is "Open from text" in the same
                    menu.
                </p>
                <textarea
                    ref={box}
                    className="project-text"
                    value={text}
                    readOnly
                    spellCheck={false}
                    onFocus={(event) => event.target.select()}
                    data-testid="project-text-out"
                />
                <div className="modal__actions">
                    <span className="modal__note" data-testid="copy-note">
                        {copied ? 'Copied.' : 'Select all of it, or press copy.'}
                    </span>
                    <button
                        type="button"
                        className="project__button project__button--go"
                        onClick={() => void copy()}
                        data-testid="copy-project-text"
                    >
                        Copy
                    </button>
                </div>
            </div>
        </Modal>
    );
}

type PasteProjectDialogProps = {
    onOpened: (opened: AppState) => void;
    onClose: () => void;
};

/** Takes a project pasted in as text, for a browser that will not open a file picker. */
export function PasteProjectDialog({ onOpened, onClose }: PasteProjectDialogProps) {
    const [typed, setTyped] = useState('');
    const [unreadable, setUnreadable] = useState(false);

    const open = () => {
        const opened = readProjectText(typed);
        if (!opened) {
            setUnreadable(true);
            return;
        }
        onOpened(opened);
    };

    return (
        <Modal title="Open a project from text" onClose={onClose}>
            <div className="modal__body">
                <p className="modal__note">
                    Paste in a project saved as text or the contents of a project file.
                </p>
                <textarea
                    className="project-text"
                    value={typed}
                    onChange={(event) => {
                        setTyped(event.target.value);
                        setUnreadable(false);
                    }}
                    placeholder='{ "format": "microtonal-tools/chord-ratio-finder", … }'
                    spellCheck={false}
                    autoFocus
                    data-testid="project-text-in"
                />
                {unreadable && (
                    <p className="modal__note notice--error" data-testid="paste-problem">
                        That is not a project this version can read.
                    </p>
                )}
                <div className="modal__actions">
                    <button type="button" className="project__button" onClick={onClose}>
                        Cancel
                    </button>
                    <button
                        type="button"
                        className="project__button project__button--go"
                        disabled={typed.trim().length === 0}
                        onClick={open}
                        data-testid="open-pasted-project"
                    >
                        Open
                    </button>
                </div>
            </div>
        </Modal>
    );
}
