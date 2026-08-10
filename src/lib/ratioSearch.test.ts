import { describe, expect, it } from 'vitest';
import { holdsAnyRatio, readRatioSearch } from './ratioSearch';

const ratiosIn = (text: string) => readRatioSearch(text).ratios;
const unreadIn = (text: string) => readRatioSearch(text).unread;

const holds = (chord: number[], text: string): boolean =>
    holdsAnyRatio(chord, ratiosIn(text) ?? []);

describe('reading the ratios box', () => {
    it('reads ratios parted by spaces and commas alike', () => {
        expect(ratiosIn('3:4, 6:5 4:6:7')).toEqual([
            [3, 4],
            [5, 6],
            [4, 6, 7],
        ]);
        expect(ratiosIn('3:4 6:5,4:6:7')).toEqual(ratiosIn('3:4, 6:5 4:6:7'));
        expect(ratiosIn('  3:4 ,,   6:5   ')).toEqual([
            [3, 4],
            [5, 6],
        ]);
    });

    it('divides a ratio by its common factor, so 6:8 and 3:4 are one ratio', () => {
        expect(ratiosIn('6:8')).toEqual([[3, 4]]);
        expect(ratiosIn('10:12:15')).toEqual([[10, 12, 15]]);
        expect(ratiosIn('20:24:30')).toEqual(ratiosIn('10:12:15'));
    });

    it('reads a ratio the same way up whichever way it is typed', () => {
        expect(ratiosIn('6:5')).toEqual(ratiosIn('5:6'));
        expect(ratiosIn('7:6:4')).toEqual(ratiosIn('4:6:7'));
    });

    it('filters on nothing while the box is empty or holds spaces alone', () => {
        for (const text of ['', '   ', ',', ' , ,']) {
            expect(readRatioSearch(text)).toEqual({ ratios: null, unread: null });
        }
    });

    it('names the piece that is no ratio, and filters on nothing', () => {
        for (const text of ['4', 'x', '3:', ':4', '0:4', '4:4', '2.5:3', '1000001:2', '-3:4']) {
            expect(ratiosIn(text)).toBeNull();
            expect(unreadIn(text)).toBe(text);
        }
    });

    it('takes a whole number up to a million, that being the widest table the search builds', () => {
        expect(ratiosIn('1000000:999999')).toEqual([[999_999, 1_000_000]]);
    });

    it('turns down the whole box for one piece it cannot read, naming the first of them', () => {
        expect(readRatioSearch('3:4, x')).toEqual({ ratios: null, unread: 'x' });
        expect(readRatioSearch('3:4 4 x')).toEqual({ ratios: null, unread: '4' });
    });
});

describe('whether a chord holds a ratio', () => {
    it('holds the three chords the request names, each by the ratio it names', () => {
        expect(holds([6, 7, 8], '3:4')).toBe(true);
        expect(holds([4, 5, 6, 7], '4:6:7')).toBe(true);
        expect(holds([51, 52, 53, 68, 69], '3:4')).toBe(true);
    });

    it('reads each of the three chords against each of the three ratios', () => {
        const table: [number[], boolean, boolean, boolean][] = [
            [[6, 7, 8], true, false, false],
            [[4, 5, 6, 7], false, true, true],
            [[51, 52, 53, 68, 69], true, false, false],
            [[4, 5, 6], false, true, false],
            [[3, 5, 7], false, false, false],
        ];
        for (const [chord, byThreeFour, bySixFive, byFourSixSeven] of table) {
            expect(holds(chord, '3:4')).toBe(byThreeFour);
            expect(holds(chord, '6:5')).toBe(bySixFive);
            expect(holds(chord, '4:6:7')).toBe(byFourSixSeven);
            expect(holds(chord, '3:4, 6:5 4:6:7')).toBe(
                byThreeFour || bySixFive || byFourSixSeven,
            );
        }
    });

    it('reads the numbers wherever they sit, next to each other or not', () => {
        expect(holds([6, 7, 8], '3:4')).toBe(true);
        expect(holds([4, 5, 6, 7], '4:6:7')).toBe(true);
        expect(holds([2, 3, 5, 7, 11], '2:3')).toBe(true);
    });

    it('reads a proportion rather than the numbers themselves', () => {
        expect(holds([34, 51], '2:3')).toBe(true);
        expect(holds([100, 125, 150], '4:5:6')).toBe(true);
        expect(holds([100, 126, 150], '4:5:6')).toBe(false);
    });

    it('holds itself', () => {
        expect(holds([4, 6, 7], '4:6:7')).toBe(true);
        expect(holds([3, 4], '3:4')).toBe(true);
    });

    it('is held by no chord shorter than the ratio', () => {
        expect(holds([4, 5], '4:6:7')).toBe(false);
        expect(holds([1], '3:4')).toBe(false);
        expect(holds([1], '1:2')).toBe(false);
    });

    it('takes a chord as holding one of the ratios named where any of them stands in it', () => {
        expect(holds([4, 5, 6], '7:9 5:6')).toBe(true);
        expect(holds([4, 5, 6], '7:9 8:11')).toBe(false);
    });
});
