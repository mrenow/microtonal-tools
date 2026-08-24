import { fireEvent, render, screen } from '@testing-library/react';
import { useReducer, type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import type { Autoplay } from '../hooks/useAutoplay';
import { hotkeyTextFor, labelNamingHotkey } from '../lib/hotkeys';
import { historyReducer, stamping, startingFrom } from '../store/history';
import { initialState } from '../store/reducer';
import type { Action } from '../store/rememberedState';
import { apply, storeHolding } from '../store/statesUnderTest';
import { StoreContext } from '../store/useStore';
import { SoundBar } from './SoundBar';

/** An autoplay that only records which of its entry points a control asked for. */
function autoplayUnderTest(): Autoplay & { asked: string[] } {
    const asked: string[] = [];
    return {
        asked,
        running: false,
        toggle: () => asked.push('toggle'),
        fromTheStart: () => asked.push('fromTheStart'),
        stop: () => asked.push('stop'),
        interrupt: () => asked.push('interrupt'),
    };
}

/**
 * The Sound Bar over a page of three tabs, with an autoplay whose entry points are recorded.
 *
 * Further changes are given as a function of the tabs' ids, since a tab's id is drawn at random as
 * the page is set up.
 */
function barOver(andThen: (order: string[]) => Action[] = () => []) {
    const autoplay = autoplayUnderTest();

    function Page({ children }: { children: ReactNode }) {
        const [history, stamp] = useReducer(historyReducer, undefined, () => {
            const three = apply(initialState(), { type: 'addTab' }, { type: 'addTab' });
            const order = three.tabs.map((tab) => tab.id);
            return startingFrom(apply(three, ...andThen(order)));
        });
        return (
            <StoreContext.Provider value={storeHolding(history, stamping(stamp))}>
                {children}
            </StoreContext.Provider>
        );
    }

    render(
        <Page>
            <SoundBar autoplay={autoplay} />
        </Page>,
    );

    return {
        autoplay,
        fromTheFirst: () => screen.getByTestId('autoplay-from-start'),
        play: () => screen.getByTestId('autoplay'),
        glide: () => screen.getByTestId('glide') as HTMLInputElement,
        staccato: () => screen.getByTestId('staccato') as HTMLInputElement,
        sound: () => screen.getByTestId('sound') as HTMLSelectElement,
        playOnMovingTab: () => screen.getByTestId('play-on-tab-change') as HTMLInputElement,
        followTheField: () => screen.getByTestId('sound-follows-the-field') as HTMLInputElement,
    };
}

describe('the controls that play the tabs in turn', () => {
    it('asks for a run from the first tab when the control beside play is pressed', () => {
        const bar = barOver();
        fireEvent.click(bar.fromTheFirst());

        expect(bar.autoplay.asked).toEqual(['fromTheStart']);
    });

    it('leaves the play control starting and stopping the run as it did', () => {
        const bar = barOver();
        fireEvent.click(bar.play());

        expect(bar.autoplay.asked).toEqual(['toggle']);
    });

    it('says on both controls how many tabs the run covers', () => {
        const bar = barOver((order) => [
            { type: 'selectTab', id: order[1] },
            { type: 'selectTab', id: order[2], add: true },
        ]);

        expect(bar.fromTheFirst().getAttribute('aria-label')).toBe(
            labelNamingHotkey('Play the 2 picked-out tabs from the first', 'playFromTheStart'),
        );
        expect(bar.play().getAttribute('aria-label')).toBe(
            'Play the 2 picked-out tabs in turn from this one',
        );
    });

    it('names the shortcut for playing from the first, on hover and aloud alike', () => {
        const bar = barOver();
        const named = bar.fromTheFirst().getAttribute('aria-label');

        expect(named).toContain(hotkeyTextFor('playFromTheStart'));
        expect(bar.fromTheFirst().getAttribute('title')).toBe(named);
    });

    it('names no shortcut on the control that starts and stops a run', () => {
        const bar = barOver();

        expect(bar.play().getAttribute('aria-label')).not.toContain(hotkeyTextFor('toggleSound'));
        expect(bar.play().getAttribute('title')).toBe(bar.play().getAttribute('aria-label'));
    });
});

describe('how long a chord takes to slide into the next', () => {
    it('opens at no slide at all, so a project sounds as it always did', () => {
        expect(barOver().glide().value).toBe('0');
    });

    it('runs from no slide at all to half a second, and is shared by every tab', () => {
        const bar = barOver();
        expect(bar.glide().min).toBe('0');
        expect(bar.glide().max).toBe('500');

        fireEvent.change(bar.glide(), { target: { value: '250' } });
        expect(bar.glide().value).toBe('250');
    });

    it('says the milliseconds it stands at beside its name', () => {
        const bar = barOver();
        fireEvent.change(bar.glide(), { target: { value: '120' } });

        expect(bar.glide().closest('label')?.textContent).toBe('Glide 120 ms');
    });
});

describe('what share of a staccato tab\'s hold is heard', () => {
    it('opens halfway, so a tab turned to staccato is heard short straight away', () => {
        expect(barOver().staccato().value).toBe('50');
    });

    it('runs from a twentieth to nineteen twentieths in fives, and is shared by every tab', () => {
        const bar = barOver();
        expect(bar.staccato().min).toBe('5');
        expect(bar.staccato().max).toBe('95');
        expect(bar.staccato().step).toBe('5');

        fireEvent.change(bar.staccato(), { target: { value: '25' } });
        expect(bar.staccato().value).toBe('25');
    });

    it('says the share it stands at beside its name', () => {
        const bar = barOver();
        fireEvent.change(bar.staccato(), { target: { value: '25' } });

        expect(bar.staccato().closest('label')?.textContent).toBe('Staccato 25 %');
    });

    it('stands beside the slide', () => {
        const bar = barOver();
        const controls = [...screen.getByTestId('sound-bar').querySelectorAll('input[type=range]')];

        expect(controls.indexOf(bar.staccato())).toBe(controls.indexOf(bar.glide()) + 1);
    });
});

describe('the sound every chord is played in', () => {
    it('offers nine sounds, the four it always had before the five added beside them', () => {
        const listed = [...barOver().sound().options].map((option) => option.value);

        expect(listed).toEqual([
            'sine',
            'triangle',
            'sawtooth',
            'square',
            'organ',
            'clarinet',
            'harmonic stack',
            'soft square',
            'soft sawtooth',
        ]);
    });

    it('stands where the project holds it, and keeps what it is moved to', () => {
        const bar = barOver();
        expect(bar.sound().value).toBe('triangle');

        fireEvent.change(bar.sound(), { target: { value: 'soft sawtooth' } });
        expect(bar.sound().value).toBe('soft sawtooth');
    });
});

describe('what the bar offers of the output', () => {
    it('holds the volume, the sound and the slide, and nothing to set a fade length by', () => {
        const bar = barOver();

        expect(screen.getByTestId('volume')).toBeTruthy();
        expect(bar.sound()).toBeTruthy();
        expect(bar.glide()).toBeTruthy();
        expect(screen.queryByTestId('decay')).toBeNull();
        expect(screen.getByTestId('sound-bar').textContent).not.toMatch(/decay|fade/i);
    });
});

describe('the two playback settings', () => {
    it('carries both in the bar, each off until it is turned on and keeping what it is set to', () => {
        const bar = barOver();
        expect(bar.playOnMovingTab().checked).toBe(false);
        expect(bar.followTheField().checked).toBe(false);

        fireEvent.click(bar.playOnMovingTab());
        expect(bar.playOnMovingTab().checked).toBe(true);
        expect(bar.followTheField().checked).toBe(false);

        fireEvent.click(bar.followTheField());
        expect(bar.playOnMovingTab().checked).toBe(true);
        expect(bar.followTheField().checked).toBe(true);
    });

    it('names each in full', () => {
        const bar = barOver();

        expect(bar.playOnMovingTab().closest('label')?.textContent).toBe(
            'Play the chord on moving tab',
        );
        expect(bar.followTheField().closest('label')?.textContent).toBe(
            'Follow the chord field while playing',
        );
    });
});

describe('how fast the tabs play in turn', () => {
    it('is labelled bpm, short enough to sit on one line over its field', () => {
        barOver();

        expect((screen.getByLabelText('bpm') as HTMLInputElement).value).toBe('100');
    });
});
