import { describe, expect, it } from 'vitest';
import { sameChord as sameChordAgainst, sameNote as sameNoteAgainst } from './canonicalChord';

/** What the note name A4 stands at while these tests read and write note names. */
const CONCERT_PITCH_HZ = 440;

const sameChord = (one: string, other: string) => sameChordAgainst(one, other, CONCERT_PITCH_HZ);
const sameNote = (one: string, other: string, referenceHz: number) =>
    sameNoteAgainst(one, other, referenceHz, CONCERT_PITCH_HZ);


const C4 = 261.6255653005986;

describe('whether two chords are the same chord', () => {
    it('reads two chords naming the same pitches as one chord, however differently written', () => {
        expect(sameChord('4:5:6@C4', '4:5:6@261.625565Hz')).toBe(true);
        expect(sameChord('4:5:6@C4', '(1/1 5/4 3/2)@C4')).toBe(true);
        expect(sameChord('4:5:6@261.625565Hz', '(1/1 5/4 3/2)@C4')).toBe(true);
        expect(sameChord('4:5:6@261.625565Hz', '8:10:12@261.625565Hz')).toBe(true);
        expect(sameChord('4/5@C4', '8/10@C4')).toBe(true);
    });

    it('reads a chord written with commas and one written with spaces as one chord', () => {
        expect(sameChord('19(0, 4, 9)@C4', '19(0 4 9)@C4')).toBe(true);
        expect(sameChord('  4:5:6@440Hz ', '4:5:6@440Hz')).toBe(true);
        expect(sameChord('4::5:6:@300Hz', '4:5:6@300Hz')).toBe(true);
    });

    it('reads a chord naming a pitch twice as the same chord naming it once', () => {
        expect(sameChord('(C4 C4 E4)@C4', '(C4 E4)@C4')).toBe(true);
    });

    it('parts chords naming different counts of notes', () => {
        expect(sameChord('4:5:6@261.625565Hz', '4:5:6:8@261.625565Hz')).toBe(false);
    });

    it('parts the same chord standing on different pitches', () => {
        expect(sameChord('4:5:6@261.625565Hz', '4:5:6@262.217374Hz')).toBe(false);
        expect(sameChord('(0 400 700)@C4', '(0 400 700)@G3')).toBe(false);
    });

    it('parts a ratio chord from the same ratio chord carrying an offset', () => {
        expect(sameChord('11:16@311.126984Hz', '11+10:16@311.126984Hz')).toBe(false);
    });

    it('reads text that will not read as the same chord as nothing, itself included', () => {
        expect(sameChord('4:5:6', '4:5:6')).toBe(false);
        expect(sameChord('nonsense', 'nonsense')).toBe(false);
        expect(sameChord('bananas', 'bananas')).toBe(false);
        expect(sameChord('your chord', 'your chord')).toBe(false);
    });

    it('reads two chords of no notes as one chord, however each of them is written', () => {
        expect(sameChord('', '')).toBe(true);
        expect(sameChord('', '   ')).toBe(true);
        expect(sameChord('', ' , , ')).toBe(true);
    });

    it('parts a chord of no notes from a chord of notes, and from text that will not read', () => {
        expect(sameChord('', '4:5:6@C4')).toBe(false);
        expect(sameChord('4:5:6@C4', '')).toBe(false);
        expect(sameChord('', 'bananas')).toBe(false);
        expect(sameChord('', 'your chord')).toBe(false);
    });

    it('is reflexive, symmetric and transitive over chords written several ways', () => {
        const written = [
            '4:5:6@C4',
            '4:5:6@261.625565Hz',
            '8:10:12@C4',
            '(1/1 5/4 3/2)@C4',
            '19(0 6 11)@C4',
            'C4 E4 G4',
            '(0 400 700)@C4',
        ];

        for (const one of written) {
            expect(sameChord(one, one)).toBe(true);
            for (const other of written) {
                expect(sameChord(one, other)).toBe(sameChord(other, one));
                for (const third of written) {
                    if (sameChord(one, other) && sameChord(other, third)) {
                        expect(sameChord(one, third)).toBe(true);
                    }
                }
            }
        }
    });
});

describe('whether two notes are the same note', () => {
    it('reads a note by name and the frequency it sounds at as one note', () => {
        expect(sameNote('C4', '261.625565Hz', C4)).toBe(true);
        expect(sameNote('261.625565Hz', '261.625565Hz', 440)).toBe(true);
    });

    it('parts two notes a hair apart', () => {
        expect(sameNote('C4', '262.217374Hz', C4)).toBe(false);
    });

    it('reads text naming anything but a single note as the same note as nothing', () => {
        expect(sameNote('C4, E4', 'C4', C4)).toBe(false);
        expect(sameNote('nonsense', 'nonsense', C4)).toBe(false);
    });
});

describe('two spellings of one note name', () => {
    it('reads a note typed in lower case and one typed in capitals as one note', () => {
        expect(sameNote('c4', 'C4', C4)).toBe(true);
        expect(sameNote('a#3', 'A#3', C4)).toBe(true);
    });

    it('reads a chord on a base note typed either way as one chord', () => {
        expect(sameChord('4:5:6@c4', '4:5:6@C4')).toBe(true);
        expect(sameChord('c4 e4 g4', 'C4 E4 G4')).toBe(true);
    });
});
