import { describe, expect, it } from 'vitest';
import { centsToRatio, ratioToCents } from './cents';
import { chordComplexity, chordCycleOctaves, chordPrimeLimit } from './chordPrimes';
import {
    fitRatioChord,
    findChordRatios,
    type Candidate,
    type RankBy,
    type SearchOptions,
} from './findChordRatios';
import {
    centsOfNotes,
    notesInPitchOrder,
    parseChordInput as parseChordInputAgainst,
} from './parseChordInput';
import type { FieldReading } from './parseChordInput';
import { readRatioSearch } from './ratioSearch';

/** What the note name A4 stands at while these tests read and write note names. */
const CONCERT_PITCH_HZ = 440;

const parseChordInput = (text: string, referenceHz: number | null, reading?: FieldReading) =>
    parseChordInputAgainst(text, referenceHz, CONCERT_PITCH_HZ, reading);


const REFERENCE_HZ = 261.6256;

const defaults: SearchOptions = {
    lowestNumberLimit: 64,
    limitAtMost: null,
    heldRatios: null,
    toleranceCents: 25,
    referenceHz: REFERENCE_HZ,
    resultCount: 30,
    rankBy: 'deviation',
    anchorNote: null,
};

const search = (notes: number[], options: Partial<SearchOptions> = {}) =>
    findChordRatios(notes, { ...defaults, ...options });

const chordOf = (integers: number[]) => integers.join(':');
const chordsOf = (candidates: Candidate[]) => candidates.map((one) => chordOf(one.integers));

/** A justly tuned major triad, exact to the last decimal the platform can hold. */
const MAJOR_TRIAD_CENTS = [0, ratioToCents(5 / 4), ratioToCents(3 / 2)];

/** Notes an even distance apart, which is what makes a search wide. */
const evenly = (count: number, apart: number) =>
    Array.from({ length: count }, (_, note) => note * apart);

const sharesAFactor = (integers: number[]): boolean => {
    const divisor = integers.reduce((a, b) => {
        while (b !== 0) [a, b] = [b, a % b];
        return a;
    });
    return divisor > 1;
};

/**
 * Every ratio chord that fits, found by keeping all of them and ranking afterwards.
 *
 * Written out plainly here, so that it shares nothing with the search it is checked against beyond
 * the fit itself.
 */
function everyChordThatFits(noteCents: number[], options: SearchOptions): Candidate[] {
    const { lowestNumberLimit, limitAtMost, heldRatios, toleranceCents, referenceHz, anchorNote } =
        options;
    const span = Math.max(...noteCents) - Math.min(...noteCents);
    const highest = Math.ceil(lowestNumberLimit * centsToRatio(span + 2 * toleranceCents) + 1);

    const found: Candidate[] = [];
    const chosen: number[] = [];

    const walk = (): void => {
        if (chosen.length === noteCents.length) {
            if (sharesAFactor(chosen)) return;
            if (limitAtMost !== null && chordPrimeLimit(chosen) > limitAtMost) return;
            if (heldRatios !== null && !standsInOneOf(chosen, heldRatios)) return;
            const fit = fitRatioChord(noteCents, [...chosen], referenceHz, anchorNote);
            if (fit && fit.worstCents <= toleranceCents) found.push(fit);
            return;
        }
        const from = chosen.length === 0 ? 1 : chosen[chosen.length - 1] + 1;
        const to = chosen.length === 0 ? lowestNumberLimit : highest;
        for (let integer = from; integer <= to; integer++) {
            chosen.push(integer);
            walk();
            chosen.pop();
        }
    };

    walk();
    return found;
}

/**
 * Whether some of a chord's rising whole numbers stand in one of the proportions given.
 *
 * Written out plainly here, every pair or triple of the chord's numbers being taken in turn, so that
 * what the search is checked against shares nothing with the matcher the search itself uses.
 */
function standsInOneOf(integers: number[], ratios: number[][]): boolean {
    const inProportion = (taken: number[], ratio: number[]): boolean =>
        taken.every((number, place) => number * ratio[0] === taken[0] * ratio[place]);

    const anyRun = (ratio: number[], taken: number[], from: number): boolean => {
        if (taken.length === ratio.length) return inProportion(taken, ratio);
        for (let at = from; at < integers.length; at++) {
            if (anyRun(ratio, [...taken, integers[at]], at + 1)) return true;
        }
        return false;
    };

    return ratios.some((ratio) => anyRun(ratio, [], 0));
}

const readingOf = (candidate: Candidate, reading: RankBy): number =>
    reading === 'deviation'
        ? candidate.worstCents
        : reading === 'complexity'
          ? candidate.complexity
          : candidate.cycleOctaves;

const rankedBy = (rankBy: RankBy) => (a: Candidate, b: Candidate) => {
    const readings: RankBy[] = [rankBy, ...(['deviation', 'complexity', 'cycle'] as RankBy[]).filter(
        (reading) => reading !== rankBy,
    )];
    for (const reading of readings) {
        const apart = readingOf(a, reading) - readingOf(b, reading);
        if (apart !== 0) return apart;
    }
    return chordOf(a.integers) < chordOf(b.integers) ? -1 : 1;
};

