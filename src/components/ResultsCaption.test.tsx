import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { HeadOfTheTable } from '../lib/chordRow';
import type { Candidate, SearchResult } from '../lib/findChordRatios';
import type { RatioSearch } from '../lib/ratioSearch';
import type { SortColumn } from '../store/rememberedState';
import { ResultsCaption } from './ResultsCaption';

/** A ratio chord the caption only ever counts, so what it holds does not matter here. */
const aChordThatFits = () => ({}) as Candidate;

type Found = {
    ratioChords?: number;
    allThatFit?: boolean;
    stoppedAtWorkLimit?: boolean;
    tooWideToSearch?: boolean;
};

const searchFinding = ({
    ratioChords = 0,
    allThatFit = false,
    stoppedAtWorkLimit = false,
    tooWideToSearch = false,
}: Found = {}): SearchResult =>
    ({
        candidates: Array.from({ length: ratioChords }, aChordThatFits),
        allThatFit,
        stoppedAtWorkLimit,
        tooWideToSearch,
    }) as SearchResult;

/** A table headed by nothing but the ratio chords the search found. */
const NOTHING_ABOVE_THE_RATIO_CHORDS: HeadOfTheTable = {
    nearestSemitoneChord: false,
    nearestQuarterToneChord: false,
    scaleChords: 0,
};

type CaptionState = {
    headOfTheTable?: Partial<HeadOfTheTable>;
    divisions?: number | null;
    search?: SearchResult | null;
    sortColumn?: SortColumn;
    plotFull?: boolean;
    limitAtMost?: number | null;
    ratioSearch?: RatioSearch;
};

/** A search filtering on no ratio at all, which is what an empty ratios box comes to. */
const NO_RATIO_SEARCH: RatioSearch = { ratios: null, unread: null };

/** What the line under Chords that fit reads, for one state of the search. */
function captionOver({
    headOfTheTable = {},
    divisions = 12,
    search = null,
    sortColumn = 'deviation',
    plotFull = false,
    limitAtMost = null,
    ratioSearch = NO_RATIO_SEARCH,
}: CaptionState = {}): HTMLElement {
    render(
        <ResultsCaption
            headOfTheTable={{ ...NOTHING_ABOVE_THE_RATIO_CHORDS, ...headOfTheTable }}
            divisions={divisions}
            search={search}
            sortColumn={sortColumn}
            plotFull={plotFull}
            limitAtMost={limitAtMost}
            ratioSearch={ratioSearch}
        />,
    );
    return screen.getByTestId('results-caption');
}

describe('what the line under Chords that fit counts', () => {
    it('names the chords on the scale before any ratio chord', () => {
        const caption = captionOver({
            headOfTheTable: { scaleChords: 12 },
            search: searchFinding({ ratioChords: 40 }),
        });

        expect(caption.textContent).toBe('12 on 12-EDO, then the 40 closest ratio chords that fit.');
    });

    it('starts at the ratio chords where the scale offers none', () => {
        const caption = captionOver({ search: searchFinding({ ratioChords: 40 }) });

        expect(caption.textContent).toBe('the 40 closest ratio chords that fit.');
    });

    it('says a search that left nothing out has all that fit', () => {
        const caption = captionOver({
            search: searchFinding({ ratioChords: 3, allThatFit: true }),
        });

        expect(caption.textContent).toBe('3 ratio chords, all that fit.');
    });

    it('reads one ratio chord in the singular', () => {
        const caption = captionOver({
            search: searchFinding({ ratioChords: 1, allThatFit: true }),
        });

        expect(caption.textContent).toBe('1 ratio chord, all that fit.');
    });

    it('names the ranking the chords shown were kept by', () => {
        const caption = captionOver({
            search: searchFinding({ ratioChords: 40 }),
            sortColumn: 'complexity',
        });

        expect(caption.textContent).toBe('the 40 simplest ratio chords that fit.');
    });

    it('says no ratio chord fits where the search found none', () => {
        expect(captionOver({ search: searchFinding() }).textContent).toBe('no ratio chord fits.');
    });

    it('says the plot is full where no more will go on it', () => {
        const caption = captionOver({
            search: searchFinding({ ratioChords: 2, allThatFit: true }),
            plotFull: true,
        });

        expect(caption.textContent).toContain('The plot holds 6; unpin one to add another.');
    });
});

describe('what the line says of the chords the search did not find', () => {
    it('names each one in turn, in the order they stand', () => {
        const caption = captionOver({
            headOfTheTable: {
                nearestSemitoneChord: true,
                nearestQuarterToneChord: true,
                scaleChords: 1,
            },
            divisions: 19,
            search: searchFinding({ ratioChords: 40 }),
        });

        expect(caption.textContent).toBe(
            'the nearest semitone chord, the nearest quarter-tone chord, 1 on 19-EDO, then the 40' +
                ' closest ratio chords that fit.',
        );
    });

    it('names only the chords that are listed', () => {
        const caption = captionOver({
            headOfTheTable: { nearestQuarterToneChord: true },
            search: searchFinding({ ratioChords: 40 }),
        });

        expect(caption.textContent).toBe(
            'the nearest quarter-tone chord, then the 40 closest ratio chords that fit.',
        );
    });

    it('says nothing of a scale where the divisions box is empty', () => {
        const caption = captionOver({
            headOfTheTable: { nearestSemitoneChord: true },
            divisions: null,
            search: searchFinding({ ratioChords: 40 }),
        });

        expect(caption.textContent).toBe(
            'the nearest semitone chord, then the 40 closest ratio chords that fit.',
        );
    });
});

