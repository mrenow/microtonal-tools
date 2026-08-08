import { describe, expect, it } from 'vitest';
import type { ChordNode, TermNode } from './chordGrammar';
import { readChord } from './readChordExpression';
import { writeChordExpression } from './writeChordExpression';

const readOrThrow = (text: string): ChordNode => {
    const chord = readChord(text);
    if (typeof chord === 'string') throw new Error(`${text}: ${chord}`);
    return chord;
};

const roundTrip = (text: string): string => writeChordExpression(readOrThrow(text));

const oneTerm = (text: string): TermNode => readOrThrow(text).terms[0];

const anchoredTo = (terms: string, pitch: string): string =>
    writeChordExpression({
        kind: 'anchored',
        terms: readOrThrow(terms),
        pitch: oneTerm(pitch),
    });

describe('every shape a chord may be written in comes back as it went in', () => {
    it.each([
        '0 400 700',
        '-50 386.3 702',
        'C4',
        'G#3',
        'Fb3',
        'C',
        '440hz',
        '261.625565Hz',
        '5/4',
        '+34.23',
        '+-400',
        '+-12Hz',
        'G#z3+40',
        'Fb3-3.0hz',
        'C4+40-15',
        '4:5:6',
        '4:5+13.686:6',
        '11+10:16:24+30@311.126984Hz',
        '1@209.300452Hz',
        '4:5:6@C4',
        '4:5:6@(12(4))',
        '12(0 4 7)',
        '19(0 6 11)@G3',
        '(0 400 700)@C4',
        '(400)@C4',
        '(0 400 700)@(12(4)@C4)',
        '5/4@440Hz',
        '5/4@(12(4)@C4)',
        '3(5)@(12(4))+600',
        'C4 (0 400)@G3',
        '19(0 6 11)@G3 C4',
        '(0 12(3)@G3)@C4',
    ])('writes %s back as itself', (text) => {
        expect(roundTrip(text)).toBe(text);
    });

    it('parts terms by single spaces and drops the commas a reader typed', () => {
        expect(roundTrip('0,  400 ,700')).toBe('0 400 700');
        expect(roundTrip('19( 0, 6, 11 )@G3')).toBe('19(0 6 11)@G3');
    });

    it('carries only the colons that part two whole numbers', () => {
        expect(roundTrip(':4:5:6:')).toBe('4:5:6');
        expect(roundTrip(':11+10::16:24+30:@300')).toBe('11+10:16:24+30@300');
    });
});

describe('the two reasons terms are bracketed before a pitch', () => {
    it('brackets several terms, since they are not one term at all', () => {
        expect(anchoredTo('0 400 700', 'C4')).toBe('(0 400 700)@C4');
    });

    it('brackets a lone whole number, since a chord of whole numbers would swallow it', () => {
        expect(anchoredTo('400', 'C4')).toBe('(400)@C4');
        expect(anchoredTo('0', 'C4')).toBe('(0)@C4');
    });

    it('leaves one term alone where it reads back as itself', () => {
        expect(anchoredTo('5/4', '440Hz')).toBe('5/4@440Hz');
        expect(anchoredTo('C4', 'G3')).toBe('C4@G3');
        expect(anchoredTo('19(0 6 11)', 'G3')).toBe('19(0 6 11)@G3');
    });

    it('leaves a chord of whole numbers alone, it carrying its own pitch', () => {
        expect(anchoredTo('4:5:6', 'C4')).toBe('4:5:6@C4');
    });

    it('brackets by what the text reads back as, so both reasons come off one reading', () => {
        expect(roundTrip(anchoredTo('0 400 700', 'C4'))).toBe('(0 400 700)@C4');
        expect(roundTrip(anchoredTo('400', 'C4'))).toBe('(400)@C4');
    });
});
