# New metrics

Area: Frequency Comparison

- supercede current complexity calculation with this new one:
Complexity = euler totient of all lowest common multiple of all numbers in the chord
1. Obtain LCM
2. Factor LCM into primes
3. For each prime factor, mutliply LCM by (p-1)/p
4. Ensure somehow that the output is an int.

---

## What replaced the four-step recipe, and why

The recipe above is not what is being built. Working the arithmetic through turned up a problem with it, and the author changed the request on the strength of that.

The recipe gives Euler's **totient** of the LCM. Step 4 turned out to be asking for something the arithmetic already gives: a totient is a whole number by construction, and dividing before multiplying (`r / p * (p−1)`, once per distinct prime) is exact — checked against exact arithmetic for every LCM from 1 to 2,000,000 with no disagreement. So no rounding step was needed.

The real problem was size, not fractions. The integer limit reaches 512, so a seven-note chord whose whole numbers share nothing — `251:257:263:269:271:277:281` — has an LCM of 96,265,407,405,451,883, past the largest whole number this app holds exactly (about 9.0 × 10¹⁵). Its totient could not be shown truthfully. The author's words on seeing that: *"I see the problem with the euler metric — remove this in favour of the euler gradus function. Add another column for log_2(lcm), however, to still identify this repeat cycle time."*

So the request became two things:

1. **Complexity becomes Euler's gradus suavitatis** — the same LCM, factored, then 1 plus the sum of (p−1) counted once for each time p divides. It stays small on every chord this app can produce, so it never runs past what can be shown exactly. This supersedes the current complexity calculation, as the request always asked.
2. **A new column beside it holds log₂ of the LCM**, so the reading the totient was reaching for — how far the chord's whole numbers have to run before they come round — is still on the page.

## The confirmed reading

The Complexity column beside the chords that fit stops being "the prime factors of every whole number, added up" and becomes one number read off the chord as a whole: take the lowest common multiple of the chord's whole numbers, factor it, and add 1 to the sum of (p−1) counted once per time each prime divides. Ranking by Complexity works exactly as it does now, on the new number.

A new column, **Cycle (oct)**, joins it: log₂ of that same LCM, which is how many octaves above the chord's fundamental the lowest overtone every note shares stands. It is rankable like the other columns, and it is the only column here that is not a whole number.

Chords played on a scale have no whole numbers, so both columns stay empty for them, as Complexity and Limit already do.

## Worked examples

| chord | LCM | Complexity today | Complexity (gradus) | Cycle (oct) |
|---|---|---|---|---|
| one note `1` | 1 | 0 | **1** | **0.00** |
| octave `1:2` | 2 | 2 | **2** | **1.00** |
| just fifth `2:3` | 6 | 5 | **4** | **2.58** |
| major triad `4:5:6` | 60 | 14 | **9** | **5.91** |
| sus `3:4:5` | 60 | 12 | **9** | **5.91** |
| minor triad `10:12:15` | 60 | 22 | **9** | **5.91** |
| major with octave `4:5:6:8` | 120 | 20 | **10** | **6.91** |
| `4:5:7` | 140 | 16 | **13** | **7.13** |
| dominant seventh `4:5:6:7` | 420 | 21 | **15** | **8.71** |
| the app's example chord `14:18:21:27` | 378 | 36 | **14** | **8.56** |
| harmonic `8:9:10:11:12` | 3960 | 37 | **22** | **11.95** |

Worked by hand for the major triad: LCM(4,5,6) = 60 = 2²·3·5. Gradus = 1 + 2×(2−1) + 1×(3−1) + 1×(5−1) = 1 + 2 + 2 + 4 = **9**. Cycle = 2×log₂2 + log₂3 + log₂5 = 2 + 1.585 + 2.322 = **5.91** octaves.

### What the ranking does

Ranked by Complexity, best first, on the app's own example chord `0, 435, 702, 1137` (integer limit 64, tolerance 20):

- today: `14:18:21:27` (36), `32:42:48:63` (46), `27:35:40:52` (49), `22:28:33:42` (50), `20:26:30:39` (50)
- with the gradus: `14:18:21:27` (14), `32:42:48:63` (16), `22:28:33:42` (21), `20:26:30:39` (21), `33:42:49:63` (28)
- ranked by Cycle (oct): `14:18:21:27` (8.56), `20:26:30:39` (9.61), `22:28:33:42` (9.85), `26:34:39:51` (10.37), `30:38:45:57` (10.74)

