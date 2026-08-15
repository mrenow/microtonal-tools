import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ChordInTheStrip, HeldBySlots } from '../hooks/useChordsThatFit';
import { centsToHz } from '../lib/cents';
import { drawnChordOfRepresentation as drawnChordOfRepresentationAgainst } from '../lib/drawnChord';
import { parseChordInput as parseChordInputAgainst } from '../lib/parseChordInput';
import { MAJOR_TRIAD } from '../store/statesUnderTest';
import { StripEntry } from './StripEntry';
import type { FieldReading } from '../lib/parseChordInput';

/** What the note name A4 stands at while these tests read and write note names. */
const CONCERT_PITCH_HZ = 440;

const drawnChordOfRepresentation = (representation: string, referenceHz: number) =>
    drawnChordOfRepresentationAgainst(representation, referenceHz, CONCERT_PITCH_HZ);
const parseChordInput = (text: string, referenceHz: number | null, reading?: FieldReading) =>
    parseChordInputAgainst(text, referenceHz, CONCERT_PITCH_HZ, reading);


const C4 = 261.6255653005986;

const HELD_BY_NOTHING: HeldBySlots = {
    inTheField: false,
    soundedOnArrival: false,
    nowSounding: false,
};

/** An entry for a chord written out in full, as every entry but the chord field's own is. */
function entryFor(
    representation: string,
    { pinSlot = -1, held = HELD_BY_NOTHING, pinRefused = null }: Partial<ChordInTheStrip> = {},
): ChordInTheStrip {
    const chord = drawnChordOfRepresentation(representation, C4);
    if (!chord) throw new Error(`"${representation}" reads as a chord`);
    return {
        representation,
        chord,
        name: { kind: 'chord', written: representation },
        soundsAs: representation,
        frequencies: chord.frequencies,
        pinSlot,
        held,
        pinRefused,
    };
}

/** An entry for the chord in the field, which is named by its own notes and drawn from the field. */
function fieldEntry(
    chordText: string,
    { representation = null, pinSlot = -1, pinRefused = null }: Partial<ChordInTheStrip> = {},
): ChordInTheStrip {
    const notes = parseChordInput(chordText, C4, { baseNote: 'C4' }).notes ?? [];
    return {
        representation,
        chord: pinSlot >= 0 ? drawnChordOfRepresentation(representation ?? '', C4) : null,
        name: { kind: 'notes', notes: notes.map((note) => note.written) },
        soundsAs: 'your chord',
        frequencies: notes.map((note) => centsToHz(note.cents, C4)),
        pinSlot,
        held: { ...HELD_BY_NOTHING, inTheField: true },
        pinRefused,
    };
}

/** One entry of the strip, with what each of its controls was asked to do recorded. */
function showing(entry: ChordInTheStrip) {
    const pinned: string[] = [];
    const unpinned: string[] = [];
    const asked: string[] = [];

    render(
        <ul>
            <StripEntry
                entry={entry}
                drawn={(written) => written}
                onPlay={(chord) => asked.push(chord)}
                onPin={(chord) => pinned.push(chord)}
                onUnpin={(chord) => unpinned.push(chord)}
                onPutInField={() => {}}
            />
        </ul>,
    );

    return {
        pinned,
        unpinned,
        /** Every chord the player was asked for, which pinning never adds to. */
        asked,
        words: () => document.querySelector('.strip__notation') as HTMLElement,
        unpinControl: () => document.querySelector('.strip__unpin') as HTMLElement | null,
    };
}

describe('what a press on the unpin control would leave behind', () => {
    it('offers a × on a pinned chord no slot holds', () => {
        const entry = showing(entryFor(MAJOR_TRIAD, { pinSlot: 0 }));

        expect(entry.unpinControl()?.textContent).toBe('×');
        expect(entry.unpinControl()?.getAttribute('title')).toBe('Take 4:5:6@261.625565Hz off the plot');
    });

    it('takes that chord off the plot when it is pressed', () => {
        const entry = showing(entryFor(MAJOR_TRIAD, { pinSlot: 0 }));
        entry.unpinControl()?.click();

        expect(entry.unpinned).toEqual([MAJOR_TRIAD]);
    });

    for (const [slot, held] of [
        ['the chord field', { ...HELD_BY_NOTHING, inTheField: true }],
        ['the chord the tab sounds', { ...HELD_BY_NOTHING, soundedOnArrival: true }],
        ['the chord now sounding', { ...HELD_BY_NOTHING, nowSounding: true }],
    ] as const) {
        it(`offers a minus and no × while ${slot} holds it too`, () => {
            const entry = showing(entryFor(MAJOR_TRIAD, { pinSlot: 0, held }));

            expect(entry.unpinControl()?.textContent).toBe('−');
            expect(entry.unpinControl()?.textContent).not.toBe('×');
            expect(entry.unpinControl()?.getAttribute('title')).toBe(
                'Take 4:5:6@261.625565Hz off its colour, leaving it in the strip',
            );
        });
    }

    it('offers no control at all while no pin holds the chord', () => {
        const entry = showing(entryFor(MAJOR_TRIAD));

        expect(entry.unpinControl()).toBe(null);
    });
});

