import { describe, expect, it } from 'vitest';
import { sameChord as sameChordAgainst } from './canonicalChord';
import { showingChordsTo as showingChordsToAgainst } from './displayText';
import { parseChordInput as parseChordInputAgainst } from './parseChordInput';
import type { FieldReading } from './parseChordInput';

/** What the note name A4 stands at while these tests read and write note names. */
const CONCERT_PITCH_HZ = 440;

const sameChord = (one: string, other: string) => sameChordAgainst(one, other, CONCERT_PITCH_HZ);



const showingChordsTo = (decimals: number) => showingChordsToAgainst(decimals, CONCERT_PITCH_HZ);
const parseChordInput = (text: string, referenceHz: number | null, reading?: FieldReading) =>
    parseChordInputAgainst(text, referenceHz, CONCERT_PITCH_HZ, reading);


const C4 = 261.6255653005986;
const A4 = 440;

/** A chord or a note drawn to the given decimals, against C4 as the pitch steps count from. */
const drawn = (written: string, decimals = 2, referenceHz: number | null = C4): string =>
    showingChordsTo(decimals).written(written, referenceHz);

describe('every number of a chord is drawn to at most the decimals shown', () => {
    it('leaves whole numbers exactly as they are, at every setting', () => {
        for (const decimals of [0, 2, 6]) {
            expect(drawn('4:5:6@440Hz', decimals)).toBe('4:5:6@440Hz');
        }
    });

    it('keeps a chord on a scale whole, cutting only the pitch it stands on', () => {
        expect(drawn('19(0 6 11)@440.123456Hz')).toBe('19(0 6 11)@440.12Hz');
        expect(drawn('19(0 6 11)@440.123456Hz', 0)).toBe('19(0 6 11)@440Hz');
    });

    it('cuts a long list of cent values', () => {
        expect(drawn('0 435.126 702.9999 1137')).toBe('0 435.13 703 1137');
    });

    it('pads nothing, so a rounding that ends in zeros drops them', () => {
        expect(drawn('0 702.9999')).toBe('0 703');
        expect(drawn('0 400.5', 4)).toBe('0 400.5');
    });

    it('keeps the sign on a number that rounds away to nothing', () => {
        expect(drawn('C4+0.004')).toBe('C4+0');
        expect(drawn('C4-0.004')).toBe('C4-0');
    });

    it('leaves a chord already shorter than the setting as it stands', () => {
        expect(drawn('C4 E4 G4', 6)).toBe('C4 E4 G4');
        expect(drawn('440.5Hz', 6)).toBe('440.5Hz');
    });

    it('cuts the numbers inside brackets too', () => {
        expect(drawn('19(0.5 6.25 11)@G3')).toBe('19(0.5 6.25 11)@G3');
        expect(drawn('19(0.5 6.25 11)@G3', 1)).toBe('19(0.5 6.3 11)@G3');
    });

    it('cuts the cents offset hung on a note name', () => {
        expect(drawn('A#3-4.5031', 0)).toBe('A#3-5');
        expect(drawn('A#3-4.5031', 2)).toBe('A#3-4.5');
        expect(drawn('A#3-4.5031', 4)).toBe('A#3-4.5031');
    });

    it('cuts a chord it cannot read, there being numbers in it either way', () => {
        expect(drawn('0 6.125 11 what this is not')).toBe('0 6.13 11 what this is not');
    });
});

