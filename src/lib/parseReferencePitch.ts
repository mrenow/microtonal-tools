export type ReferencePitchParse =
    | { hz: number; error: null }
    | { hz: null; error: string };

/** Semitones above C for each letter. */
const LETTER_SEMITONES: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

const NOTE_NAME = /^([A-Ga-g])([#♯sb♭]*)(-?\d{1,2})$/;

/** Sharps and flats accepted in a note name, and what each adds in semitones. */
const ACCIDENTAL_SEMITONES: Record<string, number> = {
    '#': 1,
    '♯': 1,
    s: 1,
    b: -1,
    '♭': -1,
};

const A4_HZ = 440;
const A4_MIDI = 69;

const LOWEST_HZ = 1e-3;
const HIGHEST_HZ = 1e6;

/**
 * Reads the reference pitch from either a frequency in hertz or a note name.
 *
 * Note names are scientific pitch notation — letter, any number of sharps or flats, then the
 * octave, as in `C4`, `F#3`, `Bb5`, `C-1`. They are read in twelve-tone equal temperament against
 * A4 at 440 Hz, which is the tuning the names themselves come from; the chord being matched is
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

    const midi = (Number(octave) + 1) * 12 + semitones;
    return checkRange(A4_HZ * Math.pow(2, (midi - A4_MIDI) / 12), trimmed);
}

function checkRange(hz: number, source: string): ReferencePitchParse {
    if (hz < LOWEST_HZ || hz > HIGHEST_HZ) {
        return { hz: null, error: `"${source}" lands outside any usable frequency` };
    }
    return { hz, error: null };
}
