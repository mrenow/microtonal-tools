import { describe, expect, it } from 'vitest';
import { centsToHz, ratioToCents } from './cents';
import { findChordRatios, type Candidate } from './findChordRatios';
import {
    drawnChordOfRepresentation as drawnChordOfRepresentationAgainst,
    drawnRatioChord as drawnRatioChordAgainst,
    drawnScaleChord as drawnScaleChordAgainst,
} from './drawnChord';
import { scaleChordRepresentation } from './chordRepresentation';
import { YOUR_CHORD } from './soundedChord';
import { fitChordInScale, type ScaleFit } from './scaleFit';

/** What the note name A4 stands at while these tests read and write note names. */
const CONCERT_PITCH_HZ = 440;

const drawnRatioChord = (
    candidate: Candidate,
    referenceHz: number,
    standsOnYourNote: string | null,
) =>
    drawnRatioChordAgainst(candidate, referenceHz, CONCERT_PITCH_HZ, standsOnYourNote);
const drawnScaleChord = (fit: ScaleFit, referenceHz: number, baseNote: string) =>
    drawnScaleChordAgainst(fit, referenceHz, CONCERT_PITCH_HZ, baseNote);
const drawnChordOfRepresentation = (representation: string, referenceHz: number) =>
    drawnChordOfRepresentationAgainst(representation, referenceHz, CONCERT_PITCH_HZ);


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

        expect(chord.representation).toBe('4:5:6@261.625565Hz');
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

    it('draws the chord of no notes as what it is, standing on the reference pitch', () => {
        for (const written of ['', '   ', ' , , ']) {
            const rest = drawnChordOfRepresentation(written, C4)!;

            expect(rest.representation).toBe('');
            expect(rest.frequencies).toEqual([]);
            expect(rest.centsPerNote).toEqual([]);
            expect(rest.noteRepresentations).toEqual([]);
            expect(rest.noteDisplayNames).toEqual([]);
            expect(rest.baseHz).toBe(C4);
        }
    });

    it('draws a chord of three notes and a chord of five the same way', () => {
        const three = drawnChordOfRepresentation('4:5:6@261.625565Hz', C4)!;
        const five = drawnChordOfRepresentation('4:5:6:7:9@261.625565Hz', C4)!;

        expect(three.centsPerNote).toHaveLength(3);
        expect(five.centsPerNote).toHaveLength(5);
        expect(five.centsPerNote.slice(0, 3)).toEqual(three.centsPerNote);
    });

    it('keeps a chord on a scale on the steps and the divisions it was written with', () => {
        const chord = drawnChordOfRepresentation('19(0 6 11)@261.625565Hz', C4)!;

        expect(chord.representation).toBe('19(0 6 11)@261.625565Hz');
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
            lowestNumberLimit: 96,
            limitAtMost: null,
            heldRatios: null,
            toleranceCents: 25,
            referenceHz: C4,
            resultCount: 5,
        rankBy: 'deviation',
            anchorNote: null,
        });

        for (const candidate of candidates) {
            const written = `${candidate.integers.join(':')}@${candidate.fundamentalHz * candidate.integers[0]}Hz`;
            const chord = drawnChordOfRepresentation(written, C4)!;
            chord.centsPerNote.forEach((cents, index) => {
                expect(chord.frequencies[index]).toBeCloseTo(centsToHz(cents, C4), 6);
            });
        }
    });

    it('draws an answer of one whole number as the pitch it stands on', () => {
        const [candidate] = findChordRatios([ratioToCents(0.8)], {
            lowestNumberLimit: 64,
            limitAtMost: null,
            heldRatios: null,
            toleranceCents: 25,
            referenceHz: C4,
            resultCount: 5,
        rankBy: 'deviation',
            anchorNote: null,
        }).candidates;

        const chord = drawnRatioChord(candidate, C4, null);
        expect(chord.representation).toBe(`${chord.baseHz}Hz`);
        expect(chord.frequencies).toHaveLength(1);
        expect(chord.frequencies[0]).toBeCloseTo(C4 * 0.8, 6);
        expect(chord.noteRepresentations).toEqual([`${chord.baseHz}Hz`]);
        expect(drawnChordOfRepresentation(chord.representation, C4)).toEqual(chord);
    });

    it('draws a chord of whole numbers carrying offsets on its own notes', () => {
        const chord = drawnChordOfRepresentation('11+10:16:24+30@311.126984Hz', C4)!;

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

        expect(chord.representation).toBe('(0 400 700)@C4');
        expect(chord.centsPerNote[1]).toBeCloseTo(400, 6);
        expect(chord.noteRepresentations).toEqual(['C4', '400@C4', '700@C4']);
        expect(chord.noteDisplayNames).toEqual(['C4', '400', '700']);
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

    it('sounds a chord fitted to the scale on the steps its written form names', () => {
        const [fit] = fitChordInScale(JUST_TRIAD, 19, C4);
        const chord = drawnScaleChord(fit, C4, 'C4');

        expect(chord.representation).toBe('19(0 6 11)@C4');
        expect(chord.frequencies[0]).toBeCloseTo(261.625565, 5);
        expect(chord.frequencies[1]).toBeCloseTo(325.6434, 3);
        expect(chord.frequencies[2]).toBeCloseTo(390.8056, 3);
    });

    it('counts a note below the base note as a step under it', () => {
        const [fit] = fitChordInScale([-400], 12, C4);

        expect(drawnScaleChord(fit, C4, 'C4').representation).toBe('12(-4)@C4');
    });
});