describe('findChordRatios', () => {
    /*
     * This check goes first and stays first. It is the only thing that can catch a bound that
     * narrows too far, and it has already caught two: capping a whole number at the running budget,
     * which dropped every chord built on powers of two because 1024 costs 20 rather than 1024; and
     * costing a chord by the walk's running total after dividing out a common factor, which read
     * 8:12 as the 2:3 it reduces to and then marked the chord seen, so the true reading could never
     * replace it.
     */
    describe('holds the same results as keeping every chord that fits and ranking afterwards', () => {
        const cases: { name: string; notes: number[]; options: Partial<SearchOptions> }[] = [
            { name: 'the example chord', notes: [0, 435, 702, 1137], options: { lowestNumberLimit: 24 } },
            { name: 'an exact major triad', notes: MAJOR_TRIAD_CENTS, options: { lowestNumberLimit: 20 } },
            { name: 'four notes evenly apart', notes: evenly(4, 240), options: { lowestNumberLimit: 18, toleranceCents: 15 } },
            { name: 'two notes close together', notes: [0, 90], options: { lowestNumberLimit: 30, toleranceCents: 10 } },
            { name: 'the example chord held on its lowest note', notes: [0, 435, 702, 1137], options: { lowestNumberLimit: 24, anchorNote: 0 } },
            { name: 'the example chord held on its top note', notes: [0, 435, 702, 1137], options: { lowestNumberLimit: 24, anchorNote: 3 } },
            { name: 'a major triad held on its middle note', notes: [0, 400, 700], options: { lowestNumberLimit: 20, anchorNote: 1 } },
            { name: 'four notes evenly apart, held on the third', notes: evenly(4, 240), options: { lowestNumberLimit: 18, toleranceCents: 15, anchorNote: 2 } },
            { name: 'the example chord at a limit of 7', notes: [0, 435, 702, 1137], options: { lowestNumberLimit: 64, limitAtMost: 7 } },
            { name: 'the example chord at a limit of 13', notes: [0, 435, 702, 1137], options: { lowestNumberLimit: 24, limitAtMost: 13 } },
            { name: 'a major triad at a limit of 5, held on its middle note', notes: [0, 400, 700], options: { lowestNumberLimit: 20, limitAtMost: 5, anchorNote: 1 } },
            { name: 'two notes close together at a limit of 11', notes: [0, 90], options: { lowestNumberLimit: 30, toleranceCents: 10, limitAtMost: 11 } },
            { name: 'the example chord holding a 5:6', notes: [0, 435, 702, 1137], options: { lowestNumberLimit: 24, heldRatios: [[5, 6]] } },
            { name: 'the example chord holding a 5:6, held on its lowest note', notes: [0, 435, 702, 1137], options: { lowestNumberLimit: 24, heldRatios: [[5, 6]], anchorNote: 0 } },
            { name: 'the example chord holding a 2:3 or a 4:6:7, held on its top note', notes: [0, 435, 702, 1137], options: { lowestNumberLimit: 24, heldRatios: [[2, 3], [4, 6, 7]], anchorNote: 3 } },
            { name: 'a major triad holding a 4:5:6', notes: [0, 400, 700], options: { lowestNumberLimit: 20, heldRatios: [[4, 5, 6]] } },
            { name: 'a major triad holding a 2:3, held on its middle note', notes: [0, 400, 700], options: { lowestNumberLimit: 20, heldRatios: [[2, 3]], anchorNote: 1 } },
            { name: 'four notes evenly apart, holding a 3:4', notes: evenly(4, 240), options: { lowestNumberLimit: 18, toleranceCents: 15, heldRatios: [[3, 4]] } },
            { name: 'four notes evenly apart, holding a 3:4, held on the third', notes: evenly(4, 240), options: { lowestNumberLimit: 18, toleranceCents: 15, heldRatios: [[3, 4]], anchorNote: 2 } },
            { name: 'two notes close together, holding a 15:16', notes: [0, 90], options: { lowestNumberLimit: 30, toleranceCents: 10, heldRatios: [[15, 16]] } },
        ];

        for (const { name, notes, options } of cases) {
            for (const rankBy of ['deviation', 'complexity', 'cycle'] as RankBy[]) {
                it(`${name}, ranked by ${rankBy}`, () => {
                    const settings = { ...defaults, resultCount: 12, ...options, rankBy };
                    const expected = everyChordThatFits(notes, settings)
                        .sort(rankedBy(rankBy))
                        .slice(0, settings.resultCount);
                    const { candidates } = findChordRatios(notes, settings);

                    expect(chordsOf(candidates)).toEqual(chordsOf(expected));
                    expect(candidates.map((one) => readingOf(one, rankBy))).toEqual(
                        expected.map((one) => readingOf(one, rankBy)),
                    );
                });
            }
        }
    });

    it('puts the exact major triad first with no error', () => {
        const { candidates } = search(MAJOR_TRIAD_CENTS);
        const best = candidates[0];

        expect(chordOf(best.integers)).toBe('4:5:6');
        expect(best.worstCents).toBeCloseTo(0, 6);
        expect(best.offsetCents).toBeCloseTo(-2400, 6);
        // The fundamental sits two octaves below the note at 0 cents.
        expect(best.fundamentalHz).toBeCloseTo(REFERENCE_HZ / 4, 6);
    });

    it('sits at the pitch making its worst miss smallest, so it misses the same either side', () => {
        const { candidates } = search([0, 400, 700]);
        for (const candidate of candidates) {
            const lowest = Math.min(...candidate.residualsCents);
            const highest = Math.max(...candidate.residualsCents);
            expect(highest).toBeCloseTo(-lowest, 9);
            expect(candidate.worstCents).toBeCloseTo(highest, 9);
        }
    });

    it('holds the lowest whole number under the limit while the rest may climb past it', () => {
        const { candidates } = search([0, 435, 702, 1137], { lowestNumberLimit: 64 });
        expect(candidates.length).toBeGreaterThan(0);
        for (const candidate of candidates) expect(candidate.integers[0]).toBeLessThanOrEqual(64);

        const reachingPast = candidates.some((candidate) => candidate.integers.at(-1)! > 64);
        expect(reachingPast).toBe(true);
    });

    describe('a highest limit', () => {
        /** The chord a first visit opens on, from a lowest whole number the box has been raised to. */
        const EXAMPLE = [0, 435, 702, 1137];
        const wideEnoughToChoose = { lowestNumberLimit: 64, resultCount: 40 };

        it('offers no chord built on a prime above the limit', () => {
            for (const limitAtMost of [2, 3, 5, 7, 11, 13, 31]) {
                const { candidates } = search(EXAMPLE, { ...wideEnoughToChoose, limitAtMost });
                for (const candidate of candidates) {
                    expect(candidate.primeLimit).toBeLessThanOrEqual(limitAtMost);
                }
            }
        });

        it('looks for the best chords within the limit rather than hiding the rows above it', () => {
            const within = search(EXAMPLE, { ...wideEnoughToChoose, limitAtMost: 7 });
            const unfiltered = search(EXAMPLE, wideEnoughToChoose);
            const leftAfterHiding = unfiltered.candidates.filter((one) => one.primeLimit <= 7);

            expect(within.candidates).toHaveLength(23);
            expect(within.allThatFit).toBe(true);
            expect(chordsOf(within.candidates).slice(0, 4)).toEqual([
                '14:18:21:27',
                '50:64:75:96',
                '54:70:81:105',
                '42:54:63:80',
            ]);
            expect(unfiltered.candidates).toHaveLength(40);
            expect(leftAfterHiding).toHaveLength(3);
        });

        it('turns no chord away for its limit while it is empty, and walks as it walks with none', () => {
            const { candidates, wholeNumbersTried } = search(EXAMPLE, {
                ...wideEnoughToChoose,
                limitAtMost: null,
                heldRatios: null,
            });
            expect(candidates.some((one) => one.primeLimit > 7)).toBe(true);
            // Exactly what the walk came to before the box existed.
            expect(wholeNumbersTried).toBe(354);
            expect(
                search(evenly(20, 100), {
                    lowestNumberLimit: 512,
                    toleranceCents: 100,
                    resultCount: 200,
                    limitAtMost: null,
                    heldRatios: null,
                }).wholeNumbersTried,
            ).toBe(10_077);
        });

        it('reads a limit that is no prime as no prime above it', () => {
            const atSix = search(EXAMPLE, { ...wideEnoughToChoose, limitAtMost: 6 });
            const atFive = search(EXAMPLE, { ...wideEnoughToChoose, limitAtMost: 5 });
            expect(chordsOf(atSix.candidates)).toEqual(chordsOf(atFive.candidates));
            expect(atSix.candidates.length).toBeGreaterThan(0);
        });

        it('answers a chord of one note at the tightest limit the box offers', () => {
            const { candidates, allThatFit } = search([ratioToCents(4 / 5)], { limitAtMost: 2 });
            expect(chordsOf(candidates)).toEqual(['1']);
            expect(allThatFit).toBe(true);
        });

        it('offers nothing where the limit is too tight for anything to fit, and says so', () => {
            const { candidates, allThatFit, stoppedAtWorkLimit } = search(EXAMPLE, {
                lowestNumberLimit: 24,
                limitAtMost: 3,
            });
            expect(candidates).toHaveLength(0);
            expect(allThatFit).toBe(true);
            expect(stoppedAtWorkLimit).toBe(false);
        });
    });

    describe('a ratio search', () => {
        /** The chord a first visit opens on, from a lowest whole number the box has been raised to. */
        const EXAMPLE = [0, 435, 702, 1137];
        const wideEnoughToChoose = { lowestNumberLimit: 64, resultCount: 40 };

        /** A chord really holding a 6:7:8, which is the request's own first example. */
        const A_SIX_SEVEN_EIGHT = [0, 267, 498];

        const searchingFor = (text: string) => ({ heldRatios: readRatioSearch(text).ratios });

        it('offers only chords holding one of the ratios asked for', () => {
            for (const text of ['3:4', '5:6', '2:3', '4:5:6', '3:4, 6:5 4:6:7']) {
                const ratios = readRatioSearch(text).ratios ?? [];
                const { candidates } = search(EXAMPLE, {
                    ...wideEnoughToChoose,
                    ...searchingFor(text),
                });
                for (const candidate of candidates) {
                    expect(standsInOneOf(candidate.integers, ratios)).toBe(true);
                }
            }
        });

        it('looks for the best chords holding your ratios rather than hiding the rows that do not', () => {
            const holding = search(EXAMPLE, { ...wideEnoughToChoose, ...searchingFor('5:6') });
            const unfiltered = search(EXAMPLE, wideEnoughToChoose);
            const leftAfterHiding = unfiltered.candidates.filter((one) =>
                standsInOneOf(one.integers, [[5, 6]]),
            );

            expect(holding.candidates).toHaveLength(40);
            expect(chordsOf(holding.candidates).slice(0, 4)).toEqual([
                '55:70:84:106',
                '55:70:84:107',
                '63:80:96:121',
                '51:65:78:100',
            ]);
            expect(unfiltered.candidates).toHaveLength(40);
            expect(leftAfterHiding).toHaveLength(0);
        });

        it('reads a ratio the same way up whichever way it is typed', () => {
            const upwards = search(EXAMPLE, { ...wideEnoughToChoose, ...searchingFor('5:6') });
            const downwards = search(EXAMPLE, { ...wideEnoughToChoose, ...searchingFor('6:5') });
            expect(chordsOf(downwards.candidates)).toEqual(chordsOf(upwards.candidates));
            expect(chordsOf(upwards.candidates).length).toBeGreaterThan(0);
        });

        it('lists the five chords the request\'s own text asks for', () => {
            const { candidates } = search(A_SIX_SEVEN_EIGHT, {
                lowestNumberLimit: 24,
                ...searchingFor('3:4, 6:5 4:6:7'),
            });
            expect(chordsOf(candidates)).toEqual([
                '6:7:8',
                '21:25:28',
                '21:24:28',
                '15:18:20',
                '20:24:27',
            ]);
        });

        it('reads space and comma alike, and the ratios as or', () => {
            const settings = { lowestNumberLimit: 24 };
            const eitherOne = chordsOf(
                search(A_SIX_SEVEN_EIGHT, { ...settings, ...searchingFor('3:4, 6:5 4:6:7') })
                    .candidates,
            );
            const spacesAlone = chordsOf(
                search(A_SIX_SEVEN_EIGHT, { ...settings, ...searchingFor('3:4 6:5 4:6:7') })
                    .candidates,
            );
            const byThreeFour = chordsOf(
                search(A_SIX_SEVEN_EIGHT, { ...settings, ...searchingFor('3:4') }).candidates,
            );
            const byTheOtherTwo = chordsOf(
                search(A_SIX_SEVEN_EIGHT, { ...settings, ...searchingFor('6:5 4:6:7') }).candidates,
            );

            expect(spacesAlone).toEqual(eitherOne);
            expect(byThreeFour).toEqual(['6:7:8', '21:25:28', '21:24:28', '15:18:20']);
            expect(byTheOtherTwo).toEqual(['15:18:20', '20:24:27']);
            expect(new Set(eitherOne)).toEqual(new Set([...byThreeFour, ...byTheOtherTwo]));
        });

        it('lists nothing where no chord that fits holds the ratio, and says all that fit is here', () => {
            const { candidates, allThatFit, stoppedAtWorkLimit } = search(EXAMPLE, {
                ...wideEnoughToChoose,
                ...searchingFor('3:4'),
            });
            expect(candidates).toHaveLength(0);
            expect(allThatFit).toBe(true);
            expect(stoppedAtWorkLimit).toBe(false);
        });

        it('lists no ratio chord for a chord of one note, whose whole number 1 holds no ratio', () => {
            for (const text of ['3:4', '1:2']) {
                const { candidates, allThatFit } = search([ratioToCents(4 / 5)], searchingFor(text));
                expect(candidates).toHaveLength(0);
                expect(allThatFit).toBe(true);
            }
        });

        it('turns no chord away while the box is empty, and walks as it walks with no such setting', () => {
            const { candidates, wholeNumbersTried } = search(EXAMPLE, {
                ...wideEnoughToChoose,
                heldRatios: null,
            });
            expect(chordsOf(candidates).slice(0, 4)).toEqual([
                '14:18:21:27',
                '64:82:96:123',
                '62:80:93:120',
                '60:77:90:116',
            ]);
            // Exactly what the walk came to before the box existed.
            expect(wholeNumbersTried).toBe(354);
        });

        it('costs nothing at the settings a tab opens at', () => {
            const asked = [
                '1:2',
                '2:3',
                '3:4',
                '4:5',
                '5:6',
                '6:7',
                '8:9',
                '9:10',
                '11:13',
                '4:5:6',
                '4:6:7',
                '10:12:15',
                '3:4:5:6',
                '51:52:53:68:69',
            ];
            for (const [noteCount, tried] of [
                [3, 55],
                [4, 66],
                [5, 78],
                [6, 91],
                [8, 126],
            ] as [number, number][]) {
                const notes = evenly(noteCount, 137);
                expect(search(notes, { lowestNumberLimit: 24 }).wholeNumbersTried).toBe(tried);
                for (const text of asked) {
                    expect(
                        search(notes, { lowestNumberLimit: 24, ...searchingFor(text) })
                            .wholeNumbersTried,
                    ).toBe(tried);
                }
            }
        });

        it('widens a deviation-ranked walk at the widest settings, up to the work limit', () => {
            const widest = { lowestNumberLimit: 512, toleranceCents: 100, resultCount: 200 };
            const notes = evenly(20, 100);

            expect(search(notes, widest).wholeNumbersTried).toBe(10_077);
            expect(search(notes, { ...widest, ...searchingFor('3:4') }).wholeNumbersTried).toBe(
                17_440,
            );
            for (const text of ['4:5:6', '4:6:7']) {
                const found = search(notes, { ...widest, ...searchingFor(text) });
                expect(found.wholeNumbersTried).toBe(2_000_001);
                expect(found.stoppedAtWorkLimit).toBe(true);
                expect(found.candidates).toHaveLength(200);
            }
            const nothingHoldsIt = search(notes, {
                ...widest,
                ...searchingFor('51:52:53:68:69'),
            });
            expect(nothingHoldsIt.stoppedAtWorkLimit).toBe(true);
            expect(nothingHoldsIt.candidates).toHaveLength(0);
        });
    });

    it('answers one note with the single whole number 1, on that note', () => {
        const noteCents = ratioToCents(4 / 5);
        const { candidates, allThatFit } = search([noteCents]);

        expect(candidates.length).toBe(1);
        expect(allThatFit).toBe(true);
        expect(chordOf(candidates[0].integers)).toBe('1');
        expect(candidates[0].complexity).toBe(1);
        expect(candidates[0].cycleOctaves).toBe(0);
        expect(candidates[0].worstCents).toBeCloseTo(0, 9);
        expect(candidates[0].fundamentalHz).toBeCloseTo(REFERENCE_HZ * 0.8, 6);
    });

    it('finds ratio chords for the four-note example', () => {
        const { candidates, stoppedAtWorkLimit } = search([100, 150, 500, 1200]);

        expect(stoppedAtWorkLimit).toBe(false);
        expect(candidates.length).toBeGreaterThan(0);

        for (const candidate of candidates) {
            expect(candidate.integers.length).toBe(4);
            for (const residual of candidate.residualsCents) {
                expect(Math.abs(residual)).toBeLessThanOrEqual(25);
            }
        }
    });

    it('needs room in the lowest number limit for closely spaced notes', () => {
        // Notes 100 and 150 sit 50 cents apart, an interval no pair of whole numbers reachable from
        // a lowest number of 12 can span.
        expect(search([100, 150, 500, 1200], { lowestNumberLimit: 12 }).candidates).toEqual([]);
        expect(search([100, 150, 500, 1200], { lowestNumberLimit: 96 }).candidates.length)
            .toBeGreaterThan(0);
    });

    it('fits closely spaced notes far better as the lowest number limit is raised', () => {
        // The same 50-cent gap, held on the chord's first note as a tab opens holding it: raising
        // the limit from the 24 a tab opens at to the 512 the box tops out at is what buys the fit.
        const closest = (lowestNumberLimit: number) =>
            search([100, 150, 500, 1200], { lowestNumberLimit, anchorNote: 0, resultCount: 40 })
                .candidates[0].worstCents;

        expect(closest(24)).toBeCloseTo(20.67, 2);
        expect(closest(512)).toBeCloseTo(0.26, 2);
    });

    it('ranks by rising worst miss', () => {
        const { candidates } = search([100, 150, 500, 1200]);
        const missed = candidates.map((candidate) => candidate.worstCents);
        expect(missed).toEqual([...missed].sort((a, b) => a - b));
    });

    it('ranks by rising complexity, and by rising cycle, when asked to', () => {
        const byComplexity = search([0, 435, 702, 1137], {
            rankBy: 'complexity',
            toleranceCents: 20,
        }).candidates;
        expect(chordOf(byComplexity[0].integers)).toBe('14:18:21:27');
        expect(byComplexity[0].complexity).toBe(14);
        expect(byComplexity.map((one) => one.complexity)).toEqual(
            [...byComplexity.map((one) => one.complexity)].sort((a, b) => a - b),
        );

        const byCycle = search([0, 435, 702, 1137], {
            rankBy: 'cycle',
            toleranceCents: 20,
        }).candidates;
        expect(chordOf(byCycle[0].integers)).toBe('14:18:21:27');
        expect(byCycle.map((one) => one.cycleOctaves)).toEqual(
            [...byCycle.map((one) => one.cycleOctaves)].sort((a, b) => a - b),
        );
    });

    it('keeps a different set of chords under a different ranking, not merely a different order', () => {
        const notes = [0, 231, 497, 764, 1043];
        const settings = { lowestNumberLimit: 256, toleranceCents: 15, resultCount: 10 };
        const byDeviation = chordsOf(search(notes, { ...settings, rankBy: 'deviation' }).candidates);
        const byComplexity = chordsOf(search(notes, { ...settings, rankBy: 'complexity' }).candidates);

        expect(byComplexity).not.toEqual(byDeviation);
        expect(byComplexity.filter((chord) => byDeviation.includes(chord)).length)
            .toBeLessThan(byComplexity.length);
    });

    it('keeps as many results as asked for', () => {
        const notes = [0, 435, 702, 1137];
        expect(search(notes, { resultCount: 1 }).candidates.length).toBe(1);
        expect(search(notes, { resultCount: 5 }).candidates.length).toBe(5);
        expect(search(notes, { resultCount: 200 }).candidates.length).toBe(200);
    });

    it('says every chord that fits is here only when the list was never filled', () => {
        expect(search([0, ratioToCents(5 / 4), ratioToCents(3 / 2)], {
            lowestNumberLimit: 12,
            toleranceCents: 5,
        }).allThatFit).toBe(true);
        expect(search([0, 435, 702, 1137], { resultCount: 5 }).allThatFit).toBe(false);
    });

    it('gives the same answer whatever order the notes are typed in', () => {
        const typed = centsOfNotes(notesInPitchOrder(parseChordInput('1200, 100, 500', REFERENCE_HZ).notes!));
        const sorted = centsOfNotes(notesInPitchOrder(parseChordInput('100, 500, 1200', REFERENCE_HZ).notes!));
        expect(typed).toEqual(sorted);

        expect(chordsOf(search(typed).candidates)).toEqual(chordsOf(search(sorted).candidates));
    });

    it('treats a repeated cent value as one note', () => {
        const repeated = centsOfNotes(parseChordInput('0, 702, 702', REFERENCE_HZ).notes!);
        expect(repeated).toEqual([0, 702]);

        expect(chordsOf(search(repeated).candidates)).toEqual(chordsOf(search([0, 702]).candidates));
    });

    it('offers a chord whose whole numbers share a factor in its simplest form only', () => {
        const chords = chordsOf(search(MAJOR_TRIAD_CENTS).candidates);
        expect(chords).toContain('4:5:6');
        expect(chords).not.toContain('8:10:12');
        expect(chords).not.toContain('12:15:18');
    });

    it('returns nothing for a detuned chord at zero tolerance', () => {
        expect(search([0, 350, 650], { toleranceCents: 0 }).candidates).toEqual([]);
    });

    it('reports a single note as the fundamental itself', () => {
        const { candidates } = search([432]);
        expect(chordOf(candidates[0].integers)).toBe('1');
        expect(candidates[0].offsetCents).toBeCloseTo(432, 6);
        expect(candidates[0].worstCents).toBeCloseTo(0, 6);
    });

    it('offers no chord that would put two notes at the same pitch', () => {
        const { candidates } = search([0, 10]);
        for (const candidate of candidates) {
            expect(candidate.integers[0]).toBeLessThan(candidate.integers[1]);
        }
    });

    it('reads a chord the same as reading its whole numbers on their own', () => {
        for (const candidate of search([0, 435, 702, 1137]).candidates) {
            expect(candidate.complexity).toBe(chordComplexity(candidate.integers));
            expect(candidate.cycleOctaves).toBeCloseTo(chordCycleOctaves(candidate.integers), 12);
        }
    });

    /*
     * How many whole numbers the walk tries is the same on every machine, so it is what the suite
     * watches; how long that takes is confirmed in the running app. The ceilings here are round
     * numbers roughly three times what was measured, which leaves the last bit of a logarithm room
     * to nudge a count across a branch boundary while still catching a walk that widens a
     * hundredfold.
     */
    describe('walks narrowly at every setting the fields allow', () => {
        const widest = { lowestNumberLimit: 512, toleranceCents: 100 };

        /** Sliding, held on the lowest note, and held on the top note, which is the dearest of the three. */
        const everyAnchoring = (notes: number[]): (number | null)[] => [null, 0, notes.length - 1];

        const triedFor = (notes: number[], options: Partial<SearchOptions>): number[] =>
            everyAnchoring(notes).map(
                (anchorNote) =>
                    search(notes, { resultCount: 40, ...options, anchorNote }).wholeNumbersTried,
            );

        it('tries a few thousand whole numbers ranked by deviation, with no limit set', () => {
            for (const tried of triedFor([0, 435, 702, 1137], {})) expect(tried).toBeLessThan(1_500);
            for (const tried of triedFor(evenly(12, 100), widest)) expect(tried).toBeLessThan(15_000);
            for (const tried of triedFor(evenly(16, 50), widest)) expect(tried).toBeLessThan(15_000);
            for (const tried of triedFor(evenly(20, 60), widest)) expect(tried).toBeLessThan(50_000);
            for (const tried of triedFor(evenly(20, 100), widest)) expect(tried).toBeLessThan(50_000);
            for (const tried of triedFor(evenly(20, 60), { ...widest, resultCount: 200 }))
                expect(tried).toBeLessThan(150_000);
            for (const tried of triedFor(evenly(20, 100), { ...widest, resultCount: 200 }))
                expect(tried).toBeLessThan(150_000);
        });

        /*
         * Limits spread over the span the box takes, holding the two the sweep turned up as worth
         * naming: 17, where a deviation-ranked walk is widest of all, and 509, where the box is
         * nearly no box at all.
         */
        const LIMITS_ACROSS_THE_SPAN = [2, 5, 7, 13, 17, 31, 97, 509];

        it('widens rather than narrows a deviation-ranked walk, and still finishes', () => {
            const twentyASemitoneApart = evenly(20, 100);
            let worst = { limitAtMost: 0, resultCount: 0, tried: 0 };

            for (const resultCount of [40, 200]) {
                // Held on the top note, that note's whole number then running over a range widened
                // by the chord's whole span, which is the dearest the walk gets.
                for (const limitAtMost of LIMITS_ACROSS_THE_SPAN) {
                    const result = search(twentyASemitoneApart, {
                        ...widest,
                        resultCount,
                        limitAtMost,
                        anchorNote: 19,
                    });
                    expect({ limitAtMost, resultCount, reached: result.stoppedAtWorkLimit }).toEqual({
                        limitAtMost,
                        resultCount,
                        reached: false,
                    });
                    expect(result.wholeNumbersTried).toBeLessThan(1_500_000);
                    if (result.wholeNumbersTried > worst.tried) {
                        worst = { limitAtMost, resultCount, tried: result.wholeNumbersTried };
                    }
                }
            }

            // Dearer than the same walk with no limit set, which tries 94,779 and 40,885.
            expect(worst).toEqual({ limitAtMost: 17, resultCount: 200, tried: 988_392 });
            expect(
                search(twentyASemitoneApart, {
                    ...widest,
                    resultCount: 40,
                    limitAtMost: 17,
                    anchorNote: 19,
                }).wholeNumbersTried,
            ).toBe(820_439);
        });

        it('narrows a cycle-ranked walk sharply, up to a limit wide enough to be no limit', () => {
            const twentyASemitoneApart = evenly(20, 100);
            const heldOnTheTopNote = {
                ...widest,
                resultCount: 200,
                rankBy: 'cycle' as const,
                anchorNote: 19,
            };

            expect(search(twentyASemitoneApart, heldOnTheTopNote).stoppedAtWorkLimit).toBe(true);
            for (const limitAtMost of [2, 5, 7, 13, 17, 31, 97]) {
                const result = search(twentyASemitoneApart, { ...heldOnTheTopNote, limitAtMost });
                expect({ limitAtMost, reached: result.stoppedAtWorkLimit }).toEqual({
                    limitAtMost,
                    reached: false,
                });
            }
            expect(
                search(twentyASemitoneApart, { ...heldOnTheTopNote, limitAtMost: 7 })
                    .wholeNumbersTried,
            ).toBe(108_766);
            // A limit of 151 leaves in nearly every chord the walk would have tried anyway.
            expect(
                search(twentyASemitoneApart, { ...heldOnTheTopNote, limitAtMost: 151 })
                    .stoppedAtWorkLimit,
            ).toBe(true);
        });

        it('walks wider ranked by complexity or by cycle, and says when it reached the work limit', () => {
            /*
             * Whether each ranking reaches the work limit sliding, held on the lowest note, and held
             * on the top note, in that order. A ceiling is given only where three times what was
             * measured still sits under the work limit; above that, finishing at all is the whole of
             * what can be asserted.
             */
            const cases: {
                name: string;
                notes: number[];
                options: Partial<SearchOptions>;
                complexity: boolean[];
                cycle: boolean[];
                ceiling?: number;
            }[] = [
                {
                    name: 'the example chord at the defaults',
                    notes: [0, 435, 702, 1137],
                    options: {},
                    complexity: [false, false, false],
                    cycle: [false, false, false],
                    ceiling: 4_000,
                },
                {
                    name: 'twelve notes 100 c apart',
                    notes: evenly(12, 100),
                    options: widest,
                    complexity: [false, false, false],
                    cycle: [false, false, false],
                    ceiling: 1_500_000,
                },
                {
                    name: 'sixteen notes 50 c apart',
                    notes: evenly(16, 50),
                    options: widest,
                    complexity: [false, false, false],
                    cycle: [true, false, true],
                },
                {
                    name: 'twenty notes 60 c apart',
                    notes: evenly(20, 60),
                    options: widest,
                    complexity: [false, false, false],
                    cycle: [true, false, true],
                },
                {
                    name: 'twenty notes 60 c apart, two hundred results',
                    notes: evenly(20, 60),
                    options: { ...widest, resultCount: 200 },
                    complexity: [true, false, true],
                    cycle: [true, true, true],
                },
            ];

            for (const one of cases) {
                for (const rankBy of ['complexity', 'cycle'] as const) {
                    const reaches = rankBy === 'complexity' ? one.complexity : one.cycle;
                    everyAnchoring(one.notes).forEach((anchorNote, held) => {
                        const where = `${one.name} ranked by ${rankBy}, held at ${anchorNote}`;
                        const result = search(one.notes, {
                            resultCount: 40,
                            ...one.options,
                            rankBy,
                            anchorNote,
                        });
                        expect({ where, reached: result.stoppedAtWorkLimit }).toEqual({
                            where,
                            reached: reaches[held],
                        });
                        if (one.ceiling !== undefined) {
                            expect(result.wholeNumbersTried).toBeLessThan(one.ceiling);
                        }
                    });
                }
            }
        });
    });

    it('says when it stopped at its work limit rather than searching on', () => {
        const reached = search(evenly(16, 50), {
            lowestNumberLimit: 512,
            toleranceCents: 100,
            resultCount: 40,
            rankBy: 'cycle',
        });
        expect(reached.stoppedAtWorkLimit).toBe(true);
        expect(reached.allThatFit).toBe(false);
        expect(reached.candidates.length).toBe(40);

        // The same search ranked by deviation covers the whole space and says so.
        expect(
            search(evenly(16, 50), {
                lowestNumberLimit: 512,
                toleranceCents: 100,
                resultCount: 40,
            }).stoppedAtWorkLimit,
        ).toBe(false);
    });

    describe('held on one note of your chord', () => {
        /** A search narrow enough that 4:5:6 is among the answers to 0, 400, 700. */
        const nearby = { lowestNumberLimit: 6, toleranceCents: 25 };

        it('stands exactly on that note, whichever note it is, so that note misses by nothing', () => {
            for (let held = 0; held < 3; held++) {
                const { candidates } = search([0, 400, 700], { anchorNote: held });
                expect(candidates.length).toBeGreaterThan(0);
                for (const candidate of candidates) {
                    expect(candidate.residualsCents[held]).toBeCloseTo(0, 9);
                    expect(candidate.anchorNote).toBe(held);
                }
            }
        });

        it('misses one-sidedly where a sliding chord misses the same either side', () => {
            const sliding = search([0, 400, 700], nearby).candidates.find(
                (candidate) => chordOf(candidate.integers) === '4:5:6',
            )!;
            expect(sliding.residualsCents.map((cents) => -cents)).toEqual([
                expect.closeTo(5.8656, 3),
                expect.closeTo(-7.8206, 3),
                expect.closeTo(7.8206, 3),
            ]);
            expect(sliding.worstCents).toBeCloseTo(7.8207, 3);

            const onTheFirst = search([0, 400, 700], { ...nearby, anchorNote: 0 }).candidates.find(
                (candidate) => chordOf(candidate.integers) === '4:5:6',
            )!;
            expect(onTheFirst.residualsCents.map((cents) => -cents)).toEqual([
                expect.closeTo(0, 9),
                expect.closeTo(-13.6863, 3),
                expect.closeTo(1.9550, 3),
            ]);
            expect(onTheFirst.worstCents).toBeCloseTo(13.6863, 3);

            const onTheThird = search([0, 400, 700], { ...nearby, anchorNote: 2 }).candidates.find(
                (candidate) => chordOf(candidate.integers) === '4:5:6',
            )!;
            expect(onTheThird.residualsCents.map((cents) => -cents)).toEqual([
                expect.closeTo(-1.9550, 3),
                expect.closeTo(-15.6413, 3),
                expect.closeTo(0, 9),
            ]);
            expect(onTheThird.worstCents).toBeCloseTo(15.6413, 3);
        });

        it('drops a chord that fits by sliding and does not fit while held', () => {
            const tight = { toleranceCents: 10, lowestNumberLimit: 20 };
            expect(chordsOf(search([0, 400, 700], tight).candidates)).toContain('4:5:6');
            expect(
                chordsOf(search([0, 400, 700], { ...tight, anchorNote: 0 }).candidates),
            ).not.toContain('4:5:6');
        });

        it('narrows the results rather than adding to them', () => {
            const notes = [0, 435, 702, 1137];
            const settings = { lowestNumberLimit: 24, resultCount: 200 };
            const sliding = chordsOf(search(notes, settings).candidates);
            for (let held = 0; held < notes.length; held++) {
                const kept = chordsOf(search(notes, { ...settings, anchorNote: held }).candidates);
                expect(kept.length).toBeGreaterThan(0);
                expect(kept.every((chord) => sliding.includes(chord))).toBe(true);
            }
        });

        it('holds the lowest whole number under the limit however high the held note sits', () => {
            const { candidates } = search([0, 435, 702, 1137], {
                lowestNumberLimit: 24,
                anchorNote: 3,
            });
            expect(candidates.length).toBeGreaterThan(0);
            for (const candidate of candidates) expect(candidate.integers[0]).toBeLessThanOrEqual(24);
        });

        it('places an exactly just chord where the arithmetic says, held or sliding', () => {
            const held = search(MAJOR_TRIAD_CENTS, { anchorNote: 0 }).candidates[0];
            expect(chordOf(held.integers)).toBe('4:5:6');
            expect(held.worstCents).toBeCloseTo(0, 9);
            expect(held.fundamentalHz).toBeCloseTo(REFERENCE_HZ / 4, 6);
        });

        it('names no note where the chord has none in that place', () => {
            const { candidates } = search([0, 400, 700], { anchorNote: 7 });
            expect(candidates.length).toBeGreaterThan(0);
            for (const candidate of candidates) expect(candidate.anchorNote).toBe(null);
        });
    });
});

