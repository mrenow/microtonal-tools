import { describe, expect, it } from 'vitest';
import { centsToHz } from './cents';
import { parseChordInput as parseChordInputAgainst } from './parseChordInput';
import type { FieldReading } from './parseChordInput';

/** What the note name A4 stands at while these tests read and write note names. */
const CONCERT_PITCH_HZ = 440;

const parseChordInput = (text: string, referenceHz: number | null, reading?: FieldReading) =>
    parseChordInputAgainst(text, referenceHz, CONCERT_PITCH_HZ, reading);


const C4 = 261.6255653005986;

/** What each note of a chord is called in full, against a tab whose base note is written as given. */
const representationsOf = (chordText: string, referenceHz = C4, baseNote = 'C4') =>
    parseChordInput(chordText, referenceHz, { baseNote }).notes?.map(
        (note) => note.written.representation,
    );

/** What each note of a chord is called where it is drawn, the base note being known there. */
const displayNamesOf = (chordText: string, referenceHz = C4, baseNote = 'C4') =>
    parseChordInput(chordText, referenceHz, { baseNote }).notes?.map((note) => note.written.display);

/** Where a chord's notes sound, so a name can be read back against the pitch it was written for. */
const soundsAt = (chordText: string, referenceHz = C4, baseNote = 'C4') =>
    parseChordInput(chordText, referenceHz, { baseNote }).notes?.map((note) =>
        centsToHz(note.cents, referenceHz),
    );

/** The chord the request was written around, in the form a chord is written out in full. */
const LONG_EXAMPLE = '(3:4-10:5+10 4(11-1:10@3) 12(G3 3(5)@4 +6 D +5))@C4';

describe('the chord a note came from names it', () => {
    it('names each note of the long example from the term that placed it', () => {
        expect(representationsOf(LONG_EXAMPLE)).toEqual([
            'C4',
            '4/3@C4-10',
            '5/3@C4+10',
            '4(3)@C4-300',
            '10/11@4(3)@C4',
            'G3',
            '3(5)@12(4)@C4',
            '3(5)@12(4)@C4+600',
            'D7',
            'D7+500',
        ]);
    });

    it('draws those names against a C4 tab with the base note left as read', () => {
        expect(displayNamesOf(LONG_EXAMPLE)).toEqual([
            'C4',
            '4/3-10',
            '5/3+10',
            '4(3)-300',
            '10/11@4(3)',
            'G3',
            '3(5)@12(4)',
            '3(5)@12(4)+600',
            'D7',
            'D7+500',
        ]);
    });

    it('places those notes where the long example says they land', () => {
        const cents = parseChordInput(LONG_EXAMPLE, C4, { baseNote: 'C4' }).notes?.map((note) => note.cents);
        expect(cents?.map((value) => Math.round(value * 1000) / 1000)).toEqual([
            0, 488.045, 894.359, 600, 734.996, -500, 2400, 3000, 3800, 4300,
        ]);
    });

    it('keeps a name typed as a note name, gaining the octave it landed in', () => {
        expect(representationsOf('C4, E, G')).toEqual(['C4', 'E4', 'G4']);
    });

    it('keeps a note typed as a cent value, a frequency, or a step of a group', () => {
        expect(representationsOf('0, 435, 702, 1137')).toEqual([
            'C4',
            '435@C4',
            '702@C4',
            '1137@C4',
        ]);
        expect(displayNamesOf('0, 435, 702, 1137')).toEqual(['C4', '435', '702', '1137']);
        expect(representationsOf('440Hz')).toEqual(['440Hz']);
        expect(representationsOf('19(0 6 11)@G3')).toEqual([
            '19(0)@G3',
            '19(6)@G3',
            '19(11)@G3',
        ]);
    });

    it('names no note after the quarter tone nearest it', () => {
        expect(representationsOf('435, 702')).toEqual(['435@C4', '702@C4']);
        expect(representationsOf('19(6)@G3')).toEqual(['19(6)@G3']);
    });

    it('names a note landing on the base note by the base note as it was written', () => {
        expect(representationsOf('0, 700')).toEqual(['C4', '700@C4']);
        expect(representationsOf('0, 700', C4, '261.625565Hz')).toEqual([
            '261.625565Hz',
            '700@261.625565Hz',
        ]);
    });
});

describe('a chord of whole numbers', () => {
    it('names each note as its fraction of the first whole number, left unreduced', () => {
        expect(representationsOf('4:5:6@440Hz')).toEqual([
            '440Hz',
            '5/4@440Hz',
            '6/4@440Hz',
        ]);
    });

    it('names those notes the same three whatever tab they are drawn on', () => {
        expect(representationsOf('4:5:6@440Hz', 440, '440Hz')).toEqual([
            '440Hz',
            '5/4@440Hz',
            '6/4@440Hz',
        ]);
    });

    it('drops the anchor from the display name only where the tab already stands there', () => {
        expect(displayNamesOf('4:5:6@440Hz', 440, '440Hz')).toEqual(['440Hz', '5/4', '6/4']);
        expect(displayNamesOf('4:5:6@440Hz')).toEqual(['440Hz', '5/4@440Hz', '6/4@440Hz']);
    });

    it('names its first whole number by the pitch it stands on, that pitch restored in full', () => {
        expect(representationsOf('4(11:10@3)')).toEqual(['4(3)@C4', '10/11@4(3)@C4']);
    });

    it('names its first whole number by the pitch the chord stands on', () => {
        expect(representationsOf('4:5:6')).toEqual(['C4', '5/4@C4', '6/4@C4']);
    });
});

