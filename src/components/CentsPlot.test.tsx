import { render, screen } from '@testing-library/react';
import { useReducer } from 'react';
import { describe, expect, it } from 'vitest';
import { CHORD_WITH_NO_WRITTEN_FORM, YOUR_CHORD } from '../lib/chordRepresentation';
import { drawnChordOfRepresentation, type PinnedChord } from '../lib/drawnChord';
import { historyReducer, stamping, startingFrom } from '../store/history';
import { initialState } from '../store/reducer';
import { MAJOR_TRIAD, storeHolding } from '../store/statesUnderTest';
import { StoreContext } from '../store/useStore';
import { CentsPlot } from './CentsPlot';

const C4 = 261.6255653005986;

/** 0, 400 and 700 cents above C4, which read as C4, E4 and G4. */
const YOUR_TRIAD_CENTS = [0, 400, 700];

const majorTriadPinned = (): PinnedChord => {
    const chord = drawnChordOfRepresentation(MAJOR_TRIAD, C4);
    if (!chord) throw new Error('the major triad reads as a chord');
    return { chord, slot: 0 };
};

type PlotState = {
    noteCents?: number[];
    pinned?: PinnedChord[];
    soundingChord?: string | null;
};

/** The frequency comparison plot over a page of work, with what it was asked to play recorded. */
function plotShowing({ noteCents = YOUR_TRIAD_CENTS, pinned = [], soundingChord = null }: PlotState = {}) {
    const played: { chord: string; frequencies: number[] }[] = [];

    function Page() {
        const [history, stamp] = useReducer(historyReducer, undefined, () =>
            startingFrom(initialState()),
        );
        return (
            <StoreContext.Provider value={storeHolding(history, stamping(stamp))}>
                <CentsPlot
                    noteCents={noteCents}
                    pinned={pinned}
                    referenceHz={C4}
                    soundingChord={soundingChord}
                    selectedChord={null}
                    selectedOffPlot={null}
                    yourChordText="0, 400, 700"
                    onPlay={(chord, frequencies) => played.push({ chord, frequencies })}
                    onUnpin={() => {}}
                    onPutInField={() => {}}
                    onSoundNote={() => {}}
                />
            </StoreContext.Provider>
        );
    }

    render(<Page />);

    return {
        played,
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
        const plot = plotShowing({ pinned: [majorTriadPinned()], soundingChord: MAJOR_TRIAD });

        expect(plot.yourPlayControl()).not.toBe(null);
    });

    it('shows a play while a chord of its own is sounding', () => {
        const plot = plotShowing({ soundingChord: CHORD_WITH_NO_WRITTEN_FORM });

        expect(plot.yourPlayControl()).not.toBe(null);
    });

    it('goes with the entry while the field holds no chord that reads', () => {
        const plot = plotShowing({ noteCents: [], pinned: [majorTriadPinned()] });

        expect(plot.yourPlayControl()).toBe(null);
        expect(screen.getByRole('button', { name: `Play ${majorTriadPinned().chord.name}` })).not.toBe(
            null,
        );
    });
});
