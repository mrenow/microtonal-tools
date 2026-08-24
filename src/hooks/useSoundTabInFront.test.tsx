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
import { StoreContext } from '../store/useStore';
import { useSoundTabInFront } from './useSoundTabInFront';
import { useStartChord, type WayOfPlaying } from './useStartChord';
import type { FieldReading } from '../lib/parseChordInput';

/** What the note name A4 stands at while these tests read and write note names. */
const CONCERT_PITCH_HZ = 440;

const parseChordInput = (text: string, referenceHz: number | null, reading?: FieldReading) =>
    parseChordInputAgainst(text, referenceHz, CONCERT_PITCH_HZ, reading);

const C4 = 261.6255653005986;

/** A player that remembers what it was asked to sound, in place of the Web Audio graph. */
function playerUnderTest(): Player & { played: string[]; stops: number } {
    const played: string[] = [];
    const player = {
        played,
        stops: 0,
        sounding: null as string | null,
        soundingFrequencies: [] as number[],
        callSoundingBy: () => {},
        play: (key: string, frequencies: number[]) => {
            played.push(key);
            player.sounding = key;
            player.soundingFrequencies = frequencies;
        },
        stop: () => {
            player.stops += 1;
            player.sounding = null;
            player.soundingFrequencies = [];
        },
        soundAtVolumes: () => {},
        soundAtFrequencies: () => false,
        soundNote: () => {},
        readWaveform: () => null,
    };
    return player;
}

/** A page whose tab in front can be sounded on demand, with what it sounded recorded. */
function pageHolding(chordText: string, ...actions: Action[]) {
    const player = playerUnderTest();
    let sound: (playing: WayOfPlaying) => void = () => {};

    function Tab() {
        const notes = parseChordInput(chordText, C4).notes?.map((note) => note.cents) ?? null;
        sound = useSoundTabInFront(notes, C4, player, useStartChord(player));
        return null;
    }

    function Page({ children }: { children: ReactNode }) {
        const [history, stamp] = useReducer(historyReducer, undefined, () =>
            startingFrom(apply(initialState(), { type: 'setChordText', chordText }, ...actions)),
        );
        return (
            <StoreContext.Provider value={storeHolding(history, stamping(stamp))}>
                {children}
            </StoreContext.Provider>
        );
    }

    render(
        <Page>
            <Tab />
        </Page>,
    );
    return {
        player,
        sound: (playing: WayOfPlaying = 'as a sample') => act(() => sound(playing)),
    };
}

/** A chord already sounding, which arriving at a tab either keeps, replaces, or silences. */
const alreadySounding = (player: Player) => player.play('something else', [300, 400]);

describe('sounding the tab in front', () => {
    it('sounds nothing while the tab plays its own field and that field is empty', () => {
        const page = pageHolding('', { type: 'setLastPlayed', chord: YOUR_CHORD });
        alreadySounding(page.player);
        page.sound();

        expect(page.player.sounding).toBeNull();
        expect(page.player.played).toEqual(['something else']);
    });

    it('sounds nothing while the tab plays a pinned rest, whatever its chord field holds', () => {
        const page = pageHolding('0, 386.31, 701.96', { type: 'setLastPlayed', chord: '' });
        alreadySounding(page.player);
        page.sound();

        expect(page.player.sounding).toBeNull();
        expect(page.player.played).toEqual(['something else']);
    });

    it('sounds a chord written out in full while the chord field is empty', () => {
        const page = pageHolding('', { type: 'setLastPlayed', chord: MAJOR_TRIAD });
        page.sound();

        expect(page.player.sounding).toBe(MAJOR_TRIAD);
        expect(page.player.soundingFrequencies).toHaveLength(3);
    });

    it('sounds the chord field itself while that field holds a chord', () => {
        const page = pageHolding('0, 386.31, 701.96', { type: 'setLastPlayed', chord: YOUR_CHORD });
        page.sound();

        expect(page.player.sounding).toBe(YOUR_CHORD);
        expect(page.player.soundingFrequencies).toHaveLength(3);
    });
});
