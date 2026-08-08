import { describe, expect, it } from 'vitest';
import { centsToHz, ratioToCents } from './cents';
import { findChordRatios } from './findChordRatios';
import { drawnChordOfRepresentation, drawnRatioChord, drawnScaleChord } from './drawnChord';
import { scaleChordRepresentation } from './chordRepresentation';
import { YOUR_CHORD } from './soundedChord';
import { fitChordInScale } from './scaleFit';

const C4 = 261.6255653005986;
const JUST_TRIAD = [0, 386.31, 701.96];

describe('what a chord on the plot calls its notes', () => {
    it('names them from the chord\'s own written form, whichever kind of chord it is', () => {
        expect(drawnChordOfRepresentation('4:5:6@440Hz', C4)!.noteRepresentations).toEqual([
            '440Hz',
            '5/4@440Hz',
            '6/4@440Hz',
        ]);
        expect(drawnChordOfRepresentation('19(0 6 11)@G3', C4)!.noteRepresentations).toEqual([
            '19(0)@G3',
            '19(6)@G3',
            '19(11)@G3',
        ]);
    });

    it('keeps a pinned chord\'s names where they are while the tab\'s base note moves', () => {
        const onC4 = drawnChordOfRepresentation('4:5:6@440Hz', C4)!;
        const onA4 = drawnChordOfRepresentation('4:5:6@440Hz', 440)!;

        expect(onA4.noteRepresentations).toEqual(onC4.noteRepresentations);
    });

    it('drops the anchor from what is drawn only where the tab already stands there', () => {
        expect(drawnChordOfRepresentation('4:5:6@440Hz', C4)!.noteDisplayNames).toEqual([
            '440Hz',
            '5/4@440Hz',
            '6/4@440Hz',
        ]);
        expect(drawnChordOfRepresentation('4:5:6@440Hz', 440)!.noteDisplayNames).toEqual([
            '440Hz',
            '5/4',
            '6/4',
        ]);
    });
});

