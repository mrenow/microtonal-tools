import { describe, expect, it } from 'vitest';
import { centsToHz, ratioToCents } from './cents';
import { parseChordInput as parseChordInputAgainst } from './parseChordInput';
import type { FieldReading } from './parseChordInput';

/** What the note name A4 stands at while these tests read and write note names. */
const CONCERT_PITCH_HZ = 440;

const parseChordInput = (text: string, referenceHz: number | null, reading?: FieldReading) =>
    parseChordInputAgainst(text, referenceHz, CONCERT_PITCH_HZ, reading);


const C4 = 261.6255653005986;

const notesOf = (text: string, referenceHz: number | null = C4) =>
    parseChordInput(text, referenceHz).notes?.map((note) => note.cents) ?? null;

const errorOf = (text: string, referenceHz: number | null = C4) =>
    parseChordInput(text, referenceHz).error;

describe('cent values', () => {
    it('accepts commas, spaces, signs and decimals', () => {
        expect(notesOf('-50 386.3, 702')).toEqual([-50, 386.3, 702]);
    });

    it('collapses two terms at the same pitch onto one note', () => {
        expect(notesOf('0, 702, 702')).toEqual([0, 702]);
    });

    it('keeps the notes in the order the terms are written', () => {
        expect(notesOf('1200, 100, 500')).toEqual([1200, 100, 500]);
    });

    it('names the term it could not read', () => {
        expect(notesOf('100, abc')).toBeNull();
        expect(errorOf('100, abc')).toContain('abc');
    });

    it('reads cent values without any reference pitch', () => {
        expect(notesOf('0, 700', null)).toEqual([0, 700]);
    });
});

describe('the order a chord\'s notes come back in', () => {
    const writtenOf = (text: string) =>
        parseChordInput(text, C4, { baseNote: 'C4' }).notes?.map((note) => note.written.representation);

    it('is the order the terms are written, whatever pitch each lands on', () => {
        expect(notesOf('700, 0, 400')).toEqual([700, 0, 400]);
        expect(writtenOf('G4, C4, E4')).toEqual(['G4', 'C4', 'E4']);
    });

    it('gives a term landing on an earlier term\'s pitch no place and no name of its own', () => {
        expect(notesOf('700, 0, 700')).toEqual([700, 0]);
        expect(writtenOf('G4, C4, 700')).toEqual(['G4', 'C4']);
    });

    it('names each note from the term that placed it rather than from where it landed', () => {
        expect(writtenOf('C4, 5/4, 700')).toEqual(['C4', '5/4@C4', '700@C4']);
    });
});

describe('an empty chord field', () => {
    it('is a rest, holding no notes and reporting no problem', () => {
        expect(parseChordInput('', C4)).toEqual({ notes: null, error: null, rest: true });
    });

    it('is a rest whether it holds spaces, commas, or both', () => {
        expect(parseChordInput('   ', C4).rest).toBe(true);
        expect(parseChordInput(',,', C4).rest).toBe(true);
        expect(parseChordInput(' , , ', C4).rest).toBe(true);
    });

    it('is a rest with no reference pitch to read the field against', () => {
        expect(parseChordInput('  ', null).rest).toBe(true);
    });

    it('is not a rest when the field holds a term that will not read', () => {
        expect(parseChordInput('bananas', C4).rest).toBe(false);
        expect(errorOf('bananas')).toContain('bananas');
    });

    it('is not a rest when a bracketed group holds nothing', () => {
        expect(parseChordInput('()', C4).rest).toBe(false);
        expect(errorOf('()')).toContain('holds no notes');
    });

    it('is not a rest when a chord reads', () => {
        expect(parseChordInput('0, 700', C4).rest).toBe(false);
    });
});

describe('note names', () => {
    it('reads a note name as its distance from the reference pitch', () => {
        expect(notesOf('C4, E4, G4')?.map(Math.round)).toEqual([0, 400, 700]);
    });

    it('reads the quarter-tone accidentals', () => {
        const [half] = notesOf('Gz3') ?? [];
        const [plain] = notesOf('G3') ?? [];
        expect(half - plain).toBeCloseTo(50, 6);

        const [threeHalvesUp] = notesOf('G#z3') ?? [];
        expect(threeHalvesUp - plain).toBeCloseTo(150, 6);

        const [threeHalvesDown] = notesOf('Gdb3') ?? [];
        expect(threeHalvesDown - plain).toBeCloseTo(-150, 6);
    });

    it('reads a name below the reference pitch as a negative distance', () => {
        expect(notesOf('C3')?.[0]).toBeCloseTo(-1200, 6);
    });

    it('holds a name against another reference pitch', () => {
        expect(notesOf('A4', 440)?.[0]).toBeCloseTo(0, 6);
        expect(notesOf('A5', 440)?.[0]).toBeCloseTo(1200, 6);
    });

    it('mixes names with cent values', () => {
        expect(notesOf('C4, 700')?.map(Math.round)).toEqual([0, 700]);
    });

    it('asks for a reference pitch a name cannot be placed without', () => {
        expect(errorOf('C4', null)).toContain('reference pitch');
    });
});

