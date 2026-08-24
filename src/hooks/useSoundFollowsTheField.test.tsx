import { act, render } from '@testing-library/react';
import { useReducer, type ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_PLAYER_SETTINGS } from '../lib/chordPlayer';
import { parseChordInput as parseChordInputAgainst } from '../lib/parseChordInput';
import { readFixedNoteExpression as readFixedNoteExpressionAgainst } from '../lib/noteExpression';
import type { Player } from '../lib/usePlayer';
import { historyReducer, stamping, startingFrom, type StoreAction } from '../store/history';
import { initialState } from '../store/reducer';
import type { Action } from '../store/rememberedState';
import { MAJOR_TRIAD, apply, storeHolding } from '../store/statesUnderTest';
import { StoreContext, useActiveTab, useAppState } from '../store/useStore';
import { useSoundFollowsTheField } from './useSoundFollowsTheField';
import { useStartChord, type StartChord } from './useStartChord';



/** What the stand-in player was asked to sound, in place of the Web Audio graph. */
type Sounded = { chord: string; frequencies: number[] };

function playerUnderTest(): Player & { sounded: Sounded[]; slid: Sounded[] } {
    const player = {
        sounded: [] as Sounded[],
        slid: [] as Sounded[],
        sounding: null as string | null,
        soundingFrequencies: [] as number[],
        callSoundingBy: () => {},
        play: (chord: string, frequencies: number[]) => {
            player.sounded.push({ chord, frequencies });
            player.sounding = chord;
            player.soundingFrequencies = frequencies;
        },
        stop: () => {
            player.sounding = null;
            player.soundingFrequencies = [];
        },
        soundAtVolumes: () => {},
        soundAtFrequencies: (chord: string, frequencies: number[]) => {
            player.slid.push({ chord, frequencies });
            player.sounding = chord;
            player.soundingFrequencies = frequencies;
            return true;
        },
        soundNote: () => {},
        readWaveform: () => null,
    };
    return player;
}

/** A page whose fields can be committed into, with the sound and the run through the tabs recorded. */
function pageWith(...actions: Action[]) {
    const player = playerUnderTest();
    const runStopped = { times: 0 };
    let dispatchTo: (action: StoreAction) => void = () => {};
    let startChord: StartChord = { start: () => {}, toggle: () => {} };

    function Following() {
        const tab = useActiveTab();
        const { concertPitchHz } = useAppState();
        const referenceHz = readFixedNoteExpressionAgainst(tab.referenceText, concertPitchHz).hz;
        const notes =
            parseChordInputAgainst(tab.chordText, referenceHz, concertPitchHz).notes?.map(
                (note) => note.cents,
            ) ?? null;
        startChord = useStartChord(player);
        useSoundFollowsTheField(notes, referenceHz, player, startChord, () => {
            runStopped.times += 1;
        });
        return null;
    }

    function Page({ children }: { children: ReactNode }) {
        const [history, stamp] = useReducer(historyReducer, undefined, () =>
            startingFrom(apply(initialState(), ...actions)),
        );
        const dispatch = stamping(stamp);
        dispatchTo = dispatch;
        return (
            <StoreContext.Provider value={storeHolding(history, dispatch)}>
                {children}
            </StoreContext.Provider>
        );
    }

    render(
        <Page>
            <Following />
        </Page>,
    );

    return {
        player,
        runStopped,
        act: (action: StoreAction) => act(() => dispatchTo(action)),
        /** Puts a chord in the field and starts it, as the square control beside the field does. */
        startTheFieldsChord: (frequencies: number[]) =>
            act(() => startChord.start('your chord', frequencies, 'as a sample')),
        /** Lets this many milliseconds go by on the page's own clock. */
        after: (milliseconds: number) => act(() => vi.advanceTimersByTime(milliseconds)),
    };
}

const following: Action = { type: 'setSoundFollowsTheField', soundFollowsTheField: true };
/** A slide of 120 ms, which the whole project shares. */
const gliding: Action = {
    type: 'setPlayerSettings',
    player: { ...DEFAULT_PLAYER_SETTINGS, glideMilliseconds: 120 },
};
const yourTriad: Action = { type: 'setChordText', chordText: '0, 400, 700' };