The winner holds on every chord tried, but the tail reorders. One case where the head changes too: for the twelve-tone dominant seventh `0, 400, 700, 1000`, the gradus ties `20:25:30:36` with `4:5:6:7` at 15, and the tie breaks on RMS, which puts `20:25:30:36` first where `4:5:6:7` leads today. Ranking by Cycle (oct) puts `4:5:6:7` back in front (8.71 against 9.81).

### What changes in character

Any two chords with the same LCM now read the same Complexity: major `4:5:6`, sus `3:4:5` and minor `10:12:15` all read 9, where today they read 14, 12 and 22. This follows from reading the chord as one thing rather than note by note — they are one chord read from different notes, so they share a period. Cycle (oct) ties them too, for the same reason. Limit still separates chords that Complexity ties, as the README already says.

## Questions and their answers

**1. Totient, or Euler's gradus suavitatis?** — Answered: the gradus. The author dropped the totient once the overflow at seven coprime notes was shown; the gradus stays small and exact on every chord this app can produce.

**2. Does the new number replace the Complexity column, or join it?** — Answered: replace. The gradus takes over Complexity, and the old reading leaves the app. Cycle (oct) is an addition beside it, not a second complexity.

**3. What happens when the LCM outgrows an exact whole number?** — Answered by the change of metric. Neither column ever holds the LCM itself: the gradus and the log are both worked out from the chord's own small whole numbers, so nothing large is ever formed. Cycle (oct) adds up log₂ of each prime, counted as often as it divides, rather than taking the log of an LCM that may already be wrong. On the seven-note chord above, the LCM held as an ordinary number comes out as 96,265,407,405,451,890 — seven too high — while adding up the logs gives 56.417867 with no large number formed at all.

**4. The one-note chord, which reads 0 today.** — Answered: take the recommendation, which is to accept the new number. Under the gradus it reads 1, the floor of the measure, and its Cycle (oct) is 0.00.

### Decided without asking

- **The column is called `Cycle (oct)`**, matching `RMS (cents)` and `Deviation (cents)` in shape. It carries a tooltip: *"Octaves from the chord's fundamental up to the lowest overtone every note shares"*. The author's own phrase was "repeat cycle time", and `Cycle` keeps that word; the tooltip states what the number actually measures, since the chord's waveform itself repeats at the fundamental. Renaming the column is a one-line change if the author wants a different word.
- **Cycle (oct) is rankable** like the other four columns, since a column that cannot be ranked by would be the only one on the table. This costs a new ranking word and a saved-format step.
- **Cycle (oct) is written to the decimals the reader has set**, through the same one writer the RMS and deviation columns use, rather than a fixed count of its own.
- **A chord whose Complexity or Cycle is empty ranks last** under that ranking, which is how the empty Limit column already behaves.
- **Ties break on RMS**, unchanged — the ranking already falls back to RMS, which is what decides the dominant-seventh case above.

---

# The plan

Made against `master` at **cf36266**. This request is no longer built on its own — the plan below travels inside `faster-chord-search-scheme`, which now owns both readings. See the closing section for what carries over and what is dropped.

## What the app does once this lands

The results table carries five ranking columns instead of four. Complexity reads the chord as one thing — 9 for the major triad, 15 for the dominant seventh, 14 for the example chord — rather than adding up what each note is built from. A new column, Cycle (oct), says how many octaves above the fundamental the notes first share an overtone, written to the decimals the reader has set, and the results can be ranked by it. Chords played on a scale leave both columns empty and keep their place at the head of the list. Everything else about the table is unchanged.

## Which files change

