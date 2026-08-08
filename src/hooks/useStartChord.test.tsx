import { act, render } from '@testing-library/react';
import { useReducer, type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { DEFAULT_PLAYER_SETTINGS, type ChordLoudness } from '../lib/chordPlayer';
import type { Player } from '../lib/usePlayer';
import { historyReducer, stamping, startingFrom } from '../store/history';
import { initialState } from '../store/reducer';
import type { Action } from '../store/rememberedState';
import { apply, storeHolding } from '../store/statesUnderTest';
import { StoreContext } from '../store/useStore';
import { useStartChord, type StartChord } from './useStartChord';

/** A chord the player was asked to sound, and how it was asked to take over the output. */
type Sounded = { key: string; frequencies: number[]; loudness?: ChordLoudness; seconds?: number };

/** A player that remembers how it was asked to sound each chord, in place of the audio graph. */
function playerUnderTest(): Player & { struck: Sounded[]; slid: Sounded[]; stops: number } {
    const player = {
        struck: [] as Sounded[],
        slid: [] as Sounded[],
        stops: 0,
        sounding: null as string | null,
        soundingFrequencies: [] as number[],
        play: (key: string, frequencies: number[], loudness?: ChordLoudness) => {
            player.struck.push({ key, frequencies, loudness });
            player.sounding = key;
            player.soundingFrequencies = frequencies;
        },
        callSoundingBy: () => {},
        soundAtVolumes: () => {},
        soundAtFrequencies: (
            key: string,
            frequencies: number[],
            loudness?: ChordLoudness,
            seconds?: number,
        ) => {
            player.slid.push({ key, frequencies, loudness, seconds });
            player.sounding = key;
            player.soundingFrequencies = frequencies;
            return true;
        },
        stop: () => {
            player.stops += 1;
            player.sounding = null;
            player.soundingFrequencies = [];
        },
        soundNote: () => {},
        readWaveform: () => null,
    };
    return player;
}

/** A page whose chords are started through the one hook that says how a chord takes over. */
function pageWith(...actions: Action[]) {
    const player = playerUnderTest();
    let startChord: StartChord = { start: () => {}, toggle: () => {} };

    function Starting() {
        startChord = useStartChord(player);
        return null;
    }

    function Page({ children }: { children: ReactNode }) {
        const [history, stamp] = useReducer(historyReducer, undefined, () =>
            startingFrom(apply(initialState(), ...actions)),
        );
        return (
            <StoreContext.Provider value={storeHolding(history, stamping(stamp))}>
                {children}
            </StoreContext.Provider>
        );
    }

    render(
        <Page>
            <Starting />
        </Page>,
    );

    return {
        player,
        start: (key: string, frequencies: number[]) => act(() => startChord.start(key, frequencies)),
        toggle: (key: string, frequencies: number[]) =>
            act(() => startChord.toggle(key, frequencies)),
    };
}

/** A slide of this long, which the whole project shares. */
const glideOf = (glideMilliseconds: number): Action => ({
    type: 'setPlayerSettings',
    player: { ...DEFAULT_PLAYER_SETTINGS, glideMilliseconds },
});

const NOT_GLIDING_IN: Action = { type: 'setGlidesIn', glidesIn: false };

const C_MAJOR = [261.6, 329.6, 392.0];
const D_MAJOR = [293.7, 367.1, 440.5];

describe('how a chord takes over from whatever was sounding', () => {
    it('strikes a chord starting from silence, however long a slide is set to take', () => {
        const page = pageWith(glideOf(120));
        page.start('your chord', C_MAJOR);

        expect(page.player.struck.map((sounded) => sounded.key)).toEqual(['your chord']);
        expect(page.player.slid).toEqual([]);
    });

    it('strikes every chord while no slide takes any time at all', () => {
        const page = pageWith(glideOf(0));
        page.start('your chord', C_MAJOR);
        page.start('4:5:6@293.664768Hz', D_MAJOR);

        expect(page.player.struck.length).toBe(2);
        expect(page.player.slid).toEqual([]);
    });

    it('slides into a chord starting while another sounds, for the length set', () => {
        const page = pageWith(glideOf(120));
        page.start('your chord', C_MAJOR);
        page.start('4:5:6@293.664768Hz', D_MAJOR);

        expect(page.player.struck.length).toBe(1);
        expect(page.player.slid).toHaveLength(1);
        expect(page.player.slid[0].key).toBe('4:5:6@293.664768Hz');
        expect(page.player.slid[0].frequencies).toEqual(D_MAJOR);
        expect(page.player.slid[0].seconds).toBeCloseTo(0.12, 9);
    });

    it('strikes a chord on a tab that does not glide in, however long a slide takes', () => {
        const page = pageWith(glideOf(120), NOT_GLIDING_IN);
        page.start('your chord', C_MAJOR);
        page.start('4:5:6@293.664768Hz', D_MAJOR);

        expect(page.player.struck.length).toBe(2);
        expect(page.player.slid).toEqual([]);
    });

    it('slides under the chord volume of the tab it is arriving at', () => {
        const page = pageWith(glideOf(120), { type: 'setChordVolume', chordVolume: 0.8 });
        page.start('your chord', C_MAJOR);
        page.start('your chord', D_MAJOR);

        expect(page.player.slid[0].loudness?.chord).toBe(0.8);
    });

    it('stops the sound where the chord arriving has no note within hearing', () => {
        const page = pageWith(glideOf(120));
        page.start('your chord', C_MAJOR);
        page.start('4:5:6@1Hz', [1, 1.25, 1.5]);

        expect(page.player.stops).toBe(1);
        expect(page.player.slid).toEqual([]);
        expect(page.player.struck.length).toBe(1);
    });

    it('stops the chord already sounding when it is asked for again', () => {
        const page = pageWith(glideOf(120));
        page.start('your chord', C_MAJOR);
        page.toggle('your chord', C_MAJOR);

        expect(page.player.stops).toBe(1);
        expect(page.player.slid).toEqual([]);
    });

    it('slides into another chord asked for while one is sounding', () => {
        const page = pageWith(glideOf(120));
        page.start('your chord', C_MAJOR);
        page.toggle('4:5:6@293.664768Hz', D_MAJOR);

        expect(page.player.slid).toHaveLength(1);
        expect(page.player.stops).toBe(0);
    });
});
