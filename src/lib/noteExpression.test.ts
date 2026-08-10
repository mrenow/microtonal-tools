import { describe, expect, it } from 'vitest';
import {
    readFixedNoteExpression as readFixedNoteExpressionAgainst,
    readNoteExpression as readNoteExpressionAgainst,
} from './noteExpression';

/** What the note name A4 stands at while these tests read and write note names. */
const CONCERT_PITCH_HZ = 440;

const readNoteExpression = (text: string, referenceHz: number | null) =>
    readNoteExpressionAgainst(text, referenceHz, CONCERT_PITCH_HZ);
const readFixedNoteExpression = (text: string) =>
    readFixedNoteExpressionAgainst(text, CONCERT_PITCH_HZ);


const hzOf = (text: string) => readFixedNoteExpression(text).hz;
const turnedDown = (text: string) => readFixedNoteExpression(text).error ?? '';

describe('a fixed note expression names one pitch on its own', () => {
    it('reads the note the tuning is named after', () => {
        expect(hzOf('A4')).toBe(440);
    });

    it('reads middle C as the default reference pitch', () => {
        expect(hzOf('C4')).toBeCloseTo(261.6256, 4);
    });

    it('doubles each octave up', () => {
        expect(hzOf('A5')).toBeCloseTo(880, 5);
        expect(hzOf('A3')).toBeCloseTo(220, 5);
    });

    it('reads sharps and flats, including the same pitch spelt two ways', () => {
        expect(hzOf('F#3')).toBeCloseTo(184.9972, 4);
        expect(hzOf('Gb3')).toBeCloseTo(hzOf('F#3')!, 5);
        expect(hzOf('Bb5')).toBeCloseTo(932.3275, 4);
    });

    it('reads a lower case letter and an s for a sharp', () => {
        expect(hzOf('c4')).toBeCloseTo(hzOf('C4')!, 5);
        expect(hzOf('fs3')).toBeCloseTo(hzOf('F#3')!, 5);
    });

    it('stacks repeated accidentals', () => {
        expect(hzOf('C##4')).toBeCloseTo(hzOf('D4')!, 5);
        expect(hzOf('Dbb4')).toBeCloseTo(hzOf('C4')!, 5);
    });

    it('reads a frequency carrying its unit, in either case of the unit', () => {
        expect(hzOf('261.63Hz')).toBe(261.63);
        expect(hzOf('  440hz ')).toBe(440);
    });

    it('reads offsets hung on a pitch, in cents and in hertz', () => {
        expect(hzOf('C4+7')).toBeCloseTo(262.6856, 3);
        expect(hzOf('A4-3.5hz')).toBeCloseTo(436.5, 5);
    });

    it('reads offsets following one another', () => {
        expect(hzOf('A4+40-15')).toBeCloseTo(440 * 2 ** (25 / 1200), 4);
    });

    it('reads a step of a scale counted from a pitch', () => {
        expect(hzOf('19(4)@C4')).toBeCloseTo(302.73, 2);
    });

    it('reads a group whose own pitch carries an offset', () => {
        expect(hzOf('19(4)@C4+7')).toBeCloseTo(hzOf('19(4)@C4')! * 2 ** (7 / 1200), 4);
    });
});

describe('what the base note turns down', () => {
    it('turns down a plain number, naming the unit it needs', () => {
        expect(turnedDown('261.63')).toBe('"261.63" needs its unit: write 261.63Hz');
        expect(hzOf('261.63')).toBeNull();
    });

    it('turns down an expression needing a pitch to count from', () => {
        for (const relative of ['5/4', '+700', 'G', 'C-1', '-440']) {
            expect(turnedDown(relative)).toContain('needs a pitch to count from');
        }
    });

    it('turns down an expression naming more than one note', () => {
        for (const chord of ['4:5:6', 'C4 E4', '19(0 4 9)@C4']) {
            expect(turnedDown(chord)).toContain('names a chord rather than one note');
        }
    });

    it('names back text that reads as no chord at all, in the words the chord field uses', () => {
        expect(turnedDown('H4')).toContain('H4');
        expect(turnedDown('19(4)@')).not.toBe('');
    });

    it('asks for a pitch when nothing is written', () => {
        expect(turnedDown('')).toContain('C4');
        expect(turnedDown('  ,  ')).toContain('C4');
    });

    it('turns down a pitch outside any usable frequency', () => {
        expect(turnedDown('0Hz')).toContain('0Hz');
        expect(turnedDown('0.0001Hz')).toContain('outside');
        expect(turnedDown('2000000Hz')).toContain('outside');
    });

    it('takes both ends of the usable span and turns down one step past either', () => {
        expect(hzOf('1000000Hz')).toBe(1e6);
        expect(hzOf('0.001Hz')).toBe(1e-3);
        expect(turnedDown('1000001Hz')).toBe('"1000001Hz" lands outside any usable frequency');
        expect(turnedDown('0.0009Hz')).toBe('"0.0009Hz" lands outside any usable frequency');
    });
});

describe('a pitch anchored on another is fixed by where its chain of anchors ends', () => {
    it('takes a ratio anchored on a frequency', () => {
        expect(hzOf('5/4@440Hz')).toBeCloseTo(550, 5);
    });

    it('takes a chain of anchors ending in a note name', () => {
        expect(hzOf('5/4@(12(4)@C4)')).toBeCloseTo(261.6256 * 2 ** (4 / 12) * 1.25, 3);
    });

    it('turns down the same ratio anchored on the base note', () => {
        expect(turnedDown('5/4@(12(4))')).toContain('needs a pitch to count from');
    });
});

describe('a note expression names one pitch, counted from the pitch it is read against', () => {
    it('reads a relative expression against the pitch it is given', () => {
        expect(readNoteExpression('5/4', 440).cents).toBeCloseTo(386.3137, 4);
        expect(readNoteExpression('440Hz', 440).cents).toBeCloseTo(0, 9);
    });

    it('turns down an expression naming more than one note', () => {
        expect(readNoteExpression('4:5:6', 440).error).toContain('names a chord rather than one note');
    });

    it('turns down text naming no note at all', () => {
        expect(readNoteExpression('H4', 440).cents).toBeNull();
        expect(readNoteExpression('', 440).cents).toBeNull();
    });
});

describe('a note expression read against the concert pitch', () => {
    it('reads a name at the pitch the concert pitch puts it', () => {
        expect(readFixedNoteExpressionAgainst('A4', 432).hz).toBe(432);
        expect(readFixedNoteExpressionAgainst('A4', 415).hz).toBe(415);
    });

    it('reads a frequency as itself at every concert pitch', () => {
        for (const concertPitchHz of [415, 432, 440]) {
            expect(readFixedNoteExpressionAgainst('440Hz', concertPitchHz).hz).toBe(440);
        }
    });

    it('decides what stands on its own the same way at every concert pitch', () => {
        for (const concertPitchHz of [415, 432, 440]) {
            expect(readFixedNoteExpressionAgainst('5/4@440Hz', concertPitchHz).hz).toBeCloseTo(550, 6);
            expect(readFixedNoteExpressionAgainst('5/4@(12(4))', concertPitchHz).error).toBe(
                '"5/4@(12(4))" needs a pitch to count from',
            );
            expect(readFixedNoteExpressionAgainst('5/4', concertPitchHz).error).toBe(
                '"5/4" needs a pitch to count from',
            );
        }
    });
});
