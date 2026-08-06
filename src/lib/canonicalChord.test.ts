import { describe, expect, it } from 'vitest';
import { canonicalChordText } from './canonicalChord';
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
