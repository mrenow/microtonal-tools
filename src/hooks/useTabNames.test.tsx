import { render } from '@testing-library/react';
import { useReducer, type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { YOUR_CHORD } from '../lib/soundedChord';
import { historyReducer, stamping, startingFrom } from '../store/history';
import { initialState } from '../store/reducer';
import { activeTabOf } from '../store/reducer';
import type { Action } from '../store/rememberedState';
import { apply, storeHolding } from '../store/statesUnderTest';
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
        const dispatch = stamping(stamp);
        return <StoreContext.Provider value={storeHolding(history, dispatch)}>{children}</StoreContext.Provider>;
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

    it('follows the tab bend, the notes being named where the bend leaves them', () => {
        const typed = (chordText: string): Action => ({ type: 'setChordText', chordText });
        const bent = nameInFront(typed('20, 420'), { type: 'setBendCents', bendCents: 10 });

        expect(nameInFront(typed('20, 420'))).toBe('C4-E4');
        expect(bent).toBe(nameInFront(typed('30, 430')));
        expect(bent).not.toBe('C4-E4');
    });

    it('takes the lowest note first, whichever order the notes were typed in', () => {
        expect(nameInFront({ type: 'setChordText', chordText: '700, 0' })).toBe('C4-G4');
    });

    it('says a tab holds no chord while its field will not read', () => {
        expect(nameInFront({ type: 'setChordText', chordText: 'not a chord' })).toBe('no chord');
    });

    it('calls a tab whose chord field is empty a rest', () => {
        expect(nameInFront({ type: 'setChordText', chordText: '' })).toBe('rest');
        expect(nameInFront({ type: 'setChordText', chordText: '  ' })).toBe('rest');
    });

    it('calls an empty chord field a rest even while the base note will not read', () => {
        expect(
            nameInFront(
                { type: 'setChordText', chordText: '' },
                { type: 'setReferenceText', referenceText: 'not a pitch' },
            ),
        ).toBe('rest');
    });

    it('keeps a name the reader gave it once the chord field is emptied', () => {
        expect(
            nameInFront(
                { type: 'setTabName', name: 'bridge' },
                { type: 'setChordText', chordText: '' },
            ),
        ).toBe('bridge');
    });

    it('calls the tab a rest again once that name is taken away', () => {
        expect(
            nameInFront(
                { type: 'setTabName', name: 'bridge' },
                { type: 'setChordText', chordText: '' },
                { type: 'setTabName', name: null },
            ),
        ).toBe('rest');
    });
});

describe('a tab named after the chord it sounds', () => {
    const typed = (chordText: string): Action => ({ type: 'setChordText', chordText });
    const sounds = (chord: string): Action => ({ type: 'setLastPlayed', chord });
    const A_TRIAD = '4:5:6@440Hz';

    it('takes its name from a chord written out in full, not from the chord field', () => {
        expect(nameInFront(typed('0, 386, 702'), sounds(A_TRIAD))).toBe('A4-E5');
    });

    it('comes back to the chord field once the field is what it sounds again', () => {
        expect(
            nameInFront(typed('0, 386, 702'), sounds(A_TRIAD), sounds(YOUR_CHORD)),
        ).toBe('C4-G4');
    });

    it('keeps that name while the chord field is empty', () => {
        expect(nameInFront(typed('0, 386, 702'), sounds(A_TRIAD), typed(''))).toBe('A4-E5');
    });

    it('keeps that name while the chord field will not read', () => {
        expect(nameInFront(typed('0, 386, 702'), sounds(A_TRIAD), typed('bananas'))).toBe('A4-E5');
    });

    it('calls a tab sounding the empty chord a rest, whatever its chord field holds', () => {
        expect(nameInFront(typed('0, 386, 702'), sounds(''))).toBe('rest');
    });

    it('says a tab holds no chord while the chord it sounds names none', () => {
        expect(nameInFront(typed('0, 386, 702'), sounds('bananas'))).toBe('no chord');
    });

    it('leaves the name where it stands while the bend moves the chord field under it', () => {
        expect(
            nameInFront(typed('0, 386, 702'), sounds(A_TRIAD), {
                type: 'setBendCents',
                bendCents: 10,
            }),
        ).toBe('A4-E5');
    });

    it('keeps the name the reader gave it whatever the tab sounds', () => {
        expect(
            nameInFront(
                typed('0, 386, 702'),
                { type: 'setTabName', name: 'the turn' },
                sounds(A_TRIAD),
            ),
        ).toBe('the turn');
    });

    it('hands the tab back to what it sounds once that name is taken away', () => {
        expect(
            nameInFront(
                typed('0, 386, 702'),
                sounds(A_TRIAD),
                { type: 'setTabName', name: 'the turn' },
                { type: 'setTabName', name: null },
            ),
        ).toBe('A4-E5');
    });
});

describe('a tab named against the concert pitch the reader sets', () => {
    const at432: Action = { type: 'setConcertPitch', hz: 432 };

    it('names the notes of a chord of steps as it always did, the whole grid having moved', () => {
        expect(nameInFront({ type: 'setChordText', chordText: '0, 386, 702' }, at432)).toBe('C4-G4');
    });

    // The half sharp is written `z` where the font cannot draw the quarter-tone symbol, which is
    // what a test page falls back to.
    it('names a chord written in hertz by the quarter tone nearest it on the new grid', () => {
        expect(nameInFront({ type: 'setChordText', chordText: '440Hz' })).toBe('A4');
        expect(nameInFront({ type: 'setChordText', chordText: '440Hz' }, at432)).toBe('Az4');
    });
});
