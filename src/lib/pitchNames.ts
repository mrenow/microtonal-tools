/**
 * Note names on a 12-step or 24-step octave, so a pitch landing between semitones still has a name.
 *
 * Quarter tones are written with the Stein-Zimmermann half-sharp and half-flat symbols, and every
 * name carries exactly one accidental — three-halves spellings are always expressible as a half
 * step from the neighbouring letter.
 *
 * Which letters a name is spelled with is settled here; what pitch it stands at is not. Every name
 * is read and written in twelve-tone equal temperament against the concert pitch handed in at each
 * call — the pitch the note name A4 stands at — so the whole naming grid moves with that setting
 * and no frequency of its own is held here.
 */

import { writeOffsetCents } from './writeChordText';

export const SHARP = '♯';
const FLAT = '♭';
export const HALF_SHARP = '\u{1D132}';
export const HALF_FLAT = '\u{1D133}';

/** Semitones each accidental adds, keyed by every character that means it. */
const ACCIDENTAL_SEMITONES: Record<string, number> = {
    '#': 1,
    [SHARP]: 1,
    s: 1,
    b: -1,
    [FLAT]: -1,
    z: 0.5,
    [HALF_SHARP]: 0.5,
    d: -0.5,
    [HALF_FLAT]: -0.5,
};

/** Semitones above C for each letter. */
const LETTER_SEMITONES: Record<string, number> = {
    C: 0,
    D: 2,
    E: 4,
    F: 5,
    G: 7,
    A: 9,
    B: 11,
};

/**
 * How a name is spelled out.
 *
 * `symbol` uses the real accidental characters; `typed` uses the letters you would type, for
 * fonts that cannot draw the quarter-tone symbols.
 */
export type AccidentalStyle = 'symbol' | 'typed';

/** Sharp and flat signs sit in a block every system font carries, so both styles use them. */
const HALF_SHARP_BY_STYLE: Record<AccidentalStyle, string> = { symbol: HALF_SHARP, typed: 'z' };
const HALF_FLAT_BY_STYLE: Record<AccidentalStyle, string> = { symbol: HALF_FLAT, typed: 'd' };

type QuarterStep = { letter: string; accidental: 'none' | 'sharp' | 'flat' | 'halfSharp' | 'halfFlat' };

const OCTAVE_STEPS: QuarterStep[] = [
    { letter: 'C', accidental: 'none' },
    { letter: 'C', accidental: 'halfSharp' },
    { letter: 'C', accidental: 'sharp' },
    { letter: 'D', accidental: 'halfFlat' },
    { letter: 'D', accidental: 'none' },
    { letter: 'D', accidental: 'halfSharp' },
    { letter: 'D', accidental: 'sharp' },
    { letter: 'E', accidental: 'halfFlat' },
    { letter: 'E', accidental: 'none' },
    { letter: 'E', accidental: 'halfSharp' },
    { letter: 'F', accidental: 'none' },
    { letter: 'F', accidental: 'halfSharp' },
    { letter: 'F', accidental: 'sharp' },
    { letter: 'G', accidental: 'halfFlat' },
    { letter: 'G', accidental: 'none' },
    { letter: 'G', accidental: 'halfSharp' },
    { letter: 'G', accidental: 'sharp' },
    { letter: 'A', accidental: 'halfFlat' },
    { letter: 'A', accidental: 'none' },
    { letter: 'A', accidental: 'halfSharp' },
    { letter: 'A', accidental: 'sharp' },
    { letter: 'B', accidental: 'halfFlat' },
    { letter: 'B', accidental: 'none' },
    { letter: 'B', accidental: 'halfSharp' },
];

const accidentalGlyph = (step: QuarterStep, style: AccidentalStyle): string => {
    switch (step.accidental) {
        case 'none':
            return '';
        case 'sharp':
            return SHARP;
        case 'flat':
            return FLAT;
        case 'halfSharp':
            return HALF_SHARP_BY_STYLE[style];
        case 'halfFlat':
            return HALF_FLAT_BY_STYLE[style];
    }
};

const QUARTER_STEPS_PER_OCTAVE = 24;

/** Where A4 stands in the semitone numbering every note name is placed on. */
const A4_MIDI = 69;

/**
 * Where a frequency stands in the semitone numbering, fractional between semitones.
 *
 * The numbering puts A4 at 69, so it is the concert pitch that says which frequency that is.
 */
export const hzToMidi = (hz: number, concertPitchHz: number): number =>
    A4_MIDI + 12 * Math.log2(hz / concertPitchHz);

/** The frequency a place in the semitone numbering stands at, against the concert pitch. */
export const midiToHz = (midi: number, concertPitchHz: number): number =>
    concertPitchHz * Math.pow(2, (midi - A4_MIDI) / 12);

const ACCIDENTALS = `#${SHARP}sb${FLAT}z${HALF_SHARP}d${HALF_FLAT}`;
const NOTE_NAME = new RegExp(`^([A-Ga-g])([${ACCIDENTALS}]*)(\\d{1,2})$`, 'u');
const NOTE_NAME_WITHOUT_OCTAVE = new RegExp(`^([A-Ga-g])([${ACCIDENTALS}]*)$`, 'u');

const semitonesOf = (letter: string, accidentals: string): number =>
    [...accidentals].reduce(
        (total, accidental) => total + ACCIDENTAL_SEMITONES[accidental],
        LETTER_SEMITONES[letter.toUpperCase()],
    );

