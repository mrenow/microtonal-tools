import { Modal } from './Modal';

type NewProjectDialogProps = {
    onConfirm: () => void;
    onClose: () => void;
};

/** Asks before a fresh project replaces work that is kept under no name. */
export function NewProjectDialog({ onConfirm, onClose }: NewProjectDialogProps) {
    return (
        <Modal title="Start a new project?" onClose={onClose}>
            <div className="modal__stack">
                <p className="modal__note" data-testid="new-project-note">
                    The work on the page is not kept under any name, so it will be gone.
                </p>

                <div className="modal__actions">
                    <button type="button" className="project__button" onClick={onClose}>
                        Cancel
                    </button>
                    <button
                        type="button"
                        className="project__button project__button--go"
                        onClick={onConfirm}
                        data-testid="confirm-new-project"
                    >
                        New project
                    </button>
                </div>
            </div>
        </Modal>
    );
}
