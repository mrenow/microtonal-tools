import { render, screen } from '@testing-library/react';
import { useReducer, type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { parseChordInput } from '../lib/parseChordInput';
import { historyReducer, stamping, startingFrom } from '../store/history';
import { initialState } from '../store/reducer';
import { storeHolding } from '../store/statesUnderTest';
import { StoreContext } from '../store/useStore';
import { NoteVolumes } from './NoteVolumes';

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

    return {
        places: () =>
            screen.getAllByTestId(/^note-volume-\d+$/).map((slider) => slider.ariaLabel),
        hovered: () =>
            [...document.querySelectorAll('.note-volume__place')].map((place) =>
                place.getAttribute('title'),
            ),
    };
}

describe('the note volume sliders', () => {
    it('stand in the order the chord is typed, whatever pitch each note lands on', () => {
        const sliders = slidersFor('G4, C4, 5/4');

        expect(sliders.places()).toEqual([
            'Volume of note 1, G4',
            'Volume of note 2, C4',
            'Volume of note 3, 5/4',
        ]);
    });

    it('give each note its display name on hovering the number it stands under', () => {
        expect(slidersFor('G4, C4, 5/4').hovered()).toEqual(['G4', 'C4', '5/4']);
    });
});
