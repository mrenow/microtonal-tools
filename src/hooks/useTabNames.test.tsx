import { render } from '@testing-library/react';
import { useReducer, type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { historyReducer, stamping, startingFrom } from '../store/history';
import { initialState } from '../store/reducer';
import { activeTabOf } from '../store/reducer';
import type { Action } from '../store/rememberedState';
import { apply } from '../store/statesUnderTest';
import { StoreContext } from '../store/useStore';
import { useTabNames } from './useTabNames';

/** What the strip calls the tab in front, on a page set up by these actions. */
function nameInFront(...actions: Action[]): string {
    let read = '';

    function Reader() {
        const names = useTabNames();
        const { state } = { state: apply(initialState(), ...actions) };
        read = names[activeTabOf(state).id] ?? names[Object.keys(names)[0]];
        return null;
    }

    function Page({ children }: { children: ReactNode }) {
        const [history, stamp] = useReducer(historyReducer, undefined, () =>
            startingFrom(apply(initialState(), ...actions)),
        );
        const state = history.page;
        const dispatch = stamping(stamp);
        return <StoreContext.Provider value={{ state, dispatch, changesEitherSide: { behind: history.behind.length > 0, ahead: history.ahead.length > 0 } }}>{children}</StoreContext.Provider>;
    }

    render(
        <Page>
            <Reader />
        </Page>,
    );
    return read;
}

describe('what a tab is called', () => {
    it('spans the lowest note of its chord to the highest', () => {
        expect(nameInFront({ type: 'setChordText', chordText: '0, 386, 702' })).toBe('C4-G4');
    });

    it('names a chord of one note once', () => {
        expect(nameInFront({ type: 'setChordText', chordText: '0' })).toBe('C4');
    });

    it('keeps the name the reader gave it, whatever its chord becomes', () => {
        expect(
            nameInFront(
                { type: 'setChordText', chordText: '0, 386, 702' },
                { type: 'setTabName', name: 'the turn' },
                { type: 'setChordText', chordText: '0, 700' },
            ),
        ).toBe('the turn');
    });

    it('hands a tab back to its chord once its name is taken away', () => {
        expect(
            nameInFront(
                { type: 'setTabName', name: 'the turn' },
                { type: 'setTabName', name: null },
                { type: 'setChordText', chordText: '0, 700' },
            ),
        ).toBe('C4-G4');
    });

    it('follows the pitch the chord is written against', () => {
        expect(
            nameInFront(
                { type: 'setChordText', chordText: '0, 386, 702' },
                { type: 'setReferenceText', referenceText: 'A4' },
            ),
        ).toMatch(/^A4/);
    });

    it('takes the lowest note first, whichever order the notes were typed in', () => {
        expect(nameInFront({ type: 'setChordText', chordText: '700, 0' })).toBe('C4-G4');
    });

    it('says a tab holds no chord while its field will not read', () => {
        expect(nameInFront({ type: 'setChordText', chordText: 'not a chord' })).toBe('no chord');
    });
});
