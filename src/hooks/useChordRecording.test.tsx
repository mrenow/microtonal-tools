import { act, render } from '@testing-library/react';
import { useReducer, type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { parseChordInput } from '../lib/parseChordInput';
import { parseReferencePitch } from '../lib/parseReferencePitch';
import { activeTabOf, initialState, reducer } from '../store/reducer';
import type { Action, AppState, RecordedChord } from '../store/rememberedState';
import { apply } from '../store/statesUnderTest';
import { StoreContext, useActiveTab } from '../store/useStore';
import { useChordRecording } from './useChordRecording';

/** A page that records each chord as the field settles on it. */
function recordingPage(...actions: Action[]) {
    let held: AppState = initialState();
    let dispatchTo: (action: Action) => void = () => {};

    function Recording() {
        const tab = useActiveTab();
        const referenceHz = parseReferencePitch(tab.referenceText).hz;
        useChordRecording(parseChordInput(tab.chordText, referenceHz).notes);
        return null;
    }

    function Page({ children }: { children: ReactNode }) {
        const [state, dispatch] = useReducer(reducer, undefined, () =>
            apply(initialState(), ...actions),
        );
        held = state;
        dispatchTo = dispatch;
        return <StoreContext.Provider value={{ state, dispatch }}>{children}</StoreContext.Provider>;
    }

    render(
        <Page>
            <Recording />
        </Page>,
    );
    return {
        type: (action: Action) => act(() => dispatchTo(action)),
        recorded: (): RecordedChord[] => activeTabOf(held).enteredChords,
    };
}

describe('recording a chord as it is entered', () => {
    it('records the chord in the field, with the pitch it was written against', () => {
        const page = recordingPage({ type: 'setChordText', chordText: '0, 386, 702' });

        expect(page.recorded()).toEqual([{ chordText: '0 386 702', referenceText: 'C4' }]);
    });

    it('writes a chord the one way every chord is kept', () => {
        const page = recordingPage({ type: 'setChordText', chordText: '0,   386 ,702' });

        expect(page.recorded()[0].chordText).toBe('0 386 702');
    });

    it('records nothing for a chord that will not read', () => {
        const page = recordingPage({ type: 'setChordText', chordText: 'not a chord' });

        expect(page.recorded()).toEqual([]);
    });

    it('records a chord again once the pitch beneath it changes', () => {
        const page = recordingPage({ type: 'setChordText', chordText: '0, 700' });
        page.type({ type: 'setReferenceText', referenceText: 'A4' });

        expect(page.recorded()).toEqual([
            { chordText: '0 700', referenceText: 'C4' },
            { chordText: '0 700', referenceText: 'A4' },
        ]);
    });

    it('records each chord the reader settles on, in the order they were entered', () => {
        const page = recordingPage({ type: 'setChordText', chordText: '0, 700' });
        page.type({ type: 'setChordText', chordText: '0, 386, 702' });

        expect(page.recorded().map((entry) => entry.chordText)).toEqual(['0 700', '0 386 702']);
    });
});
