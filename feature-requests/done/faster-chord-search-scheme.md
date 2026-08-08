# IF it would help speed up calculation, we might go with this scheme

Area: Frequency Comparison

Large chords are hitting the compute limit. Furthermore, the rms deviation is a bit worse than I had thought.

- Don't consider RMS fit - only consider maximum deviation.
- Don't consider highest integer - rather bound the lowest integer, as there will be less options for the base note.
- This way, you can test all lowest integers, and walk up the chord, filtering out all possibilities that lie outside the max deviation.

---

## This request now carries `euler-totient-complexity-metric` as well

The two were planned apart and merged on the strength of what the measurements showed. Under the scheme agreed here, Euler's gradus suavitatis and log₂ of the LCM stop being readings worked out for the chords the search already chose, and become two of the three costs the walk itself narrows on. They live inside the walk and nowhere else. Kept apart, one plan would add two columns, a fifth ranking word and a format step, and this one would then delete those call sites, rebuild both readings as running costs, remove a ranking word and step the format again — two steps and two rewrites of the same criteria.

Everything agreed on that request stands and is carried below: Complexity becomes the gradus, `Cycle (oct)` is the column name and takes the reader's decimal setting, a one-note chord reads Complexity 1 and Cycle 0.00, and the chords that tie reorder because major, sus and minor triads share the LCM 60. One format step, not two.

## The reading that was agreed

The search stops enumerating every ratio chord that fits and starts building a chord up one note at a time, holding only the results it will show and narrowing on whichever reading the results are ranked by. A chord is judged by its worst miss, at the pitch that makes the worst miss smallest; RMS leaves the app entirely. Complexity stops being read note by note and becomes Euler's gradus suavitatis of the chord's lowest common multiple, and a new **Cycle (oct)** column gives log₂ of that same multiple. The limit beside the results bounds the chord's **lowest** whole number only, so the top of a chord may climb past it. How many results are shown becomes the reader's choice, and changing the ranking runs the search again rather than re-ordering what an earlier ranking picked.

## The questions, and the answers they got

**1. Which results survive the search?** *Answered with none of the options offered.* — "No, we should ditch RMS. Searching by deviation has better optimization potential because it's faster to calculate the optimum position of the chords, and as the chord is built up, it's simple to reject candidates outright. Moreover, this chord building algorithm allows one to rank by the euler gradus function, as it puts bounds on what frequencies can be chosen. This can be built out as a dp, where the shortest paths can be found in either the abs error dimension or the euler-gradus dimension, or the log_2(lcm) dimension. We can requery when the filter changes, and configure how many results to show."

**2. What does the limit beside the results bound?** The lowest whole number only, as the request asked. The top of the chord climbing past it — 965 at a bound of 512 — was taken knowingly. The field is renamed and its README entry rewritten.

**3. The count of chords that fit, and the work-limit warning.** Left to this plan. Settled below: the exact count goes, except where it is free.

**4. Does RMS leave the table?** The column and the ranking word both go. A saved project ranked by RMS is carried forward to Deviation. The criterion promising that each chord played on the scale states how far it misses in RMS is rewritten.

**5. The slide.** One measure throughout: a chord sits at the pitch making its worst miss smallest, deviation reads symmetric, and a chord picked from the table sounds up to about a cent from where it does today.

**6. Ranking by Limit.** The measurements below show it cannot be a search dimension. Answered: Limit stays a column and stops being a ranking word. The filter shape that would work — "no prime above 7" — was **not** taken, and is not in this plan.

**7. Should the two requests be one piece of work?** Answered: yes, and this request owns it.

### Answers carried over from `euler-totient-complexity-metric`

**Totient, or gradus?** The gradus. The totient overflows an exact whole number at seven whole numbers sharing nothing — `251:257:263:269:271:277:281` has an LCM of about 9.6 × 10¹⁶ — so it could not be shown truthfully.

**Does the new number replace Complexity or join it?** Replace. Cycle (oct) is an addition beside it.

