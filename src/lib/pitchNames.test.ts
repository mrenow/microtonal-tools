import { describe, expect, it } from 'vitest';
import { centsToHz } from './cents';
import { readFixedNoteExpression } from './noteExpression';
import { parseChordInput } from './parseChordInput';
import {
    hzToMidi,
    HALF_FLAT,
    HALF_SHARP,
    midiToHz as midiToHzAgainst,
    nearestChordNames as nearestChordNamesAgainst,
    nearestChordNamesWithOffsets as nearestChordNamesWithOffsetsAgainst,
    nearestPitchName as nearestPitchNameAgainst,
    QUARTER_TONES,
    SHARP,
    type AccidentalStyle,
    withCapitalLetter,
    type NameGrid,
} from './pitchNames';

/** What the note name A4 stands at while these tests read and write note names. */
const CONCERT_PITCH_HZ = 440;

const midiToHz = (midi: number) => midiToHzAgainst(midi, CONCERT_PITCH_HZ);
/** The twelve-tone grid, where a name carries a sharp or a flat at most. */
const SEMITONES = 12 satisfies NameGrid;

const formatPitchName = (hz: number, style?: AccidentalStyle) =>
    nearestPitchNameAgainst(hz, QUARTER_TONES, CONCERT_PITCH_HZ, style);

const formatPitchNameAgainst = (hz: number, concertPitch: number, style?: AccidentalStyle) =>
    nearestPitchNameAgainst(hz, QUARTER_TONES, concertPitch, style);

const onSemitones = (hz: number, style?: AccidentalStyle) =>
    nearestPitchNameAgainst(hz, SEMITONES, CONCERT_PITCH_HZ, style);

const nearestChordNames = (frequencies: number[], grid: NameGrid, style?: AccidentalStyle) =>
    nearestChordNamesAgainst(frequencies, grid, CONCERT_PITCH_HZ, style);

const nearestChordNamesWithOffsets = (
    frequencies: number[],
    grid: NameGrid,
    style?: AccidentalStyle,
) => nearestChordNamesWithOffsetsAgainst(frequencies, grid, CONCERT_PITCH_HZ, style);

const hzOf = (text: string) => readFixedNoteExpression(text, CONCERT_PITCH_HZ).hz;

describe('quarter tones in a note name', () => {
    it('reads z as a half sharp and d as a half flat', () => {
        expect(hzOf('Az4')).toBeCloseTo(midiToHz(69.5), 6);
        expect(hzOf('Ad4')).toBeCloseTo(midiToHz(68.5), 6);
    });

    it('adds accidentals up, so #z is three halves either way round', () => {
        expect(hzOf('A#z4')).toBeCloseTo(midiToHz(70.5), 6);
        expect(hzOf('Az#4')).toBeCloseTo(midiToHz(70.5), 6);
        expect(hzOf('Adb4')).toBeCloseTo(midiToHz(67.5), 6);
        expect(hzOf('Abd4')).toBeCloseTo(midiToHz(67.5), 6);
    });

    it('reads the accidental symbols it displays', () => {
        expect(hzOf(`A${HALF_SHARP}4`)).toBeCloseTo(hzOf('Az4')!, 6);
        expect(hzOf(`A${HALF_FLAT}4`)).toBeCloseTo(hzOf('Ad4')!, 6);
        expect(hzOf(`A${SHARP}4`)).toBeCloseTo(hzOf('A#4')!, 6);
    });

    it('still reads a plain letter as the note, not as an accidental', () => {
        expect(hzOf('D4')).toBeCloseTo(midiToHz(62), 6);
        expect(hzOf('Db4')).toBeCloseTo(midiToHz(61), 6);
        expect(hzOf('B4')).toBeCloseTo(midiToHz(71), 6);
    });
});

describe('naming the quarter tone nearest a pitch', () => {
    it('names every quarter step of an octave with one accidental each', () => {
        const fromC4 = Array.from({ length: 24 }, (_, step) =>
            formatPitchName(midiToHz(60 + step / 2)),
        );
        expect(fromC4).toEqual([
            'C4', `C${HALF_SHARP}4`, `C${SHARP}4`, `D${HALF_FLAT}4`,
            'D4', `D${HALF_SHARP}4`, `D${SHARP}4`, `E${HALF_FLAT}4`,
            'E4', `E${HALF_SHARP}4`,
            'F4', `F${HALF_SHARP}4`, `F${SHARP}4`, `G${HALF_FLAT}4`,
            'G4', `G${HALF_SHARP}4`, `G${SHARP}4`, `A${HALF_FLAT}4`,
            'A4', `A${HALF_SHARP}4`, `A${SHARP}4`, `B${HALF_FLAT}4`,
            'B4', `B${HALF_SHARP}4`,
        ]);
    });

    it('starts each octave at C', () => {
        expect(formatPitchName(midiToHz(59))).toBe('B3');
        expect(formatPitchName(midiToHz(60))).toBe('C4');
        expect(formatPitchName(midiToHz(72))).toBe('C5');
        expect(formatPitchName(midiToHz(12))).toBe('C0');
        expect(formatPitchName(midiToHz(0))).toBe('C-1');
    });

    it('snaps a pitch between quarter tones to the nearest one', () => {
        expect(formatPitchName(midiToHz(69.2))).toBe('A4');
        expect(formatPitchName(midiToHz(69.4))).toBe(`A${HALF_SHARP}4`);
    });

    it('falls back to the typed letter for a quarter tone, keeping the sharp sign', () => {
        expect(formatPitchName(midiToHz(69.5), 'typed')).toBe('Az4');
        expect(formatPitchName(midiToHz(68.5), 'typed')).toBe('Ad4');
        expect(formatPitchName(midiToHz(70), 'typed')).toBe(`A${SHARP}4`);
        expect(formatPitchName(midiToHz(69), 'typed')).toBe('A4');
    });

    it('has no name for a frequency outside pitch', () => {
        expect(formatPitchName(0)).toBeNull();
        expect(formatPitchName(-1)).toBeNull();
        expect(formatPitchName(Number.NaN)).toBeNull();
    });

    it('round-trips every quarter tone back through the parser', () => {
        for (let step = 0; step < 24; step++) {
            const hz = midiToHz(60 + step / 2);
            const name = formatPitchName(hz, 'typed')!;
            expect(hzOf(name)).toBeCloseTo(hz, 6);
        }
    });
});

