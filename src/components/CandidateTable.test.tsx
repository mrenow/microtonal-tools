import { render, screen } from '@testing-library/react';
import { useReducer } from 'react';
import { describe, expect, it } from 'vitest';
import {
    ratioChordRow,
    scaleChordRow as scaleChordRowAgainst,
    type ChordRow,
} from '../lib/chordRow';
import { findChordRatios } from '../lib/findChordRatios';
import { fitChordInScale } from '../lib/scaleFit';
import { historyReducer, stamping, startingFrom } from '../store/history';
import type { Action } from '../store/rememberedState';
import { initialState } from '../store/reducer';
import { apply, storeHolding } from '../store/statesUnderTest';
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

function tableListing(rows: ChordRow[], ...actions: Action[]) {
    function Page() {
        const [history, stamp] = useReducer(historyReducer, undefined, () =>
            startingFrom(apply(initialState(), ...actions)),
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

describe('the nearest-names column of the results table', () => {
    const SUPERMAJOR_SEVENTH = [0, 435, 702, 1137];

    /** The chord of whole numbers the search answers the supermajor seventh with. */
    const supermajorSeventhRow = (): ChordRow => {
        const [candidate] = findChordRatios(SUPERMAJOR_SEVENTH, {
            lowestNumberLimit: 32,
            limitAtMost: null,
            toleranceCents: 25,
            referenceHz: C4,
            resultCount: 1,
            rankBy: 'deviation',
            anchorNote: null,
        }).candidates;
        return ratioChordRow(candidate, SUPERMAJOR_SEVENTH, C4, CONCERT_PITCH_HZ, null);
    };

    const columnNames = () =>
        [...document.querySelectorAll('thead th')].map((cell) => cell.textContent);

    const spellings = () =>
        [...document.querySelectorAll('td.nearest-names')].map((cell) => cell.textContent);

    it('stands after the chord itself, headed by the grid in force', () => {
        tableListing([supermajorSeventhRow()]);

        expect(columnNames()[2]).toBe('Nearest 12-tone');
    });

    it('spells every chord in the table, the scale rows and the ratio chords alike', () => {
        tableListing([rowOnTheScale(19), supermajorSeventhRow()]);

        expect(spellings()).toEqual(['C4 E4 G4', 'C4 E4 G4 B4']);
    });

    it('spells the same chord however the base note is written', () => {
        const [fit] = fitChordInScale(JUST_TRIAD, 12, C4);
        tableListing([scaleChordRowAgainst(fit, C4, CONCERT_PITCH_HZ, '261.625565Hz')]);
        expect(spellings()).toEqual(['C4 E4 G4']);
    });

    it('follows the grid in its header and in what it spells', () => {
        tableListing([supermajorSeventhRow()], { type: 'setNearestNames', nearestNames: 24 });

        expect(columnNames()[2]).toBe('Nearest 24-tone');
        // The test page draws no glyph at all, so it stands for a font that cannot draw the
        // quarter-tone symbols and the spelling falls back to the letters you would type.
        expect(spellings()).toEqual(['C4 Ez4 G4 Bz4']);
    });

    it("gives the same chord with each note's distance in cents when the cell is hovered", () => {
        tableListing([supermajorSeventhRow()]);

        expect(document.querySelector('td.nearest-names')?.getAttribute('title')).toMatch(
            /^C4\S* E4\+35\.\d+ G4\S* B4\S*$/u,
        );
    });

    it('goes away while the setting names no grid', () => {
        tableListing([supermajorSeventhRow()], { type: 'setNearestNames', nearestNames: null });

        expect(columnNames()).not.toContain('Nearest 12-tone');
        expect(spellings()).toEqual([]);
    });

    it('leaves the chord itself and what it is written as untouched at every grid', () => {
        for (const nearestNames of [12, 24, null] as const) {
            tableListing([rowOnTheScale(19)], { type: 'setNearestNames', nearestNames });
            const named = document.querySelectorAll('.chord-cell__name');

            expect(named[named.length - 1].textContent).toBe('19(0 6 11)');
            expect(named[named.length - 1].getAttribute('title')).toBe('19(0 6 11)@C4');
        }
    });
});
