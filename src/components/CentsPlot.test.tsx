import { render, screen } from '@testing-library/react';
import { useReducer, type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { YOUR_CHORD } from '../lib/soundedChord';
import { useChordsThatFit } from '../hooks/useChordsThatFit';
import { historyReducer, stamping, startingFrom } from '../store/history';
import { initialState } from '../store/reducer';
import type { Action } from '../store/rememberedState';
import { MAJOR_TRIAD, apply, storeHolding } from '../store/statesUnderTest';
import { StoreContext } from '../store/useStore';
import { CentsPlot } from './CentsPlot';

/** C4, E4 and G4 typed as the names they are, so each note is named by the term that placed it. */
const YOUR_TRIAD = 'C4, E4, G4';

const typing = (chordText: string): Action => ({ type: 'setChordText', chordText });
const pinning = (chord: string): Action => ({ type: 'togglePinned', chord });

type PlotState = {
    /** What the chord field holds, which is the strip's first entry. */
    yourChordText?: string;
    /** Everything else done to the page before it is drawn. */
    actions?: Action[];
    soundingChord?: string | null;
    /** Why there is no note to draw, which stands where the pitch map would. */
    message?: string | null;
};

/** The frequency comparison plot over a page of work, with what it was asked to play recorded. */
function plotShowing({
    yourChordText = YOUR_TRIAD,
    actions = [],
    soundingChord = null,
    message = null,
}: PlotState = {}) {
    const played: { chord: string; frequencies: number[] }[] = [];
    const pinnedByPressing: string[] = [];

    function Plot() {
        const { yourNotes, entries, reference } = useChordsThatFit(soundingChord);
        return (
            <CentsPlot
                yourNotes={yourNotes}
                entries={entries}
                referenceHz={reference.hz ?? 0}
                concertPitchHz={440}
                onPlay={(chord, frequencies) => played.push({ chord, frequencies })}
                onPin={(chord) => pinnedByPressing.push(chord)}
                onUnpin={() => {}}
                onPutInField={() => {}}
                onSoundNote={() => {}}
                message={message}
            />
        );
    }

    function Page({ children }: { children: ReactNode }) {
        const [history, stamp] = useReducer(historyReducer, undefined, () =>
            startingFrom(apply(initialState(), typing(yourChordText), ...actions)),
        );
        return (
            <StoreContext.Provider value={storeHolding(history, stamping(stamp))}>
                {children}
            </StoreContext.Provider>
        );
    }

    render(
        <Page>
            <Plot />
        </Page>,
    );

    return {
        played,
        pinnedByPressing,
        entries: () => [...document.querySelectorAll('.strip__item')],
        named: () => [...document.querySelectorAll('.strip__notation')].map((at) => at.textContent),
        yourPlayControl: () => screen.queryByRole('button', { name: 'Play C4 E4 G4' }),
        yourStopControl: () => screen.queryByRole('button', { name: 'Stop C4 E4 G4' }),
    };
}

describe('the play control on the chord in the field', () => {
    it('names the notes it will sound', () => {
        const plot = plotShowing();

        expect(plot.yourPlayControl()).not.toBe(null);
    });

    it('sits at the left of the strip, before the entry key', () => {
        const plot = plotShowing();
        const entry = plot.yourPlayControl()?.closest('li');

        expect(entry?.firstElementChild).toBe(plot.yourPlayControl());
    });

    it('hands the chord field and the notes it sounds to the play handler', () => {
        const plot = plotShowing();
        plot.yourPlayControl()?.click();

        expect(plot.played.length).toBe(1);
        expect(plot.played[0].chord).toBe(YOUR_CHORD);
        expect(plot.played[0].frequencies.map((hz) => Math.round(hz * 10) / 10)).toEqual([
            261.6, 329.6, 392.0,
        ]);
    });

    it('shows a stop while what is sounding is the chord the field holds', () => {
        const plot = plotShowing({ soundingChord: YOUR_CHORD });

        expect(plot.yourStopControl()).not.toBe(null);
        expect(plot.yourPlayControl()).toBe(null);
    });

    it('shows a play while a pinned chord is sounding', () => {
        const plot = plotShowing({ actions: [pinning(MAJOR_TRIAD)], soundingChord: MAJOR_TRIAD });

        expect(plot.yourPlayControl()).not.toBe(null);
    });

    it('goes with the entry while the field holds no chord that reads', () => {
        const plot = plotShowing({ yourChordText: '', actions: [pinning(MAJOR_TRIAD)] });

        expect(plot.yourPlayControl()).toBe(null);
        expect(screen.getByRole('button', { name: 'Play 4:5:6' })).not.toBe(null);
    });
});

describe('the strip is drawn from the chords it lists', () => {
    it('leads with the chord in the field, then the pinned chords in pin order', () => {
        const plot = plotShowing({
            actions: [pinning('4:5:6@440Hz'), pinning(MAJOR_TRIAD)],
        });

        expect(plot.named()).toEqual(['C4 E4 G4', '4:5:6@440Hz', '4:5:6']);
    });

    it('gives the chord in the field one entry, still first, once it is pinned', () => {
        const plot = plotShowing({
            yourChordText: '0, 400, 700',
            actions: [pinning('(0 400 700)@C4')],
        });

        expect(plot.entries()).toHaveLength(1);
        expect(plot.entries()[0].querySelector('.strip__key')).not.toBe(null);
        expect(screen.queryByRole('button', { name: /^Take/ })).not.toBe(null);
    });

    it('lists the chord the tab sounds behind a dashed key, drawn beneath the pins', () => {
        const plot = plotShowing({
            actions: [pinning('4:5:6@440Hz'), { type: 'setLastPlayed', chord: MAJOR_TRIAD }],
        });
        const labels = [...document.querySelectorAll('.lane-label')].map(
            (label) => label.lastChild?.textContent,
        );

        expect(plot.named()).toEqual(['C4 E4 G4', '4:5:6@440Hz', '4:5:6']);
        expect(plot.entries()[2].querySelector('.strip__key--off-plot')).not.toBe(null);
        expect(labels).toEqual(['C4 E4 G4', '4:5:6@440Hz', '4:5:6']);
    });

    it('lists the rest, with its play control, while the plot says the tab is a rest', () => {
        const plot = plotShowing({ yourChordText: '', message: 'This tab is a rest.' });

        expect(plot.named()).toEqual(['rest']);
        expect(document.querySelector('.plot__hint')?.textContent).toBe('This tab is a rest.');
        expect(screen.queryByRole('button', { name: 'Play rest' })).not.toBe(null);
    });

    it('draws a pinned rest a row with no note on it, beside a chord that carries notes', () => {
        const plot = plotShowing({ yourChordText: '0, 386, 702', actions: [pinning('')] });
        const rows = [...document.querySelectorAll('svg .lane')].map(
            (lane) => `${lane.querySelector('title')?.textContent}:${lane.querySelectorAll('.dot').length}`,
        );

        expect(plot.named()).toEqual(['C4 386 702', 'rest']);
        expect(rows).toContain('rest:0');
    });

    it('lists a chord of its own while it sounds, and draws no row for it', () => {
        const plot = plotShowing({ yourChordText: '0, 386, 702', soundingChord: '(0 400 700)@C4' });
        const labels = [...document.querySelectorAll('.lane-label')].map(
            (label) => label.lastChild?.textContent,
        );

        expect(plot.named()).toEqual(['C4 386 702', '0 400 700']);
        expect(plot.entries()[1].querySelector('.strip__key--off-plot')).not.toBe(null);
        expect(screen.queryByRole('button', { name: 'Stop 0 400 700' })).not.toBe(null);
        expect(labels).toEqual(['C4 386 702']);
    });
});

/** A chord whose notes carry more decimals than the page shows. */
const A_LONG_CHORD = '(0 435.126 702.9999)@C4';

describe('a chord and a note are drawn to the decimals shown', () => {
    it('draws a pinned chord shortened, and gives it in full on hovering it', () => {
        plotShowing({ actions: [pinning(A_LONG_CHORD)] });
        const named = [...document.querySelectorAll('.strip__notation')].at(-1);

        expect(named?.textContent).toBe('0 435.13 703');
        expect(named?.getAttribute('title')).toBe(A_LONG_CHORD);
    });

    it('labels the row of a pinned chord with the same shortened notes', () => {
        plotShowing({ actions: [pinning(A_LONG_CHORD)] });
        const label = [...document.querySelectorAll('.lane-label')].at(-1);

        expect(label?.lastChild?.textContent).toBe('0 435.13 703');
        expect(label?.querySelector('title')?.textContent).toBe(A_LONG_CHORD);
    });

    it('draws your own chord shortened in the strip and on its row', () => {
        plotShowing({ yourChordText: 'C4+4.5031, E4' });

        expect(document.querySelector('.strip__notation')?.textContent).toBe('C4+4.5 E4');
    });

    it('leads a note readout with its representation, giving back what the drawing shortened', () => {
        plotShowing({ yourChordText: 'C4+4.5031, E4' });

        expect(screen.queryByRole('button', { name: 'Sound 1: C4+4.5031' })).not.toBe(null);
    });
});

describe('a chord played on a scale reads as one run of text', () => {
    /** The just major triad as nineteen even divisions of the octave play it, on the base note. */
    const ON_NINETEEN = '19(0 6 11)@C4';

    it('leads its steps with the divisions they are counted on, in the strip and on its row', () => {
        plotShowing({ actions: [pinning(ON_NINETEEN)] });
        const named = [...document.querySelectorAll('.strip__notation')].at(-1);
        const label = [...document.querySelectorAll('.lane-label')].at(-1);

        expect(named?.textContent).toBe('19(0 6 11)');
        expect(label?.lastChild?.textContent).toBe('19(0 6 11)');
    });

    it('is quoted by that same text where an entry says what pressing it does', () => {
        plotShowing({ actions: [pinning(ON_NINETEEN)] });

        expect(screen.queryByRole('button', { name: 'Take 19(0 6 11) off the plot' })).not.toBe(null);
        expect(screen.queryByRole('button', { name: 'Play 19(0 6 11)' })).not.toBe(null);
        expect(
            screen.queryByRole('button', { name: 'Put 19(0 6 11) in the chord field' }),
        ).not.toBe(null);
    });
});

describe('two pinned chords standing on different pitches', () => {
    it('are told apart by the anchor each of them carries, none being added by the strip', () => {
        const plot = plotShowing({
            actions: [pinning('19(0 6 11)@C4'), pinning('19(0 6 11)@A4')],
        });

        expect(plot.named()).toContain('19(0 6 11)');
        expect(plot.named()).toContain('19(0 6 11)@A4');
    });
});
