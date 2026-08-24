/**
 * How the control stands against what is sounding.
 *
 * `nothing sounding` is silence, `on another sound` is a chord playing on some other sound, and
 * `on this sound` is a chord already playing on the sound being built.
 */
export type SoundPlayFace = 'nothing sounding' | 'on another sound' | 'on this sound';

type SoundPlayButtonProps = {
    /** What the sound being built is called, which the control names. */
    soundName: string;
    face: SoundPlayFace;
    /** True while there is no sound to hear the chord on. */
    unavailable?: boolean;
    onPress: () => void;
};

/** What the control says on hover and is called aloud, at each of the three faces. */
const NAMES: Record<SoundPlayFace, (soundName: string) => string> = {
    'nothing sounding': (soundName) => `Play this tab's chord on ${soundName}`,
    'on another sound': (soundName) => `Hear what is sounding on ${soundName}`,
    'on this sound': (soundName) => `Sounding on ${soundName}`,
};

/**
 * The control that hands the output to the sound being built, always a play triangle.
 *
 * Nothing here ever stops the sound: the Sound Bar is the transport, and this asks only to hear the
 * sound being built. It reads as ink while there is silence to break, as grey while a chord is
 * playing on some other sound and pressing it would swap this sound underneath, and as sounding
 * while the chord already playing is on this sound, where a press does nothing.
 */
export function SoundPlayButton({
    soundName,
    face,
    unavailable = false,
    onPress,
}: SoundPlayButtonProps) {
    const label = unavailable ? 'No sound to play' : NAMES[face](soundName);

    return (
        <button
            type="button"
            className={`sound-play sound-play--${face.replace(/ /g, '-')}`}
            aria-label={label}
            title={label}
            aria-pressed={face === 'on this sound'}
            disabled={unavailable}
            data-face={face}
            data-testid="sound-play"
            onClick={() => {
                // A chord already playing on this sound is what the press asks for, so there is
                // nothing left to ask of the output.
                if (face !== 'on this sound') onPress();
            }}
        >
            <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false">
                <path d="M3.5 2.2 L10 6 L3.5 9.8 Z" />
            </svg>
        </button>
    );
}
