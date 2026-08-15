type PlayButtonProps = {
    /** Chord this button sounds, named in the accessible label. */
    chord: string;
    sounding: boolean;
    /** True while the sound is no longer the chord this button would play. */
    stale?: boolean;
    /** True while there is no chord for this button to play. */
    nothingToPlay?: boolean;
    /** True while the chord this button plays is a chord with no notes. */
    rest?: boolean;
    onToggle: () => void;
};

/**
 * The square control that starts a chord and stops it.
 *
 * With no chord to play and nothing sounding the control is unavailable and says so; a sound already
 * running is stopped from it whatever there is to play.
 *
 * A control playing a chord with no notes carries a rest symbol in place of both the play triangle
 * and the stop square, since playing that chord and stopping the sound come to the same silence. It
 * stays available whatever is sounding, and never wears the colour kept for a sound that is no
 * longer this chord.
 */
export function PlayButton({
    chord,
    sounding,
    stale = false,
    nothingToPlay = false,
    rest = false,
    onToggle,
}: PlayButtonProps) {
    const unavailable = !rest && nothingToPlay && !sounding;
    const stopping = !rest && sounding;
    const label = stopping ? (stale ? 'Stop the sound' : `Stop ${chord}`) : `Play ${chord}`;
    const title = unavailable
        ? 'Nothing to play'
        : stopping && stale
          ? 'Stop the sound, which is no longer this chord'
          : label;

    return (
        <button
            type="button"
            className={`play-button${stopping && stale ? ' play-button--stale' : ''}${rest ? ' play-button--rest' : ''}`}
            aria-pressed={stopping}
            aria-label={label}
            title={title}
            disabled={unavailable}
            data-stale={stopping && stale ? 'true' : undefined}
            data-rest={rest ? 'true' : undefined}
            // The press is the button's alone, so a control around it does not act on it as well.
            onClick={(event) => {
                event.stopPropagation();
                onToggle();
            }}
        >
            <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false">
                {rest ? (
                    <rect x={1.5} y={4.6} width={9} height={2.8} rx={0.6} />
                ) : sounding ? (
                    <rect x={2.5} y={2.5} width={7} height={7} rx={1} />
                ) : (
                    <path d="M3.5 2.2 L10 6 L3.5 9.8 Z" />
                )}
            </svg>
        </button>
    );
}