describe('a note name carrying no octave', () => {
    it('takes the first note of that name above the note before it', () => {
        // C4 is the reference pitch, so its own name sits at 0 and F♯ lands half an octave up.
        expect(notesOf('C, F#')?.map(Math.round)).toEqual([0, 600]);
    });

    it('sits on the reference pitch itself when it comes first', () => {
        expect(notesOf('C')?.[0]).toBeCloseTo(0, 9);
        expect(notesOf('A', 440)?.[0]).toBeCloseTo(0, 9);
    });

    it('climbs an octave rather than standing still on a name repeated', () => {
        expect(notesOf('C, C, C')?.map(Math.round)).toEqual([0, 1200, 2400]);
    });

    it('climbs past the note before it whenever that note is higher', () => {
        // E is below G within an octave, so E has to rise into the next one.
        expect(notesOf('C, G, E')?.map(Math.round)).toEqual([0, 700, 1600]);
    });

    it('reads the accidentals a named octave reads', () => {
        expect(notesOf('C, Gz')?.map(Math.round)).toEqual([0, 750]);
        expect(notesOf('C, G#z')?.map(Math.round)).toEqual([0, 850]);
        expect(notesOf('C, Gdb')?.map(Math.round)).toEqual([0, 550]);
        expect(notesOf('C, Bb')?.map(Math.round)).toEqual([0, 1000]);
    });

    it('rises from a note given in any other notation', () => {
        expect(notesOf('700, C')?.map(Math.round)).toEqual([700, 1200]);
        expect(notesOf('4:5:6, C')?.map(Math.round)).toEqual([0, 386, 702, 1200]);
    });

    it('asks for a reference pitch it cannot be placed without', () => {
        expect(errorOf('C, F#', null)).toContain('reference pitch');
    });
});

describe('a step from the note before it', () => {
    it('steps up by a value behind a plus', () => {
        expect(notesOf('100, +50')).toEqual([100, 150]);
        expect(notesOf('100, +50, +50')).toEqual([100, 150, 200]);
    });

    it('steps down when the value behind the plus is negative', () => {
        expect(notesOf('100, +-30')).toEqual([100, 70]);
    });

    it('reads a plain negative value as the pitch it names rather than a step down', () => {
        expect(notesOf('100, -30')).toEqual([100, -30]);
        expect(notesOf('-50 386.3, 702')).toEqual([-50, 386.3, 702]);
    });

    it('steps by a frequency measured from the frequency of the note before it', () => {
        const [lowest, next] = notesOf('0, +34.23Hz', 100) ?? [];
        expect(lowest).toBe(0);
        expect(next).toBeCloseTo(ratioToCents(134.23 / 100), 9);

        const [, down] = notesOf('0, +-34.23Hz', 100) ?? [];
        expect(down).toBeCloseTo(ratioToCents(65.77 / 100), 9);
    });

    it('measures the first term from the reference pitch, there being no note before it', () => {
        expect(notesOf('+34.23, 700')).toEqual([34.23, 700]);
        expect(notesOf('+100Hz', 100)?.[0]).toBeCloseTo(ratioToCents(2), 9);
    });

    it('measures from the highest note of a ratio chord before it', () => {
        const notes = notesOf('4:5:6, +100') ?? [];
        expect(notes).toHaveLength(4);
        expect(notes[3]).toBeCloseTo(ratioToCents(1.5) + 100, 9);
    });

    it('places a ratio chord on a pitch stepped from the note before it', () => {
        expect(notesOf('0, 4:5:6@+1200')?.map(Math.round)).toEqual([0, 1200, 1586, 1902]);
    });

    it('turns down a step that lands below any pitch', () => {
        expect(notesOf('0, +-500Hz', 100)).toBeNull();
    });

    it('leaves an unsigned value as the pitch it names', () => {
        expect(notesOf('100, 50')).toEqual([100, 50]);
    });
});

describe('a group carrying a scale of its own', () => {
    const step19 = 1200 / 19;

    it('reads plain numbers as steps of the scale the group names', () => {
        const notes = notesOf('19(0, 4, 9)@C4') ?? [];
        expect(notes[0]).toBeCloseTo(0, 9);
        expect(notes[1]).toBeCloseTo(4 * step19, 9);
        expect(notes[2]).toBeCloseTo(9 * step19, 9);
    });

    it('counts the steps from the pitch after the at sign', () => {
        const g3 = notesOf('G3')?.[0] ?? 0;
        expect(notesOf('19(0, 4)@G3')?.[0]).toBeCloseTo(g3, 9);
        expect(notesOf('19(0, 4)@G3')?.[1]).toBeCloseTo(g3 + 4 * step19, 9);
    });

    it('counts from the reference pitch when the group names no pitch', () => {
        expect(notesOf('19(0, 19)')?.[1]).toBeCloseTo(1200, 9);
    });

    it('reads cent values as the same thing written out', () => {
        expect(notesOf('1200(100, 150, 500)@C4')).toEqual(notesOf('100, 150, 500'));
        expect(notesOf('1200(0, 700)')).toEqual(notesOf('0, 700'));
    });

    it('carries steps past the octave', () => {
        expect(notesOf('19(20)@C4')?.[0]).toBeCloseTo(1200 + step19, 9);
    });

    it('steps from the note before it in the scale of the group', () => {
        const notes = notesOf('19(0, 4, +13)@C4') ?? [];
        expect(notes[2]).toBeCloseTo((4 + 13) * step19, 9);
    });

    it('measures the first step of a group from the pitch the group counts from', () => {
        expect(notesOf('19(+4)@C4')?.[0]).toBeCloseTo(4 * step19, 9);
    });

    it('leaves notes, frequencies and ratios alone inside a group', () => {
        const inside = notesOf('19(0, G3, 440Hz)@C4') ?? [];
        expect(inside).toContain(notesOf('G3')?.[0]);
        expect(inside).toContain(notesOf('440Hz')?.[0]);
    });

    it('reads a step in hertz inside a group as hertz', () => {
        // The group counts from the reference pitch, so its first step sounds at 1000 Hz.
        const [next, lowest] = notesOf('19(0, +-300hz)', 1000) ?? [];
        expect(next).toBe(0);
        expect(lowest).toBeCloseTo(ratioToCents(700 / 1000), 9);
    });

    it('reads the whole example, one term of each kind', () => {
        expect(notesOf('19(0, 4, 9, +13, G3, +-30hz, 20)@C4')).toHaveLength(7);
    });

    it('hangs an offset on a pitch in the steps of the group', () => {
        expect(notesOf('19(C4+1)@C4')?.[0]).toBeCloseTo(step19, 9);
        expect(notesOf('19(0+2)@C4')?.[0]).toBeCloseTo(2 * step19, 9);
    });

    it('sits a ratio chord on the pitch the group counts from', () => {
        const notes = notesOf('19(4:5:6)@G3') ?? [];
        expect(notes[0]).toBeCloseTo(notesOf('G3')?.[0] ?? 0, 9);
    });

    it('mixes a group with terms outside it', () => {
        expect(notesOf('0, 19(4, 9)@C4, 1200')).toHaveLength(4);
    });

    it('goes back to cent values after the group closes', () => {
        const notes = notesOf('19(4)@C4, 700') ?? [];
        expect(notes).toContain(700);
    });

    it('measures a step after a group from the last note of the group', () => {
        const notes = notesOf('19(0, 4)@C4, +100') ?? [];
        expect(notes[2]).toBeCloseTo(4 * step19 + 100, 9);
    });

    it('reads a group inside a group, each on its own scale', () => {
        const notes = notesOf('19(0, 12(3)@C4)@C4') ?? [];
        expect(notes).toContain(0);
        expect(notes[1]).toBeCloseTo(300, 9);
    });

    it('turns down a scale of no divisions', () => {
        expect(notesOf('0(1)@C4')).toBeNull();
    });

    it('turns down a group holding nothing', () => {
        expect(notesOf('19()@C4')).toBeNull();
    });

    it('turns down brackets that do not match', () => {
        expect(errorOf('19(0, 4@C4')).toContain('never closes');
        expect(errorOf('0, 4)')).toContain('closes before');
    });
});