describe('a term read inside a group', () => {
    it('is named with the scale and the pitch around it restored', () => {
        expect(representationsOf('12(3(5)@4)')).toEqual(['3(5)@12(4)@C4']);
        expect(displayNamesOf('12(3(5)@4)')).toEqual(['3(5)@12(4)']);
    });
});

describe('offsets', () => {
    it('fold into one offset in cents hung on the end', () => {
        expect(representationsOf('C4+40-15')).toEqual(['C4+25']);
    });

    it('fold a step of a group and a step in hertz into the cents they span', () => {
        expect(representationsOf('12(C4 +2)')).toEqual(['C4', 'C4+200']);
        expect(representationsOf('C4+40-15, 0+34.23Hz, Fb4-3.0hz')).toEqual([
            'C4+25',
            'C4+212.867412',
            'Fb4-15.828413',
        ]);
    });
});

describe('every name reads back as the pitch it was written for', () => {
    const CHORDS = [
        LONG_EXAMPLE,
        '0, 435, 702, 1137',
        '4:5:6@440Hz',
        '4:5:6',
        '19(0 6 11)@G3',
        'C4, E, G',
        'C4+40-15, 0+34.23Hz, Fb4-3.0hz',
        '12(3(5)@4)',
        '11+10:16:24+30@311.126984Hz',
        '5/4@(12(4)@C4)',
        '4(11-1:10@3)',
    ];

    it.each(CHORDS)('reads %s back note by note, in full and as drawn', (chordText) => {
        const notes = parseChordInput(chordText, C4, { baseNote: 'C4' }).notes;
        expect(notes).not.toBeNull();

        for (const note of notes ?? []) {
            const hz = centsToHz(note.cents, C4);

            // A representation names one pitch with nothing about the tab consulted, so it holds
            // its pitch when read against a base note far from the one it was written on.
            for (const against of [C4, 440]) {
                const read = parseChordInput(note.written.representation, against, { baseNote: '440Hz' }).notes;
                expect(read).toHaveLength(1);
                expect(centsToHz(read![0].cents, against)).toBeCloseTo(hz, 6);
            }

            const drawn = parseChordInput(note.written.display, C4, { baseNote: 'C4' }).notes;
            expect(drawn).toHaveLength(1);
            expect(centsToHz(drawn![0].cents, C4)).toBeCloseTo(hz, 6);
        }
    });

    it('sounds a display name elsewhere only where the base note agrees', () => {
        expect(soundsAt('4:5:6@440Hz')?.[1]).toBeCloseTo(550, 6);
        expect(soundsAt('5/4', 440, '440Hz')?.[0]).toBeCloseTo(550, 6);
    });
});

describe('a note named against the concert pitch the reader sets', () => {
    /** Where C4 sounds when A4 stands at 432 Hz. */
    const C4_AT_432 = 256.8687368405878;

    it('gives a name carrying no octave the octave it landed in against that pitch', () => {
        const named = parseChordInputAgainst('C4, E, G', C4_AT_432, 432, { baseNote: 'C4' }).notes;
        expect(named?.map((note) => note.written.representation)).toEqual(['C4', 'E4', 'G4']);
    });
});

describe('a note typed in lower case is named with a capital letter', () => {
    it('names a note typed as a name in capitals, keeping its accidentals and its octave', () => {
        expect(representationsOf('c4 a#3 bb4 cz4')).toEqual(['C4', 'A#3', 'Bb4', 'Cz4']);
        expect(displayNamesOf('c4 a#3 bb4 cz4')).toEqual(['C4', 'A#3', 'Bb4', 'Cz4']);
        expect(representationsOf('b1', 61.7354, 'B1')).toEqual(['B1']);
    });

    it('takes the capital before the octave a nameless letter lands in is written against it', () => {
        expect(representationsOf('c e g')).toEqual(['C4', 'E4', 'G4']);
        expect(displayNamesOf('c, e, g')).toEqual(['C4', 'E4', 'G4']);
    });

    it('names every note against a base note typed in lower case with a capital', () => {
        expect(representationsOf('0 400 700', C4, 'c4')).toEqual(['C4', '400@C4', '700@C4']);
        expect(displayNamesOf('0 400 700', C4, 'c4')).toEqual(['C4', '400', '700']);
    });

    it('sounds a name typed in lower case exactly where its capital spelling sounds', () => {
        expect(soundsAt('c4 a#3 bb4 cz4')).toEqual(
            soundsAt('C4 A#3 Bb4 Cz4')!.map((hz) => expect.closeTo(hz, 9)),
        );
    });
});
