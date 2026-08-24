import { act, render } from '@testing-library/react';
import { useReducer, type ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_PLAYER_SETTINGS, type ChordLoudness } from '../lib/chordPlayer';
import type { Player } from '../lib/usePlayer';
import { historyReducer, stamping, startingFrom, type StoreAction } from '../store/history';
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
    let dispatchTo: (action: StoreAction) => void = () => {};

    function Starting() {
        startChord = useStartChord(player);
        return null;
    }

    function Page({ children }: { children: ReactNode }) {
        const [history, stamp] = useReducer(historyReducer, undefined, () =>
            startingFrom(apply(initialState(), ...actions)),
        );
        dispatchTo = stamping(stamp);
        return (
            <StoreContext.Provider value={storeHolding(history, dispatchTo)}>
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
        start: (key: string, frequencies: number[]) =>
            act(() => startChord.start(key, frequencies, 'as a sample')),
        startInTheRun: (key: string, frequencies: number[]) =>
            act(() => startChord.start(key, frequencies, 'in the run')),
        toggle: (key: string, frequencies: number[]) =>
            act(() => startChord.toggle(key, frequencies)),
        act: (action: Action) => act(() => dispatchTo(action)),
        /** Lets this many milliseconds go by on the page's own clock. */
        after: (milliseconds: number) => act(() => vi.advanceTimersByTime(milliseconds)),
    };
}

/** A slide of this long, which the whole project shares. */
const glideOf = (glideMilliseconds: number): Action => ({
    type: 'setPlayerSettings',
    player: { ...DEFAULT_PLAYER_SETTINGS, glideMilliseconds },
});

const STOPPING: Action = { type: 'setEnding', ending: 'stop' };

const STACCATO: Action = { type: 'setEnding', ending: 'staccato' };

/** The share of a staccato tab's hold that is heard, which the whole project shares. */
const staccatoShareOf = (staccatoPercent: number): Action => ({
    type: 'setPlayerSettings',
    player: { ...DEFAULT_PLAYER_SETTINGS, staccatoPercent },
});

