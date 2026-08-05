import { useEffect, useRef, type ReactNode } from 'react';

type ModalProps = {
    title: string;
    onClose: () => void;
    children: ReactNode;
};

/**
 * A window over the page, closed by the Escape key, by the backdrop, or by its own control.
 *
 * It sits above the page rather than in it, so opening one moves nothing underneath.
 */
export function Modal({ title, onClose, children }: ModalProps) {
    const window_ = useRef<HTMLDialogElement | null>(null);

    useEffect(() => {
        window_.current?.showModal();
    }, []);

    return (
        <dialog
            ref={window_}
            className="modal"
            aria-label={title}
            // The browser's own close would leave the page believing the window is still open.
            onCancel={(event) => {
                event.preventDefault();
                onClose();
            }}
            onClick={(event) => {
                if (event.target === window_.current) onClose();
            }}
        >
            <div className="modal__head">
                <h2 className="modal__title">{title}</h2>
                <button
                    type="button"
                    className="modal__close"
                    onClick={onClose}
                    aria-label="Close"
                    title="Close"
                >
                    ×
                </button>
            </div>
            {children}
        </dialog>
    );
}
