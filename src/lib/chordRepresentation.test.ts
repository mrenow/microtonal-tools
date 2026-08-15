import { describe, expect, it } from 'vitest';
import {
    chordInTheFields as chordInTheFieldsAgainst,
    chordRepresentationOf as chordRepresentationOfAgainst,
    fixedFrequenciesOf as fixedFrequenciesOfAgainst,
    frequenciesOfRepresentation as frequenciesOfRepresentationAgainst,
    keyOfChordRepresentation as keyOfChordRepresentationAgainst,
    NO_OFFSETS,
    ratioChordRepresentation,
    readChordRepresentation as readChordRepresentationAgainst,
    scaleChordRepresentation,
} from './chordRepresentation';
import { centsToHz } from './cents';
import { findChordRatios } from './findChordRatios';
import { centsOfNotes, parseChordInput as parseChordInputAgainst } from './parseChordInput';
import { readFixedNoteExpression as readFixedNoteExpressionAgainst } from './noteExpression';
import { noteRepresentation } from './noteRepresentation';
import type { FieldReading } from './parseChordInput';

/** What the note name A4 stands at while these tests read and write note names. */
const CONCERT_PITCH_HZ = 440;

const chordInTheFields = (
    representation: string,
    baseNoteText: string,
    anchorInBaseNoteField: boolean,
) =>
    chordInTheFieldsAgainst(representation, baseNoteText, anchorInBaseNoteField, CONCERT_PITCH_HZ);
const chordRepresentationOf = (chordText: string, baseNoteText: string) =>
    chordRepresentationOfAgainst(chordText, baseNoteText, CONCERT_PITCH_HZ);
const fixedFrequenciesOf = (text: string) => fixedFrequenciesOfAgainst(text, CONCERT_PITCH_HZ);
const frequenciesOfRepresentation = (representation: string) =>
    frequenciesOfRepresentationAgainst(representation, CONCERT_PITCH_HZ);
const keyOfChordRepresentation = (representation: string) =>
    keyOfChordRepresentationAgainst(representation, CONCERT_PITCH_HZ);
const readChordRepresentation = (representation: string) =>
    readChordRepresentationAgainst(representation, CONCERT_PITCH_HZ);
const parseChordInput = (text: string, referenceHz: number | null, reading?: FieldReading) =>
    parseChordInputAgainst(text, referenceHz, CONCERT_PITCH_HZ, reading);
const readFixedNoteExpression = (text: string) =>
    readFixedNoteExpressionAgainst(text, CONCERT_PITCH_HZ);


const REFERENCE_HZ = 261.6256;

const search = (notes: number[], integerLimit = 96) =>
    findChordRatios(notes, {
        lowestNumberLimit: integerLimit,
        limitAtMost: null,
        heldRatios: null,
        toleranceCents: 25,
        referenceHz: REFERENCE_HZ,
        resultCount: 5,
        rankBy: 'deviation',
        anchorNote: null,
    });