describe('a pitch tweaked by an offset on its end', () => {
    it('moves a named note by an offset in cents', () => {
        const [plain] = notesOf('G#z3') ?? [];
        expect(notesOf('G#z3+40')?.[0]).toBeCloseTo(plain + 40, 9);
        expect(notesOf('G#z3-40')?.[0]).toBeCloseTo(plain - 40, 9);
    });

    it('moves a named note by an offset in hertz', () => {
        // F♭ is E, whose first note above C4 is E4.
        const [plain] = notesOf('Fb') ?? [];
        const plainHz = 329.6275569128699;
        expect(notesOf('Fb')?.[0]).toBeCloseTo(ratioToCents(plainHz / C4), 6);
        expect(notesOf('Fb-3.0hz')?.[0]).toBeCloseTo(ratioToCents((plainHz - 3) / C4), 6);
        expect(notesOf('Fb-3.0hz')?.[0]).toBeLessThan(plain);
    });

    it('takes an octave with the name it is written on', () => {
        expect(notesOf('C4+40')?.[0]).toBeCloseTo(40, 9);
        expect(notesOf('C4-40')?.[0]).toBeCloseTo(-40, 9);
    });

    it('reads a number parted from the name by a sign as an offset, not an octave', () => {
        // The C above the reference pitch is the reference pitch itself, so the offset stands alone.
        expect(notesOf('C-10')?.[0]).toBeCloseTo(-10, 9);
        expect(notesOf('Dz-10')?.[0]).toBeCloseTo(notesOf('Dz')![0] - 10, 9);
    });

    it('tweaks a pitch given in any other notation', () => {
        expect(notesOf('440Hz+1200', 440)?.[0]).toBeCloseTo(1200, 9);
        expect(notesOf('100+40')?.[0]).toBeCloseTo(140, 9);
        expect(notesOf('3/2-1.955')?.[0]).toBeCloseTo(700, 3);
    });

    it('reads a pitch carrying several offsets one after another', () => {
        expect(notesOf('C4+40-15')?.[0]).toBeCloseTo(25, 9);
    });

    it('tweaks each note of a ratio chord through the pitch it sits on', () => {
        const notes = notesOf('4:5:6@C4+40') ?? [];
        expect(notes[0]).toBeCloseTo(40, 9);
        expect(notes[2]).toBeCloseTo(40 + ratioToCents(1.5), 9);
    });

    it('holds the note the offset rises from for the term that follows', () => {
        expect(notesOf('C4+40, +100')?.map((cents) => Math.round(cents))).toEqual([40, 140]);
    });

    it('names a pitch it cannot read under the offset', () => {
        expect(errorOf('Q4+40')).toContain('Q4');
    });
});

describe('frequencies', () => {
    it('reads a frequency as its distance from the reference pitch', () => {
        expect(notesOf('261.6255653005986Hz')?.[0]).toBeCloseTo(0, 6);
        expect(notesOf('523.2511306011972Hz')?.[0]).toBeCloseTo(1200, 6);
    });

    it('reads the unit in either case', () => {
        expect(notesOf('440hz')).toEqual(notesOf('440Hz'));
    });
});

