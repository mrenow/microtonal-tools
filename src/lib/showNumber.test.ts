import { describe, expect, it } from 'vitest';
import { showingTo } from './showNumber';

describe('how the page writes a number', () => {
    it('writes it to the decimals asked for', () => {
        expect(showingTo(2).plain(261.6255653)).toBe('261.63');
        expect(showingTo(0).plain(261.6255653)).toBe('262');
        expect(showingTo(4).plain(261.6255653)).toBe('261.6256');
    });

    it('pads a number that has fewer decimals than are shown', () => {
        expect(showingTo(2).plain(7)).toBe('7.00');
    });

    it('drops the sign from a value that rounds away to nothing', () => {
        expect(showingTo(2).plain(-0)).toBe('0.00');
        expect(showingTo(2).plain(-0.0001)).toBe('0.00');
        expect(showingTo(0).plain(-0.4)).toBe('0');
        expect(showingTo(2).plain(-0.006)).toBe('-0.01');
    });

    it('gives a distance its sign, whichever way it goes', () => {
        expect(showingTo(2).signed(0.256)).toBe('+0.26');
        expect(showingTo(2).signed(-0.256)).toBe('−0.26');
        expect(showingTo(1).signed(0)).toBe('+0.0');
    });
});
