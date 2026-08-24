import { act, fireEvent, render, screen } from '@testing-library/react';
import { useReducer } from 'react';
import { describe, expect, it } from 'vitest';
import { historyReducer, stamping, startingFrom, type StoreAction } from '../store/history';
import { initialState } from '../store/reducer';
import type { Action, AppState } from '../store/rememberedState';
import { apply, storeHolding } from '../store/statesUnderTest';
import { StoreContext } from '../store/useStore';
import { TabFields } from './TabFields';

const C4 = 261.6255653005986;

/** The tab's own fields over a page of work, with the tabs they can be sent between afterwards. */
function fieldsOver(work: AppState, referenceHz: number | null = C4) {
    let dispatchTo: (action: StoreAction) => void = () => {};
    const bent: number[] = [];

    function Page() {
        const [history, stamp] = useReducer(historyReducer, undefined, () => startingFrom(work));
        dispatchTo = stamping(stamp);
        return (
            <StoreContext.Provider value={storeHolding(history, dispatchTo)}>
                <TabFields referenceHz={referenceHz} onBend={(bendCents) => bent.push(bendCents)} />
            </StoreContext.Provider>
        );
    }

    render(<Page />);

    return {
        basePitch: () => screen.getByTestId('reference-pitch') as HTMLInputElement,
        reading: () => screen.queryByTestId('reference-reading'),
        beats: () => screen.getByTestId('beats') as HTMLInputElement,
        bendSlider: () => screen.getByTestId('bend') as HTMLInputElement,
        bendField: () => screen.getByTestId('bend-cents') as HTMLInputElement,
        ending: () => screen.getByTestId('ending') as HTMLSelectElement,
        bentTo: () => bent,
        act: (action: Action) => act(() => dispatchTo(action)),
    };
}

describe('the note the chord counts its cents from', () => {
    it('shows the pitch its entry reads as, beside what the field is called', () => {
        const fields = fieldsOver(initialState());

        expect(fields.basePitch().value).toBe('C4');
        expect(fields.reading()?.textContent).toBe('261.63 Hz');
    });

    it('says nothing of a pitch while the entry reads as none', () => {
        const fields = fieldsOver(initialState(), null);

        expect(fields.reading()).toBe(null);
    });
});

describe('how many beats the chord lasts', () => {
    it('keeps a fraction as the fraction it was typed as', () => {
        const fields = fieldsOver(initialState());

        fireEvent.change(fields.beats(), { target: { value: '3/2' } });
        fireEvent.blur(fields.beats());

        expect(fields.beats().value).toBe('3/2');
    });

    it('puts back the value it held for what is no count of beats', () => {
        const fields = fieldsOver(initialState());
        const held = fields.beats().value;

        fireEvent.change(fields.beats(), { target: { value: 'soon' } });
        fireEvent.blur(fields.beats());

        expect(fields.beats().value).toBe(held);
    });
});

describe('the bend on the chord card', () => {
    const bentTo = (cents: number): Action => ({ type: 'setBendCents', bendCents: cents });

    it('offers a slider from ten cents down to ten up, in tenths', () => {
        const fields = fieldsOver(initialState());

        expect(fields.bendSlider().min).toBe('-10');
        expect(fields.bendSlider().max).toBe('10');
        expect(fields.bendSlider().step).toBe('0.1');
    });

    it('shows the same value in the slider and the field beside it', () => {
        const fields = fieldsOver(initialState());
        fields.act(bentTo(-3.5));

        expect(fields.bendSlider().value).toBe('-3.5');
        expect(fields.bendField().value).toBe('-3.5');
    });

    it('keeps the number after the slider, so the number stands to its right', () => {
        const fields = fieldsOver(initialState());

        expect(fields.bendSlider().compareDocumentPosition(fields.bendField())).toBe(
            Node.DOCUMENT_POSITION_FOLLOWING,
        );
    });

    it('keeps a number the field will take, and moves the sound with it', () => {
        const fields = fieldsOver(initialState());

        fireEvent.change(fields.bendField(), { target: { value: '-3.5' } });
        fireEvent.blur(fields.bendField());

        expect(fields.bendSlider().value).toBe('-3.5');
        expect(fields.bentTo()).toEqual([-3.5]);
    });

    it.each(['-11', '10.5', 'abc'])('puts back the value it held for %s', (typed) => {
        const fields = fieldsOver(initialState());
        fields.act(bentTo(7));

        fireEvent.change(fields.bendField(), { target: { value: typed } });
        fireEvent.blur(fields.bendField());

        expect(fields.bendField().value).toBe('7');
        expect(fields.bentTo()).toEqual([]);
    });
});

describe('how this tab\'s chord ends when another chord follows it', () => {
    it('stands under the beats, offering three endings and opening on gliding out', () => {
        const fields = fieldsOver(initialState());

        expect(fields.ending().value).toBe('glide out');
        expect([...fields.ending().options].map((entry) => entry.textContent)).toEqual([
            'Glide out',
            'Stop',
            'Staccato',
        ]);
    });

    it('is set to staccato from the card and keeps it', () => {
        const fields = fieldsOver(initialState());
        fireEvent.change(fields.ending(), { target: { value: 'staccato' } });

        expect(fields.ending().value).toBe('staccato');
    });

    it('is set to stopping and back again from the card', () => {
        const fields = fieldsOver(initialState());
        fireEvent.change(fields.ending(), { target: { value: 'stop' } });
        expect(fields.ending().value).toBe('stop');

        fireEvent.change(fields.ending(), { target: { value: 'glide out' } });
        expect(fields.ending().value).toBe('glide out');
    });

    it('shows what the tab in front says, tab by tab', () => {
        const two = apply(initialState(), { type: 'addTab' }, { type: 'takeOpenedFocus' });
        const fields = fieldsOver(apply(two, { type: 'setEnding', ending: 'staccato' }));
        expect(fields.ending().value).toBe('staccato');

        fields.act({ type: 'selectTab', id: two.tabs[0].id });
        expect(fields.ending().value).toBe('glide out');
    });
});
