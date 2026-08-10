import { act, render, screen } from '@testing-library/react';
import { useReducer, type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { TAB_COLORS } from '../lib/seriesColors';
import { historyReducer, stamping, startingFrom } from '../store/history';
import { initialState } from '../store/reducer';
import type { Action, AppState } from '../store/rememberedState';
import { apply, storeHolding } from '../store/statesUnderTest';
import { StoreContext } from '../store/useStore';
import { TabColors } from './TabColors';

/**
 * The square of colours over a page of two tabs.
 *
 * Further changes are given as a function of the tabs' ids, since a tab's id is drawn at random as
 * the page is set up.
 */
function squareOver(andThen: (order: string[]) => Action[] = () => []) {
    const seen: { state: AppState | null } = { state: null };

    function Page({ children }: { children: ReactNode }) {
        const [history, stamp] = useReducer(historyReducer, undefined, () => {
            const two = apply(initialState(), { type: 'addTab' });
            return startingFrom(apply(two, ...andThen(two.tabs.map((tab) => tab.id))));
        });
        seen.state = history.page;
        return (
            <StoreContext.Provider value={storeHolding(history, stamping(stamp))}>
                {children}
            </StoreContext.Provider>
        );
    }

    render(
        <Page>
            <TabColors onPicked={() => {}} />
        </Page>,
    );

    return {
        swatch: (number: number) => screen.getByRole('button', { name: `Colour ${number}` }),
        swatches: () => screen.getAllByRole('button'),
        slots: () => seen.state?.tabs.map((tab) => tab.colorSlot),
    };
}

describe('the colours offered under a tab', () => {
    it('draws sixteen, named by number', () => {
        const square = squareOver();

        expect(square.swatches()).toHaveLength(16);
        for (let number = 1; number <= TAB_COLORS; number += 1) {
            expect(square.swatch(number).getAttribute('title')).toBe(`Colour ${number}`);
        }
    });

    it('gives every picked-out tab the last of them', () => {
        const square = squareOver((order) => [
            { type: 'selectTab', id: order[0] },
            { type: 'selectTab', id: order[1], add: true },
        ]);

        act(() => square.swatch(16).click());

        expect(square.slots()).toEqual([15, 15]);
    });

    it('shows as held the colour every picked-out tab wears', () => {
        const square = squareOver(() => [{ type: 'setTabColor', colorSlot: 12 }]);

        expect(square.swatch(13).getAttribute('aria-pressed')).toBe('true');
        expect(square.swatch(1).getAttribute('aria-pressed')).toBe('false');
    });

    it('shows none as held while the picked-out tabs wear different colours', () => {
        const differing = squareOver((order) => [
            { type: 'selectTab', id: order[1] },
            { type: 'setTabColor', colorSlot: 12 },
            { type: 'selectTab', id: order[0] },
            { type: 'selectTab', id: order[1], add: true },
        ]);

        for (let number = 1; number <= TAB_COLORS; number += 1) {
            expect(differing.swatch(number).getAttribute('aria-pressed')).toBe('false');
        }
    });
});
