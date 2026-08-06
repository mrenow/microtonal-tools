import { render } from '@testing-library/react';
import { useReducer, type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { initialState, reducer } from '../store/reducer';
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
        const [state, dispatch] = useReducer(reducer, undefined, () =>
            apply(initialState(), ...actions),
        );
        return <StoreContext.Provider value={{ state, dispatch }}>{children}</StoreContext.Provider>;
    }

    render(
        <Page>
            <Reader />
        </Page>,
    );
    return read;
}

describe('what a tab is called', () => {
    it('takes the name of the note its chord is built on', () => {
        expect(nameInFront({ type: 'setChordText', chordText: '0, 386, 702' })).toMatch(/^C4/);
    });

    it('follows the pitch the chord is written against', () => {
        expect(
            nameInFront(
                { type: 'setChordText', chordText: '0, 386, 702' },
                { type: 'setReferenceText', referenceText: 'A4' },
            ),
        ).toMatch(/^A4/);
    });

    it('takes the lowest note, whichever order the notes were typed in', () => {
        expect(nameInFront({ type: 'setChordText', chordText: '700, 0' })).toMatch(/^C4/);
    });

    it('says a tab holds no chord while its field will not read', () => {
        expect(nameInFront({ type: 'setChordText', chordText: 'not a chord' })).toBe('no chord');
    });
});
