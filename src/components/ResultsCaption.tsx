import type { HeadOfTheTable } from '../lib/chordRow';
import type { SearchResult } from '../lib/findChordRatios';
import { MAX_PINNED } from '../lib/seriesColors';
import type { RatioSearch } from '../lib/ratioSearch';
import type { SortColumn } from '../store/rememberedState';

/** What the ratio chords listed were kept by, in the words of the column they are ranked by. */
const KEPT_BY: Record<SortColumn, string> = {
    deviation: 'closest',
    complexity: 'simplest',
    cycle: 'soonest-repeating',
};

/**
 * What the caption says of the ratio chords listed: how many, what they were kept by, and whether
 * they were held to the ratios asked for.
 *
 * A search that finished without filling the list has every chord that fits on the page, and says
 * so rather than naming a ranking that left nothing out. Where a highest limit is set and nothing
 * came back, the limit is named, that being the setting most likely to be turning the chords away.
 */
function ratioChordsKept(
    search: SearchResult | null,
    sortColumn: SortColumn,
    limitAtMost: number | null,
    filteredOnRatios: boolean,
): string {
    const withinTheLimit = limitAtMost === null ? '' : ` at a limit of ${limitAtMost} or less`;
    if (!search || search.candidates.length === 0) {
        return filteredOnRatios
            ? `no ratio chord that fits${withinTheLimit} holds your ratios.`
            : `no ratio chord fits${withinTheLimit}.`;
    }
    const kept = search.candidates.length;
    const chords = `ratio chord${kept === 1 ? '' : 's'}`;
    if (filteredOnRatios) {
        return search.allThatFit
            ? `${kept} ${chords} holding your ratios, all that fit.`
            : `the ${kept} ${KEPT_BY[sortColumn]} ${chords} holding your ratios.`;
    }
    return search.allThatFit
        ? `${kept} ${chords}, all that fit.`
        : `the ${kept} ${KEPT_BY[sortColumn]} ${chords} that fit.`;
}

/**
 * What the caption says of each chord standing above the ratio chords, in the order they stand.
 *
 * Empty for a table headed by no such chord, whose caption opens on the ratio chords themselves.
 */
function chordsAboveTheRatioChords(head: HeadOfTheTable, divisions: number | null): string[] {
    const parts: string[] = [];
    if (head.nearestSemitoneChord) parts.push('the nearest semitone chord');
    if (head.nearestQuarterToneChord) parts.push('the nearest quarter-tone chord');
    if (head.scaleChords > 0 && divisions !== null) {
        parts.push(`${head.scaleChords} on ${divisions}-EDO`);
    }
    return parts;
}

type ResultsCaptionProps = {
    /** What stands above the ratio chords, which the caption names in turn. */
    headOfTheTable: HeadOfTheTable;
    /** How many parts this tab's octave is divided into, or null while it offers no scale at all. */
    divisions: number | null;
    /** What the search found, or null while there is nothing to search. */
    search: SearchResult | null;
    /** The column the ratio chords listed are ranked by. */
    sortColumn: SortColumn;
    /** True while the plot already holds as many chords as it can. */
    plotFull: boolean;
    /** The highest limit the ratio chords are held to, or null while none are turned away for it. */
    limitAtMost: number | null;
    /** The ratios every ratio chord listed holds one of, and any text that named no ratio. */
    ratioSearch: RatioSearch;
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
    headOfTheTable,
    divisions,
    search,
    sortColumn,
    plotFull,
    limitAtMost,
    ratioSearch,
}: ResultsCaptionProps) {
    const above = chordsAboveTheRatioChords(headOfTheTable, divisions);
    const filteredOnRatios = ratioSearch.ratios !== null;
    return (
        <p className="results__caption" data-testid="results-caption">
            {above.length > 0 && `${above.join(', ')}, then `}
            {ratioChordsKept(search, sortColumn, limitAtMost, filteredOnRatios)}
            {ratioSearch.unread !== null && (
                <span data-testid="ratio-search-warning">
                    {` "${ratioSearch.unread}" is not a ratio — a ratio is whole numbers parted by colons — so nothing was filtered on.`}
                </span>
            )}
            {limitAtMost !== null && search !== null && search.candidates.length === 0 && (
                <span data-testid="limit-warning">
                    {' '}
                    Raise that limit or empty its box, or loosen the tolerance and the lowest number
                    limit.
                </span>
            )}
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
                    {filteredOnRatios
                        ? 'The search stopped at its work limit, so the chords shown may not be the best that fit. Clear the ratio search, or lower the lowest number limit or the tolerance.'
                        : 'The search stopped at its work limit, so the chords shown may not be the best that fit. Rank by deviation, or lower the lowest number limit or the tolerance.'}
                </span>
            )}
        </p>
    );
}
