import { describe, expect, it } from 'vitest';
import { readFixedNoteExpression } from './noteExpression';
import { formatPitchName, HALF_FLAT, HALF_SHARP, midiToHz, SHARP } from './pitchNames';

const hzOf = (text: string) => readFixedNoteExpression(text).hz;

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

describe('formatPitchName', () => {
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