/** A second tab, opened behind the tab in front and brought to the front. */
const SECOND_TAB: Action[] = [{ type: 'addTab' }, { type: 'takeOpenedFocus' }];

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

    it('strikes a chord following one started on a tab that stops, however long a slide takes', () => {
        const page = pageWith(glideOf(120), STOPPING);
        page.start('your chord', C_MAJOR);
        page.start('4:5:6@293.664768Hz', D_MAJOR);

        expect(page.player.struck.length).toBe(2);
        expect(page.player.slid).toEqual([]);
    });

    it('strikes where the tab the sound was started on stops, though the tab in front glides out', () => {
        const page = pageWith(glideOf(120), STOPPING, ...SECOND_TAB, {
            type: 'setEnding',
            ending: 'glide out',
        });
        page.act({ type: 'stepTab', by: -1 });
        page.start('your chord', C_MAJOR);
        page.act({ type: 'stepTab', by: 1 });
        page.start('4:5:6@293.664768Hz', D_MAJOR);

        expect(page.player.struck.length).toBe(2);
        expect(page.player.slid).toEqual([]);
    });

    it('slides where the tab the sound was started on glides out, though the tab in front stops', () => {
        const page = pageWith(glideOf(120), ...SECOND_TAB, STOPPING);
        page.act({ type: 'stepTab', by: -1 });
        page.start('your chord', C_MAJOR);
        page.act({ type: 'stepTab', by: 1 });
        page.start('4:5:6@293.664768Hz', D_MAJOR);

        expect(page.player.struck.length).toBe(1);
        expect(page.player.slid).toHaveLength(1);
    });

    it('strikes where the tab the sound was started on has since been closed', () => {
        const page = pageWith(glideOf(120), ...SECOND_TAB);
        page.start('your chord', C_MAJOR);
        page.act({ type: 'closeActiveTab' });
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

    it('stops the sound where a chord with no notes at all arrives, as a rest does', () => {
        const page = pageWith(glideOf(120));
        page.start('your chord', C_MAJOR);
        page.start('the rest', []);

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

    it('asks for a plain stop where nothing follows the chord, whatever the tab says its end is', () => {
        const gliding = pageWith(glideOf(120));
        gliding.start('your chord', C_MAJOR);
        gliding.toggle('your chord', C_MAJOR);

        const stopping = pageWith(glideOf(120), STOPPING);
        stopping.start('your chord', C_MAJOR);
        stopping.toggle('your chord', C_MAJOR);

        expect([gliding.player.stops, stopping.player.stops]).toEqual([1, 1]);
        expect([gliding.player.slid, stopping.player.slid]).toEqual([[], []]);
    });

    it('slides into another chord asked for while one is sounding', () => {
        const page = pageWith(glideOf(120));
        page.start('your chord', C_MAJOR);
        page.toggle('4:5:6@293.664768Hz', D_MAJOR);

        expect(page.player.slid).toHaveLength(1);
        expect(page.player.stops).toBe(0);
    });
});

describe('a chord cut short on a tab ending with staccato', () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    it('silences a chord played in the run after the share of the tab\'s hold', () => {
        const page = pageWith(STACCATO, staccatoShareOf(50));
        page.startInTheRun('your chord', C_MAJOR);

        page.after(299);
        expect(page.player.stops).toBe(0);
        page.after(1);
        expect(page.player.stops).toBe(1);
        expect(page.player.sounding).toBe(null);
    });

    it('leaves a chord played as a sample on the same tab sounding', () => {
        const page = pageWith(STACCATO, staccatoShareOf(50));
        page.start('your chord', C_MAJOR);

        page.after(5000);
        expect(page.player.stops).toBe(0);
        expect(page.player.sounding).toBe('your chord');
    });

    it('leaves a chord played in the run on a tab that glides out or stops sounding', () => {
        const gliding = pageWith(staccatoShareOf(50));
        gliding.startInTheRun('your chord', C_MAJOR);
        gliding.after(5000);

        const stopping = pageWith(STOPPING, staccatoShareOf(50));
        stopping.startInTheRun('your chord', C_MAJOR);
        stopping.after(5000);

        expect([gliding.player.stops, stopping.player.stops]).toEqual([0, 0]);
    });

    it('sounds a two-beat tab for twice as long as a one-beat tab', () => {
        const page = pageWith(STACCATO, staccatoShareOf(50), { type: 'setBeats', beats: '2' });
        page.startInTheRun('your chord', C_MAJOR);

        page.after(599);
        expect(page.player.stops).toBe(0);
        page.after(1);
        expect(page.player.stops).toBe(1);
    });

    it('leaves the cut where it was set when the share moves after the chord started', () => {
        const page = pageWith(STACCATO, staccatoShareOf(50));
        page.startInTheRun('your chord', C_MAJOR);
        page.act(staccatoShareOf(95));

        page.after(300);
        expect(page.player.stops).toBe(1);
    });

    it('leaves the cut where it was set when the tempo or the beats move after it', () => {
        const slowed = pageWith(STACCATO, staccatoShareOf(50));
        slowed.startInTheRun('your chord', C_MAJOR);
        slowed.act({ type: 'setBeatsPerMinute', beatsPerMinute: 50 });

        const lengthened = pageWith(STACCATO, staccatoShareOf(50));
        lengthened.startInTheRun('your chord', C_MAJOR);
        lengthened.act({ type: 'setBeats', beats: '4' });

        slowed.after(300);
        lengthened.after(300);
        expect([slowed.player.stops, lengthened.player.stops]).toEqual([1, 1]);
    });

    it('leaves a chord started since the cut was set sounding', () => {
        const page = pageWith(STACCATO, staccatoShareOf(50));
        page.startInTheRun('your chord', C_MAJOR);
        page.after(200);
        page.toggle('4:5:6@293.664768Hz', D_MAJOR);

        page.after(400);
        expect(page.player.sounding).toBe('4:5:6@293.664768Hz');
    });

    it('takes nothing away where the sound has already stopped', () => {
        const page = pageWith(STACCATO, staccatoShareOf(50));
        page.startInTheRun('your chord', C_MAJOR);
        act(() => page.player.stop());
        const stoppedAlready = page.player.stops;

        page.after(600);
        expect(page.player.stops).toBe(stoppedAlready);
        expect(page.player.sounding).toBe(null);
    });

    it('is never shorter than the chord\'s own attack and fade together', () => {
        const page = pageWith(
            STACCATO,
            staccatoShareOf(5),
            { type: 'setBeats', beats: '1/2' },
            { type: 'setBeatsPerMinute', beatsPerMinute: 400 },
        );
        page.startInTheRun('your chord', C_MAJOR);

        page.after(24);
        expect(page.player.stops).toBe(0);
        page.after(1);
        expect(page.player.stops).toBe(1);
    });

    it('strikes a chord starting while a staccato chord still sounds, however long the glide', () => {
        const page = pageWith(STACCATO, {
            type: 'setPlayerSettings',
            player: { ...DEFAULT_PLAYER_SETTINGS, staccatoPercent: 50, glideMilliseconds: 500 },
        });
        page.startInTheRun('your chord', C_MAJOR);
        page.after(100);
        page.start('4:5:6@293.664768Hz', D_MAJOR);

        expect(page.player.struck.length).toBe(2);
        expect(page.player.slid).toEqual([]);
    });
});
