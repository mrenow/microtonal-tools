import { describe, expect, it } from 'vitest';
import { numberIn } from './numberIn';

const settle = numberIn(-10, 10, 1);

describe('what a number field taking a fraction keeps', () => {
    it('keeps a number within the range, to the decimals it offers', () => {
        expect(settle('-3.5')).toBe('-3.5');
        expect(settle('0')).toBe('0');
        expect(settle('10')).toBe('10');
        expect(settle('-10')).toBe('-10');
    });

    it('writes a number plainly, whatever it was typed as', () => {
        expect(settle('+0')).toBe('0');
        expect(settle('  7.0  ')).toBe('7');
        expect(settle('+3.50')).toBe('3.5');
        expect(settle('007')).toBe('7');
    });

    it('keeps nothing outside the range the field allows', () => {
        expect(settle('10.5')).toBeNull();
        expect(settle('-11')).toBeNull();
    });

    it('keeps nothing written to more decimals than the field offers', () => {
        expect(settle('1.25')).toBeNull();
    });

    it('keeps nothing that is not a number', () => {
        expect(settle('abc')).toBeNull();
        expect(settle('')).toBeNull();
        expect(settle('   ')).toBeNull();
        expect(settle('1e1')).toBeNull();
        expect(settle('7px')).toBeNull();
    });
});