/**
 * Semitones above C a name carrying no octave stands for, or null for text that names no note.
 *
 * Fractional between semitones for a quarter-tone accidental, and outside 0 to 12 for a name whose
 * accidentals carry it past either end of the octave it is written in, as `Cb` and `B#` do.
 */
export function noteNameSemitones(text: string): number | null {
    const named = NOTE_NAME_WITHOUT_OCTAVE.exec(text.trim());
    return named ? semitonesOf(named[1], named[2]) : null;
}

/**
 * A note name with its letter written as a capital, the accidentals and the octave left exactly as
 * they stand.
 *
 * A letter is one letter in two cases and a reader choosing the small one says nothing by it, while
 * an accidental written `#`, `s` or `♯` is a choice between characters a reader may not be able to
 * type or see. So `a#3` is written `A#3` rather than `A♯3`, and `bb4` is written `Bb4`.
 */
export const withCapitalLetter = (name: string): string =>
    name.replace(/^[a-g]/, (letter) => letter.toUpperCase());

/**
 * Where a note name stands in the semitone numbering, or null for text that names no note.
 *
 * Names are scientific pitch notation — letter, any run of accidentals, then the octave written
 * against them, as in `C4`, `F♯3`, `Bb5`. Accidentals add up, so a half sharp beside a sharp reads
 * as three quarter tones. Which frequency the place stands at needs the concert pitch and is settled
 * wherever the name is sounded.
 */
export function noteNameMidi(text: string): number | null {
    const named = NOTE_NAME.exec(text.trim());
    if (!named) return null;

    const [, letter, accidentals, octave] = named;
    return (Number(octave) + 1) * 12 + semitonesOf(letter, accidentals);
}

/**
 * How finely an octave is cut for the names on offer: the twelve semitones, or the twenty-four
 * quarter tones.
 *
 * The twelve-step grid takes every second name of the twenty-four, so both grids are spelled from
 * one table and numbered by one octave rule.
 */
export type NameGrid = 12 | 24;

/** The grid a readout naming the quarter tone nearest a pitch asks for. */
export const QUARTER_TONES = 24 satisfies NameGrid;

/** Where the name nearest a frequency stands, counted in quarter tones from the numbering's zero. */
const nearestQuarterSteps = (hz: number, grid: NameGrid, concertPitchHz: number): number => {
    const quarterStepsPerName = QUARTER_STEPS_PER_OCTAVE / grid;
    const names = Math.round((hzToMidi(hz, concertPitchHz) * 2) / quarterStepsPerName);
    return names * quarterStepsPerName;
};

const nameAtQuarterSteps = (quarterSteps: number, style: AccidentalStyle): string => {
    const withinOctave =
        ((quarterSteps % QUARTER_STEPS_PER_OCTAVE) + QUARTER_STEPS_PER_OCTAVE) %
        QUARTER_STEPS_PER_OCTAVE;
    const octave = Math.floor(quarterSteps / QUARTER_STEPS_PER_OCTAVE) - 1;

    const step = OCTAVE_STEPS[withinOctave];
    return `${step.letter}${accidentalGlyph(step, style)}${octave}`;
};

/**
 * Names the pitch of the given grid nearest a frequency, as in `C4`, `A♯3`, `F𝄲3`.
 *
 * A frequency lying exactly between two names takes the upper one, so one frequency has one name.
 * Null for a frequency no note names, which a caller reads as having no name to show.
 */
export function nearestPitchName(
    hz: number,
    grid: NameGrid,
    concertPitchHz: number,
    style: AccidentalStyle = 'symbol',
): string | null {
    if (!Number.isFinite(hz) || hz <= 0) return null;

    return nameAtQuarterSteps(nearestQuarterSteps(hz, grid, concertPitchHz), style);
}

/**
 * Spells a chord's notes as the names of the given grid nearest them, in the order handed in.
 *
 * Null where any note lands on no name at all, so a chord is spelled whole or not at all.
 */
export function nearestChordNames(
    frequencies: number[],
    grid: NameGrid,
    concertPitchHz: number,
    style: AccidentalStyle = 'symbol',
): string | null {
    if (frequencies.length === 0) return null;

    const names = frequencies.map((hz) => nearestPitchName(hz, grid, concertPitchHz, style));
    return names.every((name) => name !== null) ? names.join(' ') : null;
}

/**
 * Spells a chord as the names of the given grid nearest it, each name carrying in cents how far the
 * note stands from the pitch that name stands at.
 *
 * The text names the frequencies handed in, so a chord field reading it comes back to the chord it
 * was made from.
 */
export function nearestChordNamesWithOffsets(
    frequencies: number[],
    grid: NameGrid,
    concertPitchHz: number,
    style: AccidentalStyle = 'symbol',
): string | null {
    if (frequencies.length === 0) return null;

    const written = frequencies.map((hz) => {
        if (!Number.isFinite(hz) || hz <= 0) return null;

        const quarterSteps = nearestQuarterSteps(hz, grid, concertPitchHz);
        const offCents = (hzToMidi(hz, concertPitchHz) - quarterSteps / 2) * 100;
        // A note standing where its name puts it as far as the offset is written carries none.
        const offset = writeOffsetCents(offCents);
        return `${nameAtQuarterSteps(quarterSteps, style)}${Number(offset) === 0 ? '' : offset}`;
    });
    return written.every((name) => name !== null) ? written.join(' ') : null;
}
