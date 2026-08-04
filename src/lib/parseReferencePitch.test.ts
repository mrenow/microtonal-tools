import { describe, expect, it } from 'vitest';
import { parseReferencePitch } from './parseReferencePitch';

const hzOf = (text: string) => parseReferencePitch(text).hz;

describe('parseReferencePitch', () => {
    it('reads the note the tuning is named after', () => {
        expect(hzOf('A4')).toBe(440);
    });

    it('reads middle C as the default reference pitch', () => {
        expect(hzOf('C4')).toBeCloseTo(261.6256, 4);
    });

    it('doubles each octave up', () => {
        expect(hzOf('A5')).toBeCloseTo(880, 6);
        expect(hzOf('A3')).toBeCloseTo(220, 6);
    });

    it('reads sharps and flats, including the same pitch spelt two ways', () => {
        expect(hzOf('F#3')).toBeCloseTo(184.9972, 4);
        expect(hzOf('Gb3')).toBeCloseTo(hzOf('F#3')!, 6);
        expect(hzOf('Bb5')).toBeCloseTo(932.3275, 4);
    });

    it('reads a lower case letter and an s for a sharp', () => {
        expect(hzOf('c4')).toBeCloseTo(hzOf('C4')!, 6);
        expect(hzOf('fs3')).toBeCloseTo(hzOf('F#3')!, 6);
    });

    it('reads the negative octave at the bottom of the range', () => {
        expect(hzOf('C-1')).toBeCloseTo(8.1758, 4);
    });

    it('stacks repeated accidentals', () => {
        expect(hzOf('C##4')).toBeCloseTo(hzOf('D4')!, 6);
        expect(hzOf('Dbb4')).toBeCloseTo(hzOf('C4')!, 6);
    });

    it('still takes a plain frequency', () => {
        expect(hzOf('261.6256')).toBe(261.6256);
        expect(hzOf('  432 ')).toBe(432);
    });

    it('names what it could not read', () => {
        expect(parseReferencePitch('H4').error).toContain('H4');
        expect(parseReferencePitch('C').error).toContain('C');
        expect(parseReferencePitch('').error).toContain('C4');
    });

    it('turns down a frequency nothing could use', () => {
        expect(parseReferencePitch('0').error).toContain('outside');
        expect(parseReferencePitch('-440').error).toContain('outside');
    });
});