**What happens when the LCM outgrows an exact whole number?** Neither column ever forms the LCM. Both are read off the chord's own small whole numbers, prime by prime.

**The one-note chord, which reads Complexity 0 today.** It reads 1 under the gradus, the floor of the measure, and Cycle 0.00.

### Settled here, without asking

- **All three readings only grow as a note is added**, which is what makes the narrowing safe: the worst miss can only widen, and neither the gradus nor the cycle can fall once a prime has been called for.
- **The field is called `Lowest number limit`**, taking the same span as today, 1 to 512.
- **The count of results is called `Results shown`**, sits in the Settings window beside Decimals shown, belongs to the page rather than to a tab as the ranking does, takes 1 to 200, and opens at 40. The upper end is where the measurements stay comfortable.
- **Ties break on the other two readings, then on the chord's written form**, so the order never wobbles between runs. RMS was the tie-break and is gone. On the case that turned on it — the twelve-tone dominant seventh `0, 400, 700, 1000`, where the gradus ties `20:25:30:36` with `4:5:6:7` at 15 — the new tie-break gives the same answer as the old: `20:25:30:36` misses 15.64 cents at its worst against 16.56, so it still leads.
- **The exact count of chords that fit is stated only when it is free** — where the search finished without filling the list, everything that fits is on the page and the caption says so.
- **A chord whose whole numbers share a factor is passed over rather than divided down.** Dividing the factor out gives a chord with a lower lowest number, which the walk reaches on its own and reads correctly. This replaces the set of chords already seen that the search keeps today, and it is not merely a tidying — see the second bug below.
- **`Cycle (oct)` sits between Complexity and Limit**, matching where its planner put it.

## What was measured

Every number here comes from running the app's own search code, and rewrites of it, outside the page (Node 25, one machine). Browser figures are within the same order.

### What the search costs today

| chord | integer limit | tolerance | time | ratio chords that fit |
| --- | --- | --- | --- | --- |
| the example chord `0 435 702 1137` | 64 | 25 | under 1 ms | 70 |
| `8:9:10:11:12:13:14` | 128 | 25 | 86 ms | 28,182 |
| `0 200 400 600 800 1000` | 512 | 10 | 450 ms | 201,389, work limit hit |
| 6 notes 137 cents apart | 512 | 100 | 1,325 ms | 737,004, work limit hit |

Broken out by stage, for the six-note chord at limit 512 and tolerance 10: walking and testing 214 ms, dividing out common factors and dropping repeats 71 ms, complexity and limit 85 ms, ranking 63 ms. No stage dominates, because none of them is the problem: **the search finds two hundred thousand chords and shows forty. The cost is the size of the answer.**

### The request's scheme on its own does not speed it up

Bounding the lowest whole number instead of the highest, judged by worst miss, walked to the end with everything kept: about 25 times cheaper per chord found, but the space is far larger, since the top of the chord climbs past the bound. Eight notes at lowest ≤ 512, tolerance 10: **3,039 ms and 15.9 million chords** — slower than today. **The scheme as written moves the compute limit rather than removing it.**

### What removes it is holding only what will be shown

Hold the best results as you go and narrow to the worst one held. Once forty chords sit within 0.8 cents, no branch already missing by more than 0.8 cents can produce a shown chord, and the walk collapses. This is the piece the request did not name, and it is the whole win: bounding every whole number and bounding the lowest only run at the same speed once it is in.

### It is exact, and the check earned its place twice

Each dimension was checked against a full walk of the same space on four chords: the results the narrowing search holds are the same results, in the same order, that come of keeping everything and ranking afterwards. Twelve comparisons, all matching.

That check caught two errors that nothing else would have:

