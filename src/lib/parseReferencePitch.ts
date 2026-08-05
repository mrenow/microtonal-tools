import {
    ACCIDENTAL_SEMITONES,
    FLAT,
    HALF_FLAT,
    HALF_SHARP,
    LETTER_SEMITONES,
    midiToHz,
    SHARP,
} from './pitchNames';

export type ReferencePitchParse =
    | { hz: number; error: null }
    | { hz: null; error: string };

const ACCIDENTALS = `#${SHARP}sb${FLAT}z${HALF_SHARP}d${HALF_FLAT}`;
const NOTE_NAME = new RegExp(`^([A-Ga-g])([${ACCIDENTALS}]*)(-?\\d{1,2})$`, 'u');

const LOWEST_HZ = 1e-3;
const HIGHEST_HZ = 1e6;

/**
 * Reads the reference pitch from either a frequency in hertz or a note name.
 *
 * Note names are scientific pitch notation — letter, any run of accidentals, then the octave, as
 * in `C4`, `F#3`, `Bb5`, `C-1`. Accidentals add up, so a half sharp `z` beside a sharp `#` reads
 * as three halves, the same as `#z`. They are read in twelve-tone equal temperament against A4 at
 * 440 Hz, which is the tuning the names themselves come from; the chord being matched is
 * unaffected, since only this one pitch is named.
 */
export function parseReferencePitch(text: string): ReferencePitchParse {
    const trimmed = text.trim();
    if (trimmed.length === 0) return { hz: null, error: 'Give a frequency in Hz or a note like C4' };

    const asNumber = Number(trimmed);
    if (Number.isFinite(asNumber)) return checkRange(asNumber, trimmed);

    const named = NOTE_NAME.exec(trimmed);
    if (!named) {
        return { hz: null, error: `"${trimmed}" is not a frequency in Hz or a note like C4` };
    }

    const [, letter, accidentals, octave] = named;
    const semitones = [...accidentals].reduce(
        (total, accidental) => total + ACCIDENTAL_SEMITONES[accidental],
        LETTER_SEMITONES[letter.toUpperCase()],
    );

    return checkRange(midiToHz((Number(octave) + 1) * 12 + semitones), trimmed);
}

function checkRange(hz: number, source: string): ReferencePitchParse {
    if (hz < LOWEST_HZ || hz > HIGHEST_HZ) {
        return { hz: null, error: `"${source}" lands outside any usable frequency` };
    }
    return { hz, error: null };
}
