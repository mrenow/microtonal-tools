import { fireEvent, render, screen } from '@testing-library/react';
import { useReducer, type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { hotkeyActionOf } from '../lib/hotkeys';
import { historyReducer, stamping, startingFrom } from '../store/history';
import { initialState } from '../store/reducer';
import type { AppState } from '../store/rememberedState';
import { storeHolding } from '../store/statesUnderTest';
import { StoreContext, useAppState } from '../store/useStore';
import { ScreenTabs } from './ScreenTabs';

/** The screen tabs over a page, with what the page remembers readable as it changes. */
function tabsOver(opensOn: AppState = initialState()) {
    const seen = { state: opensOn };

    function Probe() {
        seen.state = useAppState();
        return null;
    }

    function Page({ children }: { children: ReactNode }) {
        const [history, stamp] = useReducer(historyReducer, undefined, () =>
            startingFrom(opensOn),
        );
        return (
            <StoreContext.Provider value={storeHolding(history, stamping(stamp))}>
                {children}
            </StoreContext.Provider>
        );
    }

    render(
        <Page>
            <ScreenTabs />
            <Probe />
        </Page>,
    );

    return {
        seen,
        chords: () => screen.getByTestId('screen-tab-chords'),
        sounds: () => screen.getByTestId('screen-tab-sounds'),
    };
}

describe('the two screens', () => {
    it('offers the chords screen and the sounds screen, in that order', () => {
        tabsOver();

        expect([...document.querySelectorAll('.screen-tab')].map((tab) => tab.textContent)).toEqual(
            ['Chords', 'Sounds'],
        );
    });

    it('says which screen is in front, and moves to the other when it is pressed', () => {
        const tabs = tabsOver();
        expect(tabs.chords().getAttribute('aria-current')).toBe('page');
        expect(tabs.sounds().getAttribute('aria-current')).toBeNull();

        fireEvent.click(tabs.sounds());

        expect(tabs.seen.state.screen).toBe('sounds');
        expect(tabs.sounds().getAttribute('aria-current')).toBe('page');
        expect(tabs.chords().getAttribute('aria-current')).toBeNull();
    });
});

describe('what the chord tab shortcuts see', () => {
    it('leaves a screen tab looking nothing like a tab in the chord strip', () => {
        const tabs = tabsOver();

        expect(tabs.sounds().getAttribute('role')).toBeNull();
    });

    it('answers nothing to copying tabs while a screen tab holds the keyboard', () => {
        const tabs = tabsOver();
        const press = new KeyboardEvent('keydown', { key: 'c', metaKey: true });
        Object.defineProperty(press, 'target', { value: tabs.sounds() });

        expect(hotkeyActionOf(press)).toBeNull();
    });
});
