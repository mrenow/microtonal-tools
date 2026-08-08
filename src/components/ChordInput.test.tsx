import { act, render, screen } from '@testing-library/react';
import { useReducer } from 'react';
import { describe, expect, it } from 'vitest';
import { historyReducer, stamping, startingFrom, type StoreAction } from '../store/history';
import { initialState } from '../store/reducer';
import type { Action, AppState } from '../store/rememberedState';
import { apply, storeHolding } from '../store/statesUnderTest';
import { StoreContext } from '../store/useStore';
import { ChordInput } from './ChordInput';

const C4 = 261.6255653005986;

/** The chord card over a page of work, with the tabs it can be sent between afterwards. */
function cardOver(work: AppState) {
    let dispatchTo: (action: StoreAction) => void = () => {};

    function Page() {
        const [history, stamp] = useReducer(historyReducer, undefined, () => startingFrom(work));
        dispatchTo = stamping(stamp);
        return (
            <StoreContext.Provider value={storeHolding(history, dispatchTo)}>
                <ChordInput referenceHz={C4} sounding={false} stale={false} onPlay={() => {}} />
            </StoreContext.Provider>
        );
    }

    render(<Page />);

    return {
        field: () => screen.getByTestId('chord-input') as HTMLInputElement,
        act: (action: Action) => act(() => dispatchTo(action)),
    };
}

/** How much of the field's text is picked out, as the reader would see it highlighted. */
const selectedIn = (field: HTMLInputElement) =>
    field.value.slice(field.selectionStart ?? 0, field.selectionEnd ?? 0);

describe('the caret in the chord field', () => {
    it('takes the caret when a tab is opened, with the whole chord selected', () => {
        const card = cardOver(apply(initialState(), { type: 'setChordText', chordText: '0, 700' }));
        card.act({ type: 'addTab' });

        expect(card.field()).toBe(document.activeElement);
        expect(selectedIn(card.field())).toBe('0, 700');
    });

    it('leaves the caret alone on arriving at a tab already open', () => {
        const two = apply(initialState(), { type: 'addTab' }, { type: 'takeOpenedFocus' });
        const card = cardOver(two);
        card.act({ type: 'selectTab', id: two.tabs[0].id });

        expect(card.field()).not.toBe(document.activeElement);
    });

    it('leaves the caret alone on a page opening on a tab of its own', () => {
        const card = cardOver(initialState());
        expect(card.field()).not.toBe(document.activeElement);
    });
});

/** A page whose chord field has been emptied, so its grey text is what shows. */
const emptyChordField = (): AppState =>
    apply(initialState(), { type: 'setChordText', chordText: '' });

describe('the grey text of an empty chord field', () => {
    it('opens with the chord a first visit opens on', () => {
        const exampleChord = initialState().tabs[0].chordText;
        const card = cardOver(emptyChordField());

        expect(card.field().value).toBe('');
        expect(card.field().placeholder.startsWith(exampleChord)).toBe(true);
    });

    it('offers a note-name and a ratio way of writing a chord after it', () => {
        const card = cardOver(emptyChordField());

        expect(card.field().placeholder).toContain('C4, E4, G4');
        expect(card.field().placeholder).toContain('4:5:6');
    });
});
