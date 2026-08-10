import { fixedPitchOf } from './chordRepresentation';
import {
    hzToMidi,
    midiToHz,
    nearestPitchName,
    type AccidentalStyle,
    type NameGrid,
} from './pitchNames';
import { hertzAsWritten } from './writeChordText';

/**
 * A chord's notes each moved to the nearest pitch carrying a name, written out as those names.
 *
 * The names stand on the grid every note name of this app is read against, which stands on the
 * concert pitch and not on any base note, so the chord named is the nearest chord of semitones, or of
 * quarter tones, wherever the notes it was taken from sit.
 */
export type NearestGridChord = {
    /** The chord written out in full, as the names of the grid, parted by single spaces. */
    representation: string;
    /** How far each named pitch stands from the note it was taken from, positive above it. */
    missedCents: number[];
};

/** How far a name may read from the pitch it was written for and still be that pitch. */
const A_HAIR = 1e-6;

/**
 * The chord of named pitches nearest the notes given, in the order they are given.
 *
 * Null for a chord of no notes, and for one where any name does not read back to the pitch it was
 * written for, since a name reading as another pitch would name another chord: that is what keeps a
 * pitch below the lowest named octave, whose name would read as a letter a cent low, and one above
 * the highest pitch the app works in, out of the naming altogether.
 */
export function nearestGridChord(
    frequencies: number[],
    grid: NameGrid,
    concertPitchHz: number,
    style: AccidentalStyle = 'symbol',
): NearestGridChord | null {
    if (frequencies.length === 0) return null;

    const named: string[] = [];
    const missedCents: number[] = [];
    for (const hz of frequencies) {
        const name = nearestPitchName(hz, grid, concertPitchHz, style);
        if (name === null) return null;

        const semitones = nearestSemitonesOfTheGrid(hz, grid, concertPitchHz);
        const readsAt = fixedPitchOf(name, concertPitchHz);
        const stands = hertzAsWritten(midiToHz(semitones, concertPitchHz));
        if (readsAt === null || Math.abs(readsAt - stands) > stands * A_HAIR) return null;

        named.push(name);
        missedCents.push((semitones - hzToMidi(hz, concertPitchHz)) * 100);
    }

    return { representation: named.join(' '), missedCents };
}

/**
 * Where the pitch of the grid nearest a frequency stands in the semitone numbering.
 *
 * A frequency lying exactly between two pitches of the grid takes the upper one, as the naming does,
 * so one frequency is measured against the one pitch it is named by.
 */
const nearestSemitonesOfTheGrid = (hz: number, grid: NameGrid, concertPitchHz: number): number => {
    const perSemitone = grid / 12;
    return Math.round(hzToMidi(hz, concertPitchHz) * perSemitone) / perSemitone;
};
