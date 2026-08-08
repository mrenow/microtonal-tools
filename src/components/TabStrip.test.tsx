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
        addBeside: () => screen.getByTestId('add-tab-beside'),
        addAtEnd: () => screen.getByTestId('add-tab-at-end'),
        previous: () => screen.getByRole('button', { name: /^Previous chord tab/ }),
        next: () => screen.getByRole('button', { name: /^Next chord tab/ }),
    };
}

/** What a control is called aloud, where that is also what it says on hover. */
const namedTheSameBothWays = (control: HTMLElement): string => {
    expect(control.getAttribute('title')).toBe(control.getAttribute('aria-label'));
    return control.getAttribute('aria-label') ?? '';
};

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

    it('names its shortcut on the paste control while nothing is copied', () => {
        const strip = stripOver();

        expect(namedTheSameBothWays(strip.paste())).toContain(hotkeyTextFor('pasteTabs'));
    });
});

describe('the strip controls that name a shortcut', () => {
    it('names the shortcut that adds a tab beside this one, on hover and aloud alike', () => {
        const strip = stripOver();

        expect(namedTheSameBothWays(strip.addBeside())).toBe(
            `Add a copy of this tab just after it (${hotkeyTextFor('newTab')})`,
        );
    });

    it('names the bracket keys on the controls at either end of the strip', () => {
        const strip = stripOver();

        expect(namedTheSameBothWays(strip.previous())).toBe(
            `Previous chord tab (${hotkeyTextFor('previousTab')})`,
        );
        expect(namedTheSameBothWays(strip.next())).toBe(
            `Next chord tab (${hotkeyTextFor('nextTab')})`,
        );
    });

    it('names no shortcut on the control that adds a tab at the end', () => {
        const strip = stripOver();

        expect(namedTheSameBothWays(strip.addAtEnd())).toBe('Add a copy of this tab at the end');
    });
});