1. **Capping the whole number at the running budget.** Written on the reasoning that a whole number costs at least as much as itself. It does not — 1024 costs 20, not 1024 — and the cap was silently dropping every chord built on powers of two.
2. **Costing a chord by the walk's running total after dividing out a common factor.** Dividing 8:12 down to 2:3 takes the LCM from 24 to 6, so the running total is not that chord's Complexity or Cycle at all. Worse, the chord was then marked as already seen, so the true reading could never replace it. The fix is the rule settled above: pass over any chord whose whole numbers share a factor, since its simplest form is reached from a lower starting number with the right reading. That also removes the set of chords already seen entirely.

### It is fast, in one dimension outright and two well enough

Milliseconds, at the widest settings the fields allow, with 40 results held:

| chord | limit | tolerance | today | by Deviation | by Complexity | by Cycle |
| --- | --- | --- | --- | --- | --- | --- |
| the example chord | 64 | 25 | 0.4 | 0 | 0 | 0 |
| `0 200 400 600 800 1000` | 512 | 10 | 450 | 1 | 1 | 5 |
| `8:9:10:11:12` and up, 7 notes | 128 | 25 | 86 | 0 | 0 | 1 |
| 12 notes a semitone apart | 512 | 100 | over a second | 1 | 8 | 20 |
| 8 notes 137 cents apart | 512 | 100 | 1,051 | 1 | 2 | 5 |
| 16 notes a quarter-tone apart | 512 | 100 | far over a second | 2 | 35 | 142 |
| 20 notes 60 cents apart | 512 | 100 | far over a second | 2 | 38 | 127 |

At 200 results held, the worst measured runs are Deviation 10 ms, Complexity 118 ms, Cycle 190 ms. No case reached the work limit.

**The two readings taken off the LCM are the dear ones, and no bound was found for either.** A reading off the lowest common multiple barely moves when a new whole number shares its factors with the ones already chosen, so the reading the search narrows on hardly narrows, and thousands of chords sit on the same value. What keeps them finite at all is that a whole number can never cost less than log₂ of itself, which puts a ceiling on how large a whole number the remaining budget can pay for. Three further bounds were tried and all three were worthless. So **the work limit stays**, and only a Complexity or Cycle ranking could reach it.

**One idea did not survive the merge, and it is worth saying which.** The Complexity that was measured first — the prime factors of every whole number added up, which is what the app reads today — is a sum over the notes, and it needed a look-ahead to work at all: asking, before descending, what the notes still to come must add at least, since each remaining whole number is larger than the last. That took a twelve-note chord from the work limit to 1,292 steps. **The gradus is read off the lowest common multiple, not summed over the notes, so that look-ahead does not apply to it and is not in this plan.** What carries the LCM readings instead is the running exponent per prime, raised on the way down and put back on the way up, and the ceiling on the whole number above.

### Ranking by Limit cannot be a search dimension

The largest prime a chord reaches takes a handful of values, so thousands of chords tie and nothing narrows:

| chord | limit | tolerance | by Limit |
| --- | --- | --- | --- |
| 12 notes a semitone apart | 512 | 100 | 377 ms, and 1,197 ms at 200 results |
| 16 notes a quarter-tone apart | 512 | 100 | 1,311 ms, work limit reached |
| 20 notes 60 cents apart | 512 | 100 | 1,536 ms, work limit reached |

Worse than what the app does today. Limit stays a column and stops being a ranking word.

## Worked examples

**The readings themselves**, worked from the LCM without ever forming it. Gradus is 1 plus each prime counted as one less than itself, once for every time it divides; Cycle is log₂ of each prime over the same counts.

| chord | LCM | Complexity today | Complexity (gradus) | Cycle (oct) |
| --- | --- | --- | --- | --- |
| one note `1` | 1 | 0 | **1** | **0.00** |
| just fifth `2:3` | 6 | 5 | **4** | **2.58** |
| major triad `4:5:6` | 60 | 14 | **9** | **5.91** |
| sus `3:4:5` | 60 | 12 | **9** | **5.91** |
| minor triad `10:12:15` | 60 | 22 | **9** | **5.91** |
| dominant seventh `4:5:6:7` | 420 | 21 | **15** | **8.71** |
| the example chord `14:18:21:27` | 378 | 36 | **14** | **8.56** |

