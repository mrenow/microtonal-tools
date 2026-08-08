import { fireEvent, render, screen } from '@testing-library/react';
import { useReducer, type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { historyReducer, stamping, startingFrom } from '../store/history';
import { initialState } from '../store/reducer';
import type { Action } from '../store/rememberedState';
import { apply, storeHolding } from '../store/statesUnderTest';
import { StoreContext } from '../store/useStore';
import { SettingsMenu } from './SettingsMenu';

/** The Settings window open over a page put through the given changes. */
function settingsWindow(...actions: Action[]) {
    return openSettings(...actions).concertPitch;
}

/** Every control of the Settings window, over a page put through the given changes. */
function openSettings(...actions: Action[]) {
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
            <SettingsMenu />
        </Page>,
    );
    fireEvent.click(screen.getByTestId('settings'));
    return {
        concertPitch: screen.getByTestId('concert-pitch') as HTMLInputElement,
        nearestNames: screen.getByTestId('nearest-names') as HTMLSelectElement,
    };
}

/** Types into the field and leaves it, which is what keeps what was typed. */
function keep(field: HTMLInputElement, typed: string) {
    fireEvent.change(field, { target: { value: typed } });
    fireEvent.blur(field);
}

describe('the pitch the note name A4 stands at', () => {
    it('opens at 440 Hz', () => {
        expect(settingsWindow().value).toBe('440');
    });

    it('says the span it takes', () => {
        const field = settingsWindow();
        expect(field.min).toBe('380');
        expect(field.max).toBe('500');
    });

    it('keeps a pitch inside the span, decimals included', () => {
        const field = settingsWindow();
        keep(field, '432');
        expect(field.value).toBe('432');

        keep(field, '442.5');
        expect(field.value).toBe('442.5');
    });

    it('puts back what it held for a pitch outside the span', () => {
        const field = settingsWindow();
        keep(field, '43');
        expect(field.value).toBe('440');

        keep(field, '4400');
        expect(field.value).toBe('440');
    });

    it('puts back what it held for anything that is no number at all', () => {
        const field = settingsWindow();
        keep(field, 'baroque');
        expect(field.value).toBe('440');
    });

    it('shows the pitch a project was opened at', () => {
        expect(settingsWindow({ type: 'setConcertPitch', hz: 415 }).value).toBe('415');
    });
});

describe('which grid the chords that fit are spelled on', () => {
    it('opens on twelve tones', () => {
        expect(openSettings().nearestNames.value).toBe('12');
    });

    it('offers the two grids and no spelling at all', () => {
        const { nearestNames } = openSettings();
        expect([...nearestNames.options].map((option) => option.textContent)).toEqual([
            'Off',
            '12-tone',
            '24-tone',
        ]);
    });

    it('keeps each of the three settings', () => {
        const { nearestNames } = openSettings();

        fireEvent.change(nearestNames, { target: { value: '24' } });
        expect(nearestNames.value).toBe('24');

        fireEvent.change(nearestNames, { target: { value: 'off' } });
        expect(nearestNames.value).toBe('off');

        fireEvent.change(nearestNames, { target: { value: '12' } });
        expect(nearestNames.value).toBe('12');
    });

    it('shows the grid a project was opened on', () => {
        expect(
            openSettings({ type: 'setNearestNames', nearestNames: 24 }).nearestNames.value,
        ).toBe('24');
    });
});