describe('an anchor already standing on the reference pitch is left off what is drawn', () => {
    it('drops it from a chord of whole numbers', () => {
        expect(drawn('4:5:6@261.625565Hz')).toBe('4:5:6');
    });

    it('drops it from a chord on a scale', () => {
        expect(drawn('19(0 6 11)@261.625565Hz')).toBe('19(0 6 11)');
    });

    it('drops it from a note written as a ratio', () => {
        expect(drawn('5/4@440Hz', 2, A4)).toBe('5/4');
    });

    it('drops it from terms counted from that pitch, brackets and all', () => {
        expect(drawn('(0 400 700)@C4')).toBe('0 400 700');
        expect(drawn('(435)@C4')).toBe('435');
    });

    it('keeps an anchor standing anywhere else, cut to the decimals shown', () => {
        expect(drawn('4:5:6@261.625565Hz', 2, A4)).toBe('4:5:6@261.63Hz');
        expect(drawn('19(0 6 11)@261.625565Hz', 2, A4)).toBe('19(0 6 11)@261.63Hz');
    });

    it('asks the pitch the anchor stands for rather than how it is written', () => {
        expect(drawn('4:5:6@C4')).toBe('4:5:6');
        expect(drawn('4:5:6@261.625565Hz')).toBe('4:5:6');
    });

    it('drops the anchor before the numbers are cut, so a near miss keeps its anchor', () => {
        expect(drawn('4:5:6@261.6Hz')).toBe('4:5:6@261.6Hz');
    });

    it('drops it from a lone whole number too, that number being a step of the scale', () => {
        expect(drawn('1@261.625565Hz')).toBe('1');
    });

    it('draws a chord of whole numbers on a pitch of its own with no bracket it does not need', () => {
        expect(drawn('35:32:40:48@150@C2')).toBe('35:32:40:48@150@C2');
    });

    it('keeps every anchor where the page has no pitch to count from', () => {
        expect(drawn('4:5:6@261.625565Hz', 2, null)).toBe('4:5:6@261.63Hz');
    });

    it('drops one term\'s anchor and leaves another\'s, in one chord', () => {
        expect(drawn('4:5:6@261.625565Hz 5/4@440Hz')).toBe('4:5:6 5/4@440Hz');
    });
});

describe('a chord on a scale leads its steps with the divisions they are counted on', () => {
    it('reads back into the chord field as the chord it names', () => {
        expect(drawn('19(0 6 11)@C4')).toBe('19(0 6 11)');
        expect(parseChordInput('19(0 6 11)', C4).notes?.map((note) => note.cents)).toEqual(
            parseChordInput('19(0 6 11)@C4', C4).notes?.map((note) => note.cents),
        );
    });

    it('keeps the divisions where they are the ordinary twelve, a step reading as cents without them', () => {
        expect(drawn('12(0 4 7)@C4')).toBe('12(0 4 7)');
    });

    it('counts a step below the base note as the negative degree it was fitted on', () => {
        expect(drawn('12(-4)@C4')).toBe('12(-4)');
    });
});

describe('what is drawn is never what is kept, keyed, or compared', () => {
    it('tells two chords apart by their representations though they are drawn alike', () => {
        const one = '(0 435.126)@C4';
        const other = '(0 435.128)@C4';

        expect(drawn(one)).toBe(drawn(other));
        expect(sameChord(one, other)).toBe(false);
    });

    it('keeps a note representation in full while its display name is cut', () => {
        const note = parseChordInput('C4+4.5031', C4, { baseNote: 'C4' }).notes?.[0].written;

        expect(note?.representation).toBe('C4+4.5031');
        expect(drawn(note?.display ?? '')).toBe('C4+4.5');
        expect(drawn(note?.display ?? '', 0)).toBe('C4+5');
        expect(drawn(note?.display ?? '', 4)).toBe('C4+4.5031');
    });
});

describe('a chord stored with a lower-case note letter reaches the screen in capitals', () => {
    it('draws a stored chord with the letter raised, its anchor dropped on its own tab', () => {
        expect(drawn('4:5:6@c4')).toBe('4:5:6');
        expect(drawn('4:5:6@c4', 2, A4)).toBe('4:5:6@C4');
        expect(drawn('c4 e4 g4', 2, A4)).toBe('C4 E4 G4');
    });

    it('draws a stored chord and its capitalised spelling as one chord', () => {
        expect(sameChord('4:5:6@c4', '4:5:6@C4')).toBe(true);
    });
});
