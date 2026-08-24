import { act, render } from '@testing-library/react';
import { useReducer, type ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Player } from '../lib/usePlayer';
import { historyReducer, stamping, startingFrom } from '../store/history';
import { initialState } from '../store/reducer';
import type { Action, AppState } from '../store/rememberedState';
import { apply, storeHolding } from '../store/statesUnderTest';
import { StoreContext } from '../store/useStore';
import { useAutoplay, type Autoplay } from './useAutoplay';
import type { WayOfPlaying } from './useStartChord';

/** A player that only records being stopped, the sounding itself belonging to another hook. */
function playerUnderTest(): Player & { stops: number } {
    const player = {
        stops: 0,
        sounding: null,
        soundingFrequencies: [],
        callSoundingBy: () => {},
        play: () => {},
        stop: () => {
            player.stops += 1;
        },
        soundAtVolumes: () => {},
        soundAtFrequencies: () => false,
        soundNote: () => {},
        readWaveform: () => null,
    };
    return player;
}

/**
 * A page of three tabs, all picked out, with the first of them in front, whose autoplay can be
 * driven.
 *
 * Further changes are given as a function of the tabs' ids, since a tab's id is drawn at random as
 * the page is set up.
 */
function pageWith(andThen: (order: string[]) => Action[] = () => []) {
    const player = playerUnderTest();
    let autoplay: Autoplay | null = null;
    let held: AppState = initialState();
    const sounded: string[] = [];
    const playedAs: WayOfPlaying[] = [];

    function Playing() {
        autoplay = useAutoplay((playing) => {
            sounded.push(held.activeTabId);
            playedAs.push(playing);
        }, player);
        return null;
    }

    function Page({ children }: { children: ReactNode }) {
        const [history, stamp] = useReducer(historyReducer, undefined, () => {
            const three = apply(initialState(), { type: 'addTab' }, { type: 'addTab' });
            const order = three.tabs.map((tab) => tab.id);
            return startingFrom(apply(
                three,
                { type: 'selectTab', id: order[0] },
                { type: 'selectTab', id: order[order.length - 1], through: true },
                // Picking out a run leaves the last of them in front; the tests start at the first.
                { type: 'visitTab', id: order[0] },
                ...andThen(order),
            ));
        });
        const state = history.page;
        const dispatch = stamping(stamp);
        held = state;
        return <StoreContext.Provider value={storeHolding(history, dispatch)}>{children}</StoreContext.Provider>;
    }

    render(
        <Page>
            <Playing />
        </Page>,
    );

    return {
        player,
        sounded,
        playedAs,
        order: () => held.tabs.map((tab) => tab.id),
        inFront: () => held.activeTabId,
        running: () => (autoplay as unknown as Autoplay).running,
        toggle: () => act(() => (autoplay as unknown as Autoplay).toggle()),
        fromTheStart: () => act(() => (autoplay as unknown as Autoplay).fromTheStart()),
        /** Lets a whole beat go by at the page's speed. */
        aBeat: () => act(() => vi.advanceTimersByTime(600)),
        /** Lets this many milliseconds go by. */
        after: (milliseconds: number) => act(() => vi.advanceTimersByTime(milliseconds)),
    };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('playing the picked-out tabs in turn', () => {
    it('starts on the tab in front and sounds it', () => {
        const page = pageWith();
        const [first] = page.order();
        page.toggle();

        expect(page.inFront()).toBe(first);
        expect(page.sounded).toEqual([first]);
    });

    it('picks the run up at the tab the reader is standing on', () => {
        const page = pageWith((order) => [{ type: 'visitTab', id: order[1] }]);
        const order = page.order();
        page.toggle();
        page.aBeat();

        expect(page.sounded).toEqual([order[1], order[2]]);
        page.aBeat();
        expect(page.running()).toBe(false);
    });

    it('starts at the first tab the run covers when the tab in front is left out', () => {
        const page = pageWith((order) => [
            { type: 'selectTab', id: order[1] },
            { type: 'selectTab', id: order[2], add: true },
            { type: 'visitTab', id: order[1] },
            { type: 'selectTab', id: order[2] },
            { type: 'selectTab', id: order[1], add: true },
        ]);
        const order = page.order();
        page.toggle();

        expect(order).toContain(page.inFront());
        expect(page.sounded).toEqual([page.inFront()]);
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
        // The first tab is in front, so it is the one given two beats.
        const page = pageWith(() => [{ type: 'setBeats', beats: '2' }]);
        const order = page.order();
        page.toggle();
        page.aBeat();

        expect(page.inFront()).toBe(order[0]);
        page.aBeat();
        expect(page.inFront()).toBe(order[1]);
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
        const page = pageWith((order) => [{ type: 'selectTab', id: order[0] }]);
        const order = page.order();
        page.toggle();
        page.aBeat();
        page.aBeat();

        expect(page.sounded).toEqual(order);
    });

    it('goes on to the tabs after the one in front while only one is picked out', () => {
        const page = pageWith((order) => [{ type: 'selectTab', id: order[1] }]);
        const order = page.order();
        page.toggle();
        page.aBeat();

        expect(page.sounded).toEqual([order[1], order[2]]);
    });

    it('narrows to the tabs picked out once the reader picks out more than one', () => {
        const page = pageWith((order) => [
            { type: 'selectTab', id: order[0] },
            { type: 'selectTab', id: order[2], add: true },
            { type: 'visitTab', id: order[0] },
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

    it('goes back to the first tab and plays from there when asked', () => {
        const page = pageWith((order) => [{ type: 'visitTab', id: order[2] }]);
        const order = page.order();
        page.toggle();
        page.fromTheStart();

        expect(page.inFront()).toBe(order[0]);
        expect(page.sounded).toEqual([order[2], order[0]]);
    });

    it('passes over a tab held for no beats, whatever chord that tab holds', () => {
        const page = pageWith((order) => [
            { type: 'visitTab', id: order[1] },
            { type: 'setBeats', beats: '0' },
            { type: 'visitTab', id: order[0] },
        ]);
        const order = page.order();
        page.toggle();
        page.aBeat();

        expect(page.inFront()).toBe(order[2]);
        expect(page.sounded).toEqual([order[0], order[2]]);
    });

    it('passes over a tab held for no beats whose chord field is empty', () => {
        const page = pageWith((order) => [
            { type: 'visitTab', id: order[1] },
            { type: 'setChordText', chordText: '' },
            { type: 'setBeats', beats: '0' },
            { type: 'visitTab', id: order[0] },
        ]);
        const order = page.order();
        page.toggle();
        page.aBeat();

        expect(page.sounded).toEqual([order[0], order[2]]);
    });

    it('starts at the first tab held for more than no beats when asked for the first tab', () => {
        const page = pageWith((order) => [
            { type: 'setBeats', beats: '0' },
            { type: 'visitTab', id: order[2] },
        ]);
        const order = page.order();
        page.fromTheStart();

        expect(page.inFront()).toBe(order[1]);
        expect(page.sounded).toEqual([order[1]]);
    });

    it('starts at the first tab the run covers while standing on a tab held for no beats', () => {
        const page = pageWith((order) => [
            { type: 'visitTab', id: order[1] },
            { type: 'setBeats', beats: '0' },
        ]);
        const order = page.order();
        page.toggle();

        expect(page.inFront()).toBe(order[0]);
        expect(page.sounded).toEqual([order[0]]);
    });

    it('sounds nothing with every tab of the run held for no beats', () => {
        const page = pageWith((order) => [
            { type: 'setBeats', beats: '0' },
            { type: 'visitTab', id: order[1] },
            { type: 'setBeats', beats: '0' },
            { type: 'visitTab', id: order[2] },
            { type: 'setBeats', beats: '0' },
        ]);
        page.toggle();

        expect(page.running()).toBe(false);
        expect(page.sounded).toEqual([]);
    });

    it('narrows to the tabs picked out first, then drops those held for no beats', () => {
        const page = pageWith((order) => [
            { type: 'visitTab', id: order[1] },
            { type: 'setBeats', beats: '0' },
            { type: 'selectTab', id: order[0] },
            { type: 'selectTab', id: order[1], add: true },
            { type: 'visitTab', id: order[0] },
        ]);
        const order = page.order();
        page.toggle();
        page.aBeat();

        expect(page.sounded).toEqual([order[0]]);
        expect(page.running()).toBe(false);
    });

    it('goes back to the first tab the run covers, not the first tab of the strip', () => {
        const page = pageWith((order) => [
            { type: 'selectTab', id: order[1] },
            { type: 'selectTab', id: order[2], add: true },
        ]);
        const order = page.order();
        page.fromTheStart();

        expect(page.inFront()).toBe(order[1]);
        expect(page.sounded).toEqual([order[1]]);
    });
});

describe('a run through the tabs and the endings they carry', () => {
    it('sounds each tab it reaches in the run rather than as a sample', () => {
        const page = pageWith();
        page.toggle();
        page.aBeat();

        expect(page.playedAs).toEqual(['in the run', 'in the run']);
    });

    it('passes over a staccato tab held for no beats, so it is never sounded and never cut', () => {
        const page = pageWith((order) => [
            { type: 'visitTab', id: order[1] },
            { type: 'setEnding', ending: 'staccato' },
            { type: 'setBeats', beats: '0' },
            { type: 'visitTab', id: order[0] },
        ]);
        const order = page.order();
        page.toggle();
        page.aBeat();

        expect(page.sounded).toEqual([order[0], order[2]]);
    });

    it('holds a staccato tab for its whole beats, the silence after its chord taking none away', () => {
        const page = pageWith((order) => [
            { type: 'visitTab', id: order[0] },
            { type: 'setEnding', ending: 'staccato' },
        ]);
        const order = page.order();
        page.toggle();

        page.after(599);
        expect(page.sounded).toEqual([order[0]]);
        page.after(1);
        expect(page.sounded).toEqual([order[0], order[1]]);
    });
});
