import { fireEvent, render, screen } from '@testing-library/react';
import { useReducer } from 'react';
import { describe, expect, it } from 'vitest';
import { historyReducer, stamping, startingFrom } from '../store/history';
import { initialState } from '../store/reducer';
import type { Action } from '../store/rememberedState';
import { apply, storeHolding } from '../store/statesUnderTest';
import { StoreContext, useActiveTab } from '../store/useStore';
import { EnteredChordsMenu } from './EnteredChordsMenu';

/** A long chord and a chord of whole numbers, both entered against C4. */
const enteredAgainstC4: Action[] = [
    { type: 'setReferenceText', referenceText: 'C4' },
    { type: 'setChordText', chordText: '0, 435.126, 702.9999, 1137' },
    { type: 'setChordText', chordText: '4:5:6@261.625565Hz' },
];

/** The chord history of a tab those chords were entered in, opened for picking. */
function historyAfter(...changes: Action[]) {
    function Page() {
        const [history, stamp] = useReducer(historyReducer, undefined, () =>
            startingFrom(apply(initialState(), ...enteredAgainstC4, ...changes)),
        );
        return (
            <StoreContext.Provider value={storeHolding(history, stamping(stamp))}>
                <EnteredChordsMenu />
                <FieldsHeld />
            </StoreContext.Provider>
        );
    }

    render(<Page />);
    fireEvent.click(screen.getByTestId('entered-chords'));

    return {
        entries: () =>
            [...document.querySelectorAll('.entered-chords__entry')].map((entry) => ({
                drawn: entry.textContent,
                hovered: entry.getAttribute('title'),
            })),
        pick: (drawn: string) => {
            const entry = [...document.querySelectorAll('.entered-chords__entry')].find(
                (each) => each.textContent === drawn,
            );
            if (!entry) throw new Error(`no entry reads "${drawn}"`);
            fireEvent.click(entry);
        },
        fields: () => screen.getByTestId('fields-held').textContent,
        marked: () =>
            [...document.querySelectorAll('.entered-chords__entry')]
                .filter((entry) => entry.getAttribute('aria-current') === 'true')
                .map((entry) => entry.textContent),
    };
}

/** The chord and the pitch the tab's fields hold, so picking an entry can be read off the page. */
function FieldsHeld() {
    const tab = useActiveTab();
    return <span data-testid="fields-held">{`${tab.chordText} @${tab.referenceText}`}</span>;
}

describe('the chord history', () => {
    it('draws each entry as its display text, with its pitch beside it', () => {
        expect(historyAfter().entries()).toEqual([
            { drawn: '4:5:6@C4', hovered: '4:5:6@261.625565Hz @C4' },
            { drawn: '0 435.13 703 1137@C4', hovered: '0 435.126 702.9999 1137 @C4' },
            { drawn: '0 435 702 1137@C4', hovered: '0 435 702 1137 @C4' },
        ]);
    });

    it('draws more of each entry as the decimals shown are raised', () => {
        const history = historyAfter({ type: 'setDecimals', decimals: 6 });

        expect(history.entries()[1].drawn).toBe('0 435.126 702.9999 1137@C4');
    });

    it('draws less of each entry as the decimals shown are lowered', () => {
        const history = historyAfter({ type: 'setDecimals', decimals: 0 });

        expect(history.entries()[1].drawn).toBe('0 435 703 1137@C4');
    });

    it('puts the chord and the pitch back in the fields in full when an entry is picked', () => {
        const history = historyAfter();

        history.pick('0 435.13 703 1137@C4');

        expect(history.fields()).toBe('0 435.126 702.9999 1137 @C4');
    });
});

describe('the entry the fields are showing', () => {
    it('is marked when the fields hold exactly what was entered', () => {
        expect(historyAfter().marked()).toEqual(['4:5:6@C4']);
    });

    it('is marked when the base note is typed in lower case', () => {
        const history = historyAfter({ type: 'setReferenceText', referenceText: 'c4' });

        expect(history.marked()).toEqual(['4:5:6@C4']);
    });

    it('is marked when the chord is typed with commas and a small note letter', () => {
        const history = historyAfter(
            { type: 'setChordText', chordText: 'C4 E4 G4' },
            { type: 'setChordText', chordText: 'c4, e4, g4' },
        );

        expect(history.marked()).toEqual(['C4 E4 G4@C4']);
    });
});