/** 0, 400, 700 cents above C4, to the tenth of a hertz the tests read them to. */
const YOUR_TRIAD_HZ = [261.6, 329.6, 392.0];
/** 0, 386, 702 cents above C4. */
const RETUNED_HZ = [261.6, 327.0, 392.4];

const toATenth = (frequencies: number[]) =>
    frequencies.map((hz) => Math.round(hz * 10) / 10);

describe('following the chord field while a chord is playing', () => {
    it('plays the chord again at its new pitches when the chord field is kept', () => {
        const page = pageWith(following, yourTriad);
        page.startTheFieldsChord(YOUR_TRIAD_HZ);
        page.act({ type: 'setChordText', chordText: '0, 386, 702' });

        expect(page.player.sounded.length).toBe(2);
        expect(toATenth(page.player.sounded[1].frequencies)).toEqual(RETUNED_HZ);
        expect(page.player.sounded[1].chord).toBe('your chord');
    });

    it('plays the chord again at its new pitches when the base note is kept', () => {
        const page = pageWith(following, yourTriad);
        page.startTheFieldsChord(YOUR_TRIAD_HZ);
        page.act({ type: 'setReferenceText', referenceText: 'A4' });

        expect(toATenth(page.player.sounded[1].frequencies)).toEqual([440.0, 554.4, 659.3]);
    });

    it('plays the chord again when a change is taken back', () => {
        const page = pageWith(following, yourTriad);
        page.startTheFieldsChord(YOUR_TRIAD_HZ);
        page.act({ type: 'setChordText', chordText: '0, 386, 702' });
        page.act({ type: 'undo' });

        expect(toATenth(page.player.sounded[2].frequencies)).toEqual(YOUR_TRIAD_HZ);
    });

    it('plays nothing while the setting is off', () => {
        const page = pageWith(yourTriad);
        page.startTheFieldsChord(YOUR_TRIAD_HZ);
        page.act({ type: 'setChordText', chordText: '0, 386, 702' });

        expect(page.player.sounded.length).toBe(1);
    });

    it('starts no sound while nothing is sounding', () => {
        const page = pageWith(following, yourTriad);
        page.act({ type: 'setChordText', chordText: '0, 386, 702' });

        expect(page.player.sounded).toEqual([]);
    });

    it('leaves the sound as it is when the field holds no chord that reads', () => {
        const page = pageWith(following, yourTriad);
        page.startTheFieldsChord(YOUR_TRIAD_HZ);
        page.act({ type: 'setChordText', chordText: '0, 40x, 700' });

        expect(page.player.sounded.length).toBe(1);
        expect(page.player.sounding).toBe('your chord');
    });

    it('plays nothing for a chord kept that comes to the notes already sounding', () => {
        const page = pageWith(following, yourTriad);
        page.startTheFieldsChord(YOUR_TRIAD_HZ);
        page.act({ type: 'setChordText', chordText: '0 400.0 700' });

        expect(page.player.sounded.length).toBe(1);
    });

    it('leaves a chord carrying its own pitch sounding where it stands', () => {
        const page = pageWith(following, yourTriad, {
            type: 'setLastPlayed',
            chord: MAJOR_TRIAD,
        });
        page.startTheFieldsChord([261.6, 327.0, 392.4]);
        page.act({ type: 'setChordText', chordText: '0, 386, 702' });

        expect(page.player.sounded.length).toBe(1);
    });

    it('leaves a chord chosen by hand sounding once, the choosing having played it', () => {
        const page = pageWith(following, yourTriad);
        page.startTheFieldsChord(YOUR_TRIAD_HZ);
        page.act({ type: 'setLastPlayed', chord: MAJOR_TRIAD });

        expect(page.player.sounded.length).toBe(1);
    });

    it('gives way to the chord in the field when the sounding chord cannot be worked out', () => {
        const page = pageWith(following, yourTriad, {
            type: 'setLastPlayed',
            chord: 'a chord this release cannot read',
        });
        page.startTheFieldsChord(YOUR_TRIAD_HZ);
        page.act({ type: 'setChordText', chordText: '0, 386, 702' });

        expect(page.player.sounded.length).toBe(2);
        expect(page.player.sounded[1].chord).toBe('your chord');
        expect(toATenth(page.player.sounded[1].frequencies)).toEqual(RETUNED_HZ);
    });

    it('stops a run through the tabs on a chord kept, leaving the new chord sounding', () => {
        const page = pageWith(following, yourTriad);
        page.startTheFieldsChord(YOUR_TRIAD_HZ);
        page.act({ type: 'setChordText', chordText: '0, 386, 702' });

        expect(page.runStopped.times).toBe(1);
    });

    it('plays nothing and stops no run on moving to another tab', () => {
        const page = pageWith(following, yourTriad, { type: 'addTab' }, {
            type: 'setChordText',
            chordText: '0, 386, 702',
        });
        page.startTheFieldsChord(RETUNED_HZ);
        page.act({ type: 'stepTab', by: -1 });

        expect(page.player.sounded.length).toBe(1);
        expect(page.runStopped.times).toBe(0);
    });

    it('slides the chord played again into its new pitches while a slide takes some time', () => {
        const page = pageWith(following, gliding, yourTriad);
        page.startTheFieldsChord(YOUR_TRIAD_HZ);
        page.act({ type: 'setChordText', chordText: '0, 386, 702' });

        expect(page.player.sounded.length).toBe(1);
        expect(toATenth(page.player.slid[0].frequencies)).toEqual(RETUNED_HZ);
    });

    it('strikes the chord played again on a tab whose chord ends with a stop', () => {
        const page = pageWith(following, gliding, yourTriad, { type: 'setEnding', ending: 'stop' });
        page.startTheFieldsChord(YOUR_TRIAD_HZ);
        page.act({ type: 'setChordText', chordText: '0, 386, 702' });

        expect(page.player.slid).toEqual([]);
        expect(toATenth(page.player.sounded[1].frequencies)).toEqual(RETUNED_HZ);
    });
});

