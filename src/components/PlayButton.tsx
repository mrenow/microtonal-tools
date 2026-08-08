type PlayButtonProps = {
    /** Chord this button sounds, named in the accessible label. */
    chord: string;
    sounding: boolean;
    /** True while the sound is no longer the chord this button would play. */
    stale?: boolean;
    /** True while there is no chord for this button to play. */
    nothingToPlay?: boolean;
    onToggle: () => void;
};

/**
 * The square control that starts a chord and stops it.
 *
 * With no chord to play and nothing sounding the control is unavailable and says so; a sound already
 * running is stopped from it whatever there is to play.
 */
export function PlayButton({
    chord,
    sounding,
    stale = false,
    nothingToPlay = false,
    onToggle,
}: PlayButtonProps) {
    const unavailable = nothingToPlay && !sounding;
    const label = sounding ? (stale ? 'Stop the sound' : `Stop ${chord}`) : `Play ${chord}`;
    const title = unavailable
        ? 'Nothing to play'
        : sounding && stale
          ? 'Stop the sound, which is no longer this chord'
          : label;

    return (
        <button
            type="button"
            className={`play-button${sounding && stale ? ' play-button--stale' : ''}`}
            aria-pressed={sounding}
            aria-label={label}
            title={title}
            disabled={unavailable}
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