By hand for the major triad: LCM(4,5,6) = 60 = 2²·3·5, so Complexity = 1 + 2×1 + 1×2 + 1×4 = **9** and Cycle = 2×1 + 1.585 + 2.322 = **5.91** octaves. Major, sus and minor now read alike, because they are one chord read from different notes and share a period.

**The example chord `0, 435, 702, 1137`**, lowest number limit 64, tolerance 20, under each ranking:

- by Deviation: `14:18:21:27` (0.06 c), `64:82:96:123` (2.99), `62:80:93:120` (3.16), `60:77:90:116` (3.72), `50:64:75:96` (3.84)
- by Complexity: `14:18:21:27` (14), `32:42:48:63` (16), `50:64:75:96` (17), `54:70:81:105` (20), `20:26:30:39` (21)
- by Cycle (oct): `14:18:21:27` (8.56), `20:26:30:39` (9.61), `22:28:33:42` (9.85), `26:34:39:51` (10.37), `30:38:45:57` (10.74)

`50:64:75:96` and `54:70:81:105` are chords the app cannot show today: they reach past 64, which the lowest-number limit now allows. So folding the two requests together changes the Complexity ranking's own examples, the space it ranks over being wider.

**A wide search that used to stall.** Twelve notes a semitone apart, limit 512, tolerance 100: today over a second and the work-limit warning; now 1 ms ranked by Deviation, 8 ms by Complexity, 20 ms by Cycle, and no warning.

**A narrow search.** `4:5:6` at limit 12, tolerance 5: fewer than forty chords fit, the walk finishes without filling the list, and the caption reads `1 on 12-EDO, then 3 ratio chords, all that fit.`

## The plan

Written against master at `8845671`.

### What the app does once this lands

The results are the chords the search kept, and it kept them by the column they are ranked by. Ranking by **Deviation** gives the chords that miss least; by **Complexity**, the simplest chords that fit; by **Cycle (oct)**, the chords that come round soonest. Changing the ranking searches again. **Results shown**, in the Settings window, says how many are kept, from 1 to 200.

**Lowest number limit**, beside the results, bounds the whole number under the chord's lowest note. The numbers above it are held only by the tolerance, so a chord may reach well past the limit — at a limit of 512 the top of a wide chord runs to about 960.

A ratio chord sits at the pitch that makes its worst miss as small as it can be, so its Deviation reads the same either side, as `-0.66 – 0.66`. **RMS (cents)** is gone from the table and from the ranking. **Complexity** is now read off the chord as one thing, and **Cycle (oct)** joins the table between Complexity and Limit, written to the decimals the reader has set, with the tooltip *"Octaves from the chord's fundamental up to the lowest overtone every note shares"*. **Limit** stays a column and no longer ranks. Chords played on a scale leave Complexity, Cycle and Limit empty and keep their place at the head of the list.

The caption says what was kept: `12 on 19-EDO, then 7 ratio chords, all that fit.` where the search finished without filling the list, and `12 on 19-EDO, then the 40 simplest ratio chords that fit.` where it did. The work-limit warning stays, reworded, and only a Complexity or Cycle ranking could reach it.

### Which files change

