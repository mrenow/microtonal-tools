import { fireEvent, render, screen } from '@testing-library/react';
import { useReducer, useState, type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { centsToRatio } from '../lib/cents';
import { FULL_DECIBELS, type Harmonic } from '../lib/customSound';
import { HOLDS_A_PICKED_OUT_HARMONIC } from '../lib/hotkeys';
import type { GraphView } from '../hooks/useGraphView';
import { historyReducer, stamping, startingFrom } from '../store/history';
import { initialState } from '../store/reducer';
import { storeHolding } from '../store/statesUnderTest';
import { StoreContext } from '../store/useStore';
import { HarmonicView } from './HarmonicView';

/** The note itself and a harmonic a quarter above it, which is where every case here starts. */
const A_NOTE_AND_A_THIRD: Harmonic[] = [
    { multiple: 1, decibels: FULL_DECIBELS },
    { multiple: 1.25, decibels: -12 },
];

const WHOLE_VIEW: GraphView = { leftEdge: 0, span: 16 };

/**
 * The harmonic panel over a sound, holding the harmonics it is dragged to.
 *
 * The panel is given what it draws and hands back where a harmonic was put, so the harmonics are
 * kept here exactly as the store keeps them.
 */
function panelOver(harmonics: Harmonic[] = A_NOTE_AND_A_THIRD) {
    const placed: { at: number; multiple: number; decibels: number }[] = [];
    const deleted: number[] = [];
    const broughtIntoView: number[] = [];

    function Panel() {
        const [held, setHeld] = useState(harmonics);
        return (
            <HarmonicView
                harmonics={held}
                view={WHOLE_VIEW}
                onPlace={(at, multiple, decibels) => {
                    placed.push({ at, multiple, decibels });
                    setHeld((was) =>
                        was.map((harmonic, which) =>
                            which === at ? { multiple, decibels } : harmonic,
                        ),
                    );
                }}
                onAdd={(multiple, decibels) =>
                    setHeld((was) => [...was, { multiple, decibels }])
                }
                onDelete={(at) => {
                    deleted.push(at);
                    setHeld((was) => was.filter((_harmonic, which) => which !== at));
                }}
                onPan={() => {}}
                onWheel={() => {}}
                onBringIntoView={(multiple) => broughtIntoView.push(multiple)}
                concertPitchHz={440}
            />
        );
    }

    function Page({ children }: { children: ReactNode }) {
        const [history, stamp] = useReducer(historyReducer, undefined, () =>
            startingFrom(initialState()),
        );
        return (
            <StoreContext.Provider value={storeHolding(history, stamping(stamp))}>
                {children}
            </StoreContext.Provider>
        );
    }

    render(
        <Page>
            <Panel />
        </Page>,
    );

    return {
        placed,
        deleted,
        broughtIntoView,
        stems: () => [...document.querySelectorAll('.harmonic')],
        panel: () => screen.getByTestId('harmonic-view'),
        /** The field under the one harmonic that is not the note itself. */
        label: () => screen.getAllByRole('textbox')[0] as HTMLInputElement,
    };
}

describe('what the panel draws', () => {
    it('draws one stem per harmonic, the note itself among them', () => {
        expect(panelOver().stems().length).toBe(2);
    });

    it('marks the note itself as the harmonic that stands where it is', () => {
        const panel = panelOver();

        expect(panel.stems()[0].classList.contains('harmonic--fixed')).toBe(true);
        expect(panel.stems()[1].classList.contains('harmonic--fixed')).toBe(false);
    });

    it('carries the multiple each tick stands at, in whole numbers up the axis', () => {
        panelOver();
        const ticks = [...document.querySelectorAll('.axis-tick')].map((at) => at.textContent);

        expect(ticks).toContain('2');
        expect(ticks).toContain('4');
    });

    it('gives the note itself its multiple to read and no field to type into', () => {
        const panel = panelOver();

        expect(document.querySelector('.harmonic-label--fixed')?.textContent).toBe('1.00');
        expect(screen.getAllByRole('textbox').length).toBe(1);
        expect(panel.label().value).toBe('1.25');
    });
});

describe('picking a harmonic out', () => {
    it('picks one out when its stem is pressed, and marks the panel so deleting can reach it', () => {
        const panel = panelOver();
        expect(panel.panel().getAttribute(HOLDS_A_PICKED_OUT_HARMONIC)).toBeNull();

        fireEvent.pointerDown(screen.getByTestId('harmonic-1'));

        expect(panel.stems()[1].classList.contains('harmonic--picked-out')).toBe(true);
        expect(panel.panel().getAttribute(HOLDS_A_PICKED_OUT_HARMONIC)).toBe('true');
    });

    it('puts the caret in the field under the stem that was pressed', () => {
        const panel = panelOver();
        fireEvent.pointerDown(screen.getByTestId('harmonic-1'));

        expect(document.activeElement).toBe(panel.label());
    });

    it('drops the one it holds when the harmonic picked out is deleted', () => {
        const panel = panelOver();
        fireEvent.pointerDown(screen.getByTestId('harmonic-1'));
        fireEvent.keyDown(panel.label(), { key: 'Backspace', metaKey: true });

        expect(panel.deleted).toEqual([1]);
        expect(panel.stems().length).toBe(1);
    });

    it('deletes nothing while no harmonic is picked out', () => {
        const panel = panelOver();
        fireEvent.keyDown(panel.label(), { key: 'Backspace', metaKey: true });

        expect(panel.deleted).toEqual([]);
    });
});

describe('the position written under a stem', () => {
    it('reads a ratio the way the chord field reads one', () => {
        const panel = panelOver([
            { multiple: 1, decibels: FULL_DECIBELS },
            { multiple: 2, decibels: -12 },
        ]);
        const field = panel.label();

        fireEvent.change(field, { target: { value: '5/4' } });
        fireEvent.keyDown(field, { key: 'Enter' });

        expect(panel.placed.length).toBe(1);
        expect(panel.placed[0].at).toBe(1);
        expect(panel.placed[0].decibels).toBe(-12);
        expect(panel.placed[0].multiple).toBeCloseTo(1.25, 10);
    });

    it('reads a bare number as cents, as everywhere else', () => {
        const panel = panelOver([
            { multiple: 1, decibels: FULL_DECIBELS },
            { multiple: 2, decibels: -12 },
        ]);
        const field = panel.label();

        fireEvent.change(field, { target: { value: '300' } });
        fireEvent.keyDown(field, { key: 'Enter' });

        expect(panel.placed[0].multiple).toBeCloseTo(centsToRatio(300), 10);
    });

    it('reads the multiple back to the decimals the reader has set', () => {
        const panel = panelOver([
            { multiple: 1, decibels: FULL_DECIBELS },
            { multiple: centsToRatio(300), decibels: -12 },
        ]);

        expect(panel.label().value).toBe('1.19');
    });

    it('gives the multiple in full while it holds the caret', () => {
        const panel = panelOver([
            { multiple: 1, decibels: FULL_DECIBELS },
            { multiple: centsToRatio(300), decibels: -12 },
        ]);
        fireEvent.focus(panel.label());

        expect(panel.label().value).toMatch(/^1\.189207/);
    });

    it('leaves the harmonic where it is when the caret comes and goes without a word typed', () => {
        // The label writes a multiple and reads a bare number as cents, so reading its own writing
        // back as a position would carry every harmonic the reader merely looked at.
        const panel = panelOver();
        const field = panel.label();

        fireEvent.focus(field);
        fireEvent.blur(field);

        expect(panel.placed).toEqual([]);
        expect(field.value).toBe('1.25');
    });

    it('leaves the harmonic where it is when what is typed is what the label already shows', () => {
        const panel = panelOver();
        const field = panel.label();

        fireEvent.change(field, { target: { value: '1.25' } });
        fireEvent.keyDown(field, { key: 'Enter' });

        expect(panel.placed).toEqual([]);
    });

    it('leaves the harmonic where it is when the text names no one position', () => {
        const panel = panelOver();
        const field = panel.label();

        fireEvent.change(field, { target: { value: '4:5:6' } });
        fireEvent.keyDown(field, { key: 'Enter' });

        expect(panel.placed).toEqual([]);
        expect(field.value).toBe('1.25');
    });

    it('widens the view to hold a position typed outside it', () => {
        const panel = panelOver();
        const field = panel.label();

        fireEvent.change(field, { target: { value: '5/1' } });
        fireEvent.keyDown(field, { key: 'Enter' });

        expect(panel.broughtIntoView.length).toBe(1);
        expect(panel.broughtIntoView[0]).toBeCloseTo(5, 10);
    });
});