describe('ratios', () => {
    it('reads one interval written as a ratio of whole numbers', () => {
        expect(notesOf('1/1, 5/4, 3/2')?.[1]).toBeCloseTo(ratioToCents(1.25), 9);
        expect(notesOf('1/1, 5/4, 3/2')?.[2]).toBeCloseTo(ratioToCents(1.5), 9);
    });

    it('turns down a ratio with nothing to divide by', () => {
        expect(notesOf('5/0')).toBeNull();
    });

    it('places a fraction below one below the base note', () => {
        expect(notesOf('4/5')?.[0]).toBeCloseTo(ratioToCents(0.8), 9);
    });

    it('counts a fraction from the base note rather than from the note before it', () => {
        const notes = notesOf('G4, 5/4') ?? [];
        expect(notes).toHaveLength(2);
        expect(notes[0]).toBeCloseTo(notesOf('G4')?.[0] ?? 0, 9);
        expect(notes[1]).toBeCloseTo(ratioToCents(1.25), 9);
    });

    it('counts a fraction inside a group from the pitch the group counts from', () => {
        const g3 = notesOf('G3')?.[0] ?? 0;
        expect(notesOf('19(0, 5/4)@G3')?.[1]).toBeCloseTo(g3 + ratioToCents(1.25), 9);
    });
});

describe('a whole number carrying no colon is a step of the scale in force', () => {
    it('counts it from the pitch after an at sign, wherever that pitch is named', () => {
        expect(notesOf('400@C4')).toEqual([400]);
        expect(notesOf('C4+400')).toEqual([400]);
        expect(notesOf('(400)@C4')).toEqual([400]);
        expect(notesOf('1@700')).toEqual([701]);
        expect(notesOf('19@G4')?.[0]).toBeCloseTo((notesOf('G4')?.[0] ?? 0) + 19, 9);
    });

    it('counts it from the pitch around it where no pitch follows it', () => {
        expect(notesOf('500')).toEqual([500]);
        expect(notesOf('0')).toEqual([0]);
        expect(notesOf('19(4)@C4')?.[0]).toBeCloseTo((4 * 1200) / 19, 9);
    });

    it('counts it in the steps of the scale in force, as any other step is counted', () => {
        expect(notesOf('19(4@0)')?.[0]).toBeCloseTo((4 * 1200) / 19, 9);
    });
});

describe('anchors compose, so a chain of them comes to the same pitch however it is grouped', () => {
    it('adds up along the chain', () => {
        expect(notesOf('150@100@C4')).toEqual([250]);
        expect(notesOf('(150@100)@C4')).toEqual([250]);
        expect(notesOf('150@(100@C4)')).toEqual([250]);
        expect(notesOf('150@100@50@C4')).toEqual([300]);
        expect(notesOf('(150@100)@50@C4')).toEqual([300]);
    });

    it('carries the request\'s own chord to the pitch its brackets used to say', () => {
        const bracketed = notesOf('66:64:81:121@((150)@C4)') ?? [];
        expect(notesOf('66:64:81:121@150@C4')).toEqual(bracketed);
        expect(bracketed[0]).toBeCloseTo(150, 9);
    });
});

describe('ratio chords', () => {
    it('reads a whole chord of whole numbers, its lowest note at the reference pitch', () => {
        const notes = notesOf('4:5:6') ?? [];
        expect(notes).toHaveLength(3);
        expect(notes[0]).toBe(0);
        expect(notes[1]).toBeCloseTo(ratioToCents(1.25), 9);
        expect(notes[2]).toBeCloseTo(ratioToCents(1.5), 9);
    });

    it('reads a chord of any length', () => {
        expect(notesOf('34:35:43:64')).toHaveLength(4);
    });

    it('gives the same notes for a chord written with doubled numbers', () => {
        expect(notesOf('8:10:12')).toEqual(notesOf('4:5:6'));
    });

    it('sits the chord on the pitch named after the at sign', () => {
        expect(notesOf('4:5:6@700')?.[0]).toBe(700);
        expect(notesOf('4:5:6@G4')?.[0]).toBeCloseTo(700, 0);
        expect(notesOf('4:5:6@523.2511306011972Hz')?.[0]).toBeCloseTo(1200, 6);
    });

    it('keeps the intervals of the chord wherever it sits', () => {
        const low = notesOf('4:5:6') ?? [];
        const high = notesOf('4:5:6@1200') ?? [];
        expect(high[1] - high[0]).toBeCloseTo(low[1] - low[0], 9);
        expect(high[2] - high[0]).toBeCloseTo(low[2] - low[0], 9);
    });

    it('mixes a ratio chord with other terms', () => {
        expect(notesOf('4:5:6, 2400')).toHaveLength(4);
    });

    it('turns down a chord built on zero', () => {
        expect(notesOf('0:5:6')).toBeNull();
    });

    it('asks for a reference pitch a chord on a named pitch cannot be placed without', () => {
        expect(errorOf('4:5:6@C4', null)).toContain('reference pitch');
        // Without a pitch to sit on it needs no reference.
        expect(notesOf('4:5:6', null)).toHaveLength(3);
    });
});