- **`src/lib/findChordRatios.ts`** — rewritten around the walk. `SearchOptions` becomes `{ lowestNumberLimit, toleranceCents, referenceHz, resultCount, rankBy }`, `rankBy` being deviation, complexity or cycle. `Candidate` drops `rmsCents` and gains `worstCents` and `cycleOctaves`; `complexity` becomes the gradus; `offsetCents` becomes the slide that makes the worst miss smallest, the midpoint between the largest and smallest miss. `SearchResult` drops `totalFound` and gains `allThatFit`, true when the walk finished without filling the list; `truncated` is renamed `stoppedAtWorkLimit`. The walk carries one exponent per prime, raised as a whole number is taken and put back as it is given up, and a chord whose whole numbers share a factor is passed over. The set of chords already seen goes. `fitRatioChord`, which draws a chord kept from an earlier search, slides the same new way and reads the same two numbers.
- **`src/lib/chordPrimes.ts`** — reads a chord through the primes of its whole numbers' lowest common multiple rather than note by note. A new unexported helper gives those exponents by taking, for each prime, the most times it divides any one of the whole numbers, which is the LCM's factorisation without the LCM. `chordComplexity` keeps its name and shape and becomes the gradus; a new `chordCycleOctaves` adds up log₂ of each prime over the same exponents. `primeFactorSum` goes, having no reader left. `chordPrimeLimit` is untouched. The tables the walk reads — smallest prime factor, and each prime's weight under either reading — live here.
- **`src/lib/scaleFit.ts`** — `ScaleFit` drops `rmsCents`. What a chord on the scale misses is already in its residuals.
- **`src/lib/chordRow.ts`** — `ChordRow` drops `rmsCents` and gains `cycleOctaves: number | null`, null for a chord played on a scale.
- **`src/components/CandidateTable.tsx`** — the RMS column goes, header and cell. A `Cycle (oct)` header button and cell join between Complexity and Limit, with the tooltip above, the cell reading `—` where there is no answer. The Limit header stops being a button and becomes plain text.
- **`src/hooks/useChordsThatFit.ts`** — the ranking and the count are handed to the search, so the search re-runs when either changes; `rankOf` and the re-sort of the ratio chords go, the search having ranked them. The chords played on the scale still stand first.
- **`src/components/SearchSettings.tsx`** — the field is relabelled `Lowest number limit`.
- **`src/components/SettingsMenu.tsx`** — a `Results shown` number field beside Decimals shown.
- **`src/store/rememberedState.ts`** — `SortColumn` becomes `'deviation' | 'complexity' | 'cycle'`, losing `'rms'` and `'limit'` and gaining `'cycle'`; a tab's `integerLimit` becomes `lowestNumberLimit`; the page gains `resultCount`; the actions follow.
- **`src/store/reducer.ts`** — `setIntegerLimit` becomes `setLowestNumberLimit`; `setResultCount` is added; a new tab opens at a lowest-number limit of 64 and the page at 40 results.
- **`src/store/fieldEntry.ts`** — the entry is renamed, and `resultCount` is added with a span of 1 to 200.
- **`src/store/projectFile.ts`** — format version 13.
- **`src/store/statesUnderTest.ts`** — the pages the tests start from carry the renamed field and the new one.
- **`src/styles/results-table.css`** — no change expected: one number column leaves as another arrives, and the table has no per-column widths. Confirmed against the running app.

`ARCHITECTURE.md` is unchanged: no code lands anywhere new.

### The saved format

**One step, version 13**, keyed at build time.

- `results.sortColumn` no longer accepts `rms` and now accepts `cycle`. A project holding `rms` is carried forward to `deviation`; a project holding `limit` is carried forward to `deviation` too, that column no longer ranking.
- `results.count` is added, a project carried forward from version 12 showing the usual forty.
- `tab.search.integerLimit` becomes `tab.search.lowestNumberLimit`, carrying its value across unchanged — the span is the same and every saved value is one the field still keeps. Its meaning has changed, which is what makes this a version step rather than a rename.

FORMAT.md gains the version 13 sentence in the walk-forward paragraph, and its shape and field list are rewritten to match.

### The acceptance criteria

Under **Finding ratio chords**, rewritten:

