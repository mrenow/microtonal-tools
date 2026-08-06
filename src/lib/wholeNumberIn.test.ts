import { describe, expect, it } from 'vitest';
import { wholeNumberIn } from './wholeNumberIn';

const settle = wholeNumberIn(1, 512);

describe('what a number field keeps', () => {
    it('keeps a whole number written plainly', () => {
        expect(settle('32')).toBe('32');
        expect(settle('1')).toBe('1');
        expect(settle('512')).toBe('512');
    });

    it('writes a number plainly, whatever it was typed as', () => {
        expect(settle('00032')).toBe('32');
        expect(settle('  32  ')).toBe('32');
        expect(settle('+32')).toBe('32');
    });

    it('keeps nothing outside the range the field allows', () => {
        expect(settle('0')).toBeNull();
        expect(settle('513')).toBeNull();
        expect(settle('-4')).toBeNull();
    });

    it('keeps nothing that is not a whole number', () => {
        expect(settle('')).toBeNull();
        expect(settle('   ')).toBeNull();
        expect(settle('32.5')).toBeNull();
        expect(settle('thirty two')).toBeNull();
        expect(settle('32px')).toBeNull();
        expect(settle('1e3')).toBeNull();
    });

    it('takes a range starting at zero', () => {
        const tolerance = wholeNumberIn(0, 100);
        expect(tolerance('0')).toBe('0');
        expect(tolerance('-1')).toBeNull();
    });
});