describe('what a chord built from several terms is drawn as', () => {
    it('is kept in every part of the form it is written in', () => {
        for (const written of [
            'C4 (0 400)@G3',
            '(0 400)@G3 C4',
            '19(0 6 11)@G3 C4',
            'C4 5/4@440Hz',
        ]) {
            expect(drawnChordOfRepresentation(written, C4)?.representation).toBe(written);
        }
    });

    it('stands on a note for every term it names, inside a group and outside one alike', () => {
        expect(drawnChordOfRepresentation('19(0 6 11)@G3 C4', C4)?.frequencies).toHaveLength(4);
    });

    it('draws a chord held on one of your notes on that note, its own written order kept', () => {
        const [candidate] = findChordRatios([0, 400, 700], {
            lowestNumberLimit: 6,
            limitAtMost: null,
            heldRatios: null,
            toleranceCents: 25,
            referenceHz: C4,
            resultCount: 5,
            rankBy: 'deviation',
            anchorNote: 2,
        }).candidates.filter((one) => one.integers.join(':') === '4:5:6');

        const chord = drawnRatioChord(candidate, C4, '700@C4');
        expect(chord.representation).toBe('6:4:5@700@C4');
        expect(chord.noteDisplayNames).toEqual(['700', '4/6@700', '5/6@700']);
        expect(chord.frequencies[0]).toBeCloseTo(centsToHz(700, C4), 4);
        expect(chord.frequencies[1]).toBeCloseTo((centsToHz(700, C4) * 4) / 6, 4);
        expect(chord.frequencies[2]).toBeCloseTo((centsToHz(700, C4) * 5) / 6, 4);
        expect(drawnChordOfRepresentation(chord.representation, C4)).toEqual(chord);
    });
});

describe('a chord drawn against the concert pitch the reader sets', () => {
    it('names and draws a chord written in hertz the same at every concert pitch', () => {
        const at = (concertPitchHz: number) =>
            drawnChordOfRepresentationAgainst('4:5:6@440Hz', C4, concertPitchHz)!;

        for (const concertPitchHz of [415, 432, 440]) {
            expect(at(concertPitchHz).frequencies).toEqual(at(440).frequencies);
            expect(at(concertPitchHz).noteRepresentations).toEqual(at(440).noteRepresentations);
        }
    });

    it('moves a chord standing on a note name with the concert pitch', () => {
        const at = (concertPitchHz: number) =>
            drawnChordOfRepresentationAgainst('4:5:6@C4', C4, concertPitchHz)!;

        expect(at(440).frequencies[0]).toBeCloseTo(261.6255653, 6);
        expect(at(432).frequencies[0]).toBeCloseTo(256.8687368, 6);
        expect(at(432).noteRepresentations).toEqual(at(440).noteRepresentations);
    });
});