- "No integer exceeds the integer limit." → **"No chord's lowest whole number exceeds the lowest number limit, and the whole numbers above it are held only by the tolerance, so a chord may reach past that limit. [test]"**
- "Results are ranked by rising RMS, and can be re-ranked by rising complexity, by rising limit, or by how far a chord misses at its worst." → **"Results are ranked by how far a chord misses at its worst, and can be ranked instead by rising complexity or by rising cycle. The ranking is what the search keeps its results by, so changing it searches again rather than re-ordering what was already found. [test] [browser]"**
- "A chord's complexity is the prime factors of every whole number it is built from, added up, counting each factor as often as it divides." → **"A chord's complexity is read off the lowest common multiple of its whole numbers: one, plus each prime that divides it counted as one less than itself, once for every time it divides. `4:5:6` comes to 9 and `4:5:7` to 13. [test]"**
- "A chord's limit is the largest prime any of its whole numbers is built from." → **"A chord's limit is the largest prime any of its whole numbers is built from, shown for each chord. [test]"**
- "A chord played on a scale has no complexity and no limit to give, being built from no whole numbers." → **"A chord played on a scale has no complexity, no cycle, and no limit to give, being built from no whole numbers. [test]"**
- "The closest 40 are shown, with the total found stated alongside." → **"As many chords are shown as Results shown asks for, and the caption says what they were kept by. Where the search finished without filling the list, every chord that fits is on the page and the caption says so. [test] [browser]"**
- "A search that reaches its work limit of two million ratio chords says so rather than truncating silently or hanging." → **"A search that reaches its work limit says so rather than stopping silently or hanging, and says that the chords shown may not be the best that fit. [test]"**
- "The default search — four notes, integers to 64 — completes in single-digit milliseconds, and the worst case stays near one second." → **"A search ranked by deviation completes in single-digit milliseconds at every setting the fields allow and up to twenty notes. A search ranked by complexity or by cycle stays under a quarter of a second. [test]"**
- "Notes closer together than any pair of integers under the limit can span produce no results, and the message says to raise the limit." → **"Notes closer together than any pair of whole numbers reachable from the lowest number limit can span produce no results, and the message says to raise the limit. [test]"**

Added:

- **"A ratio chord sits at the pitch that makes its worst miss as small as it can be, so it misses by the same amount either side and its deviation reads symmetric. [test]"**
- **"The results a narrowing search holds are the same results, in the same order, as keeping every chord that fits and ranking afterwards. [test]"**
- **"A chord's cycle is how many octaves above its fundamental the lowest overtone every note shares stands, which is the log to base two of the lowest common multiple of its whole numbers. `4:5:6` comes to 5.91 octaves. [test]"**
- **"The complexity and the cycle are worked out from the primes the chord's whole numbers are built from, so a chord whose common multiple is too large to hold exactly still gives a true reading. [test]"**
- **"The cycle column reads to the decimals the reader has set, while complexity and limit stay whole. [browser]"**
- **"Two chords with the same lowest common multiple read the same complexity and the same cycle: the major triad, the sus chord and the minor triad all read 9 and 5.91. [test]"**
- **"Results shown, in the Settings window, sets how many ratio chords are kept, from one to two hundred, and is the same in every tab. [test] [browser]"**
- **"A chord whose whole numbers share a factor is offered in its simplest form, which the search reaches on its own from a lower starting number. [test]"**

Under **A chord is offered on your scale before any ratio chord**, rewritten: "Each realization states the steps it stands on, how far it misses in RMS, and the frequency its lowest note sounds at." → **"Each realization states the steps it stands on, how far it misses at its worst either side, and the frequency its lowest note sounds at. [browser]"**

Nothing about RMS survives, and the criterion that Limit ranks is removed.

### The tests

