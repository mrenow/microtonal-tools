import { fireEvent, render, screen } from '@testing-library/react';
import { useReducer, type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import type { DrawnCurve } from '../hooks/useDissonanceCurve';
import type { GraphView } from '../hooks/useGraphView';
import { historyReducer, stamping, startingFrom } from '../store/history';
import { initialState } from '../store/reducer';
import { storeHolding } from '../store/statesUnderTest';
import { StoreContext } from '../store/useStore';
import { DissonanceCurve } from './DissonanceCurve';

const AN_OCTAVE: GraphView = { leftEdge: 0, span: 1200 };

/** A curve of four readings with two dips in it, which is enough to draw and to press. */
const A_CURVE: DrawnCurve = {
    points: [
        { cents: 0, dissonance: 0 },
        { cents: 400, dissonance: 0.2 },
        { cents: 700, dissonance: 0.9 },
        { cents: 1100, dissonance: 0.3 },
    ],
    troughs: [
        { cents: 400, dissonance: 0.2 },
        { cents: 1100, dissonance: 0.3 },
    ],
};

/** The curve panel over a stretch of intervals, with a chord sounding or none. */
function curveOver(soundingCents: number[] = [], view: GraphView = AN_OCTAVE) {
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
            <DissonanceCurve
                curve={A_CURVE}
                view={view}
                soundingCents={soundingCents}
                onPan={() => {}}
                onWheel={() => {}}
            />
        </Page>,
    );

    return {
        caption: () => document.querySelector('.dissonance-curve__caption')?.textContent ?? '',
        line: () => screen.getByTestId('curve-line'),
        troughs: () => [...document.querySelectorAll('.dissonance-curve__trough')],
        soundingNotes: () => screen.queryAllByTestId('sounding-note'),
        readOut: () => screen.queryByTestId('trough-readout'),
    };
}

describe('what the curve panel draws', () => {
    it('draws the whole sweep as one line', () => {
        expect(curveOver().line().getAttribute('d')?.startsWith('M')).toBe(true);
    });

    it('draws a circle at every trough of the stretch shown', () => {
        expect(curveOver().troughs().length).toBe(2);
    });

    it('says what pitch the curve describes, so it is never read as this tab\'s own', () => {
        expect(curveOver().caption()).toContain('C4');
    });

    it('carries the cents each tick stands at', () => {
        curveOver();
        const ticks = [...document.querySelectorAll('.axis-tick')].map((at) => at.textContent);

        expect(ticks).toContain('600');
        expect(ticks).toContain('1200');
    });
});

describe('reading out a trough', () => {
    it('reads the interval out when a trough is pressed, and nothing more', () => {
        const curve = curveOver();
        expect(curve.readOut()).toBeNull();

        fireEvent.click(screen.getByRole('button', { name: 'Read out 400.00 cents' }));

        expect(curve.readOut()?.textContent).toBe('400.00 c');
    });

    it('reads out whichever trough was pressed last', () => {
        const curve = curveOver();
        fireEvent.click(screen.getByRole('button', { name: 'Read out 400.00 cents' }));
        fireEvent.click(screen.getByRole('button', { name: 'Read out 1100.00 cents' }));

        expect(curve.readOut()?.textContent).toBe('1100.00 c');
    });
});

describe('the chord that is sounding', () => {
    it('draws nothing while nothing sounds', () => {
        expect(curveOver().soundingNotes().length).toBe(0);
    });

    it('rules in every note of the chord sounding', () => {
        expect(curveOver([0, 386, 702]).soundingNotes().length).toBe(3);
    });

    it('leaves a note outside the stretch shown undrawn rather than marking it at an edge', () => {
        const curve = curveOver([0, 386, 1900]);

        expect(curve.soundingNotes().length).toBe(2);
    });
});
