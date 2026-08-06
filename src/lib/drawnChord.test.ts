import { describe, expect, it } from 'vitest';
import { noteName } from './noteName';
import { centsToHz, ratioToCents } from './cents';
import { findChordRatios } from './findChordRatios';
import { drawnChordOfKey } from './drawnChord';
import { scaleChordKey } from './chordKey';
import { fitChordInScale } from './scaleFit';

const C4 = 261.6255653005986;
const JUST_TRIAD = [0, 386.31, 701.96];

describe('the chord a pinned key stands for', () => {
    it('lays a ratio chord over the notes, note by note', () => {
        const chord = drawnChordOfKey('4:5:6', JUST_TRIAD, C4)!;
        expect(chord.name).toBe('4:5:6');
        expect(chord.namedNotes).toEqual([
            { at: 'integer', integer: 4 },
            { at: 'integer', integer: 5 },
            { at: 'integer', integer: 6 },
        ]);
        expect(chord.rmsCents).toBeLessThan(0.01);
        expect(chord.frequencies[1] / chord.frequencies[0]).toBeCloseTo(1.25, 9);
    });

    it('lays a chord played on a scale on the steps it stands on', () => {
        const chord = drawnChordOfKey('19edo:0,6,11', JUST_TRIAD, C4)!;
        expect(chord.name).toBe('0 6 11 19-EDO');
        expect(chord.namedNotes.map((note) => noteName(note, 'typed'))).toEqual(['C4', 'E4-21.05', 'G4-5.26']);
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
        const key = scaleChordKey(fit.divisions, fit.degrees);
        expect(drawnChordOfKey(key, JUST_TRIAD, C4)?.key).toBe('19edo:0,6,11');
    });
});

describe('what a drawn ratio chord sounds at', () => {
    it('sounds at its fundamental times each integer', () => {
        const [majorTriad] = findChordRatios([0, ratioToCents(5 / 4), ratioToCents(3 / 2)], {
            integerLimit: 64,
            toleranceCents: 25,
            referenceHz: C4,
            maxResults: 1,
        }).candidates;
        const chord = drawnChordOfKey('4:5:6', [0, ratioToCents(5 / 4), ratioToCents(3 / 2)], C4)!;

        expect(chord.frequencies).toEqual([
            majorTriad.fundamentalHz * 4,
            majorTriad.fundamentalHz * 5,
            majorTriad.fundamentalHz * 6,
        ]);
        // A justly tuned triad on the reference pitch sounds at the reference and its just fifth.
        expect(chord.frequencies[0]).toBeCloseTo(C4, 6);
        expect(chord.frequencies[2]).toBeCloseTo(C4 * 1.5, 6);
    });

    it('sounds each note at the cents the plot draws it on', () => {
        const noteCents = [100, 150, 500, 1200];
        const { candidates } = findChordRatios(noteCents, {
            integerLimit: 96,
            toleranceCents: 25,
            referenceHz: C4,
            maxResults: 5,
        });

        for (const candidate of candidates) {
            const chord = drawnChordOfKey(candidate.integers.join(':'), noteCents, C4)!;
            chord.centsPerNote.forEach((cents, index) => {
                expect(chord.frequencies[index]).toBeCloseTo(centsToHz(cents, C4), 6);
            });
        }
    });
});