describe('what the search did not finish, in the same line', () => {
    it('says the search stopped at its work limit, after the counts', () => {
        const caption = captionOver({
            headOfTheTable: { scaleChords: 12 },
            search: searchFinding({ ratioChords: 40, stoppedAtWorkLimit: true }),
        });

        expect(caption.textContent).toBe(
            '12 on 12-EDO, then the 40 closest ratio chords that fit. The search stopped at its work' +
                ' limit, so the chords shown may not be the best that fit. Rank by deviation, or lower' +
                ' the lowest number limit or the tolerance.',
        );
    });

    it('says nothing of the work limit where the search covered everything', () => {
        const caption = captionOver({ search: searchFinding({ ratioChords: 40 }) });

        expect(screen.queryByTestId('truncation-warning')).toBe(null);
        expect(caption.textContent).not.toContain('work limit');
    });
});

describe('a chord too wide to search, in the same line', () => {
    it('says the chord is too wide and what to change, after the counts', () => {
        const caption = captionOver({
            headOfTheTable: { scaleChords: 1 },
            search: searchFinding({ tooWideToSearch: true }),
        });

        expect(caption.textContent).toBe(
            '1 on 12-EDO, then no ratio chord fits. The chord is too wide to search: bring its notes' +
                ' closer together, or lower the lowest number limit.',
        );
    });

    it('says nothing of the work limit, nothing having been searched', () => {
        captionOver({ search: searchFinding({ tooWideToSearch: true }) });

        expect(screen.queryByTestId('truncation-warning')).toBe(null);
    });

    it('says nothing of a too-wide chord where the search ran', () => {
        const caption = captionOver({ search: searchFinding({ ratioChords: 40 }) });

        expect(screen.queryByTestId('too-wide-warning')).toBe(null);
        expect(caption.textContent).not.toContain('too wide');
    });
});

describe('what the line says while a highest limit is set', () => {
    it('names the limit where nothing came back, and what to loosen', () => {
        const caption = captionOver({ search: searchFinding(), limitAtMost: 7 });
        expect(caption.textContent).toBe(
            'no ratio chord fits at a limit of 7 or less. Raise that limit or empty its box, or' +
                ' loosen the tolerance and the lowest number limit.',
        );
    });

    it('says nothing of the limit where chords came back within it', () => {
        const caption = captionOver({
            search: searchFinding({ ratioChords: 23, allThatFit: true }),
            limitAtMost: 7,
        });
        expect(caption.textContent).toBe('23 ratio chords, all that fit.');
    });

    it('names no limit where none is set', () => {
        expect(captionOver({ search: searchFinding() }).textContent).toBe('no ratio chord fits.');
    });
});

describe('what the line says while ratios are searched for', () => {
    /** A box asking for one ratio, whatever it is, since the caption never names them. */
    const holdingRatios: RatioSearch = { ratios: [[3, 4]], unread: null };

    it('says the chords listed hold your ratios', () => {
        const caption = captionOver({
            search: searchFinding({ ratioChords: 40 }),
            ratioSearch: holdingRatios,
        });

        expect(caption.textContent).toBe('the 40 closest ratio chords holding your ratios.');
    });

    it('says a search that left nothing out has all that fit', () => {
        const caption = captionOver({
            search: searchFinding({ ratioChords: 5, allThatFit: true }),
            ratioSearch: holdingRatios,
        });

        expect(caption.textContent).toBe('5 ratio chords holding your ratios, all that fit.');
    });

    it('says no ratio chord that fits holds them where none does', () => {
        const caption = captionOver({ search: searchFinding(), ratioSearch: holdingRatios });

        expect(caption.textContent).toBe('no ratio chord that fits holds your ratios.');
    });

    it('names the highest limit as well where both are set and nothing came back', () => {
        const caption = captionOver({
            search: searchFinding(),
            limitAtMost: 7,
            ratioSearch: holdingRatios,
        });

        expect(caption.textContent).toContain(
            'no ratio chord that fits at a limit of 7 or less holds your ratios.',
        );
    });

    it('asks first for the ratio search to be cleared where the work limit was reached', () => {
        const caption = captionOver({
            search: searchFinding({ ratioChords: 40, stoppedAtWorkLimit: true }),
            ratioSearch: holdingRatios,
        });

        expect(caption.textContent).toBe(
            'the 40 closest ratio chords holding your ratios. The search stopped at its work limit,' +
                ' so the chords shown may not be the best that fit. Clear the ratio search, or lower' +
                ' the lowest number limit or the tolerance.',
        );
    });

    it('asks for a deviation ranking where the work limit was reached with nothing filtered on', () => {
        const caption = captionOver({
            search: searchFinding({ ratioChords: 40, stoppedAtWorkLimit: true }),
        });

        expect(caption.textContent).toContain('Rank by deviation');
        expect(caption.textContent).not.toContain('Clear the ratio search');
    });

    it('names the piece of text that is no ratio, and says nothing was filtered on', () => {
        const caption = captionOver({
            search: searchFinding({ ratioChords: 15, allThatFit: true }),
            ratioSearch: { ratios: null, unread: 'x' },
        });

        expect(caption.textContent).toBe(
            '15 ratio chords, all that fit. "x" is not a ratio — a ratio is whole numbers parted by' +
                ' colons — so nothing was filtered on.',
        );
    });

    it('says nothing of ratios while the box is empty', () => {
        const caption = captionOver({ search: searchFinding({ ratioChords: 40 }) });

        expect(screen.queryByTestId('ratio-search-warning')).toBe(null);
        expect(caption.textContent).not.toContain('ratios');
    });
});
