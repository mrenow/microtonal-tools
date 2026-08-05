type CloseTabButtonProps = {
    /** Name of the tab this discards, for the label. */
    tabName: string;
    /** False when this is the only tab, which stays open. */
    canClose: boolean;
    onClose: () => void;
};

export function CloseTabButton({ tabName, canClose, onClose }: CloseTabButtonProps) {
    const label = canClose ? `Close the ${tabName} tab and everything in it` : 'The last tab stays open';

    return (
        <button
            type="button"
            className="close-tab"
            onClick={onClose}
            disabled={!canClose}
            aria-label={label}
            title={label}
            data-testid="close-tab"
        >
            <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                <path
                    d="M3 5h10M6.5 5V3.5h3V5M4.5 5l.6 8.2h5.8L11.5 5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
        </button>
    );
}