describe('writing a chord out in full', () => {
    it('writes a chord of whole numbers on the pitch its lowest note sounds at', () => {
        expect(ratioChordRepresentation([4, 5, 6], NO_OFFSETS, '400Hz')).toBe('4:5:6@400Hz');
    });

    it('holds a pitch that is not a whole number to six decimals', () => {
        expect(ratioChordRepresentation([4, 5, 6], NO_OFFSETS, '24.884938Hz')).toBe(
            '4:5:6@24.884938Hz',
        );
    });

    it('writes each offset in cents after the whole number it moves, carrying its own sign', () => {
        expect(ratioChordRepresentation([11, 16, 24], [10, 0, 30], '311.126984Hz')).toBe(
            '11+10:16:24+30@311.126984Hz',
        );
        expect(ratioChordRepresentation([4, 5, 6], [0, 13.686, 0], '261.625565Hz')).toBe(
            '4:5+13.686:6@261.625565Hz',
        );
        expect(ratioChordRepresentation([4, 5], [0, -2.5], '400Hz')).toBe('4:5-2.5@400Hz');
    });

    it('holds an offset to six decimals, as a pitch is held', () => {
        expect(ratioChordRepresentation([4, 5], [0, 13.6862861235], '400Hz')).toBe(
            '4:5+13.686286@400Hz',
        );
    });

    it('writes no offset for a note standing where its own whole number puts it', () => {
        expect(ratioChordRepresentation([4, 5, 6], [0, 0, 0], '400Hz')).toBe('4:5:6@400Hz');
    });

    it('writes a chord on a scale terms first, the divisions leading and the pitch following', () => {
        expect(scaleChordRepresentation(19, [0, 6, 11], '261.6256Hz')).toBe('19(0 6 11)@261.6256Hz');
        expect(scaleChordRepresentation(12, [-12, 0], 'C4')).toBe('12(-12 0)@C4');
    });

    it('writes a chord on a scale on a base note that itself counts from a pitch', () => {
        expect(scaleChordRepresentation(19, [0, 6, 11], '150@C2')).toBe('19(0 6 11)@150@C2');
        expect(scaleChordRepresentation(12, [0, 4, 7], '12(4)@C4')).toBe('12(0 4 7)@12(4)@C4');
    });

    it('reads back into the chord field as the same chord at the same pitch', () => {
        const notes = [100, 150, 500, 1200];
        const best = search(notes).candidates[0];
        const written = ratioChordRepresentation(
            best.integers,
            NO_OFFSETS,
            noteRepresentation(best.fundamentalHz * best.integers[0]),
        );

        const readBack = parseChordInput(written, REFERENCE_HZ).notes!;
        expect(readBack).toHaveLength(notes.length);
        readBack.forEach((note, index) => {
            expect(note.cents).toBeCloseTo(notes[index] - best.residualsCents[index], 4);
        });
    });

    it('matches itself with no error when fed back into the search', () => {
        const notes = [100, 150, 500, 1200];
        const best = search(notes).candidates[0];
        const written = ratioChordRepresentation(
            best.integers,
            NO_OFFSETS,
            noteRepresentation(best.fundamentalHz * best.integers[0]),
        );

        const reanalysed = search(centsOfNotes(parseChordInput(written, REFERENCE_HZ).notes!));
        expect(reanalysed.candidates[0].integers).toEqual(best.integers);
        expect(reanalysed.candidates[0].worstCents).toBeLessThan(1e-9);
    });
});

