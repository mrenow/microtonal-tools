import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useReducer, type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import type { ChordLoudness, PlayerSettings } from '../lib/chordPlayer';
import { shapeOf } from '../lib/sounds';
import type { CustomSound, Harmonic, SoundName } from '../lib/customSound';
import { historyReducer, stamping, startingFrom } from '../store/history';
import { activeTabOf, initialState } from '../store/reducer';
import type { Action, AppState } from '../store/rememberedState';
import { apply, storeHolding } from '../store/statesUnderTest';
import { StoreContext } from '../store/useStore';
import { ChordVolume } from './ChordVolume';

/** Three notes an octave apart, which is what a chord of three sounds at. */
const THREE_NOTES = [220, 440, 660];

/** The fader over a page whose output volume and chord volume are set as the test wants them. */
function faderOver(frequencies: number[], ...changes: Change[]) {
    const heard: ChordLoudness[] = [];
    let page = initialState();

    function Page({ children }: { children: ReactNode }) {
        const [history, stamp] = useReducer(historyReducer, undefined, () =>
            startingFrom(applyInTurn(initialState(), changes)),
        );
        page = history.page;
        return (
            <StoreContext.Provider value={storeHolding(history, stamping(stamp))}>
                {children}
            </StoreContext.Provider>
        );
    }

    render(
        <Page>
            <ChordVolume
                frequencies={frequencies}
                onLoudnessChanged={(loudness) => heard.push(loudness)}
            />
        </Page>,
    );

    return {
        heard,
        kept: () => activeTabOf(page).chordVolume,
        slider: () => screen.getByTestId('chord-volume-slider') as HTMLInputElement,
        markAt: () => screen.queryByTestId('chord-volume-full-scale')?.dataset.fullScaleAt ?? null,
    };
}

const outputAt = (volume: number, sound: SoundName = 'sine'): Action => ({
    type: 'setPlayerSettings',
    player: {
        volume,
        sound,
        glideMilliseconds: 0,
        staccatoPercent: 50,
    } satisfies PlayerSettings,
});

/**
 * A change to the page, or one worked out from the page as it stands when it is made.
 *
 * A sound is given an id of its own as it is built, so anything acting on that sound has to read
 * the id off the page rather than name it.
 */
type Change = Action | ((state: AppState) => Action);

const applyInTurn = (state: AppState, changes: Change[]): AppState =>
    changes.reduce(
        (page, change) => apply(page, typeof change === 'function' ? change(page) : change),
        state,
    );

/** The sound the reader built, which is the only one these tests put on the page. */
const builtSoundOf = (state: AppState): CustomSound => state.sounds[0];

/**
 * A sound of the reader's own, holding the note itself and whatever harmonics are named beside it.
 *
 * It is begun as a copy of a sine, which arrives holding the note alone, and then given its
 * harmonics one at a time.
 */
const soundBuiltOf = (harmonics: Harmonic[]): Change[] => [
    { type: 'addSoundCopiedFrom', from: 'sine', name: 'Built' },
    ...harmonics.map(
        ({ multiple, decibels }): Change =>
            (state) => ({ type: 'addHarmonic', id: builtSoundOf(state).id, multiple, decibels }),
    ),
];

/** The output pointed at the sound the reader built, at this volume. */
const outputOnTheBuiltSound =
    (volume: number): Change =>
    (state) => outputAt(volume, builtSoundOf(state).id);

describe('the chord volume fader', () => {
    it('stands where the tab holds it', () => {
        const fader = faderOver(THREE_NOTES, { type: 'setChordVolume', chordVolume: 0.8 });
        expect(fader.slider().value).toBe('0.8');
    });

    it('opens halfway, where the chord sounds as loud as its notes alone make it', () => {
        expect(faderOver(THREE_NOTES).slider().value).toBe('0.5');
    });

    it('keeps what it is moved to on the tab', () => {
        const fader = faderOver(THREE_NOTES);
        fireEvent.change(fader.slider(), { target: { value: '0.25' } });
        expect(fader.kept()).toBe(0.25);
    });

    it('hands the new loudness on, so a move is heard while it happens', () => {
        const fader = faderOver(THREE_NOTES, { type: 'setNoteVolume', note: 0, volume: 0.9 });
        fireEvent.change(fader.slider(), { target: { value: '0.25' } });
        expect(fader.heard).toEqual([{ notes: [0.9], chord: 0.25 }]);
    });
});

describe('the mark where a chord would pass full scale', () => {
    it('stands five sixths up for a chord of three at an output volume of 0.6', () => {
        expect(faderOver(THREE_NOTES, outputAt(0.6)).markAt()).toBe((5 / 6).toFixed(3));
    });

    it('stands exactly halfway at full output, so any boost passes full scale', () => {
        expect(faderOver(THREE_NOTES, outputAt(1)).markAt()).toBe('0.500');
    });

    it('comes down the fader for a chord reaching further past the output volume', () => {
        const twelve = Array.from({ length: 12 }, (_unused, note) => 200 * (note + 1));
        expect(faderOver(twelve, outputAt(0.6)).markAt()).toBe((1 / (1.2 * Math.sqrt(2))).toFixed(3));
    });

    it('is absent while the whole fader fits under full scale', () => {
        expect(faderOver(THREE_NOTES, outputAt(0.45)).markAt()).toBeNull();
        expect(faderOver(THREE_NOTES, outputAt(0.5)).markAt()).toBeNull();
    });

    it('comes down the fader for a sound reaching further than a sine', () => {
        const onSoftSawtooth = faderOver(THREE_NOTES, outputAt(0.6, 'soft sawtooth')).markAt();

        // Where the same chord on a sine stands five sixths up, as the mark above says.
        expect(onSoftSawtooth).toBe(
            (1 / (1.2 * Math.sqrt(shapeOf('soft sawtooth').peak))).toFixed(3),
        );
        expect(Number(onSoftSawtooth)).toBeLessThan(5 / 6);
    });

    it('is absent while the field holds no chord to pass full scale', () => {
        expect(faderOver([], outputAt(1)).markAt()).toBeNull();
    });

    it("reads a sound the reader built off that sound's own harmonics", () => {
        // A sound holding the note alone reaches exactly as far as a sine, which is what it says.
        const alone = faderOver(THREE_NOTES, ...soundBuiltOf([]), outputOnTheBuiltSound(0.6));
        expect(alone.markAt()).toBe((5 / 6).toFixed(3));
    });

    it('brings the mark down the fader as a harmonic is added and up as one is quietened', () => {
        const markWith = (harmonics: Harmonic[]) => {
            // Each sound is read on a page of its own, so only one fader is ever on screen.
            cleanup();
            const fader = faderOver(THREE_NOTES, ...soundBuiltOf(harmonics), outputOnTheBuiltSound(0.6));
            return Number(fader.markAt());
        };

        const alone = markWith([]);
        const withAQuietOne = markWith([{ multiple: 2, decibels: -40 }]);
        const withALoudOne = markWith([{ multiple: 2, decibels: 0 }]);

        expect(withALoudOne).toBeLessThan(withAQuietOne);
        expect(withAQuietOne).toBeLessThan(alone);
    });
});