describe('note names against the concert pitch the reader sets', () => {
    /** A pitch this app's names would give a Baroque instrument. */
    const BAROQUE = 415;

    it('reads a name at the pitch the concert pitch puts it', () => {
        expect(readFixedNoteExpression('A4', 432).hz).toBeCloseTo(432, 9);
        expect(readFixedNoteExpression('C4', 440).hz).toBeCloseTo(261.6255653, 6);
        expect(readFixedNoteExpression('C4', 432).hz).toBeCloseTo(256.8687368, 6);
    });

    it('leaves a pitch written in hertz where it is at every concert pitch', () => {
        for (const concertPitch of [BAROQUE, 432, 440]) {
            expect(readFixedNoteExpression('440Hz', concertPitch).hz).toBe(440);
        }
    });

    it('writes a name back to the pitch it was read from, at every concert pitch', () => {
        for (const concertPitch of [BAROQUE, 432, 440]) {
            for (let step = 0; step < 24; step++) {
                const hz = midiToHzAgainst(60 + step / 2, concertPitch);
                const name = formatPitchNameAgainst(hz, concertPitch, 'typed')!;
                expect(readFixedNoteExpression(name, concertPitch).hz).toBeCloseTo(hz, 6);
            }
        }
    });

    it('names 440 Hz A4 where A4 stands there, and the half sharp above A where it stands at 432', () => {
        expect(formatPitchNameAgainst(440, 440)).toBe('A4');
        expect(formatPitchNameAgainst(440, 432)).toBe(`A${HALF_SHARP}4`);
    });
});

describe('naming the semitone nearest a pitch', () => {
    it('names every semitone of an octave, sharps only', () => {
        const fromC4 = Array.from({ length: 12 }, (_, step) => onSemitones(midiToHz(60 + step)));
        expect(fromC4).toEqual([
            'C4', `C${SHARP}4`,
            'D4', `D${SHARP}4`,
            'E4',
            'F4', `F${SHARP}4`,
            'G4', `G${SHARP}4`,
            'A4', `A${SHARP}4`,
            'B4',
        ]);
    });

    it('starts each octave at C, as the quarter-tone grid does', () => {
        expect(onSemitones(midiToHz(59))).toBe('B3');
        expect(onSemitones(midiToHz(60))).toBe('C4');
        expect(onSemitones(midiToHz(72))).toBe('C5');
    });

    it('spells a pitch three quarter tones below G3 as the sharp below it', () => {
        const threeQuarterTonesBelowG3 = midiToHz(55 - 1.5);
        expect(onSemitones(threeQuarterTonesBelowG3)).toBe(`F${SHARP}3`);
        expect(formatPitchName(threeQuarterTonesBelowG3)).toBe(`F${HALF_SHARP}3`);
    });

    it('takes the upper name for a pitch lying exactly between two names', () => {
        expect(onSemitones(midiToHz(60.5))).toBe(`C${SHARP}4`);
        expect(formatPitchName(midiToHz(60.5))).toBe(`C${HALF_SHARP}4`);
        expect(formatPitchName(midiToHz(60.25))).toBe(`C${HALF_SHARP}4`);
    });

    it('names a pitch within half a semitone of it, and within a quarter tone on the finer grid', () => {
        for (let cents = -600; cents < 600; cents += 7) {
            const hz = midiToHz(60 + cents / 100);
            const semitonesOff = hzToMidi(hzOf(onSemitones(hz, 'typed')!)!, CONCERT_PITCH_HZ) -
                hzToMidi(hz, CONCERT_PITCH_HZ);
            const quarterTonesOff = hzToMidi(hzOf(formatPitchName(hz, 'typed')!)!, CONCERT_PITCH_HZ) -
                hzToMidi(hz, CONCERT_PITCH_HZ);
            // A name read back stands where its own six decimals of hertz put it.
            const ROUNDING = 1e-6;
            expect(Math.abs(semitonesOff)).toBeLessThanOrEqual(0.5 + ROUNDING);
            expect(Math.abs(quarterTonesOff)).toBeLessThanOrEqual(0.25 + ROUNDING);
        }
    });

    it('reads both grids against the concert pitch handed in', () => {
        expect(nearestPitchNameAgainst(440, SEMITONES, 440)).toBe('A4');
        expect(nearestPitchNameAgainst(440, SEMITONES, 415)).toBe(`A${SHARP}4`);
        expect(nearestPitchNameAgainst(440, SEMITONES, 432)).toBe('A4');
        expect(nearestPitchNameAgainst(440, QUARTER_TONES, 432)).toBe(`A${HALF_SHARP}4`);
    });
});

