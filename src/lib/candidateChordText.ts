import type { Candidate } from './findChordRatios';
import { writeHertz } from './writeChordText';

/**
 * A ratio chord written as the whole numbers it is made of, on the pitch it sounds at.
 *
 * The whole numbers keep the chord exact, so feeding this back into the chord field re-runs the
 * search against the just chord itself, which then matches with no error. The pitch after the `@` is
 * where its lowest note sounds, so the chord in the field sounds where it was heard.
 */
export const candidateChordText = (candidate: Candidate): string =>
    `${candidate.integers.join(':')}@${writeHertz(candidate.fundamentalHz * candidate.integers[0])}Hz`;