describe('the chord a representation stands for', () => {
    it('lands on its own notes and its own pitch, with no notes of yours given', () => {
        const chord = drawnChordOfRepresentation('4:5:6@261.625565Hz', C4)!;

        expect(chord.name).toBe('4:5:6');
        expect(chord.noteRepresentations).toEqual([
            '261.625565Hz',
            '5/4@261.625565Hz',
            '6/4@261.625565Hz',
        ]);
        expect(chord.noteDisplayNames).toEqual(['261.625565Hz', '5/4', '6/4']);
        expect(chord.frequencies[0]).toBeCloseTo(C4, 5);
        expect(chord.frequencies[1] / chord.frequencies[0]).toBeCloseTo(1.25, 9);
        expect(chord.baseHz).toBeCloseTo(C4, 5);
    });

    it('draws a chord of three notes and a chord of five the same way', () => {
        const three = drawnChordOfRepresentation('4:5:6@261.625565Hz', C4)!;
        const five = drawnChordOfRepresentation('4:5:6:7:9@261.625565Hz', C4)!;

        expect(three.centsPerNote).toHaveLength(3);
        expect(five.centsPerNote).toHaveLength(5);
        expect(five.centsPerNote.slice(0, 3)).toEqual(three.centsPerNote);
    });

    it('keeps a chord on a scale on its own steps, named and scaled as it was written', () => {
        const chord = drawnChordOfRepresentation('19(0 6 11)@261.625565Hz', C4)!;

        expect(chord.name).toBe('0 6 11 19-EDO');
        expect(chord.steps).toBe('0 6 11');
        expect(chord.scale).toBe('19-EDO');
        expect(chord.noteRepresentations).toEqual([
            '19(0)@261.625565Hz',
            '19(6)@261.625565Hz',
            '19(11)@261.625565Hz',
        ]);
        expect(chord.centsPerNote[1]).toBeCloseTo((6 * 1200) / 19, 5);
        expect(chord.frequencies[0]).toBeCloseTo(C4, 5);
    });

    it('holds its pitch while the reference pitch moves under it', () => {
        const chord = drawnChordOfRepresentation('19(0 6 11)@261.625565Hz', 440)!;

        expect(chord.frequencies[0]).toBeCloseTo(C4, 5);
        expect(chord.centsPerNote[0]).toBeCloseTo(ratioToCents(C4 / 440), 5);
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
            const written = `${candidate.integers.join(':')}@${candidate.fundamentalHz * candidate.integers[0]}Hz`;
            const chord = drawnChordOfRepresentation(written, C4)!;
            chord.centsPerNote.forEach((cents, index) => {
                expect(chord.frequencies[index]).toBeCloseTo(centsToHz(cents, C4), 6);
            });
        }
    });

    it('draws an answer of one whole number as a chord on one note', () => {
        const [candidate] = findChordRatios([ratioToCents(0.8)], {
            integerLimit: 64,
            toleranceCents: 25,
            referenceHz: C4,
            maxResults: 5,
        }).candidates;

        const chord = drawnRatioChord(candidate, C4);
        expect(chord.name).toBe('1');
        expect(chord.frequencies).toHaveLength(1);
        expect(chord.frequencies[0]).toBeCloseTo(C4 * 0.8, 6);
        expect(chord.noteRepresentations).toEqual([`${chord.baseHz}Hz`]);
        expect(drawnChordOfRepresentation(chord.representation, C4)).toEqual(chord);
    });

    it('draws a chord of whole numbers carrying offsets on its own notes', () => {
        const chord = drawnChordOfRepresentation('11+10:16:24+30@311.126984Hz', C4)!;

        expect(chord.name).toBe('11+10:16:24+30');
        expect(chord.steps).toBe('11+10:16:24+30');
        expect(chord.scale).toBeNull();
        expect(chord.baseHz).toBeCloseTo(311.126984, 6);
        expect(chord.frequencies[0]).toBeCloseTo(312.929324, 5);
        expect(chord.frequencies[1]).toBeCloseTo(452.54834, 5);
        expect(chord.frequencies[2]).toBeCloseTo(690.688118, 5);
        expect(chord.representation).toBe('11+10:16:24+30@311.126984Hz');
    });

    it('stands for nothing when the text names no chord of notes', () => {
        expect(drawnChordOfRepresentation(YOUR_CHORD, C4)).toBeNull();
        expect(drawnChordOfRepresentation('4:5:6', C4)).toBeNull();
    });

    it('draws any other chord on its own notes, called by the terms it was written with', () => {
        const chord = drawnChordOfRepresentation('(0 400 700)@C4', C4)!;

        expect(chord.name).toBe('0 400 700');
        expect(chord.steps).toBe('0 400 700');
        expect(chord.scale).toBeNull();
        expect(chord.representation).toBe('(0 400 700)@C4');
        expect(chord.centsPerNote[1]).toBeCloseTo(400, 6);
        expect(chord.noteRepresentations).toEqual(['C4', '(400)@C4', '(700)@C4']);
        expect(chord.noteDisplayNames).toEqual(['C4', '400', '700']);
    });

    it('names the scale of a chord whose divisions are not the usual 1200, and none where they are', () => {
        expect(drawnChordOfRepresentation('31(0 10 18)@C4', C4)?.scale).toBe('31-EDO');
        expect(drawnChordOfRepresentation('31(0 10 18)@C4', C4)?.name).toBe('0 10 18 31-EDO');
        expect(drawnChordOfRepresentation('1200(0 400 700)@C4', C4)?.scale).toBeNull();
        expect(drawnChordOfRepresentation('(0 400 700)@C4', C4)?.scale).toBeNull();
    });

    it('keeps a chord exactly as it was written, whatever pitch it is anchored to', () => {
        for (const written of ['4:5:6@C4', '19(0 6 11)@C4', 'C4 E4 G4', '5/4@440Hz']) {
            expect(drawnChordOfRepresentation(written, C4)?.representation).toBe(written);
        }
    });

    it('is known by the chord it is written as', () => {
        const [fit] = fitChordInScale(JUST_TRIAD, 19, C4);
        const written = scaleChordRepresentation(fit.divisions, fit.degrees, 'C4');

        expect(drawnChordOfRepresentation(written, C4)?.representation).toBe(written);
        expect(drawnScaleChord(fit, C4, 'C4').representation).toBe('19(0 6 11)@C4');
    });
});

describe('what a chord built from several terms is drawn as', () => {
    it('is named by every part of the form it is written in', () => {
        expect(drawnChordOfRepresentation('C4 (0 400)@G3', C4)?.name).toBe('C4 (0 400)@G3');
        expect(drawnChordOfRepresentation('(0 400)@G3 C4', C4)?.name).toBe('(0 400)@G3 C4');
        expect(drawnChordOfRepresentation('19(0 6 11)@G3 C4', C4)?.name).toBe('19(0 6 11)@G3 C4');
        expect(drawnChordOfRepresentation('C4 5/4@440Hz', C4)?.name).toBe('C4 5/4@440Hz');
    });

    it('names no scale where one of its terms stands outside the group', () => {
        expect(drawnChordOfRepresentation('19(0 6 11)@G3 C4', C4)?.scale).toBeNull();
        expect(drawnChordOfRepresentation('19(0 6 11)@G3 C4', C4)?.frequencies).toHaveLength(4);
    });

    it('goes on naming a chord that is one term counted from a pitch by its terms', () => {
        expect(drawnChordOfRepresentation('(0 400 700)@C4', C4)?.name).toBe('0 400 700');
        expect(drawnChordOfRepresentation('5/4@440Hz', C4)?.name).toBe('5/4');
    });
});