- **`src/lib/chordPrimes.ts`** — the file's own description changes from "read through the primes of its whole numbers" to reading the chord through the primes of their lowest common multiple. `primeFactorSum` goes, having no other reader. A new unexported helper gives the prime exponents of the chord's LCM by taking, for each prime, the most times it divides any one of the chord's whole numbers — which is the LCM's factorisation without ever forming the LCM. `chordComplexity` keeps its name and its shape (`(integers: number[]) => number`) and becomes 1 plus the sum of (p−1) over those exponents. A new `chordCycleOctaves` adds up log₂ of each prime over the same exponents. `primeFactors` and `chordPrimeLimit` are untouched.
- **`src/lib/findChordRatios.ts`** — `Candidate` gains `cycleOctaves`, filled from `chordCycleOctaves` beside where `complexity` is filled now; the note on `complexity` is rewritten. Nothing about the search or the fit changes, and the cost is unchanged in kind — both numbers come from factorising whole numbers no larger than the integer limit, only for chords that are kept.
- **`src/lib/chordRow.ts`** — `ChordRow` gains `cycleOctaves: number | null`, carried through on a ratio chord row and null on a scale chord row; the note on `complexity` is rewritten.
- **`src/hooks/useChordsThatFit.ts`** — `rankOf` gains a `cycle` case, reading `row.cycleOctaves ?? Number.POSITIVE_INFINITY`.
- **`src/store/rememberedState.ts`** — `SortColumn` becomes `'rms' | 'complexity' | 'limit' | 'deviation' | 'cycle'`.
- **`src/store/projectFile.ts`** — `SORT_COLUMNS` gains `'cycle'`, and a migration step keyed at whatever `FORMAT_VERSION` reads when this is built bumps the version with no field change, so an older release refuses a project ranked by a word it does not know. This follows the version 9 → 10 step exactly. If nothing else has stepped the format by then it is 11 → 12.
- **`src/components/CandidateTable.tsx`** — a `Cycle (oct)` header button between Complexity and Limit, with its `aria-sort` and its tooltip, and a cell reading `row.cycleOctaves === null ? '—' : show.plain(row.cycleOctaves)`.
- **`src/styles/results-table.css`** — no change expected. The table is full width with no per-column widths, and only the first two columns read from the left; a fifth number column follows the same rules. Confirmed in the running app that the card's fixed height still holds.

## Which criteria change

In `ACCEPTANCE.md`, under "Finding ratio chords":

Rewritten — *"Results are ranked by rising RMS, and can be re-ranked by rising complexity, by rising limit, by how far a chord misses at its worst, or by how far the notes run before they share an overtone."* **[test]** **[browser]**

Rewritten — *"A chord's complexity is read off the lowest common multiple of its whole numbers: one, plus each prime that divides it counted as one less than itself, once for every time it divides. `4:5:6` comes to 9 and `4:5:7` to 13."* **[test]**

Added — *"A chord's cycle is how many octaves above its fundamental the lowest overtone every note shares stands, which is the log to base two of the lowest common multiple of its whole numbers. `4:5:6` comes to 5.91 octaves."* **[test]**

Added — *"The cycle is worked out from the primes the chord's whole numbers are built from, so a chord whose common multiple is too large to hold exactly still gives a true reading."* **[test]**

Added — *"The cycle column reads to the decimals the reader has set."* **[browser]**

Rewritten — *"A chord played on a scale has no complexity, no limit, and no cycle to give, being built from no whole numbers."* **[test]**

Unchanged but re-confirmed — *"The chords played on the scale keep their place at the head of the list under every ranking"* and *"The column the results are ranked by is the same in every tab"*, both of which now cover five columns.

## Which tests are written and where

- **`src/lib/chordPrimes.test.ts`** — the `primeFactorSum` block goes with the function. The complexity block is rewritten: `4:5:6` and `3:4:5` and `10:12:15` all give 9; `4:5:7` gives 13; `4:5:6:7` gives 15; `14:18:21:27` gives 14; a chord of octaves `1:2:4` gives 3; the single number `1` gives 1. A new block covers the cycle: `4:5:6` gives 5.9069 to four decimals, `1` gives 0, `1:2` gives 1 exactly, and the seven-number chord `251:257:263:269:271:277:281` gives 56.417867 — which is the reading that would be wrong if the lowest common multiple were formed first, and is the test that holds the "no large number is ever formed" promise.
- **`src/lib/chordRow.test.ts`** — the row for `4:5:6` expects complexity 9 and cycle 5.91 rather than complexity 14; the scale-chord row expects a null cycle alongside its null complexity and limit.
- **`src/hooks/useChordsThatFit.test.tsx`** — a new case ranking by `cycle`, matching the existing complexity and limit cases; the ranking list in the scale-chords-stay-at-the-head case gains `'cycle'`.
- **`src/store/projectFile.test.ts`** — a project naming `cycle` as its ranking column is read back with that column; a project written under the version before this step is carried forward and still ranked by the column it named.
- **`src/lib/candidateChordText.test.ts`** and **`src/store/persistence.test.ts`** — checked for complexity numbers written into them and corrected where the number changed.

## Which criteria need the running app