describe('offsets on the whole numbers of a ratio chord', () => {
    it('moves one note alone, from where its own whole number puts it', () => {
        const notes = notesOf('4:5+13.686:6') ?? [];
        expect(notes).toHaveLength(3);
        expect(notes[0]).toBe(0);
        expect(notes[1]).toBeCloseTo(400, 3);
        expect(notes[1]).toBeCloseTo(ratioToCents(1.25) + 13.686, 9);
        expect(notes[2]).toBeCloseTo(ratioToCents(1.5), 9);
    });

    it('leaves the pitch the chord sits on where the first whole number stands unoffset', () => {
        const notes = notesOf('11+10:16:24+30@300') ?? [];
        expect(notes).toHaveLength(3);
        expect(notes[0]).toBeCloseTo(310, 9);
        expect(notes[1]).toBeCloseTo(300 + ratioToCents(16 / 11), 9);
        expect(notes[2]).toBeCloseTo(300 + ratioToCents(24 / 11) + 30, 9);
    });

    it('takes an offset in hertz of the note it moves', () => {
        const notes = notesOf('4:5-2hz:6') ?? [];
        expect(notes[1]).toBeCloseTo(ratioToCents((C4 * 1.25 - 2) / C4), 9);
        expect(notes[1]).toBeCloseTo(375.6937, 3);
    });

    it('takes offsets one after another on one whole number', () => {
        expect(notesOf('11+10-3:16')?.[0]).toBeCloseTo(7, 9);
        expect(notesOf('11+10-3:16')?.[1]).toBeCloseTo(notesOf('11:16')?.[1] ?? 0, 9);
    });

    it('counts an offset in the steps of the group it sits in', () => {
        expect(notesOf('12(4:5:6+1)@C4')?.[2]).toBeCloseTo(ratioToCents(1.5) + 100, 9);
        expect(notesOf('19(4:5:6+1)@C4')?.[2]).toBeCloseTo(ratioToCents(1.5) + 1200 / 19, 9);
    });

    it('turns down an offset in hertz that would land below any pitch', () => {
        expect(notesOf('4:5-1000hz:6')).toBeNull();
        expect(errorOf('4:5-1000hz:6')).toContain('below any pitch');
    });

    it('still needs whole numbers above zero, offset or not', () => {
        expect(errorOf('0+10:5:6')).toContain('needs whole numbers above zero');
    });

    it('measures the term after the chord from its last note as that note sounds', () => {
        const notes = notesOf('4:5:6+30, +50') ?? [];
        expect(notes).toHaveLength(4);
        expect(notes[3]).toBeCloseTo(ratioToCents(1.5) + 30 + 50, 9);
    });

    it('collapses two whole numbers an offset brings to the same pitch onto one note', () => {
        expect(notesOf('4:6:8-1200')).toEqual([0, ratioToCents(1.5)]);
    });

    it('leaves a whole number carrying offsets and no colon a pitch of its own', () => {
        expect(notesOf('11+10')).toEqual([21]);
        expect(notesOf('11+10')).toEqual(notesOf('21'));
    });

    it('takes an offset on a whole number and one on the chord together', () => {
        const notes = notesOf('4:5+40:6@C4+40') ?? [];
        expect(notes[0]).toBeCloseTo(40, 9);
        expect(notes[1]).toBeCloseTo(40 + ratioToCents(1.25) + 40, 9);
    });
});

describe('colons that part no two whole numbers', () => {
    it('reads a colon leading a chord, closing it, or standing before its at sign', () => {
        expect(notesOf(':4:5:6')).toEqual(notesOf('4:5:6'));
        expect(notesOf('4:5:6:')).toEqual(notesOf('4:5:6'));
        expect(notesOf('4:5:6:@300')).toEqual(notesOf('4:5:6@300'));
        expect(notesOf(':11+10:16:24+30:@300')).toEqual(notesOf('11+10:16:24+30@300'));
    });

    it('reads doubled colons inside a chord as the one colon they part its numbers by', () => {
        expect(notesOf('4::5:::6')).toEqual(notesOf('4:5:6'));
    });

    it('tidies the colons of a chord inside a group', () => {
        expect(notesOf('19(:4:5:6:)@C4')).toEqual(notesOf('19(4:5:6)@C4'));
    });

    it('reads a whole number closed by a colon as the plain step it is', () => {
        expect(notesOf('11:')).toEqual([11]);
        expect(notesOf('500:')).toEqual([500]);
    });

    it('holds no chord in a term of colons alone, and names it back as it was typed', () => {
        expect(notesOf(':')).toBeNull();
        expect(errorOf(':')).toBe('":" is not a step, a note, a frequency, or a ratio');
        expect(errorOf('0, ::, 700')).toBe('"::" is not a step, a note, a frequency, or a ratio');
    });
});

