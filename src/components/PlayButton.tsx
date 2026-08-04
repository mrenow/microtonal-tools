type PlayButtonProps = {
    /** Chord this button sounds, named in the accessible label. */
    chord: string;
    sounding: boolean;
    onToggle: () => void;
};

export function PlayButton({ chord, sounding, onToggle }: PlayButtonProps) {
    return (
        <button
            type="button"
            className="play-button"
            aria-pressed={sounding}
            aria-label={`${sounding ? 'Stop' : 'Play'} ${chord}`}
            title={`${sounding ? 'Stop' : 'Play'} ${chord}`}
            // A play button inside a results row must not also pin the row.
            onClick={(event) => {
                event.stopPropagation();
                onToggle();
            }}
        >
            <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false">
                {sounding ? (
                    <rect x={2.5} y={2.5} width={7} height={7} rx={1} />
                ) : (
                    <path d="M3.5 2.2 L10 6 L3.5 9.8 Z" />
                )}
            </svg>
        </button>
    );
}