describe('reading a chord written out in full', () => {
    it('reads a chord of whole numbers with the pitch it stands on', () => {
        expect(readChordRepresentation('4:5:6@262.217374Hz')).toEqual({
            kind: 'ratio',
            integers: [4, 5, 6],
            offsetCents: [0, 0, 0],
            baseHz: 262.217374,
        });
    });

    it('reads a lone whole number before a pitch as a step of the scale on that pitch', () => {
        expect(readChordRepresentation('1@209.300452Hz')).toEqual({
            kind: 'general',
            terms: '1',
            divisions: null,
            frequencies: [209.421384],
        });
        expect(frequenciesOfRepresentation('1@209.300452Hz')).toEqual([209.421384]);
    });

    it('reads the offset each whole number carries, and zero for a number carrying none', () => {
        expect(readChordRepresentation('11+10:16:24+30@311.126984Hz')).toEqual({
            kind: 'ratio',
            integers: [11, 16, 24],
            offsetCents: [10, 0, 30],
            baseHz: 311.126984,
        });
        expect(readChordRepresentation('4:5-2.5@400Hz')).toEqual({
            kind: 'ratio',
            integers: [4, 5],
            offsetCents: [0, -2.5],
            baseHz: 400,
        });
    });

    it('adds up offsets that follow one another on one whole number', () => {
        expect(readChordRepresentation('11+10-3:16@311.126984Hz')).toEqual({
            kind: 'ratio',
            integers: [11, 16],
            offsetCents: [7, 0],
            baseHz: 311.126984,
        });
    });

    it('reads back every chord of whole numbers it writes', () => {
        const integers = [11, 16, 24];
        const offsetCents = [10, 0, 30.5];
        const written = ratioChordRepresentation(integers, offsetCents, '311.126984Hz');

        expect(readChordRepresentation(written)).toEqual({
            kind: 'ratio',
            integers,
            offsetCents,
            baseHz: 311.126984,
        });
    });

    it('reads a chord of whole numbers anchored to a base note as it was written', () => {
        expect(readChordRepresentation('4:5:6@C4')).toEqual({
            kind: 'ratio',
            integers: [4, 5, 6],
            offsetCents: [0, 0, 0],
            baseHz: 261.625565,
        });
    });

    it('reads whole numbers carrying an offset in hertz as a chord in its own right', () => {
        const chord = readChordRepresentation('4:5-2hz:6@400Hz');
        expect(chord.kind).toBe('general');
        expect(frequenciesOfRepresentation('4:5-2hz:6@400Hz')![1]).toBeCloseTo(498, 6);
    });

    it('reads the scale, the steps, and the pitch of a chord on a scale', () => {
        expect(readChordRepresentation('19(0 6 11)@261.6256Hz')).toEqual({
            kind: 'scale',
            divisions: 19,
            degrees: [0, 6, 11],
            baseHz: 261.6256,
        });
    });

    it('reads a chord on a scale anchored to a base note as it was written', () => {
        expect(readChordRepresentation('19(0 6 11)@C4')).toEqual({
            kind: 'scale',
            divisions: 19,
            degrees: [0, 6, 11],
            baseHz: 261.625565,
        });
    });

    it('reads a chord written with commas as the chord it is', () => {
        expect(readChordRepresentation('19(0, 6, 11)@261.6256Hz')).toEqual(
            readChordRepresentation('19(0 6 11)@261.6256Hz'),
        );
    });

    it('reads any other chord naming its pitches on its own by the terms it was written with', () => {
        expect(readChordRepresentation('(0 400 700)@C4')).toMatchObject({
            kind: 'general',
            terms: '0 400 700',
            divisions: null,
        });
        expect(readChordRepresentation('C4 E4 G4')).toMatchObject({
            kind: 'general',
            terms: 'C4 E4 G4',
            divisions: null,
        });
        expect(readChordRepresentation('5/4@440Hz')).toMatchObject({
            kind: 'general',
            terms: '5/4',
            divisions: null,
        });
    });

    it('names no chord for text naming no chord this app writes', () => {
        for (const written of [
            '4:5:6',
            '0 400 700',
            '19edo:0,6,11',
            '4:five:6@440Hz',
            '4:0:6@440Hz',
            '4:5:6@0Hz',
            'nonsense',
        ]) {
            expect(readChordRepresentation(written).kind).toBe('other');
        }
    });

    it('turns down the spelling that put the pitch before the terms', () => {
        expect(readChordRepresentation('19@261.6256Hz(0 6 11)').kind).toBe('other');
    });
});

describe('where a chord written out in full sounds', () => {
    it('sounds a chord of whole numbers at its own pitch times each whole number', () => {
        expect(frequenciesOfRepresentation('4:5:6@400Hz')).toEqual([400, 500, 600]);
    });

    it('sounds a chord on a scale on the steps it stands on, counted from its own pitch', () => {
        const frequencies = frequenciesOfRepresentation('12(-12 0 12)@440Hz')!;
        expect(frequencies[0]).toBeCloseTo(220, 9);
        expect(frequencies[1]).toBeCloseTo(440, 9);
        expect(frequencies[2]).toBeCloseTo(880, 9);
    });

    it('moves each note by its own offset, leaving the pitch it stands on where it is', () => {
        const frequencies = frequenciesOfRepresentation('11+10:16:24+30@311.126984Hz')!;
        expect(frequencies[0]).toBeCloseTo(312.929324, 5);
        expect(frequencies[1]).toBeCloseTo(452.54834, 5);
        expect(frequencies[2]).toBeCloseTo(690.688118, 5);
    });

    it('sounds a chord whose notes carry no offset exactly where its whole numbers put them', () => {
        expect(frequenciesOfRepresentation('4:5:6+0@400Hz')).toEqual([400, 500, 600]);
    });

    it('sounds nothing for text naming no chord written out in full', () => {
        expect(frequenciesOfRepresentation('your chord')).toBeNull();
        expect(frequenciesOfRepresentation('4:5:6')).toBeNull();
    });
});