describe('spelling a chord on the nearest grid', () => {
    /** What 14:18:21:27 sounds at where it answers `0, 435, 702, 1137` against C4. */
    const SUPERMAJOR_SEVENTH = [261.62, 336.37, 392.43, 504.69];

    it('spells the supermajor seventh differently at the two grids', () => {
        expect(nearestChordNames(SUPERMAJOR_SEVENTH, SEMITONES)).toBe('C4 E4 G4 B4');
        expect(nearestChordNames(SUPERMAJOR_SEVENTH, QUARTER_TONES)).toBe(
            `C4 E${HALF_SHARP}4 G4 B${HALF_SHARP}4`,
        );
    });

    it('spells the notes in the order they are handed in, whatever their pitches', () => {
        const heldOnItsTopNote = [504.69, 261.62, 336.37, 392.43];
        expect(nearestChordNames(heldOnItsTopNote, SEMITONES)).toBe('B4 C4 E4 G4');
    });

    it('falls back to the typed letters where the font cannot draw the symbols', () => {
        expect(nearestChordNames(SUPERMAJOR_SEVENTH, QUARTER_TONES, 'typed')).toBe(
            'C4 Ez4 G4 Bz4',
        );
    });

    it('has nothing to say for a chord holding a frequency outside pitch', () => {
        expect(nearestChordNames([261.62, 0], SEMITONES)).toBeNull();
        expect(nearestChordNames([], SEMITONES)).toBeNull();
        expect(nearestChordNamesWithOffsets([261.62, Number.NaN], SEMITONES)).toBeNull();
    });

    it('carries each note the distance in cents from the pitch it is named after', () => {
        const written = nearestChordNamesWithOffsets(SUPERMAJOR_SEVENTH, SEMITONES)!;
        expect(written.split(' ').map((note) => note.slice(0, 2))).toEqual([
            'C4',
            'E4',
            'G4',
            'B4',
        ]);
        expect(written).toContain('E4+35.05');
    });

    it('leaves a note standing where its name puts it carrying no offset at all', () => {
        expect(nearestChordNamesWithOffsets([midiToHz(60), midiToHz(67)], SEMITONES)).toBe(
            'C4 G4',
        );
    });

    it('reads back as the frequencies it was made from, at both grids', () => {
        for (const grid of [SEMITONES, QUARTER_TONES] as NameGrid[]) {
            const written = nearestChordNamesWithOffsets(SUPERMAJOR_SEVENTH, grid, 'typed')!;
            const read = parseChordInput(written, CONCERT_PITCH_HZ, CONCERT_PITCH_HZ);
            expect(read.notes?.map((note) => centsToHz(note.cents, CONCERT_PITCH_HZ))).toEqual(
                SUPERMAJOR_SEVENTH.map((hz) => expect.closeTo(hz, 6)),
            );
        }
    });
});

describe('a note name is written with its letter as a capital', () => {
    it('raises a small letter, whatever octave it carries', () => {
        expect(withCapitalLetter('c4')).toBe('C4');
        expect(withCapitalLetter('b1')).toBe('B1');
        expect(withCapitalLetter('g')).toBe('G');
    });

    it('leaves the accidentals and the octave exactly as they were typed', () => {
        expect(withCapitalLetter('a#3')).toBe('A#3');
        expect(withCapitalLetter('bb4')).toBe('Bb4');
        expect(withCapitalLetter('cz4')).toBe('Cz4');
        expect(withCapitalLetter('gdb3')).toBe('Gdb3');
        expect(withCapitalLetter(`f${HALF_SHARP}3`)).toBe(`F${HALF_SHARP}3`);
    });

    it('leaves a name already written with a capital as it stands', () => {
        expect(withCapitalLetter('C4')).toBe('C4');
        expect(withCapitalLetter('A#3')).toBe('A#3');
    });

    it('names the pitch the name it was written from names', () => {
        for (const typed of ['c4', 'b1', 'a#3', 'bb4', 'cz4', 'gdb3']) {
            expect(
                readFixedNoteExpression(withCapitalLetter(typed), CONCERT_PITCH_HZ).hz,
            ).toBeCloseTo(readFixedNoteExpression(typed, CONCERT_PITCH_HZ).hz!, 9);
        }
    });
});
