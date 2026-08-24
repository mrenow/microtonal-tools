import type { History, StoreAction } from './history';
import { initialState, reducer } from './reducer';
import type { Action, AppState } from './rememberedState';

/** The store as the page holds it, for a test that renders a hook or a card against it. */
export const storeHolding = (history: History, dispatch: (action: StoreAction) => void) => ({
    state: history.page,
    dispatch,
    changesEitherSide: { behind: history.behind.length > 0, ahead: history.ahead.length > 0 },
});

/** Puts a page through a run of changes, as working in it would. */
export const apply = (state: AppState, ...actions: Action[]): AppState =>
    actions.reduce(reducer, state);

/** A chord of whole numbers written out in full, as everything that keeps a chord writes one. */
export const MAJOR_TRIAD = '4:5:6@261.625565Hz';

/**
 * A page with a chord in the field, one chord pinned and sounded, and a second tab behind it.
 *
 * The second tab opens as a copy of the first, so it carries that tab's pin, the chord it sounds
 * and its colour before its own chord, base note and bend are typed into it.
 */
export const workedOn = (): AppState =>
    apply(
        initialState(),
        { type: 'setChordText', chordText: '4:5:6' },
        { type: 'setLowestNumberLimit', lowestNumberLimit: 96 },
        { type: 'togglePinned', chord: MAJOR_TRIAD },
        { type: 'setLastPlayed', chord: MAJOR_TRIAD },
        { type: 'setSortColumn', sortColumn: 'complexity' },
        { type: 'addTab' },
        { type: 'takeOpenedFocus' },
        { type: 'setChordText', chordText: '700, 1100' },
        { type: 'setBendCents', bendCents: -3.5 },
        { type: 'setReferenceText', referenceText: 'A4' },
        { type: 'setPlayOnTabChange', playOnTabChange: true },
        { type: 'setSoundFollowsTheField', soundFollowsTheField: true },
        {
            type: 'setPlayerSettings',
            player: { volume: 0.2, sound: 'square', glideMilliseconds: 120, staccatoPercent: 40 },
        },
        { type: 'setWaveformWindowSeconds', seconds: 0.2 },
    );

/** A page holding one tab, whose chord is written as whole numbers on a pitch of its own. */
export const oneRatioChord = (): AppState =>
    apply(
        initialState(),
        { type: 'setChordText', chordText: '4:5:6@440Hz' },
        { type: 'togglePinned', chord: '4:5:6@440Hz' },
        { type: 'setLastPlayed', chord: '4:5:6@440Hz' },
    );

/**
 * A page holding two sounds of its own, the second of them open on the Sounds screen.
 *
 * The first is a copy of a built-in, so it arrives with a run of harmonics already placed; the
 * second is a copy of the first with one harmonic more, so a test has a sound whose harmonics came
 * from another sound of the project's.
 */
export const withSoundsOfItsOwn = (): AppState => {
    const copied = apply(oneRatioChord(), {
        type: 'addSoundCopiedFrom',
        from: 'organ',
        name: 'My organ',
    });
    const [organ] = copied.sounds;
    const twinned = apply(copied, {
        type: 'addSoundCopiedFrom',
        from: organ.id,
        name: 'My organ again',
    });
    return apply(twinned, {
        type: 'addHarmonic',
        id: twinned.sounds[1].id,
        multiple: 3.01,
        decibels: -12,
    });
};
