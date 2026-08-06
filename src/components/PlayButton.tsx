type PlayButtonProps = {
    /** Chord this button sounds, named in the accessible label. */
    chord: string;
    sounding: boolean;
    /** True while the sound is no longer the chord this button would play. */
    stale?: boolean;
    onToggle: () => void;
};

export function PlayButton({ chord, sounding, stale = false, onToggle }: PlayButtonProps) {
    const label = sounding ? (stale ? 'Stop the sound' : `Stop ${chord}`) : `Play ${chord}`;
    const title = sounding && stale ? 'Stop the sound, which is no longer this chord' : label;

    return (
        <button
            type="button"
            className={`play-button${sounding && stale ? ' play-button--stale' : ''}`}
            aria-pressed={sounding}
            aria-label={label}
            title={title}
            data-stale={sounding && stale ? 'true' : undefined}
            // The press is the button's alone, so a control around it does not act on it as well.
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