- Ranking by the new column: click the `Cycle (oct)` header on the example chord and confirm the rows come in rising order with `14:18:21:27` first, that the header reads as the sorted one, and that the chords played on the scale stay at the head.
- The decimals setting: set decimals to 0 and to 4 in the Settings window and confirm the Cycle column follows, while Complexity and Limit stay whole.
- Height: measure the results card across the states in `statesUnderTest.ts` against master and confirm the fifth column has not changed it, and that the table scrolls sideways rather than the page.

## Which documents move

- **`README.md`** — the Complexity bullet is rewritten for the gradus, keeping its `4:5:6` and `4:5:7` numbers as 9 and 13; the Limit bullet keeps its closing line about separating chords that complexity ties, which is now truer than before. A Cycle (oct) bullet is added after Limit.
- **`FORMAT.md`** — `results.sortColumn` lists `cycle` among the words it may hold, and the version history gains a sentence for the new step: a ranking column a release that knows only the first four must not read as its own.
- **`ACCEPTANCE.md`** — as above.
- **`ARCHITECTURE.md`** — no change. Both numbers stay in `src/lib` where the chord maths lives, and no new file is added.

## Where this meets the other live requests

- **`chord-display-decimal-places`** (ready) — Complexity stays a whole number and is unaffected, but **Cycle (oct) is not whole**: it is a number with decimals and must be written through the same one writer the RMS and deviation columns use, so it is cut to the decimals shown. That request should count the table as having three columns of decimals, not two.
- **`faster-chord-search-scheme`** (unclaimed) — it changes which chords are *found*; this changes how the found ones are *ranked*, and adds one ranking. They touch the same file, `findChordRatios.ts`, in different places, so whichever lands second rebases onto the other. This adds no measurable cost to the search: both numbers are worked out only for chords that are kept, from whole numbers no larger than the integer limit, and neither ever forms the lowest common multiple.
- **`update-playback-on-commit`** and **`chord-offset-slider`** also carry format steps keyed at build time; the steps are independent and any order of landing works.
- Nothing else on the board reads or writes the Complexity column or the ranking word.

---

# Where this work went

This request is not built on its own. It is folded into **`faster-chord-search-scheme`**, which now owns both halves — the gradus taking over Complexity, and the Cycle (oct) column beside it. Nothing here is dropped; it lands there.

**Why.** That request's measurements led the author to rescope the search into a walk that builds a chord up one note at a time and looks for the shortest path in one of three costs: worst deviation, Euler's gradus, and log₂ of the LCM. Both readings planned here stop being numbers worked out for chords the search has already chosen, and become two of the three costs the walk prunes on. Built apart, this plan would add two columns, a fifth ranking word and a format step, and that plan would then delete those call sites, rebuild both readings as running costs, drop a ranking word and step the format a second time. One piece of work, one format step.

**What travels with it.**

- The gradus supersedes the current complexity calculation, as the original request asked. `4:5:6` reads 9, `4:5:7` reads 13, `14:18:21:27` reads 14.
- The reason the gradus replaced the totient of the recipe at the top: the totient of the LCM outgrows the largest whole number this app holds exactly. A seven-note chord at a high integer limit — `251:257:263:269:271:277:281` — has an LCM of 96,265,407,405,451,883, past about 9.0 × 10¹⁵. The gradus stays small on every chord this app can produce. Step 4 of the recipe was never a rounding problem: a totient is a whole number by construction.
- The second column is called **Cycle (oct)**, with the tooltip *"Octaves from the chord's fundamental up to the lowest overtone every note shares"*.
- Cycle (oct) is written to the decimals the reader has set, through the one writer the RMS and deviation columns use — it is the only one of these readings that is not a whole number, which is what `chord-display-decimal-places` needs to know.
- log₂ is added up from the primes, counted as often as each divides, so the LCM is never formed and a chord whose common multiple is too large to hold exactly still gives a true reading. On the seven-note chord above that gives 56.417867, where forming the LCM first gives a number seven too high.
- A one-note chord reads Complexity 1 and Cycle 0.00, where Complexity reads 0 today.
- Ranking by Complexity keeps its winner on the chords checked but reorders the tail, and major `4:5:6`, sus `3:4:5` and minor `10:12:15` all read 9, sharing the LCM 60. Limit is what still separates them.
- Chords played on a scale have no complexity, no limit and no cycle to give, and keep their place at the head of the list.

**What does not travel.** The file-by-file plan above was written for a change that only re-read chords the search had already found. Where it names call sites in `findChordRatios.ts`, the columns to add, the fifth ranking word and the format step, `faster-chord-search-scheme` decides those for the walk it is building. The readings themselves, the numbers above, and every decision recorded in this file stand.
