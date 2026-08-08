import { render, screen } from '@testing-library/react';
import { useReducer, type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { hotkeyTextFor } from '../lib/hotkeys';
import { historyReducer, stamping, startingFrom } from '../store/history';
import { initialState } from '../store/reducer';
import type { Action } from '../store/rememberedState';
import { apply, storeHolding } from '../store/statesUnderTest';
import { StoreContext } from '../store/useStore';
import { TabStrip } from './TabStrip';

/**
 * The strip over a page of three tabs.
 *
 * Further changes are given as a function of the tabs' ids, since a tab's id is drawn at random as
 * the page is set up.
 */
function stripOver(andThen: (order: string[]) => Action[] = () => []) {
    function Page({ children }: { children: ReactNode }) {
        const [history, stamp] = useReducer(historyReducer, undefined, () => {
            const three = apply(initialState(), { type: 'addTab' }, { type: 'addTab' });
            const order = three.tabs.map((tab) => tab.id);
            return startingFrom(apply(three, ...andThen(order)));
        });
        return (
            <StoreContext.Provider value={storeHolding(history, stamping(stamp))}>
                {children}
            </StoreContext.Provider>
        );
    }

    render(
        <Page>
            <TabStrip namesById={{}} />
        </Page>,
    );

    return {
        copy: () => screen.getByTestId('copy-tabs'),
        paste: () => screen.getByTestId('paste-tabs'),
    };
}

describe('the copy and paste controls in the strip', () => {
    it('names how many tabs it copies, its shortcut, and how the shortcut is reached', () => {
        const strip = stripOver((order) => [
            { type: 'selectTab', id: order[0] },
            { type: 'selectTab', id: order[1], add: true },
        ]);
        const named = `Copy 2 tabs (${hotkeyTextFor('copyTabs')} after pressing a tab)`;

        expect(strip.copy().getAttribute('aria-label')).toBe(named);
        expect(strip.copy().getAttribute('title')).toBe(named);
    });

    it('names how many tabs it pastes, where they land, its shortcut, and how it is reached', () => {
        const strip = stripOver((order) => [
            { type: 'selectTab', id: order[0] },
            { type: 'copySelectedTabs' },
        ]);
        const named = `Paste 1 tab after the last picked out (${hotkeyTextFor('pasteTabs')} after pressing a tab)`;

        expect(strip.paste().getAttribute('aria-label')).toBe(named);
        expect(strip.paste().getAttribute('title')).toBe(named);
    });

    it('keeps the paste control out of reach while nothing is copied', () => {
        const strip = stripOver();

        expect(strip.paste().hasAttribute('disabled')).toBe(true);
    });
});
