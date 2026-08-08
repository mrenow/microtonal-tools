import { fireEvent, render, screen } from '@testing-library/react';
import { act, useReducer, type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { parseChordInput as parseChordInputAgainst } from '../lib/parseChordInput';
import { historyReducer, stamping, startingFrom } from '../store/history';
import { initialState } from '../store/reducer';
import { storeHolding } from '../store/statesUnderTest';
import { StoreContext } from '../store/useStore';
import { NoteVolumes } from './NoteVolumes';
import type { FieldReading } from '../lib/parseChordInput';

/** What the note name A4 stands at while these tests read and write note names. */
const CONCERT_PITCH_HZ = 440;

const parseChordInput = (text: string, referenceHz: number | null, reading?: FieldReading) =>
    parseChordInputAgainst(text, referenceHz, CONCERT_PITCH_HZ, reading);


const C4 = 261.6255653005986;

/** The note volume sliders for a chord typed as given, named the way the page names its notes. */
function slidersFor(chordText: string) {
    const noteNames = (parseChordInput(chordText, C4, { baseNote: 'C4' }).notes ?? []).map(
        (note) => note.written.display,
    );

    function Page({ children }: { children: ReactNode }) {
        const [history, stamp] = useReducer(historyReducer, undefined, () =>
            startingFrom(initialState()),
        );
        return (
            <StoreContext.Provider value={storeHolding(history, stamping(stamp))}>
                {children}
            </StoreContext.Provider>
        );
    }

    render(
        <Page>
            <NoteVolumes noteNames={noteNames} onVolumesChanged={() => {}} />
        </Page>,
    );

    const places = [...document.querySelectorAll('.note-volume__place')] as HTMLElement[];
    const slider = (place: number) =>
        screen.getByTestId(`note-volume-${place}`) as HTMLInputElement;

    return {
        labels: () =>
            screen.getAllByTestId(/^note-volume-\d+$/).map((one) => one.ariaLabel),
        titles: () => places.map((place) => place.getAttribute('title')),
        pointAt: (place: number) => fireEvent.pointerEnter(places[place - 1]),
        pointAway: (place: number) => fireEvent.pointerLeave(places[place - 1]),
        focus: (place: number) => act(() => slider(place).focus()),
        blur: (place: number) => act(() => slider(place).blur()),
        named: () => document.querySelector('.tooltip')?.textContent ?? null,
    };
}

describe('the note volume sliders', () => {
    it('stand in the order the chord is typed, whatever pitch each note lands on', () => {
        const sliders = slidersFor('G4, C4, 5/4');

        expect(sliders.labels()).toEqual([
            'Volume of note 1, G4',
            'Volume of note 2, C4',
            'Volume of note 3, 5/4',
        ]);
    });

    it('name a note on pointing at its number, with nothing waited for', () => {
        const sliders = slidersFor('G4, C4, 5/4');

        sliders.pointAt(2);

        expect(sliders.named()).toBe('C4');
    });

    it('give up the name as the pointer leaves the number', () => {
        const sliders = slidersFor('G4, C4, 5/4');

        sliders.pointAt(2);
        sliders.pointAway(2);

        expect(sliders.named()).toBeNull();
    });

    it('name a note on focusing its slider, and give the name up as it is left', () => {
        const sliders = slidersFor('G4, C4, 5/4');

        sliders.focus(3);
        expect(sliders.named()).toBe('5/4');

        sliders.blur(3);
        expect(sliders.named()).toBeNull();
    });

    it('leave the browser no tooltip of its own to draw a second later', () => {
        expect(slidersFor('G4, C4, 5/4').titles()).toEqual([null, null, null]);
    });
});
