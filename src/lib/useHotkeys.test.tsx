import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useHotkeys, type HotkeyHandlers } from './useHotkeys';

/**
 * A page holding one tab-like thing to press and one line of plain text to select.
 *
 * The presses are turned on the real page rather than handed to the shortcut list, since what is
 * being checked is whether the browser keeps the press or has it taken away.
 */
function pageAnswering(handlers: HotkeyHandlers) {
    function Page() {
        useHotkeys(handlers);
        return (
            <div>
                <div role="tab" tabIndex={0} data-testid="a-tab">
                    C4
                </div>
                <p data-testid="some-text">34:35:43:64</p>
            </div>
        );
    }

    const page = render(<Page />);
    return {
        tab: () => page.getByTestId('a-tab') as HTMLElement,
        text: () => page.getByTestId('some-text') as HTMLElement,
    };
}

/** Presses Control and the given key on whatever holds the focus, and says whether it was kept. */
const pressOn = (on: HTMLElement, key: string): boolean => {
    const press = new KeyboardEvent('keydown', {
        key,
        ctrlKey: true,
        bubbles: true,
        cancelable: true,
    });
    on.dispatchEvent(press);
    return !press.defaultPrevented;
};

const selectWholeOf = (element: HTMLElement) => {
    const over = document.createRange();
    over.selectNodeContents(element);
    const selection = window.getSelection()!;
    selection.removeAllRanges();
    selection.addRange(over);
};

describe('the presses the page takes from the browser', () => {
    it('takes a copy landing on a tab and runs it', () => {
        const copied: string[] = [];
        const page = pageAnswering({ copyTabs: () => copied.push('copied') });

        expect(pressOn(page.tab(), 'c')).toBe(false);
        expect(copied).toEqual(['copied']);
    });

    it('leaves a copy landing on plain text to the browser', () => {
        const copied: string[] = [];
        const page = pageAnswering({ copyTabs: () => copied.push('copied') });

        expect(pressOn(page.text(), 'c')).toBe(true);
        expect(copied).toEqual([]);
    });

    it('leaves a paste landing on plain text to the browser', () => {
        const pasted: string[] = [];
        const page = pageAnswering({ pasteTabs: () => pasted.push('pasted') });

        expect(pressOn(page.text(), 'v')).toBe(true);
        expect(pasted).toEqual([]);
    });

    it('copies the tabs from a tab even with text selected on the page', () => {
        const copied: string[] = [];
        const page = pageAnswering({ copyTabs: () => copied.push('copied') });
        selectWholeOf(page.text());

        expect(pressOn(page.tab(), 'c')).toBe(false);
        expect(copied).toEqual(['copied']);
    });

    it('takes a shortcut that acts wherever the reader is, from plain text as from a tab', () => {
        const stepped: string[] = [];
        const page = pageAnswering({ previousTab: () => stepped.push('previousTab') });

        expect(pressOn(page.text(), '[')).toBe(false);
        expect(pressOn(page.tab(), '[')).toBe(false);
        expect(stepped).toEqual(['previousTab', 'previousTab']);
    });

    it('leaves a press no shortcut answers to alone', () => {
        const asked: string[] = [];
        const page = pageAnswering({ copyTabs: () => asked.push('copyTabs') });

        expect(pressOn(page.tab(), 'q')).toBe(true);
        expect(asked).toEqual([]);
    });
});
