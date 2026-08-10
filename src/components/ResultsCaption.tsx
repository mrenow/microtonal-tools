import type { SearchResult } from '../lib/findChordRatios';
import { MAX_PINNED } from '../lib/seriesColors';
import type { SortColumn } from '../store/rememberedState';

/** What the ratio chords listed were kept by, in the words of the column they are ranked by. */
const KEPT_BY: Record<SortColumn, string> = {
    deviation: 'closest',
    complexity: 'simplest',
    cycle: 'soonest-repeating',
};

/**
 * What the caption says of the ratio chords listed: how many, and what they were kept by.
 *
 * A search that finished without filling the list has every chord that fits on the page, and says
 * so rather than naming a ranking that left nothing out.
 */
function ratioChordsKept(search: SearchResult | null, sortColumn: SortColumn): string {
    if (!search || search.candidates.length === 0) return 'no ratio chord fits.';
    const kept = search.candidates.length;
    const chords = `ratio chord${kept === 1 ? '' : 's'}`;
    return search.allThatFit
        ? `${kept} ${chords}, all that fit.`
        : `the ${kept} ${KEPT_BY[sortColumn]} ${chords} that fit.`;
}

type ResultsCaptionProps = {
    /** How many chords on this tab's scale fit, which are listed before any ratio chord. */
    scaleChordCount: number;
    /** How many parts this tab's octave is divided into, which the scale chords are counted in. */
    divisions: number;
    /** What the search found, or null while there is nothing to search. */
    search: SearchResult | null;
    /** The column the ratio chords listed are ranked by. */
    sortColumn: SortColumn;
    /** True while the plot already holds as many chords as it can. */
    plotFull: boolean;
};

/**
 * The one line under Chords that fit: what was found, and anything the search has to say about
 * itself.
 *
 * It holds one line's height whatever it says, so a search that has something to add moves nothing
 * on the page.
 *
 * A chord declined as too wide is told apart from a search that ran out of work: nothing was tried
 * at all, so what it asks for is a narrower chord or a lower lowest number limit.
 */
export function ResultsCaption({
    scaleChordCount,
    divisions,
    search,
    sortColumn,
    plotFull,
}: ResultsCaptionProps) {
    return (
        <p className="results__caption" data-testid="results-caption">
            {scaleChordCount > 0 && `${scaleChordCount} on ${divisions}-EDO, then `}
            {ratioChordsKept(search, sortColumn)}
            {plotFull && ` The plot holds ${MAX_PINNED}; unpin one to add another.`}
            {search?.tooWideToSearch && (
                <span data-testid="too-wide-warning">
                    {' '}
                    The chord is too wide to search: bring its notes closer together, or lower the
                    lowest number limit.
                </span>
            )}
            {search?.stoppedAtWorkLimit && (
                <span data-testid="truncation-warning">
                    {' '}
                    The search stopped at its work limit, so the chords shown may not be the best
                    that fit. Rank by deviation, or lower the lowest number limit or the tolerance.
                </span>
            )}
        </p>
    );
}
