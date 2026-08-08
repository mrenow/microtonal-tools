import { describe, expect, it } from 'vitest';
import { ratioChordRow, scaleChordRow, worstDeviation } from './chordRow';
import { drawnChordOfRepresentation } from './drawnChord';
import { findChordRatios } from './findChordRatios';
import { fitChordInScale } from './scaleFit';

const C4 = 261.6255653005986;
const JUST_TRIAD = [0, 386.31, 701.96];

const bestRatioChord = () =>
    findChordRatios(JUST_TRIAD, {
        integerLimit: 16,
        toleranceCents: 5,
        referenceHz: C4,
        maxResults: 1,
    }).candidates[0];

describe('a row of the results table', () => {
    it('says what a ratio chord is built from and how far it reaches', () => {
        const row = ratioChordRow(bestRatioChord(), JUST_TRIAD, C4);
        expect(row.chord.name).toBe('4:5:6');
        expect(row.complexity).toBe(14);
        expect(row.limit).toBe(5);
        expect(row.chord.representation).toMatch(/^4:5:6@\d/);
    });

    it('has nothing to say about the whole numbers of a chord played on a scale', () => {
        const [fit] = fitChordInScale(JUST_TRIAD, 19, C4);
        const row = scaleChordRow(fit, C4, 'C4');
        expect(row.chord.name).toBe('0 6 11 19-EDO');
        expect(row.complexity).toBeNull();
        expect(row.limit).toBeNull();
        expect(row.chord.representation).toBe('19(0 6 11)@C4');
    });
});

describe('how far a chord lands either side of the notes', () => {
    it('gives the nearest miss and the furthest, a note above reading positive', () => {
        const [fit] = fitChordInScale(JUST_TRIAD, 12, C4);
        const { deviation } = scaleChordRow(fit, C4, 'C4');

        // Twelve-tone equal temperament puts the third sharp of just and the fifth flat of it.
        expect(deviation.lowest).toBeCloseTo(-1.96, 2);
        expect(deviation.highest).toBeCloseTo(13.69, 2);
    });

    it('gives a range of nothing to a chord that lands on every note', () => {
        const [fit] = fitChordInScale([0, 400, 700], 12, C4);
        const { deviation } = scaleChordRow(fit, C4, 'C4');

        expect(deviation.lowest).toBeCloseTo(0, 9);
        expect(deviation.highest).toBeCloseTo(0, 9);
    });

    it('reads the same range for a ratio chord as the plot draws for it', () => {
        const row = ratioChordRow(bestRatioChord(), JUST_TRIAD, C4);
        const drawn = row.chord.centsPerNote.map((cents, note) => cents - JUST_TRIAD[note]);

        expect(row.deviation.lowest).toBeCloseTo(Math.min(...drawn), 9);
        expect(row.deviation.highest).toBeCloseTo(Math.max(...drawn), 9);
    });
});

describe('how far a row of the table misses the notes overall', () => {
    it('carries what the search or the scale fit said it missed by', () => {
        const candidate = bestRatioChord();
        expect(ratioChordRow(candidate, JUST_TRIAD, C4).rmsCents).toBe(candidate.rmsCents);

        const [fit] = fitChordInScale(JUST_TRIAD, 12, C4);
        expect(scaleChordRow(fit, C4, 'C4').rmsCents).toBe(fit.rmsCents);
    });
});

describe('every answer the search gives', () => {
    const SIX_NOTES = [0, 386.31, 701.96, 968.83, 1200, 1586.31];

    it('is written out and read back as the same chord, from one note up to six', () => {
        for (let noteCount = 1; noteCount <= SIX_NOTES.length; noteCount++) {
            const noteCents = SIX_NOTES.slice(0, noteCount);
            const { candidates } = findChordRatios(noteCents, {
                integerLimit: 32,
                toleranceCents: 15,
                referenceHz: C4,
                maxResults: 5,
            });
            expect(candidates.length).toBeGreaterThan(0);

            const rows = [
                ...candidates.map((candidate) => ratioChordRow(candidate, noteCents, C4)),
                ...fitChordInScale(noteCents, 12, C4).map((fit) => scaleChordRow(fit, C4, 'C4')),
            ];
            expect(rows.length).toBeGreaterThan(candidates.length);

            for (const { chord } of rows) {
                expect(chord.frequencies).toHaveLength(noteCount);
                expect(drawnChordOfRepresentation(chord.representation, C4)).toEqual(chord);
            }
        }
    });
});

describe('how far a chord misses at its worst', () => {
    it('takes whichever end is further from the notes, either side', () => {
        expect(worstDeviation({ lowest: -0.2, highest: 13 })).toBe(13);
        expect(worstDeviation({ lowest: -14, highest: 2 })).toBe(14);
        expect(worstDeviation({ lowest: 0, highest: 0 })).toBe(0);
    });
});
