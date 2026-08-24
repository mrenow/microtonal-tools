import { act, render } from '@testing-library/react';
import { useReducer, type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { YOUR_CHORD } from '../lib/soundedChord';
import { parseChordInput as parseChordInputAgainst } from '../lib/parseChordInput';
import type { Player } from '../lib/usePlayer';
import { historyReducer, stamping, startingFrom } from '../store/history';
import { initialState } from '../store/reducer';
import type { Action } from '../store/rememberedState';
import { MAJOR_TRIAD, apply, storeHolding } from '../store/statesUnderTest';
import { StoreContext, useAppState } from '../store/useStore';
import { useArrivalSound } from './useArrivalSound';
import { useSoundTabInFront } from './useSoundTabInFront';
import { useStartChord } from './useStartChord';
import type { FieldReading } from '../lib/parseChordInput';

/** What the note name A4 stands at while these tests read and write note names. */
const CONCERT_PITCH_HZ = 440;

const parseChordInput = (text: string, referenceHz: number | null, reading?: FieldReading) =>
    parseChordInputAgainst(text, referenceHz, CONCERT_PITCH_HZ, reading);


const C4 = 261.6255653005986;

/** A player that remembers what it was asked to sound, in place of the Web Audio graph. */
function playerUnderTest(): Player & { played: string[]; playedAt: number[][]; stops: number } {
    const played: string[] = [];
    const playedAt: number[][] = [];
    const player = {
        played,
        playedAt,
        stops: 0,
        sounding: null,
        soundingFrequencies: [],
        callSoundingBy: () => {},
        play: (key: string, frequencies: number[]) => {
            played.push(key);
            playedAt.push(frequencies);
        },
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

/** A page the reader can be sent between tabs on, with a player that records what it sounds. */
function pageReading(chordText: string, ...actions: Action[]) {
    const player = playerUnderTest();
    let dispatchTo: (action: Action) => void = () => {};

    function Arriving() {
        const notes = parseChordInput(chordText, C4).notes?.map((note) => note.cents) ?? null;
        const soundTabInFront = useSoundTabInFront(notes, C4, player, useStartChord(player));
        useArrivalSound(useAppState().playOnTabChange, () => soundTabInFront('as a sample'));
        return null;
    }

    function Page({ children }: { children: ReactNode }) {
        const [history, stamp] = useReducer(historyReducer, undefined, () =>
            startingFrom(apply(initialState(), ...actions)),
        );
        const dispatch = stamping(stamp);
        dispatchTo = dispatch;
        return <StoreContext.Provider value={storeHolding(history, dispatch)}>{children}</StoreContext.Provider>;
    }

    render(
        <Page>
            <Arriving />
        </Page>,
    );
    return { player, act: (action: Action) => act(() => dispatchTo(action)) };
}

const pageWith = (...actions: Action[]) => pageReading('0, 386.31, 701.96', ...actions);

/** The same page with nothing in the chord field, so only a chord written out in full can sound. */
const pageWithNoChord = (...actions: Action[]) => pageReading('', ...actions);

const playingOnArrival: Action = { type: 'setPlayOnTabChange', playOnTabChange: true };

describe('sounding a tab as the reader arrives at it', () => {
    it('sounds nothing on first drawing the page', () => {
        const { player } = pageWith(playingOnArrival, { type: 'addTab' });
        expect(player.played).toEqual([]);
    });

    it('sounds the chord the tab sounded last', () => {
        const page = pageWith(
            playingOnArrival,
            { type: 'setLastPlayed', chord: MAJOR_TRIAD },
            { type: 'addTab' },
        );
        page.act({ type: 'stepTab', by: -1 });

        expect(page.player.played).toEqual([MAJOR_TRIAD]);
    });

    it('sounds the chord in the field for a tab that sounded none', () => {
        const page = pageWith(playingOnArrival, { type: 'addTab' });
        page.act({ type: 'stepTab', by: -1 });

        expect(page.player.played).toEqual(['your chord']);
    });

    it('sounds nothing while the setting is off', () => {
        const page = pageWith({ type: 'setLastPlayed', chord: MAJOR_TRIAD }, { type: 'addTab' });
        page.act({ type: 'stepTab', by: -1 });

        expect(page.player.played).toEqual([]);
    });

    it('sounds a pinned chord on a tab whose chord field holds nothing', () => {
        const page = pageWithNoChord(
            playingOnArrival,
            { type: 'setLastPlayed', chord: MAJOR_TRIAD },
            { type: 'addTab' },
        );
        page.act({ type: 'stepTab', by: -1 });

        expect(page.player.played).toEqual([MAJOR_TRIAD]);
        expect(page.player.stops).toBe(0);
    });

    it('falls silent on a tab whose chord field is empty and which sounded that field', () => {
        const page = pageWithNoChord(
            playingOnArrival,
            { type: 'setLastPlayed', chord: YOUR_CHORD },
            { type: 'addTab' },
        );
        page.act({ type: 'stepTab', by: -1 });

        expect(page.player.played).toEqual([]);
        expect(page.player.stops).toBe(1);
    });

    it('sounds the chord the tab it came from sounded, straight away as a twin opens', () => {
        const page = pageWith(playingOnArrival, { type: 'setLastPlayed', chord: MAJOR_TRIAD });
        page.act({ type: 'addTab' });

        expect(page.player.played).toEqual([MAJOR_TRIAD]);
    });

    it('sounds a twin of a tab that sounded its own chord from the field the twin holds', () => {
        const page = pageWith(playingOnArrival);
        page.act({ type: 'addTab' });

        expect(page.player.played).toEqual(['your chord']);
        expect(page.player.playedAt[0][0]).toBeCloseTo(C4, 6);
    });

    it('sounds nothing as a twin opens while the setting is off', () => {
        const page = pageWith({ type: 'setLastPlayed', chord: MAJOR_TRIAD });
        page.act({ type: 'addTab' });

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
