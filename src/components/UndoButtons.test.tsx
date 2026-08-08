import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { hotkeyTextFor } from '../lib/hotkeys';
import { UndoButtons } from './UndoButtons';

/** The pair of buttons, with the changes either side of where the work stands said to be there. */
function buttonsWith(changesEitherSide: { behind: boolean; ahead: boolean }) {
    render(
        <UndoButtons
            changesEitherSide={changesEitherSide}
            onUndo={() => {}}
            onRedo={() => {}}
        />,
    );

    return {
        undo: () => screen.getByTestId('undo'),
        redo: () => screen.getByTestId('redo'),
    };
}

describe('the undo and redo controls in the header', () => {
    it('names its shortcut on each, on hover and aloud alike', () => {
        const buttons = buttonsWith({ behind: true, ahead: true });

        expect(buttons.undo().getAttribute('aria-label')).toBe(`Undo (${hotkeyTextFor('undo')})`);
        expect(buttons.undo().getAttribute('title')).toBe(`Undo (${hotkeyTextFor('undo')})`);
        expect(buttons.redo().getAttribute('aria-label')).toBe(`Redo (${hotkeyTextFor('redo')})`);
        expect(buttons.redo().getAttribute('title')).toBe(`Redo (${hotkeyTextFor('redo')})`);
    });

    it('keeps that naming while there is nothing to take back or bring forward', () => {
        const buttons = buttonsWith({ behind: false, ahead: false });

        expect(buttons.undo().hasAttribute('disabled')).toBe(true);
        expect(buttons.redo().hasAttribute('disabled')).toBe(true);
        expect(buttons.undo().getAttribute('title')).toBe(`Undo (${hotkeyTextFor('undo')})`);
        expect(buttons.redo().getAttribute('title')).toBe(`Redo (${hotkeyTextFor('redo')})`);
    });
});