describe('a chord too wide to search is declined rather than attempted', () => {
    /** The widest limit and tolerance the search settings line allows. */
    const widest = { lowestNumberLimit: 512, toleranceCents: 100 };

    /** Two pitches this app can work in, as far apart as it allows: 0.001 Hz and 1,000,000 Hz. */
    const WIDEST_USABLE = [0, ratioToCents(1e6 / 1e-3)];

    /** The widest chord anyone can hear, 20 Hz to 20,000 Hz. */
    const WIDEST_AUDIBLE = [0, ratioToCents(20000 / 20)];

    it('hands back nothing, having tried nothing, and says it was too wide', () => {
        const result = search(WIDEST_USABLE, widest);

        expect(result.tooWideToSearch).toBe(true);
        expect(result.candidates).toEqual([]);
        expect(result.wholeNumbersTried).toBe(0);
        expect(result.stoppedAtWorkLimit).toBe(false);
        expect(result.allThatFit).toBe(false);
    });

    it('declines a chord of two usable pitches at any limit the box takes', () => {
        for (const lowestNumberLimit of [1, 24, 64, 512]) {
            expect(search([-21000, 14000], { lowestNumberLimit }).tooWideToSearch).toBe(true);
        }
    });

    it('searches a chord just inside the line as any other', () => {
        const result = search([0, 12000], widest);

        expect(result.tooWideToSearch).toBe(false);
        expect(result.wholeNumbersAsked).toBeLessThanOrEqual(1_000_000);
        expect(result.candidates.length).toBeGreaterThan(0);
    });

    it('never declines a chord anyone could hear, at the widest settings the fields allow', () => {
        const result = search(WIDEST_AUDIBLE, { ...widest, resultCount: 200 });

        expect(result.wholeNumbersAsked).toBe(574_702);
        expect(result.tooWideToSearch).toBe(false);
        expect(result.stoppedAtWorkLimit).toBe(false);
        expect(result.candidates.length).toBeGreaterThan(0);
    });

    it('declines the wide chord that used to reach the work limit', () => {
        const result = search([0, 16666], {
            ...widest,
            resultCount: 200,
            rankBy: 'complexity',
        });

        expect(result.tooWideToSearch).toBe(true);
        expect(result.stoppedAtWorkLimit).toBe(false);
        expect(result.wholeNumbersTried).toBe(0);
    });
});
