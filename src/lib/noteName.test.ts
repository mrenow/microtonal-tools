import { describe, expect, it } from 'vitest';
import { centsToHz, ratioToCents } from './cents';
import { noteName } from './noteName';
import { parseChordInput } from './parseChordInput';
import { midiToHz } from './pitchNames';

const C4 = 261.6255653005986;

describe('naming a note of a ratio chord', () => {
    it('names it after the whole number it stands on', () => {
        expect(noteName({ at: 'integer', integer: 5 }, 'symbol')).toBe(':5');
    });
});

describe('naming a note at a pitch', () => {
    it('names a pitch sitting on a name after that name alone', () => {
        expect(noteName({ at: 'pitch', hz: C4 }, 'symbol')).toBe('C4');
        expect(noteName({ at: 'pitch', hz: 440 }, 'symbol')).toBe('A4');
    });

    it('hangs the cents it sits above a name on the end', () => {
        expect(noteName({ at: 'pitch', hz: centsToHz(23.45, C4) }, 'symbol')).toBe('C4+23.45');
    });

    it('hangs the cents it sits below a name on the end, behind a plain minus', () => {
        expect(noteName({ at: 'pitch', hz: centsToHz(-4.5, 440) }, 'symbol')).toBe('A4-4.50');
    });

    it('names the quarter tone nearest it', () => {
        expect(noteName({ at: 'pitch', hz: midiToHz(60.5) }, 'symbol')).toBe('C\u{1D132}4');
    });

    it('spells the quarter tone with typed accidentals when asked', () => {
        expect(noteName({ at: 'pitch', hz: midiToHz(60.5) }, 'typed')).toBe('Cz4');
        expect(noteName({ at: 'pitch', hz: centsToHz(10, midiToHz(58.5)) }, 'typed')).toBe(
            'Bd3+10.00',
        );
    });

    it('writes the frequency itself for a pitch no name reaches', () => {
        expect(noteName({ at: 'pitch', hz: 0 }, 'symbol')).toBe('0Hz');
    });
});

describe('naming a note on a step of a scale', () => {
    it('names the pitch the step sounds at', () => {
        expect(noteName({ at: 'scaleStep', divisions: 12, degree: 4, referenceHz: C4 }, 'symbol')).toBe(
            'E4',
        );
    });

    it('hangs the cents the step misses that pitch by on the end', () => {
        expect(noteName({ at: 'scaleStep', divisions: 19, degree: 6, referenceHz: C4 }, 'symbol')).toBe(
            'E4-21.05',
        );
    });

    it('falls back to the step it stands on when no pitch name reaches it', () => {
        expect(
            noteName({ at: 'scaleStep', divisions: 12, degree: 100000, referenceHz: 103.2 }, 'symbol'),
        ).toBe('12@103.2Hz(100000)');
    });
});

describe('reading a name back into the chord field', () => {
    it('reads back as the pitch it was written for', () => {
        const hz = centsToHz(23.45, C4);
        const notes = parseChordInput(noteName({ at: 'pitch', hz }, 'symbol'), C4).notes!;
        expect(notes).toHaveLength(1);
        expect(notes[0]).toBeCloseTo(ratioToCents(hz / C4), 6);
    });

    it('reads a typed spelling back as the same pitch as the symbol spelling', () => {
        const hz = centsToHz(-17.32, midiToHz(60.5));
        const typed = parseChordInput(noteName({ at: 'pitch', hz }, 'typed'), C4).notes!;
        const symbol = parseChordInput(noteName({ at: 'pitch', hz }, 'symbol'), C4).notes!;
        expect(typed[0]).toBeCloseTo(ratioToCents(hz / C4), 6);
        expect(symbol[0]).toBeCloseTo(typed[0], 9);
    });

    it('reads a step of a scale back as the pitch that step sounds at', () => {
        const name = noteName({ at: 'scaleStep', divisions: 19, degree: 6, referenceHz: C4 }, 'symbol');
        const notes = parseChordInput(name, C4).notes!;
        expect(notes[0]).toBeCloseTo((6 * 1200) / 19, 2);
    });
});
