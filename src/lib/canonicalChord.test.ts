import { describe, expect, it } from 'vitest';
import { canonicalChordText, sameChord, sameNote } from './canonicalChord';
import { parseChordInput } from './parseChordInput';

const C4 = 261.6255653005986;

describe('a chord written the one way it is kept', () => {
    it('parts terms with single spaces, whatever they were typed with', () => {
        expect(canonicalChordText('0, 400, 700')).toBe('0 400 700');
        expect(canonicalChordText('0,400,700')).toBe('0 400 700');
        expect(canonicalChordText('0    400\t700')).toBe('0 400 700');
        expect(canonicalChordText('  0, 400, 700  ')).toBe('0 400 700');
    });

    it('leaves a term of its own alone', () => {
        expect(canonicalChordText('4:5:6@440Hz')).toBe('4:5:6@440Hz');
        expect(canonicalChordText('G#z3+40')).toBe('G#z3+40');
    });

    it('holds a group together, without space against its brackets', () => {
        expect(canonicalChordText('19@C4(0, 4, 9)')).toBe('19@C4(0 4 9)');
        expect(canonicalChordText('19@C4( 0,4 , 9 )')).toBe('19@C4(0 4 9)');
    });

    it('reads as the same chord it was typed as', () => {
        for (const typed of ['0, 400, 700', '19@C4(0, 4, 9)', 'C4, E, G', '4:5:6@440Hz']) {
            expect(parseChordInput(canonicalChordText(typed), C4).notes).toEqual(
                parseChordInput(typed, C4).notes,
            );
        }
    });

    it('leaves nothing of a chord that was nothing', () => {
        expect(canonicalChordText('   ')).toBe('');
    });
});

describe('whether two chords are the same chord', () => {
    it('reads a chord written with commas and one written with spaces as one chord', () => {
        expect(sameChord('19@C4(0, 4, 9)', '19@C4(0 4 9)')).toBe(true);
        expect(sameChord('  4:5:6@440Hz ', '4:5:6@440Hz')).toBe(true);
    });

    it('parts two chords of the same pitches written differently', () => {
        expect(sameChord('4:5:6@261.625565Hz', '8:10:12@261.625565Hz')).toBe(false);
        expect(sameChord('4:5:6@261.625565Hz', 'C4, E4-13.69, G4+1.96')).toBe(false);
    });

    it('parts the same whole numbers standing on different pitches', () => {
        expect(sameChord('4:5:6@261.625565Hz', '4:5:6@262.217374Hz')).toBe(false);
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