describe('the concert pitch moving while a chord is sounding', () => {
    it('plays the chord again at its new pitches with the setting off', () => {
        const page = pageWith(yourTriad);
        page.startTheFieldsChord(YOUR_TRIAD_HZ);
        page.act({ type: 'setConcertPitch', hz: 432 });

        expect(page.player.sounded.length).toBe(2);
        expect(toATenth(page.player.sounded[1].frequencies)).toEqual([256.9, 323.6, 384.9]);
    });

    it('leaves a run through the tabs to step on in the new tuning', () => {
        const page = pageWith(yourTriad);
        page.startTheFieldsChord(YOUR_TRIAD_HZ);
        page.act({ type: 'setConcertPitch', hz: 432 });

        expect(page.runStopped.times).toBe(0);
    });

    it('leaves a sounding chord written in hertz alone, its pitches not having moved', () => {
        const page = pageWith(
            { type: 'setChordText', chordText: '4:5:6@440Hz' },
            { type: 'setLastPlayed', chord: '4:5:6@440Hz' },
        );
        page.startTheFieldsChord([440, 550, 660]);
        page.act({ type: 'setConcertPitch', hz: 432 });

        expect(page.player.sounded.length).toBe(1);
    });

    it('starts no sound while nothing is sounding', () => {
        const page = pageWith(yourTriad);
        page.act({ type: 'setConcertPitch', hz: 432 });

        expect(page.player.sounded).toEqual([]);
    });
});

describe('a chord played again on a tab that ends with staccato', () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    it('sounds on as a sample does, the tab\'s ending taking nothing away from it', () => {
        const page = pageWith(following, yourTriad, { type: 'setEnding', ending: 'staccato' });
        page.startTheFieldsChord(YOUR_TRIAD_HZ);
        page.act({ type: 'setChordText', chordText: '0, 386, 702' });

        page.after(5000);
        expect(page.player.sounding).toBe('your chord');
    });
});