describe('the chord of no notes', () => {
    it('names no frequencies, which is not the same as naming none of its own', () => {
        expect(frequenciesOfRepresentation('')).toEqual([]);
        expect(fixedFrequenciesOf('')).toEqual([]);
        expect(fixedFrequenciesOf('   ')).toEqual([]);
        expect(fixedFrequenciesOf(' , , ')).toEqual([]);
    });

    it('keys as the chord of no pitches, so every way of writing it comes to one key', () => {
        expect(keyOfChordRepresentation('')).toBe('');
        expect(keyOfChordRepresentation('   ')).toBe('');
        expect(keyOfChordRepresentation(' , , ')).toBe('');
    });

    it('is read as a chord holding no terms and no frequencies', () => {
        expect(readChordRepresentation('')).toEqual({
            kind: 'general',
            terms: '',
            divisions: null,
            frequencies: [],
        });
    });

    it('is parted from text that will not read, which has no written form and no key', () => {
        expect(fixedFrequenciesOf('bananas')).toBeNull();
        expect(keyOfChordRepresentation('bananas')).toBeNull();
        expect(readChordRepresentation('bananas')).toEqual({ kind: 'other' });
    });
});

/** Where a written form's notes sound, so a form can be read against the frequencies it was written from. */
const soundsAt = (representation: string) => frequenciesOfRepresentation(representation)!;

/** Where a typed chord's notes sound against one base note. */
const typedAt = (chordText: string, referenceHz: number) =>
    parseChordInput(chordText, referenceHz).notes!.map((note) => centsToHz(note.cents, referenceHz));

