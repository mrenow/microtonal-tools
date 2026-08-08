import { useEffect, useRef, type ReactNode } from 'react';

type ModalProps = {
    title: string;
    onClose: () => void;
    children: ReactNode;
};

/**
 * A window over the page, closed by the Escape key, by the backdrop, or by its own control.
 *
 * Whatever it is given stands clear of the border on all four sides and scrolls under a title that
 * stays put, so no window can be opened without its padding.
 *
 * It sits above the page rather than in it, so opening one moves nothing underneath.
 */
export function Modal({ title, onClose, children }: ModalProps) {
    const dialog = useRef<HTMLDialogElement | null>(null);

    useEffect(() => {
        dialog.current?.showModal();
    }, []);

    return (
        <dialog
            ref={dialog}
            className="modal"
            aria-label={title}
            // The browser's own close would leave the page believing the window is still open.
            onCancel={(event) => {
                event.preventDefault();
                onClose();
            }}
            onClick={(event) => {
                if (event.target === dialog.current) onClose();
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
            <div className="modal__body">{children}</div>
        </dialog>
    );
}
