import { fireEvent, render, screen } from '@testing-library/react';
import { useReducer, type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { historyReducer, stamping, startingFrom } from '../store/history';
import { initialState } from '../store/reducer';
import type { Action } from '../store/rememberedState';
import { apply, storeHolding } from '../store/statesUnderTest';
import { StoreContext } from '../store/useStore';
import { NearestChords } from './NearestChords';

/** The two checkboxes as they stand for a page put through the given changes. */
function checkboxesFor(...actions: Action[]) {
    function Page({ children }: { children: ReactNode }) {
        const [history, stamp] = useReducer(historyReducer, undefined, () =>
            startingFrom(apply(initialState(), ...actions)),
        );
        return (
            <StoreContext.Provider value={storeHolding(history, stamping(stamp))}>
                {children}
            </StoreContext.Provider>
        );
    }

    render(
        <Page>
            <NearestChords />
        </Page>,
    );
    return {
        semitone: screen.getByTestId('lists-the-nearest-semitone-chord') as HTMLInputElement,
        quarterTone: screen.getByTestId('lists-the-nearest-quarter-tone-chord') as HTMLInputElement,
    };
}

describe('the two chords the table may be headed by', () => {
    it('names each of them, one above the other', () => {
        checkboxesFor();

        expect(screen.getByText('Nearest semitone chord')).not.toBe(null);
        expect(screen.getByText('Nearest quarter-tone chord')).not.toBe(null);
    });

    it('asks for both until the reader says otherwise', () => {
        const { semitone, quarterTone } = checkboxesFor();

        expect(semitone.checked).toBe(true);
        expect(quarterTone.checked).toBe(true);
    });

    it('takes one chord off the table without touching the other', () => {
        const { semitone, quarterTone } = checkboxesFor();

        fireEvent.click(semitone);
        expect(semitone.checked).toBe(false);
        expect(quarterTone.checked).toBe(true);

        fireEvent.click(semitone);
        expect(semitone.checked).toBe(true);
    });

    it('shows what a project was opened asking for', () => {
        const { semitone, quarterTone } = checkboxesFor({
            type: 'setListsTheNearestQuarterToneChord',
            listsTheNearestQuarterToneChord: false,
        });

        expect(semitone.checked).toBe(true);
        expect(quarterTone.checked).toBe(false);
    });
});