describe('writing the chord in the field out in full', () => {
    it('leaves a chord already naming its pitches on its own exactly as it was typed', () => {
        expect(chordRepresentationOf('C4 E4 G4', 'C4')).toBe('C4 E4 G4');
        expect(chordRepresentationOf('4:5:6@440Hz', 'C4')).toBe('4:5:6@440Hz');
    });

    it('anchors one term to the base note as it stands', () => {
        expect(chordRepresentationOf('4:5:6', 'C4')).toBe('4:5:6@C4');
        expect(chordRepresentationOf('19(0 6 11)', 'G3')).toBe('19(0 6 11)@G3');
        expect(chordRepresentationOf('(0 400 700)', 'C4')).toBe('(0 400 700)@C4');
        expect(chordRepresentationOf('5/4', 'C4')).toBe('5/4@C4');
        expect(chordRepresentationOf('+700', 'C4')).toBe('+700@C4');
        expect(chordRepresentationOf('G', 'C4')).toBe('G@C4');
    });

    it('wraps a list of terms in brackets before anchoring it', () => {
        expect(chordRepresentationOf('0, 400, 700', 'C4')).toBe('(0 400 700)@C4');
        expect(chordRepresentationOf('C4, 400', 'G3')).toBe('(C4 400)@G3');
        expect(chordRepresentationOf('4:5:6@+700', 'C4')).toBe('(4:5:6@+700)@C4');
    });

    it('leaves a plain number bare before its pitch, a whole number being a step of the scale', () => {
        expect(chordRepresentationOf('400', 'C4')).toBe('400@C4');
        expect(chordRepresentationOf('12+5', 'C4')).toBe('12+5@C4');
    });

    it('keeps the terms as they were typed, only settled the one way a chord is written', () => {
        expect(chordRepresentationOf(':4:5:6:', 'C4')).toBe('4:5:6@C4');
        expect(chordRepresentationOf('11+10:16:24+30', 'C4')).toBe('11+10:16:24+30@C4');
    });

    it('anchors to the base note as it was written, converting nothing to hertz', () => {
        expect(chordRepresentationOf('0, 400, 700', 'C4')).toBe('(0 400 700)@C4');
        expect(chordRepresentationOf('0, 400, 700', ' 261.625565Hz ')).toBe(
            '(0 400 700)@261.625565Hz',
        );
    });

    it('writes an empty field out as the chord of no notes, which is the empty chord text', () => {
        expect(chordRepresentationOf('', 'C4')).toBe('');
        expect(chordRepresentationOf('   ', 'C4')).toBe('');
        expect(chordRepresentationOf(' , , ', 'C4')).toBe('');
    });

    it('writes no form for a field holding text that will not read', () => {
        expect(chordRepresentationOf('nonsense', 'C4')).toBeNull();
    });

    it('writes no form against a base note that does not stand on its own', () => {
        expect(chordRepresentationOf('0, 400, 700', '(12(4))')).toBeNull();
        expect(chordRepresentationOf('0, 400, 700', '+700')).toBeNull();
        expect(chordRepresentationOf('0, 400, 700', '')).toBeNull();
    });

    it('reads back to the frequencies it was written from, whatever base note it is read against', () => {
        const typed = [
            '0, 400, 700',
            'C4, 400',
            '4:5:6',
            '1/1 5/4 3/2',
            '19(0 6 11)',
            '400',
            '5/4',
            '+700',
            'G',
            'C4 E4 G4',
            '4:5:6@440Hz',
            '11+10:16:24+30',
            '0, 4:5:6@+1200',
        ];

        for (const baseNote of ['C4', 'G3', '261.625565Hz']) {
            const baseHz = readFixedNoteExpression(baseNote).hz!;
            for (const chordText of typed) {
                const written = chordRepresentationOf(chordText, baseNote)!;
                expect(written).not.toBeNull();

                const wanted = typedAt(chordText, baseHz);
                soundsAt(written).forEach((hz, note) => expect(hz).toBeCloseTo(wanted[note], 5));

                // Read against another base note entirely, the written form does not move.
                expect(fixedFrequenciesOf(written)).not.toBeNull();
            }
        }
    });
});

describe('whether a written form names its pitches on its own', () => {
    it('follows the chain of anchors to whatever it ends in, however deep it runs', () => {
        expect(fixedFrequenciesOf('(0 400 700)@(12(4)@C4)')).not.toBeNull();
        expect(fixedFrequenciesOf('(0 400 700)@(12(4))')).toBeNull();
        expect(readChordRepresentation('(0 400 700)@(12(4)@C4)').kind).toBe('general');
        expect(readChordRepresentation('(0 400 700)@(12(4))').kind).toBe('other');
    });

    it('stands for no chord at all where the pitches are named only against a base note', () => {
        expect(frequenciesOfRepresentation('(0 400 700)@(12(4))')).toBeNull();
        expect(frequenciesOfRepresentation('0 400 700')).toBeNull();
    });

    it('sounds where it was written whatever base note it is read against', () => {
        const written = chordRepresentationOf('0, 400, 700', 'C4')!;
        const sounding = soundsAt(written);

        expect(sounding[0]).toBeCloseTo(261.625565, 5);
        expect(sounding[1]).toBeCloseTo(329.627557, 5);
        expect(sounding[2]).toBeCloseTo(391.995436, 5);
    });
});

