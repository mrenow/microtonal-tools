import { render, screen } from '@testing-library/react';
import { useReducer } from 'react';
import { describe, expect, it } from 'vitest';
import { scaleChordRow as scaleChordRowAgainst, type ChordRow } from '../lib/chordRow';
import { fitChordInScale } from '../lib/scaleFit';
import { historyReducer, stamping, startingFrom } from '../store/history';
import { initialState } from '../store/reducer';
import { storeHolding } from '../store/statesUnderTest';
import { StoreContext } from '../store/useStore';
import { CandidateTable } from './CandidateTable';

const C4 = 261.6255653005986;

/** What the note name A4 stands at while these tests read and write note names. */
const CONCERT_PITCH_HZ = 440;
const JUST_TRIAD = [0, 386.31, 701.96];

/** The just major triad as the given divisions of the octave play it, counted from C4. */
const rowOnTheScale = (divisions: number, noteCents = JUST_TRIAD): ChordRow => {
    const [fit] = fitChordInScale(noteCents, divisions, C4);
    return scaleChordRowAgainst(fit, C4, CONCERT_PITCH_HZ, 'C4');
};

function tableListing(rows: ChordRow[]) {
    function Page() {
        const [history, stamp] = useReducer(historyReducer, undefined, () =>
            startingFrom(initialState()),
        );
        return (
            <StoreContext.Provider value={storeHolding(history, stamping(stamp))}>
                <CandidateTable
                    rows={rows}
                    pinSlots={rows.map(() => -1)}
                    referenceHz={C4}
                    concertPitchHz={CONCERT_PITCH_HZ}
                    sortColumn="deviation"
                    onSortColumnChange={() => {}}
                    soundingChord={null}
                    onPin={() => {}}
                    onPlay={() => {}}
                    onPutInField={() => {}}
                    emptyMessage="nothing to list"
                />
            </StoreContext.Provider>
        );
    }

    render(<Page />);
}

describe('the Chord column of the results table', () => {
    it('draws a chord played on the scale as one run of text, its steps led by the divisions', () => {
        tableListing([rowOnTheScale(19)]);
        const named = document.querySelectorAll('.chord-cell__name');

        expect(named).toHaveLength(1);
        expect(named[0].textContent).toBe('19(0 6 11)');
        expect(named[0].getAttribute('title')).toBe('19(0 6 11)@C4');
    });

    it('keeps the divisions where they are the ordinary twelve, a step reading as cents without them', () => {
        tableListing([rowOnTheScale(12)]);

        expect(document.querySelector('.chord-cell__name')?.textContent).toBe('12(0 4 7)');
    });

    it('counts a note below the base note as the negative degree it was fitted on', () => {
        tableListing([rowOnTheScale(12, [-400])]);

        expect(document.querySelector('.chord-cell__name')?.textContent).toBe('12(-4)');
    });

    it('quotes that same text where the row says what playing it does', () => {
        tableListing([rowOnTheScale(19)]);

        expect(screen.queryByRole('button', { name: 'Play 19(0 6 11)' })).not.toBe(null);
        expect(
            screen.queryByRole('button', { name: 'Put 19(0 6 11) in the chord field' }),
        ).not.toBe(null);
    });

    it('shades the rows played on the scale and leaves the ratio chords plain', () => {
        tableListing([rowOnTheScale(19)]);

        expect(document.querySelectorAll('tbody tr.scale-row')).toHaveLength(1);
    });
});
