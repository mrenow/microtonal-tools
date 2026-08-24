import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { soundBuiltFrom, type CustomSound } from '../lib/customSound';
import { SOUNDS } from '../lib/sounds';
import { CopyFromDialog } from './CopyFromDialog';

const namesIn = (list: HTMLElement): string[] =>
    [...list.querySelectorAll('button')].map((button) => button.textContent);

/** The Copy From window over a project holding these sounds, with what was picked recorded. */
function copyFromOver(sounds: CustomSound[] = []) {
    const picked: string[] = [];
    const closed: true[] = [];

    render(
        <CopyFromDialog
            sounds={sounds}
            onCopyFrom={(from) => picked.push(from)}
            onClose={() => closed.push(true)}
        />,
    );

    return {
        picked,
        closed,
        builtIn: () => screen.getByTestId('copy-from-built-in'),
        mySounds: () => screen.getByTestId('copy-from-my-sounds'),
    };
}

describe('which sound a new sound starts from', () => {
    it('lists the nine the app offers, in the order the pickers list them', () => {
        expect(namesIn(copyFromOver().builtIn())).toEqual([...SOUNDS]);
    });

    it('lists the project\'s own sounds beside them, by the names it gave them', () => {
        const mine = [soundBuiltFrom('My organ', []), soundBuiltFrom('My reed', [])];

        expect(namesIn(copyFromOver(mine).mySounds())).toEqual(['My organ', 'My reed']);
    });

    it('says so while the project holds no sound of its own, and still offers the built-ins', () => {
        const dialog = copyFromOver();

        expect(screen.getByTestId('no-sounds-of-my-own')).toBeTruthy();
        expect(namesIn(dialog.builtIn()).length).toBe(SOUNDS.length);
    });

    it('hands back the built-in that was pressed', () => {
        const dialog = copyFromOver();
        fireEvent.click(screen.getByRole('button', { name: 'soft sawtooth' }));

        expect(dialog.picked).toEqual(['soft sawtooth']);
    });

    it('hands back a sound of the project\'s by the id that reaches it', () => {
        const mine = [soundBuiltFrom('My organ', [])];
        const dialog = copyFromOver(mine);
        fireEvent.click(screen.getByRole('button', { name: 'My organ' }));

        expect(dialog.picked).toEqual([mine[0].id]);
    });
});
