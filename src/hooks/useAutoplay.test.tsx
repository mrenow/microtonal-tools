import { act, render } from '@testing-library/react';
import { useReducer, type ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Player } from '../lib/usePlayer';
import { initialState, reducer } from '../store/reducer';
import type { Action, AppState } from '../store/rememberedState';
import { apply } from '../store/statesUnderTest';
import { StoreContext } from '../store/useStore';
import { useAutoplay, type Autoplay } from './useAutoplay';

/** A player that only records being stopped, the sounding itself belonging to another hook. */
function playerUnderTest(): Player & { stops: number } {
    const player = {
        stops: 0,
        sounding: null,
        soundingFrequencies: [],
        toggle: () => {},
        play: () => {},
        stop: () => {
            player.stops += 1;
        },
        soundAtVolumes: () => {},
        soundNote: () => {},
        readWaveform: () => null,
    };
    return player;
}

/**
 * A page of three tabs, all picked out, whose autoplay can be driven.
 *
 * Further changes are given as a function of the tabs' ids, since a tab's id is drawn at random as
 * the page is set up.
 */
function pageWith(andThen: (order: string[]) => Action[] = () => []) {
    const player = playerUnderTest();
    let autoplay: Autoplay | null = null;
    let held: AppState = initialState();
    const sounded: string[] = [];

    function Playing() {
        autoplay = useAutoplay(() => sounded.push(held.activeTabId), player);
        return null;
    }

    function Page({ children }: { children: ReactNode }) {
        const [state, dispatch] = useReducer(reducer, undefined, () => {
            const three = apply(initialState(), { type: 'addTab' }, { type: 'addTab' });
            const order = three.tabs.map((tab) => tab.id);
            return apply(
                three,
                { type: 'selectTab', id: order[0] },
                { type: 'selectTab', id: order[order.length - 1], through: true },
                ...andThen(order),
            );
        });
        held = state;
        return <StoreContext.Provider value={{ state, dispatch }}>{children}</StoreContext.Provider>;
    }

    render(
        <Page>
            <Playing />
        </Page>,
    );

    return {
        player,
        sounded,
        order: () => held.tabs.map((tab) => tab.id),
        inFront: () => held.activeTabId,
        running: () => (autoplay as unknown as Autoplay).running,
        toggle: () => act(() => (autoplay as unknown as Autoplay).toggle()),
        fromTheStart: () => act(() => (autoplay as unknown as Autoplay).fromTheStart()),
        /** Lets a whole beat go by at the page's speed. */
        aBeat: () => act(() => vi.advanceTimersByTime(600)),
    };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('playing the picked-out tabs in turn', () => {
    it('starts on the first picked-out tab and sounds it', () => {
        const page = pageWith();
        const [first] = page.order();
        page.toggle();

        expect(page.inFront()).toBe(first);
        expect(page.sounded).toEqual([first]);
    });

    it('moves to the next picked-out tab once its beats are up', () => {
        const page = pageWith();
        const order = page.order();
        page.toggle();
        page.aBeat();

        expect(page.inFront()).toBe(order[1]);
        expect(page.sounded).toEqual([order[0], order[1]]);
    });

    it('holds a tab for the beats it carries', () => {
        // Picking out the whole run leaves the last tab in front, so it is the one given two beats.
        const page = pageWith(() => [{ type: 'setBeats', beats: '2' }]);
        const order = page.order();
        page.toggle();
        page.aBeat();
        page.aBeat();

        expect(page.inFront()).toBe(order[2]);
        expect(page.running()).toBe(true);
        page.aBeat();
        expect(page.running()).toBe(true);
        page.aBeat();
        expect(page.running()).toBe(false);
    });

    it('stops after the last picked-out tab', () => {
        const page = pageWith();
        page.toggle();
        page.aBeat();
        page.aBeat();
        page.aBeat();

        expect(page.running()).toBe(false);
        expect(page.player.stops).toBe(1);
    });

    it('plays every tab picked out, in the order they stand in', () => {
        const page = pageWith();
        const order = page.order();
        page.toggle();
        page.aBeat();
        page.aBeat();

        expect(page.sounded).toEqual(order);
    });

    it('covers every tab while only one is picked out, since moving to a tab picks out that one', () => {
        const page = pageWith((order) => [{ type: 'selectTab', id: order[1] }]);
        const order = page.order();
        page.toggle();
        page.aBeat();
        page.aBeat();

        expect(page.sounded).toEqual(order);
    });

    it('starts from the first tab of all of them while only one is picked out', () => {
        const page = pageWith((order) => [{ type: 'selectTab', id: order[2] }]);
        const order = page.order();
        page.toggle();

        expect(page.inFront()).toBe(order[0]);
    });

    it('narrows to the tabs picked out once the reader picks out more than one', () => {
        const page = pageWith((order) => [
            { type: 'selectTab', id: order[0] },
            { type: 'selectTab', id: order[2], add: true },
        ]);
        const order = page.order();
        page.toggle();
        page.aBeat();

        expect(page.sounded).toEqual([order[0], order[2]]);
    });

    it('stops what is playing when pressed again', () => {
        const page = pageWith();
        page.toggle();
        page.toggle();

        expect(page.running()).toBe(false);
        expect(page.player.stops).toBe(1);
    });

    it('goes back to the first picked-out tab and plays from there', () => {
        const page = pageWith();
        const order = page.order();
        page.toggle();
        page.aBeat();
        page.fromTheStart();

        expect(page.inFront()).toBe(order[0]);
        expect(page.sounded).toEqual([order[0], order[1], order[0]]);
    });
});