describe('a chord named by every part of the form it is written in', () => {
    const namedTerms = (written: string) => {
        const chord = readChordRepresentation(written);
        return chord.kind === 'general' ? { terms: chord.terms, divisions: chord.divisions } : chord;
    };

    it('keeps a term that names its own pitch, where the chord is built from several terms', () => {
        expect(namedTerms('C4 (0 400)@G3')).toEqual({
            terms: 'C4 (0 400)@G3',
            divisions: null,
        });
        expect(namedTerms('(0 400)@G3 C4')).toEqual({
            terms: '(0 400)@G3 C4',
            divisions: null,
        });
        expect(namedTerms('C4 5/4@440Hz')).toEqual({ terms: 'C4 5/4@440Hz', divisions: null });
    });

    it('names no scale where a group stands beside a term outside it', () => {
        expect(namedTerms('19(0 6 11)@G3 C4')).toEqual({
            terms: '19(0 6 11)@G3 C4',
            divisions: null,
        });
    });

    it('drops the anchor of a chord that is one term counted from a pitch, that pitch being its own', () => {
        expect(namedTerms('(0 400 700)@C4')).toEqual({ terms: '0 400 700', divisions: null });
        expect(namedTerms('5/4@440Hz')).toEqual({ terms: '5/4', divisions: null });
    });

    it('goes on reading a chord on a scale as the scale it stands on', () => {
        expect(readChordRepresentation('19(0 6 11)@C4')).toMatchObject({
            kind: 'scale',
            divisions: 19,
            degrees: [0, 6, 11],
        });
    });

    it('sounds every note of a chord whose terms name pitches of their own', () => {
        expect(frequenciesOfRepresentation('19(0 6 11)@G3 C4')).toHaveLength(4);
        expect(frequenciesOfRepresentation('C4 (0 400)@G3')).toHaveLength(3);
    });
});

describe('a chord written on one note of your own', () => {
    /** What the notes of `0, 400, 700` on a C4 tab are called in full. */
    const yourNotes = (chordText: string, baseNote: string) =>
        parseChordInput(chordText, readFixedNoteExpression(baseNote).hz!, {
            baseNote,
        }).notes!.map((note) => note.written.representation);

    it('names the notes of a chord in full, each on the base note it was written against', () => {
        expect(yourNotes('0, 400, 700', 'C4')).toEqual(['C4', '400@C4', '700@C4']);
    });

    it('turns the note it stands on to the front, the rest keeping their ascending order', () => {
        expect(ratioChordRepresentation([3, 4, 5, 10], NO_OFFSETS, 'C4', 3)).toBe('10:3:4:5@C4');
        expect(ratioChordRepresentation([3, 4, 5, 10], NO_OFFSETS, 'C4', 0)).toBe('3:4:5:10@C4');
        expect(ratioChordRepresentation([3, 4, 5, 10], NO_OFFSETS, 'C4', 1)).toBe('4:3:5:10@C4');
        expect(ratioChordRepresentation([3, 4, 5, 10], NO_OFFSETS, 'C4', 2)).toBe('5:3:4:10@C4');
    });

    it('carries the offset of each note with the note it moves', () => {
        expect(ratioChordRepresentation([4, 5, 6], [0, 10, -3], 'C4', 2)).toBe('6-3:4:5+10@C4');
    });

    it('writes the note it stands on as that note is written, brackets and all left off', () => {
        expect(ratioChordRepresentation([4, 5, 6], NO_OFFSETS, 'C4', 0)).toBe('4:5:6@C4');
        expect(ratioChordRepresentation([4, 5, 6], NO_OFFSETS, '440Hz', 0)).toBe('4:5:6@440Hz');
        expect(ratioChordRepresentation([4, 5, 6], NO_OFFSETS, '700@C4', 2)).toBe('6:4:5@700@C4');
    });

    it('writes one whole number as the pitch it stands on, there being no chord of one number', () => {
        expect(ratioChordRepresentation([1], NO_OFFSETS, '1/2@C4')).toBe('1/2@C4');
        expect(ratioChordRepresentation([1], NO_OFFSETS, '209.300452Hz')).toBe('209.300452Hz');
        expect(ratioChordRepresentation([1], [10], 'C4')).toBe('C4+10');
    });

    it('reads back to the frequencies it was written from, every number a fraction of the first', () => {
        const written = ratioChordRepresentation([3, 4, 5, 10], NO_OFFSETS, '2084@C4', 3);
        expect(written).toBe('10:3:4:5@2084@C4');

        const top = centsToHz(2084, 261.625565);
        expect(frequenciesOfRepresentation(written)).toEqual([
            expect.closeTo(top, 4),
            expect.closeTo((top * 3) / 10, 4),
            expect.closeTo((top * 4) / 10, 4),
            expect.closeTo((top * 5) / 10, 4),
        ]);
    });
});

