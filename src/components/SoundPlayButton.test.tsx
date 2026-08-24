import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SoundPlayButton, type SoundPlayFace } from './SoundPlayButton';

/** The control on the sound being built, with every press on it recorded. */
function controlAt(face: SoundPlayFace, unavailable = false) {
    const pressed: true[] = [];

    render(
        <SoundPlayButton
            soundName="My organ"
            face={face}
            unavailable={unavailable}
            onPress={() => pressed.push(true)}
        />,
    );

    return { pressed, control: () => screen.getByTestId('sound-play') };
}

describe('the control that hands the output to the sound being built', () => {
    it('draws a play triangle at every face, and never a stop', () => {
        for (const face of [
            'nothing sounding',
            'on another sound',
            'on this sound',
        ] as SoundPlayFace[]) {
            const shown = controlAt(face);
            expect(shown.control().querySelectorAll('path').length).toBe(1);
            expect(shown.control().querySelectorAll('rect').length).toBe(0);
            expect(shown.control().getAttribute('aria-label')).not.toMatch(/stop/i);
            cleanup();
        }
    });

    it('plays the tab\'s chord on this sound while there is silence to break', () => {
        const shown = controlAt('nothing sounding');
        expect(shown.control().getAttribute('aria-label')).toBe(
            "Play this tab's chord on My organ",
        );

        fireEvent.click(shown.control());
        expect(shown.pressed.length).toBe(1);
    });

    it('offers to swap this sound in while a chord is playing on another', () => {
        const shown = controlAt('on another sound');
        expect(shown.control().dataset.face).toBe('on another sound');
        expect(shown.control().getAttribute('aria-label')).toBe('Hear what is sounding on My organ');

        fireEvent.click(shown.control());
        expect(shown.pressed.length).toBe(1);
    });

    it('asks for nothing while the chord playing is already on this sound', () => {
        const shown = controlAt('on this sound');
        expect(shown.control().getAttribute('aria-pressed')).toBe('true');

        fireEvent.click(shown.control());
        expect(shown.pressed).toEqual([]);
    });

    it('is unavailable, and says so, while there is no sound to play', () => {
        const shown = controlAt('nothing sounding', true);

        expect((shown.control() as HTMLButtonElement).disabled).toBe(true);
        expect(shown.control().getAttribute('title')).toBe('No sound to play');
    });
});
