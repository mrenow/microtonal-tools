import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ProjectMessage } from '../hooks/useProjectMessage';
import { ProjectWord } from './ProjectWord';

/** The line under the Project Menu, for one thing the menu has to say. */
function wordOf(message: ProjectMessage | null): HTMLElement {
    render(<ProjectWord message={message} />);
    return screen.getByTestId('project-word');
}

describe('word of the last thing asked of the Project Menu', () => {
    it('says what became of a project that was kept', () => {
        const word = wordOf({ text: '"Study" is kept in this browser.', problem: false });

        expect(word.textContent).toBe('"Study" is kept in this browser.');
        expect(screen.getByTestId('project-message').className).not.toContain('notice--error');
    });

    it('draws a problem as a problem', () => {
        wordOf({ text: 'This browser would not keep "Study".', problem: true });

        expect(screen.getByTestId('project-message').className).toContain('notice--error');
    });

    it('keeps its line with nothing to say', () => {
        expect(wordOf(null).textContent).toBe('');
        expect(screen.queryByTestId('project-message')).toBe(null);
    });
});
