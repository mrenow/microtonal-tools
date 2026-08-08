import { act, render } from '@testing-library/react';
import { useReducer, type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { parseChordInput } from '../lib/parseChordInput';
import type { Player } from '../lib/usePlayer';
import { historyReducer, stamping, startingFrom } from '../store/history';
import { initialState } from '../store/reducer';
import type { Action } from '../store/rememberedState';
import { apply } from '../store/statesUnderTest';
import { StoreContext, useAppState } from '../store/useStore';
import { useArrivalSound } from './useArrivalSound';
import { useSoundTabInFront } from './useSoundTabInFront';

const C4 = 261.6255653005986;

/** A player that remembers what it was asked to sound, in place of the Web Audio graph. */
function playerUnderTest(): Player & { played: string[] } {
    const played: string[] = [];
    return {
        played,
        sounding: null,
        soundingFrequencies: [],
        toggle: (key) => played.push(key),
        play: (key) => played.push(key),
        stop: () => {},
        soundAtVolumes: () => {},
        soundNote: () => {},
        readWaveform: () => null,
    };
}

/** A page the reader can be sent between tabs on, with a player that records what it sounds. */
function pageWith(...actions: Action[]) {
    const player = playerUnderTest();
    let dispatchTo: (action: Action) => void = () => {};

    function Arriving() {
        const notes = parseChordInput('0, 386.31, 701.96', C4).notes;
        const soundTabInFront = useSoundTabInFront(notes, C4, player);
        useArrivalSound(useAppState().playOnTabChange, soundTabInFront);
        return null;
    }

    function Page({ children }: { children: ReactNode }) {
        const [history, stamp] = useReducer(historyReducer, undefined, () =>
            startingFrom(apply(initialState(), ...actions)),
        );
        const state = history.page;
        const dispatch = stamping(stamp);
        dispatchTo = dispatch;
        return <StoreContext.Provider value={{ state, dispatch, changesEitherSide: { behind: history.behind.length > 0, ahead: history.ahead.length > 0 } }}>{children}</StoreContext.Provider>;
    }

    render(
        <Page>
            <Arriving />
        </Page>,
    );
    return { player, act: (action: Action) => act(() => dispatchTo(action)) };
}

const playingOnArrival: Action = { type: 'setPlayOnTabChange', playOnTabChange: true };

describe('sounding a tab as the reader arrives at it', () => {
    it('sounds nothing on first drawing the page', () => {
        const { player } = pageWith(playingOnArrival, { type: 'addTab' });
        expect(player.played).toEqual([]);
    });

    it('sounds the chord the tab sounded last', () => {
        const page = pageWith(
            playingOnArrival,
            { type: 'setLastPlayed', chord: '4:5:6' },
            { type: 'addTab' },
        );
        page.act({ type: 'stepTab', by: -1 });

        expect(page.player.played).toEqual(['4:5:6']);
    });

    it('sounds the chord in the field for a tab that sounded none', () => {
        const page = pageWith(playingOnArrival, { type: 'addTab' });
        page.act({ type: 'stepTab', by: -1 });

        expect(page.player.played).toEqual(['your chord']);
    });

    it('sounds nothing while the setting is off', () => {
        const page = pageWith({ type: 'setLastPlayed', chord: '4:5:6' }, { type: 'addTab' });
        page.act({ type: 'stepTab', by: -1 });

        expect(page.player.played).toEqual([]);
    });

    it('sounds nothing when the chord is edited in the tab already in front', () => {
        const page = pageWith(playingOnArrival, { type: 'addTab' });
        page.act({ type: 'setChordText', chordText: '0, 700' });
        page.act({ type: 'setChordText', chordText: '0, 700, 1200' });

        expect(page.player.played).toEqual([]);
    });

    it('remembers what it sounded, so the same tab sounds it again', () => {
        const page = pageWith(playingOnArrival, { type: 'addTab' });
        page.act({ type: 'stepTab', by: -1 });
        page.act({ type: 'stepTab', by: 1 });
        page.act({ type: 'stepTab', by: -1 });

        expect(page.player.played).toEqual(['your chord', 'your chord', 'your chord']);
    });
});
