import { fireEvent, render, screen } from '@testing-library/react';
import { useReducer, type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { MOST_HARMONICS } from '../lib/customSound';
import { SOUNDS } from '../lib/sounds';
import { historyReducer, stamping, startingFrom } from '../store/history';
import { initialState } from '../store/reducer';
import type { AppState } from '../store/rememberedState';
import { storeHolding, withSoundsOfItsOwn } from '../store/statesUnderTest';
import { StoreContext, useAppState } from '../store/useStore';
import { SoundPicker } from './SoundPicker';

/** The sound picker over a page, with what the page remembers readable as it changes. */
function pickerOver(opensOn: AppState = initialState()) {
    const seen = { state: opensOn };

    function Probe() {
        seen.state = useAppState();
        return null;
    }

    function Page({ children }: { children: ReactNode }) {
        const [history, stamp] = useReducer(historyReducer, undefined, () =>
            startingFrom(opensOn),
        );
        return (
            <StoreContext.Provider value={storeHolding(history, stamping(stamp))}>
                {children}
            </StoreContext.Provider>
        );
    }

    render(
        <Page>
            <SoundPicker />
            <Probe />
        </Page>,
    );

    const open = () => fireEvent.click(screen.getByTestId('open-sound-picker'));

    return {
        seen,
        open,
        named: () => screen.getByTestId('open-sound-picker').textContent,
        listed: () =>
            [...screen.getByTestId('sound-picker-options').querySelectorAll('input')].map(
                (field) => (field as HTMLInputElement).value,
            ),
    };
}

describe('what the picker lists', () => {
    it('names the sound being edited', () => {
        const picker = pickerOver(withSoundsOfItsOwn());

        expect(picker.named()).toContain('My organ again');
    });

    it('lists the project\'s own sounds and never the nine the app offers', () => {
        const picker = pickerOver(withSoundsOfItsOwn());
        picker.open();

        expect(picker.listed()).toEqual(['My organ', 'My organ again']);
        for (const sound of SOUNDS) {
            expect(screen.queryByDisplayValue(sound)).toBeNull();
        }
    });

    it('offers a new sound while the project holds none at all', () => {
        const picker = pickerOver();
        expect(picker.named()).toContain('No sound yet');

        picker.open();
        expect(screen.getByTestId('new-sound')).toBeTruthy();
        expect(picker.listed()).toEqual([]);
    });
});

describe('working on the sounds a project holds', () => {
    it('renames one where its name is read', () => {
        const picker = pickerOver(withSoundsOfItsOwn());
        picker.open();
        const field = screen.getByDisplayValue('My organ');

        fireEvent.change(field, { target: { value: 'Pipes' } });
        fireEvent.keyDown(field, { key: 'Enter' });

        expect(picker.seen.state.sounds.map((sound) => sound.name)).toEqual([
            'Pipes',
            'My organ again',
        ]);
    });

    it('opens a sound for editing as its name takes the caret', () => {
        const picker = pickerOver(withSoundsOfItsOwn());
        picker.open();
        fireEvent.focus(screen.getByDisplayValue('My organ'));

        expect(picker.seen.state.editingSoundId).toBe(picker.seen.state.sounds[0].id);
    });

    it('drops a sound when its × is pressed', () => {
        const picker = pickerOver(withSoundsOfItsOwn());
        picker.open();
        fireEvent.click(screen.getByRole('button', { name: 'Delete My organ' }));

        expect(picker.seen.state.sounds.map((sound) => sound.name)).toEqual(['My organ again']);
    });
});

describe('taking a copy of a sound', () => {
    it('opens Copy From from the item at the end of the list', () => {
        const picker = pickerOver();
        picker.open();
        fireEvent.click(screen.getByTestId('new-sound'));

        expect(screen.getByTestId('copy-from-built-in')).toBeTruthy();
    });

    it('takes every harmonic a soft sawtooth may hold into the new sound, and edits it', () => {
        const picker = pickerOver();
        picker.open();
        fireEvent.click(screen.getByTestId('new-sound'));
        fireEvent.click(screen.getByRole('button', { name: 'soft sawtooth' }));

        const [made] = picker.seen.state.sounds;
        expect(made.harmonics.length).toBe(MOST_HARMONICS);
        expect(made.harmonics[0].multiple).toBe(1);
        expect(picker.seen.state.editingSoundId).toBe(made.id);
    });

    it('names a new sound so that no two sounds carry one name', () => {
        const picker = pickerOver();
        picker.open();
        fireEvent.click(screen.getByTestId('new-sound'));
        fireEvent.click(screen.getByRole('button', { name: 'organ' }));

        picker.open();
        fireEvent.click(screen.getByTestId('new-sound'));
        fireEvent.click(screen.getByRole('button', { name: 'organ' }));

        expect(picker.seen.state.sounds.map((sound) => sound.name)).toEqual([
            'Sound 1',
            'Sound 2',
        ]);
    });
});