describe('a term naming the pitch it counts from', () => {
    const step19 = 1200 / 19;

    it('reads whatever stands before the at sign as it would be read on its own', () => {
        expect(notesOf('5/4@440Hz')?.[0]).toBeCloseTo(ratioToCents(550 / C4), 6);
        expect(notesOf('+700@C4')?.[0]).toBeCloseTo(700, 9);
        expect(notesOf('G@C4')?.[0]).toBeCloseTo(notesOf('G4')?.[0] ?? 0, 9);
        expect(notesOf('(0 400 700)@C4')).toEqual([0, 400, 700]);
    });

    it('puts the divisions before the brackets and the pitch after them', () => {
        const g3 = notesOf('G3')?.[0] ?? 0;
        const notes = notesOf('19(0 6 11)@G3') ?? [];
        expect(notes[0]).toBeCloseTo(g3, 9);
        expect(notes[1]).toBeCloseTo(g3 + 6 * step19, 9);
        expect(notes[2]).toBeCloseTo(g3 + 11 * step19, 9);
    });

    it('sounds the terms-first spelling at the frequencies it names', () => {
        const notes = notesOf('19(0 6 11)@G3') ?? [];
        const hz = notes.map((cents) => C4 * 2 ** (cents / 1200));
        expect(hz[0]).toBeCloseTo(195.997718, 5);
        expect(hz[1]).toBeCloseTo(243.956907, 5);
        expect(hz[2]).toBeCloseTo(292.773348, 5);
    });

    it('anchors the relative terms only, leaving an absolute term where it is', () => {
        const notes = notesOf('(C4 400)@G3') ?? [];
        const g3 = notesOf('G3')?.[0] ?? 0;
        expect(notes).toContain(0);
        expect(notes.some((cents) => Math.abs(cents - (g3 + 400)) < 1e-9)).toBe(true);
    });

    it('reads a pitch that is itself counted from something, and keeps it relative', () => {
        expect(notesOf('5/4@(12(4))')?.[0]).toBeCloseTo(400 + ratioToCents(1.25), 9);
        expect(notesOf('5/4@(12(4)@C4)')?.[0]).toBeCloseTo(400 + ratioToCents(1.25), 9);

        // Only the one counting from the base note moves when that base note moves.
        const g3 = notesOf('G3')?.[0] ?? 0;
        expect(notesOf('5/4@(12(4))', 195.99771799087463)?.[0]).toBeCloseTo(
            400 + ratioToCents(1.25),
            9,
        );
        expect(notesOf('5/4@(12(4)@C4)', 195.99771799087463)?.[0]).toBeCloseTo(
            -g3 + 400 + ratioToCents(1.25),
            6,
        );
    });

    it('turns down the spelling that put the pitch before the terms, naming the new one', () => {
        expect(notesOf('19@G3(0 6 11)')).toBeNull();
        expect(errorOf('19@G3(0 6 11)')).toContain('19(0 6 11)@G3');
        expect(errorOf('@C4(100 150)')).toContain('(100 150)@C4');
    });

    it('leaves a chord of whole numbers before an at sign meaning what it means', () => {
        expect(notesOf('4:5:6@C4')?.[0]).toBeCloseTo(0, 9);
        expect(notesOf('4:5:6@150@C4')?.[0]).toBeCloseTo(150, 9);
        expect(notesOf('1@209.300452Hz')?.[0]).toBeCloseTo(
            ratioToCents(209.300452 / C4) + 1,
            9,
        );
    });

    it('hangs an offset written after the pitch on that pitch', () => {
        expect(notesOf('(0 400)@C4+40')).toEqual([40, 440]);
    });

    it('turns down a pitch naming more than one note, and terms holding none', () => {
        expect(errorOf('5/4@(0 400)')).toContain('names more than one note');
        expect(errorOf('()@C4')).toContain('holds no notes');
    });

    it('reads a group inside a group, each carrying a pitch of its own', () => {
        const notes = notesOf('(0 12(3)@G3)@C4') ?? [];
        const g3 = notesOf('G3')?.[0] ?? 0;
        expect(notes).toContain(0);
        expect(notes.some((cents) => Math.abs(cents - (g3 + 300)) < 1e-9)).toBe(true);
    });

    it("measures a term after an anchored group from the group's last note", () => {
        const notes = notesOf('(0 400)@C4, +100') ?? [];
        expect(notes[2]).toBeCloseTo(500, 9);
    });
});

describe('a bracketed expression standing where one pitch stands', () => {
    const step19 = 1200 / 19;
    const hzOf = (text: string, referenceHz = C4) =>
        (notesOf(text, referenceHz) ?? []).map((cents) => referenceHz * 2 ** (cents / 1200));

    it('anchors a group to a pitch that lives on another scale', () => {
        expect(notesOf('3(5)@(12(4))')?.[0]).toBeCloseTo(2400, 9);
        expect(hzOf('3(5)@(12(4))')[0]).toBeCloseTo(1046.50226, 5);
    });

    it('counts an offset hung on such a pitch in the steps around it', () => {
        expect(notesOf('3(5)@(12(4))+600')?.[0]).toBeCloseTo(3000, 9);
        expect(hzOf('3(5)@(12(4))+600')[0]).toBeCloseTo(1479.977689, 5);
    });

    it('hangs an offset on such a pitch standing as a term of its own', () => {
        expect(notesOf('(12(4)@C4)+40')?.[0]).toBeCloseTo(400 + 40, 6);
    });

    it('stands a group of several notes on such a pitch', () => {
        const notes = notesOf('19(0 6 11)@(12(4))') ?? [];
        expect(notes[0]).toBeCloseTo(400, 9);
        expect(notes[1]).toBeCloseTo(400 + 6 * step19, 9);
        expect(notes[2]).toBeCloseTo(400 + 11 * step19, 9);
    });

    it('sits a whole chord of whole numbers on such a pitch', () => {
        const notes = notesOf('4:5:6@(12(4))') ?? [];
        expect(notes[0]).toBeCloseTo(400, 9);
        expect(notes[1]).toBeCloseTo(400 + ratioToCents(1.25), 9);
        expect(notes[2]).toBeCloseTo(400 + ratioToCents(1.5), 9);
    });

    it('reads brackets around a pitch that needed none', () => {
        expect(notesOf('(0 6 11)@(C4)')).toEqual(notesOf('(0 6 11)@C4'));
    });

    it('reads a pitch anchored to a pitch of its own to any depth', () => {
        expect(notesOf('3(5)@(12(4)@(7(2)@C4))')?.[0]).toBeCloseTo(2400 + 2 * (1200 / 7), 6);
    });

    it('lets a relative anchor stand, naming a pitch that moves with the base note', () => {
        const g3 = 195.99771799087463;
        expect(hzOf('3(5)@(12(4))')[0]).toBeCloseTo(1046.50226, 5);
        expect(hzOf('3(5)@(12(4))', g3)[0]).toBeCloseTo(g3 * 2 ** 2, 5);

        expect(hzOf('3(5)@(12(4)@C4)')[0]).toBeCloseTo(1046.50226, 5);
        expect(hzOf('3(5)@(12(4)@C4)', g3)[0]).toBeCloseTo(1046.50226, 5);
    });

    it('counts two terms landing on the same pitch as the one note they are', () => {
        const notes = notesOf('19(0 6)@(12(4 4))') ?? [];
        expect(notes[0]).toBeCloseTo(400, 9);
        expect(notes[1]).toBeCloseTo(400 + 6 * step19, 9);
    });

    it('turns down a pitch naming more than one note', () => {
        expect(notesOf('19(0 6)@((0 400)@C4)')).toBeNull();
        expect(errorOf('19(0 6)@((0 400)@C4)')).toContain('names more than one note');
        expect(errorOf('4:5:6@((0 400)@C4)')).toContain('names more than one note');
    });

    it('names an unreadable term inside such a pitch by its own words', () => {
        expect(errorOf('3(5)@(12(x))')).toBe('"x" is not a step, a note, a frequency, or a ratio');
    });

    it('turns down two bracket runs with nothing between them', () => {
        expect(notesOf('(0 400)(3)')).toBeNull();
        expect(errorOf('(0 400)(3)')).toBe(
            '"(0 400)(3)" is not a step, a note, a frequency, or a ratio',
        );
    });
});