describe('what the two fields take when a chord is put back into them', () => {
    it('leaves the pitch off the chord text where it says what the base note already says', () => {
        expect(chordInTheFields('4:5:6@C4', 'C4', false)).toEqual({
            chordText: '4:5:6',
            baseNoteText: null,
        });
        expect(chordInTheFields('4:5:6@261.625565Hz', 'C4', false)).toEqual({
            chordText: '4:5:6',
            baseNoteText: null,
        });
    });

    it('keeps the pitch in the chord text and leaves the base note field alone while off', () => {
        expect(chordInTheFields('6:4:5@700@C4', 'C4', false)).toEqual({
            chordText: '6:4:5@700@C4',
            baseNoteText: null,
        });
    });

    it('lifts the pitch into the base note field while on, the chord text left bare', () => {
        expect(chordInTheFields('6:4:5@700@C4', 'C4', true)).toEqual({
            chordText: '6:4:5',
            baseNoteText: '700@C4',
        });
    });

    it('sounds the same pitches whichever field the pitch is written into', () => {
        const inFull = frequenciesOfRepresentation('6:4:5@700@C4')!;
        const lifted = chordInTheFields('6:4:5@700@C4', 'C4', true);
        const baseHz = readFixedNoteExpression(lifted.baseNoteText!).hz!;
        const notes = parseChordInput(lifted.chordText, baseHz).notes!;

        expect(notes.map((note) => centsToHz(note.cents, baseHz))).toEqual(
            inFull.map((hz) => expect.closeTo(hz, 6)),
        );
    });

    it('leaves a chord standing on no pitch of its own exactly as it is written', () => {
        expect(chordInTheFields('C4 E4 G4', 'C4', true)).toEqual({
            chordText: 'C4 E4 G4',
            baseNoteText: null,
        });
    });

    it('parts a lone whole number from its pitch as it parts any other terms', () => {
        expect(chordInTheFields('1@209.300452Hz', 'C4', true)).toEqual({
            chordText: '1',
            baseNoteText: '209.300452Hz',
        });
    });
});

describe('a chord written against a base note typed in lower case', () => {
    it('anchors the chord to that pitch spelled with a capital letter', () => {
        expect(chordRepresentationOf('0 400 700', 'c4')).toBe('(0 400 700)@C4');
        expect(chordRepresentationOf('4:5:6', 'c4')).toBe('4:5:6@C4');
        expect(chordRepresentationOf('c4 e4 g4', 'c4')).toBe('C4 E4 G4');
    });

    it('spells the pitch a chord fitted onto a scale stands on with a capital letter', () => {
        expect(scaleChordRepresentation(12, [0, 4, 7], 'c4')).toBe('12(0 4 7)@C4');
    });

    it('spells a one-note answer, written as the pitch it stands on, with a capital letter', () => {
        expect(ratioChordRepresentation([1], NO_OFFSETS, '1/2@c4')).toBe('1/2@C4');
    });

    it('names the pitches the lower-case spelling always named', () => {
        expect(frequenciesOfRepresentation('4:5:6@C4')).toEqual(
            frequenciesOfRepresentation('4:5:6@c4')!.map((hz) => expect.closeTo(hz, 9)),
        );
    });
});