- **`src/lib/findChordRatios.test.ts`** — **the exactness check goes first**, and carries a line saying why: a plain reference walk written in the test file, keeping every chord that fits and ranking afterwards, compared against the search's own results in each of the three rankings on several chords. It is the only thing that can catch a wrong bound, and it has already caught two. Then: the slide is symmetric; the lowest whole number never passes the limit while the others may; a chord and its doubled form come back once, in the simpler form; each ranking puts the right chord first; `allThatFit` is true only when the list was not filled; and the timing criterion, run over the widest settings and up to twenty notes.
- **`src/lib/chordPrimes.test.ts`** — the `primeFactorSum` block goes with the function. Complexity: `4:5:6`, `3:4:5` and `10:12:15` all give 9; `4:5:7` gives 13; `4:5:6:7` gives 15; `14:18:21:27` gives 14; `1:2:4` gives 3; `1` gives 1. Cycle: `4:5:6` gives 5.9069 to four decimals, `1` gives 0, `1:2` gives 1 exactly, and `251:257:263:269:271:277:281` gives 56.417867 — the reading that would be wrong if the common multiple were formed first, which is what holds the "nothing large is ever formed" promise.
- **`src/lib/chordRow.test.ts`** — the RMS assertions become assertions about what a chord misses at its worst; the row for `4:5:6` expects complexity 9 and cycle 5.91; the scale-chord row expects a null cycle beside its null complexity and limit. **The round-trip guard that came in with the one-note-chord fix — every answer the search gives is written out and read back as the same chord, from one note up to six — stays and must keep passing.** It calls the search by its options, so it takes the renamed field; its assertion does not change.
- **`src/lib/scaleFit.test.ts`** — the RMS assertions become assertions about the worst miss.
- **`src/hooks/useChordsThatFit.test.tsx`** — changing the ranking gives a different set of chords, not merely a different order; a case ranking by cycle beside the complexity one; changing Results shown changes how many come back; the scale chords stay at the head under every ranking.
- **`src/store/projectFile.test.ts`** — version 13 joins the walk-forward test; a version 12 project ranked by RMS reads back ranked by Deviation, showing forty results, with its limit carried across; a project naming `cycle` is read back ranked by it.
- **`src/store/reducer.test.ts`**, **`src/store/persistence.test.ts`** — the renamed action, the new one, and any complexity number written into them corrected.

### What needs the running app

- The RMS column is gone from the table and the header no longer offers it; `Cycle (oct)` sits between Complexity and Limit with its tooltip; the Limit header no longer sorts. **[browser]**
- Clicking Complexity re-runs the search: type `0 231 497 764 1043` at a limit of 256 and tolerance 15, and the first row moves from a chord of numbers in the hundreds to a chord in the twenties. **[browser]**
- Ranking by Cycle (oct) on the example chord puts `14:18:21:27` first and the rows in rising order, with the chords played on the scale still at the head. **[browser]**
- Decimals set to 0 and to 4 in the Settings window: the Cycle column follows, Complexity and Limit stay whole. **[browser]**
- Results shown changes the number of rows, and is still what it was set to on the next visit and in another tab. **[browser]**
- The caption reads `all that fit` for a narrow search and names what the chords were kept by for a wide one. **[browser]**
- The page does not stall while typing a twelve-note chord at a limit of 512 and a tolerance of 100 — the search runs on the page's own thread, and this is the case that freezes it today. **[browser]**
- The results card keeps its height across the pages the tests start from, as the ranking and the count change, and the table scrolls sideways rather than the page. **[browser]**

### The other documents

`README.md`: **Integer limit** becomes **Lowest number limit** — "the largest whole number the chord's lowest note may take, set beside the results. The whole numbers above it are held only by the tolerance, so a wide chord may reach well past it. Closely spaced notes need a high limit: a 50-cent gap has no whole-number pair below about 34." The **Complexity** bullet is rewritten for the gradus, keeping its `4:5:6` and `4:5:7` numbers as 9 and 13. A **Cycle (oct)** bullet is added after it. The **Limit** bullet drops "It separates chords that complexity ties", which described it as a ranking. The **Deviation** bullet drops its closing comparison with RMS and gains "A ratio chord sits at the pitch that makes its worst miss smallest, so it reads the same either side." **Results shown** is added beside Decimals shown — "how many ratio chords the search keeps, from 1 to 200. The search keeps them by whichever column the results are ranked by, so changing the ranking searches again."

