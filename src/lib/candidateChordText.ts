import type { Candidate } from './findChordRatios';

/** Two decimals at most, and never a signed zero for a note that lands dead on. */
function writeCents(cents: number): string {
    const trimmed = cents.toFixed(2).replace(/\.?0+$/, '');
    return trimmed === '-0' ? '0' : trimmed;
}

/**
 * A ratio chord written as the cent values its notes land on.
 *
 * Feeding this back into the chord field re-runs the search against the just chord itself, which
 * then matches with no error.
 */
export const candidateChordText = (candidate: Candidate, noteCents: number[]): string =>
    candidate.residualsCents
        .map((residual, index) => writeCents(noteCents[index] - residual))
        .join(', ');