describe('every way a chord is turned down, word for word', () => {
    it('names a term that is none of the things a term may be', () => {
        expect(errorOf('bananas')).toBe('"bananas" is not a step, a note, a frequency, or a ratio');
    });

    it('names a term of colons alone by the colons that were typed', () => {
        expect(errorOf(':')).toBe('":" is not a step, a note, a frequency, or a ratio');
        expect(errorOf('0, ::, 700')).toBe(
            '"::" is not a step, a note, a frequency, or a ratio',
        );
    });

    it('names two bracket runs standing side by side the same way', () => {
        expect(errorOf('(0 400)(3)')).toBe(
            '"(0 400)(3)" is not a step, a note, a frequency, or a ratio',
        );
    });

    it('says a bracket opens and never closes', () => {
        expect(errorOf('19(0, 4@C4')).toBe('A bracket opens and never closes');
    });

    it('says a bracket closes before one opens', () => {
        expect(errorOf('0, 4)')).toBe('A bracket closes before one opens');
    });

    it('says a group divides the octave into nothing', () => {
        expect(errorOf('0(5)')).toBe('"0(5)" divides the octave into nothing');
    });

    it('says a group holds no notes', () => {
        expect(errorOf('()')).toBe('"()" holds no notes');
        expect(errorOf('()@C4')).toBe('"()" holds no notes');
    });

    it('says a chord of whole numbers needs whole numbers above zero', () => {
        expect(errorOf('0+10:5:6')).toBe('"0+10:5:6" needs whole numbers above zero');
    });

    it('names the anchor of a chord of whole numbers by what it is, as any other anchor is', () => {
        expect(errorOf('4:5:6@2:3')).toBe('"2:3" names more than one note');
        expect(errorOf('4:5:6@19@G3(0 6)')).toBe('"19@G3(0 6)" is now written "19(0 6)@G3"');
    });

    it('says a ratio of nothing is not an interval', () => {
        expect(errorOf('0/4')).toBe('"0/4" is not an interval');
        expect(errorOf('4/0')).toBe('"4/0" is not an interval');
    });

    it('says a frequency at or below zero is not a frequency', () => {
        expect(errorOf('0Hz')).toBe('"0Hz" is not a frequency');
    });

    it('says a pitch names more than one note', () => {
        expect(errorOf('5/4@(0 400)')).toBe('"(0 400)" names more than one note');
        expect(errorOf('4:5:6@((0 400)@C4)')).toBe('"((0 400)@C4)" names more than one note');
    });

    it('says a term needs a reference pitch that reads', () => {
        expect(errorOf('C4', null)).toBe('"C4" needs a reference pitch that reads');
        expect(errorOf('440Hz', null)).toBe('"440Hz" needs a reference pitch that reads');
        expect(errorOf('C', null)).toBe('"C" needs a reference pitch that reads');
        expect(errorOf('+10hz', null)).toBe('"+10hz" needs a reference pitch that reads');
    });

    it('says a term lands below any pitch', () => {
        expect(errorOf('C4-1000hz')).toBe('"C4-1000hz" lands below any pitch');
        expect(errorOf('+-1000hz')).toBe('"+-1000hz" lands below any pitch');
        expect(errorOf('4:5-1000hz:6')).toBe('"4:5-1000hz:6" lands below any pitch');
    });

    it('names back the terms-first spelling in full, for the spelling that put the pitch first', () => {
        expect(errorOf('19@G3(0 6 11)')).toBe(
            '"19@G3(0 6 11)" is now written "19(0 6 11)@G3"',
        );
        expect(errorOf('@C4(100 150)')).toBe(
            '"@C4(100 150)" is now written "(100 150)@C4"',
        );
    });
});