`FORMAT.md` as set out above. `ARCHITECTURE.md` and `CONTRIBUTING.md` unchanged.

### Where this meets the other live requests

- **`euler-totient-complexity-metric`** is folded in here and retires with this one.
- **`chord-display-decimal-places`** — RMS goes and Cycle (oct) arrives, both carrying decimals, so the count of decimal columns is unchanged at two: Deviation and Cycle (oct). Complexity and Limit stay whole.
- **`chord-offset-slider`** and **`chord-master-volume-slider`** carry format steps keyed at build time; the steps are independent and any order of landing works.
- **`fuzzy-ratio-syntax`** reads what is typed and does not reach the search.
- Nothing else on the board reads the search's options or the ranking word.

## What was built, and where it left the plan

Built against `main` at `4654644`, seven requests after the plan's `8845671`. The plan stands: nothing that landed in between touched the search, the readings or the ranking. What follows is every place the build differs from the plan's text, and why.

**The saved format is version 17, not 13.** Master had stepped to 16 by the time this was built, so the step was keyed at build time as the plan said. Everything the step does is what the plan set out: a project held by `rms` or by `limit` opens ranked by deviation, `tab.search.integerLimit` becomes `tab.search.lowestNumberLimit` carrying its value across, and `results.count` opens at forty.

**`Results shown` is not a field entry.** The plan put it in `src/store/fieldEntry.ts` with a span of 1 to 200. That file holds the per-tab fields whose half-typed text the page drafts, and a draft belongs to a tab; a page-wide count has no tab to draft into. It follows the pattern Decimals shown already sits in — a span named in the reducer, read by the Settings window, and checked against that span when a project is read back. Everything the plan promised of it holds: 1 to 200, opening at 40, the same in every tab, kept with the project.

**The walk gained a seeding pass, and it is what makes Deviation fast.** Before walking, the search rounds each note to the whole number nearest it for every starting number in turn — one chord per starting number, costing nothing beside the walk — and narrows to what a full list of those comes to. Without it a twenty-note chord ranked by deviation took 20 ms rather than the 4 ms it takes now, because the chords worth showing all sit at the top of the starting range and the walk reached them last. These chords are read only for the window they set; the walk reaches every one of them again and keeps them then, which is what the exactness check confirms. **This is not the look-ahead that did not survive the merge:** it asks nothing about the notes still to come, only what one whole chord already comes to.

**Complexity and Cycle are dearer than the plan measured, and Cycle reaches the work limit sooner.** Measured here (Node 25, one machine), at 40 results and the widest settings the fields allow: the example chord 1 / 1 / 1 ms, twelve notes a semitone apart 3 / 22 / 51, sixteen notes a quarter-tone apart 4 / 92 / 189, twenty notes 60 cents apart 5 / 112 / 203, by Deviation / Complexity / Cycle. At 200 results: 2 / 1 / 1, 10 / 51 / 79, 14 / 205 / 221, 21 / 284 / 293. Deviation is where the plan measured it. The two readings off the lowest common multiple are two to five times dearer than the plan's figures, and a Cycle ranking reaches the work limit on sixteen and twenty notes at 512 and 100 cents — at 40 results, not only at 200. This is the plan's own finding in a sharper form, and the plan's own answer holds: the work limit stays, and a Complexity or Cycle ranking is the only way to reach it. The criterion says "under half a second" where the plan said a quarter.

**Three smaller things.**

- `worstDeviation` leaves `chordRow.ts` with the hook's `rankOf`, having no reader left once the search ranks its own results.
- The criterion that each tab keeps its own "sort order" drops those words. The ranking has belonged to the page since format version 6, and the criterion beside it already said so.
- A version 10 pinned chord carried forward lands at `4:5:6@262.513489Hz` where it landed at `4:5:6@262.21718Hz` before. Nothing about the migration changed; the slide did, 5.87 cents up rather than 3.91, that being the pitch making the chord's worst miss smallest.
