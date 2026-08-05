import { describe, expect, it } from 'vitest';
import { drawnChordOfKey, noteCountOfKey } from './drawnChord';
import { fitChordInScale, scaleChordKey } from './scaleFit';

const C4 = 261.6255653005986;
const JUST_TRIAD = [0, 386.31, 701.96];

describe('the chord a pinned key stands for', () => {
    it('lays a ratio chord over the notes, note by note', () => {
        const chord = drawnChordOfKey('4:5:6', JUST_TRIAD, C4)!;
        expect(chord.name).toBe('4:5:6');
        expect(chord.partPerNote).toEqual(['integer 4', 'integer 5', 'integer 6']);
        expect(chord.rmsCents).toBeLessThan(0.01);
        expect(chord.frequencies[1] / chord.frequencies[0]).toBeCloseTo(1.25, 9);
    });

    it('lays a chord played on a scale on the steps it stands on', () => {
        const chord = drawnChordOfKey('19edo:0,6,11', JUST_TRIAD, C4)!;
        expect(chord.name).toBe('19-EDO 0, 6, 11');
        expect(chord.partPerNote).toEqual(['step 0 of 19', 'step 6 of 19', 'step 11 of 19']);
        expect(chord.centsPerNote[1]).toBeCloseTo((6 * 1200) / 19, 9);
        expect(chord.frequencies[0]).toBeCloseTo(C4, 9);
    });

    it('says how far a chord on a scale misses the notes in the field', () => {
        const chord = drawnChordOfKey('12edo:0,4,7', JUST_TRIAD, C4)!;
        const onNineteen = drawnChordOfKey('19edo:0,6,11', JUST_TRIAD, C4)!;
        expect(onNineteen.rmsCents).toBeLessThan(chord.rmsCents);
    });

    it('holds a chord on a scale wherever the notes move to', () => {
        const chord = drawnChordOfKey('12edo:0,4,7', [0, 300, 700], C4)!;
        expect(chord.centsPerNote).toEqual([0, 400, 700]);
    });

    it('stands for nothing when the chord carries another count of notes', () => {
        expect(drawnChordOfKey('4:5:6', [0, 700], C4)).toBeNull();
        expect(drawnChordOfKey('19edo:0,6,11', [0, 700], C4)).toBeNull();
    });

    it('is known by the key it was pinned under', () => {
        const [fit] = fitChordInScale(JUST_TRIAD, 19, C4);
        expect(drawnChordOfKey(scaleChordKey(fit), JUST_TRIAD, C4)?.key).toBe('19edo:0,6,11');
    });
});

describe('how many notes a key carries', () => {
    it('counts the integers of a ratio chord', () => {
        expect(noteCountOfKey('4:5:6')).toBe(3);
        expect(noteCountOfKey('34:35:43:64')).toBe(4);
    });

    it('counts the steps of a chord played on a scale', () => {
        expect(noteCountOfKey('19edo:0,6,11')).toBe(3);
        expect(noteCountOfKey('12edo:-12,0')).toBe(2);
    });
});