describe('pressing what a chord is written as', () => {
    it('names the chord it would put on the plot', () => {
        showing(entryFor(MAJOR_TRIAD));

        expect(
            screen.queryByRole('button', { name: 'Pin 4:5:6@261.625565Hz to the plot' }),
        ).not.toBe(null);
    });

    it('hands that chord to the pin handler and to no other', () => {
        const entry = showing(entryFor(MAJOR_TRIAD));
        entry.words().click();

        expect(entry.pinned).toEqual([MAJOR_TRIAD]);
        expect(entry.unpinned).toEqual([]);
    });

    it('asks the player for nothing at all', () => {
        const entry = showing(entryFor(MAJOR_TRIAD));
        entry.words().click();

        expect(entry.asked).toEqual([]);
    });

    it('is no press at all on a chord a pin already names', () => {
        const entry = showing(entryFor(MAJOR_TRIAD, { pinSlot: 0 }));
        entry.words().click();

        expect(entry.words().tagName).toBe('SPAN');
        expect(entry.pinned).toEqual([]);
        expect(entry.unpinned).toEqual([]);
    });

    it('is plain text saying why while the plot holds every colour', () => {
        const entry = showing(entryFor(MAJOR_TRIAD, { pinRefused: 'plotFull' }));

        expect(entry.words().tagName).toBe('SPAN');
        expect(entry.words().getAttribute('title')).toBe(
            '4:5:6@261.625565Hz — the plot holds 6; take one off to add another',
        );
    });

    it('is plain text saying why while the chord has no written form', () => {
        const entry = showing(fieldEntry('0, 400, 700', { pinRefused: 'noWrittenForm' }));

        expect(entry.words().tagName).toBe('SPAN');
        expect(entry.words().getAttribute('title')).toBe(
            'C4 400@C4 700@C4 — this chord has no written form, so it cannot be put on the plot',
        );
    });
});

describe('an entry naming no notes', () => {
    it('is drawn as the rest, in the strip and in what the pin control offers', () => {
        showing(fieldEntry('', { representation: '' }));

        expect(document.querySelector('.strip__notation')?.textContent).toBe('rest');
        expect(screen.queryByRole('button', { name: 'Pin rest to the plot' })).not.toBe(null);
    });

    it('carries the rest symbol on its play control, which is pressable', () => {
        const entry = showing(fieldEntry('', { representation: '' }));
        const play = screen.getByRole('button', { name: 'Play rest' }) as HTMLButtonElement;

        expect(play.dataset.rest).toBe('true');
        expect(play.disabled).toBe(false);

        play.click();
        expect(entry.asked).toEqual(['your chord']);
    });

    it('offers a × on a pinned rest that only the pin holds', () => {
        const entry = showing(entryFor('', { pinSlot: 0 }));

        expect(entry.unpinControl()?.textContent).toBe('×');
        expect(entry.unpinControl()?.getAttribute('title')).toBe('Take rest off the plot');
    });

    it('offers a minus while the chord field holds the rest as well', () => {
        const entry = showing(fieldEntry('', { representation: '', pinSlot: 0 }));

        expect(entry.unpinControl()?.textContent).toBe('−');
    });
});

describe('the key at the left of an entry says why the chord is shown', () => {
    it('takes the pin colour while a pin holds it', () => {
        showing(entryFor(MAJOR_TRIAD, { pinSlot: 1 }));

        expect(document.querySelector('.strip__key--yours')).toBe(null);
        expect(document.querySelector('.strip__key--off-plot')).toBe(null);
    });

    it('takes the upright bar while the chord field holds it and no pin does', () => {
        showing(fieldEntry('0, 400, 700', { representation: '(0 400 700)@C4' }));

        expect(document.querySelector('.strip__key--yours')).not.toBe(null);
    });

    it('takes the dashed key while no pin and no field holds it', () => {
        showing(entryFor(MAJOR_TRIAD, { held: { ...HELD_BY_NOTHING, soundedOnArrival: true } }));

        expect(document.querySelector('.strip__key--off-plot')).not.toBe(null);
    });
});