describe('reading a chord against the concert pitch the reader sets', () => {
    /** Where C4 sounds when A4 stands at 432 Hz. */
    const C4_AT_432 = 256.8687368405878;

    it('moves a chord of note names with the concert pitch', () => {
        const at = (concertPitchHz: number) =>
            parseChordInputAgainst('C4, E4, G4', C4_AT_432, concertPitchHz).notes?.map((note) =>
                centsToHz(note.cents, C4_AT_432),
            );

        expect(at(432)![0]).toBeCloseTo(C4_AT_432, 6);
        expect(at(440)![0]).toBeCloseTo(261.6255653, 6);
    });

    it('leaves a chord standing on a pitch written in hertz where it is', () => {
        const at = (concertPitchHz: number) =>
            parseChordInputAgainst('4:5:6@440Hz', C4_AT_432, concertPitchHz).notes?.map((note) =>
                centsToHz(note.cents, C4_AT_432),
            );

        expect(at(432)!.map((hz) => Math.round(hz))).toEqual([440, 550, 660]);
        expect(at(440)!.map((hz) => Math.round(hz))).toEqual([440, 550, 660]);
    });

    it('leaves the intervals of a chord of steps alone at every concert pitch', () => {
        for (const concertPitchHz of [415, 432, 440]) {
            const notes = parseChordInputAgainst('0, 386.3, 702', C4_AT_432, concertPitchHz).notes;
            expect(notes?.map((note) => note.cents)).toEqual([0, 386.3, 702]);
        }
    });

    it('climbs a name carrying no octave against the concert pitch in force', () => {
        const cents = parseChordInputAgainst('C4, E, G', C4_AT_432, 432).notes ?? [];
        expect(cents.map((note) => note.written.representation)).toEqual(['C4', 'E4', 'G4']);
        [0, 400, 700].forEach((expected, note) => {
            expect(cents[note].cents).toBeCloseTo(expected, 6);
        });
    });
});

describe('a note has to land on a pitch this app can work in', () => {
    /** Cents above C4 at which a note stands on the highest pitch this app can work in. */
    const HIGHEST_CENTS = ratioToCents(1e6 / C4);

    /** Cents above C4 at which a note stands on the lowest pitch this app can work in. */
    const LOWEST_CENTS = ratioToCents(1e-3 / C4);

    it('turns down the chord naming the note that lands outside, in the words the base note uses', () => {
        expect(notesOf('0, 999999999')).toBeNull();
        expect(errorOf('0, 999999999')).toBe('"999999999" lands outside any usable frequency');
    });

    it('turns down a cent value nobody would call absurd', () => {
        expect(errorOf('0, 30000')).toBe('"30000" lands outside any usable frequency');
    });

    it('turns down a number too large for any pitch to be worked out from', () => {
        expect(errorOf('0, 1e300')).toBe('"1e300" lands outside any usable frequency');
    });

    it('turns down a note pushed below any usable pitch', () => {
        expect(errorOf('0, -999999999')).toBe('"-999999999" lands outside any usable frequency');
    });

    it('turns down a note whose frequency stops being a number at all', () => {
        expect(errorOf('2000000+1Hz')).toBe('"2000000+1Hz" lands outside any usable frequency');
    });

    it('leaves a pitch far above hearing alone, hearing not being the rule', () => {
        expect(notesOf('0, 12000')).toEqual([0, 12000]);
        expect(centsToHz(12000, C4)).toBeCloseTo(267904.58, 2);
    });

    it('leaves a pitch far below hearing alone', () => {
        expect(notesOf('0, -21000')).toEqual([0, -21000]);
        expect(centsToHz(-21000, C4)).toBeCloseTo(0.0014114, 7);
    });

    it('reads both ends of the span and turns down a cent past either', () => {
        expect(notesOf(String(HIGHEST_CENTS))).not.toBeNull();
        expect(notesOf(String(LOWEST_CENTS))).not.toBeNull();
        expect(errorOf(String(HIGHEST_CENTS + 1))).toContain('outside any usable frequency');
        expect(errorOf(String(LOWEST_CENTS - 1))).toContain('outside any usable frequency');
    });

    it('judges a note where the bend leaves it', () => {
        const bent = (bendCents: number) =>
            parseChordInput(`0, ${HIGHEST_CENTS - 5}`, C4, { bendCents });

        expect(bent(0).error).toBe(null);
        expect(bent(10).error).toContain('lands outside any usable frequency');
    });

    it('holds a note read against no reference pitch to how far it stands from it', () => {
        expect(notesOf('35876', null)).toEqual([35876]);
        expect(notesOf('-35876', null)).toEqual([-35876]);
        expect(errorOf('35877', null)).toContain('outside any usable frequency');
        expect(errorOf('-35877', null)).toContain('outside any usable frequency');
    });

    it('hands back no note that is not a number, whatever is typed', () => {
        for (const text of ['0, 999999999', '0, 30000', '2000000+1Hz', '0, -999999999']) {
            const { notes } = parseChordInput(text, C4);
            for (const note of notes ?? []) {
                expect(Number.isFinite(note.cents)).toBe(true);
                expect(Number.isFinite(centsToHz(note.cents, C4))).toBe(true);
            }
        }
    });
});

describe('a note letter typed in lower case', () => {
    it('sounds exactly what its capital spelling sounds, whatever it is counted from', () => {
        for (const referenceHz of [C4, 55]) {
            expect(notesOf('c4 a#3 bb4 cz4', referenceHz)).toEqual(
                notesOf('C4 A#3 Bb4 Cz4', referenceHz)!.map((cents) => expect.closeTo(cents, 9)),
            );
            expect(notesOf('c e g', referenceHz)).toEqual(
                notesOf('C E G', referenceHz)!.map((cents) => expect.closeTo(cents, 9)),
            );
        }
    });

    it('sounds b1 at 61.735 Hz', () => {
        const cents = notesOf('b1')!;
        expect(centsToHz(cents[0], C4)).toBeCloseTo(61.7354, 4);
    });

    it('leaves an accidental written in capitals as no term at all', () => {
        expect(errorOf('CS4')).toBe('"CS4" is not a step, a note, a frequency, or a ratio');
        expect(errorOf('CB4')).toBe('"CB4" is not a step, a note, a frequency, or a ratio');
        expect(errorOf('C4 CZ4')).toBe('"CZ4" is not a step, a note, a frequency, or a ratio');
    });
});
