import type { Candidate } from './findChordRatios';

/** Six decimals at most, with no trailing zeros and no signed zero. */
function writeHertz(hz: number): string {
    const trimmed = hz.toFixed(6).replace(/0+$/, '').replace(/\.$/, '');
    return trimmed === '-0' ? '0' : trimmed;
}

/**
 * A ratio chord written as the whole numbers it is made of, on the pitch it sounds at.
 *
 * The whole numbers keep the chord exact, so feeding this back into the chord field re-runs the
 * search against the just chord itself, which then matches with no error. The pitch after the `@` is
 * where its lowest note sounds, so the chord in the field sounds where it was heard.
 */
export const candidateChordText = (candidate: Candidate): string =>
    `${candidate.integers.join(':')}@${writeHertz(candidate.fundamentalHz * candidate.integers[0])}Hz`;
