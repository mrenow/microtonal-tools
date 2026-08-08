import { render, screen } from '@testing-library/react';
import { useReducer } from 'react';
import { describe, expect, it } from 'vitest';
import { CHORD_WITH_NO_WRITTEN_FORM, YOUR_CHORD } from '../lib/soundedChord';
import { drawnChordOfRepresentation, type PinnedChord } from '../lib/drawnChord';
import { historyReducer, stamping, startingFrom } from '../store/history';
import { initialState } from '../store/reducer';
import { MAJOR_TRIAD, storeHolding } from '../store/statesUnderTest';
import { StoreContext } from '../store/useStore';
import { parseChordInput, type ParsedNote } from '../lib/parseChordInput';
import { CentsPlot } from './CentsPlot';

const C4 = 261.6255653005986;

/** C4, E4 and G4 typed as the names they are, so each note is named by the term that placed it. */
const YOUR_TRIAD = 'C4, E4, G4';

const notesOf = (chordText: string): ParsedNote[] =>
    parseChordInput(chordText, C4, 'C4').notes ?? [];

const majorTriadPinned = (): PinnedChord => {
    const chord = drawnChordOfRepresentation(MAJOR_TRIAD, C4);
    if (!chord) throw new Error('the major triad reads as a chord');
    return { chord, slot: 0 };
};

type PlotState = {
    yourChordText?: string;
    pinned?: PinnedChord[];
    soundingChord?: string | null;
};

/** The frequency comparison plot over a page of work, with what it was asked to play recorded. */
function plotShowing({ yourChordText = YOUR_TRIAD, pinned = [], soundingChord = null }: PlotState = {}) {
    const played: { chord: string; frequencies: number[] }[] = [];

    function Page() {
        const [history, stamp] = useReducer(historyReducer, undefined, () =>
            startingFrom(initialState()),
        );
        return (
            <StoreContext.Provider value={storeHolding(history, stamping(stamp))}>
                <CentsPlot
                    yourNotes={notesOf(yourChordText)}
                    pinned={pinned}
                    referenceHz={C4}
                    soundingChord={soundingChord}
                    selectedChord={null}
                    selectedOffPlot={null}
                    yourChordText={yourChordText}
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
        const plot = plotShowing({ yourChordText: '', pinned: [majorTriadPinned()] });

        expect(plot.yourPlayControl()).toBe(null);
        expect(screen.getByRole('button', { name: 'Play 4:5:6' })).not.toBe(null);
    });
});

/** A chord standing on its own, pinned on the first colour. */
const pinnedChord = (representation: string): PinnedChord => {
    const chord = drawnChordOfRepresentation(representation, C4);
    if (!chord) throw new Error(`"${representation}" reads as a chord`);
    return { chord, slot: 0 };
};

/** A chord whose notes carry more decimals than the page shows. */
const A_LONG_CHORD = '(0 435.126 702.9999)@C4';

describe('a chord and a note are drawn to the decimals shown', () => {
    it('draws a pinned chord shortened, and gives it in full on hovering it', () => {
        plotShowing({ pinned: [pinnedChord(A_LONG_CHORD)] });
        const named = [...document.querySelectorAll('.strip__notation')].at(-1);

        expect(named?.textContent).toBe('0 435.13 703');
        expect(named?.getAttribute('title')).toBe(A_LONG_CHORD);
    });

    it('labels the row of a pinned chord with the same shortened notes', () => {
        plotShowing({ pinned: [pinnedChord(A_LONG_CHORD)] });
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
        plotShowing({ pinned: [pinnedChord(ON_NINETEEN)] });
        const named = [...document.querySelectorAll('.strip__notation')].at(-1);
        const label = [...document.querySelectorAll('.lane-label')].at(-1);

        expect(named?.textContent).toBe('19(0 6 11)');
        expect(label?.lastChild?.textContent).toBe('19(0 6 11)');
    });

    it('is quoted by that same text where an entry says what pressing it does', () => {
        plotShowing({ pinned: [pinnedChord(ON_NINETEEN)] });

        expect(screen.queryByRole('button', { name: 'Take 19(0 6 11) off the plot' })).not.toBe(null);
        expect(screen.queryByRole('button', { name: 'Play 19(0 6 11)' })).not.toBe(null);
        expect(
            screen.queryByRole('button', { name: 'Put 19(0 6 11) in the chord field' }),
        ).not.toBe(null);
    });
});

describe('two pinned chords standing on different pitches', () => {
    it('are told apart by the anchor each of them carries, none being added by the strip', () => {
        plotShowing({
            pinned: [
                { chord: pinnedChord('19(0 6 11)@C4').chord, slot: 0 },
                { chord: pinnedChord('19(0 6 11)@A4').chord, slot: 1 },
            ],
        });
        const named = [...document.querySelectorAll('.strip__notation')].map(
            (entry) => entry.textContent,
        );

        expect(named).toContain('19(0 6 11)');
        expect(named).toContain('19(0 6 11)@A4');
    });
});
