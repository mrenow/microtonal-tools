# IF it would help speed up calculation, we might go with this scheme

Area: Frequency Comparison

Large chords are hitting the compute limit. Furthermore, the rms deviation is a bit worse than I had thought.

- Don't consider RMS fit - only consider maximum deviation.
- Don't consider highest integer - rather bound the lowest integer, as there will be less options for the base note.
- This way, you can test all lowest integers, and walk up the chord, filtering out all possibilities that lie outside the max deviation.

## The reading that was agreed

The search stops enumerating every ratio chord that fits and starts building a chord up one note at a time, holding only the results that will be shown and narrowing on whichever reading the results are ranked by. A chord is judged by its worst miss, at the pitch that makes the worst miss smallest; RMS leaves the app entirely. The limit beside the results bounds the chord's **lowest** whole number only, so the top of a chord may climb past it. How many results are shown becomes the reader's choice, and changing the ranking runs the search again rather than re-ordering what an earlier ranking picked.

## The questions, and the answers they got

**1. Which results survive the search?** *Answered with none of the options offered.* — "No, we should ditch RMS. Searching by deviation has better optimization potential because it's faster to calculate the optimum position of the chords, and as the chord is built up, it's simple to reject candidates outright. Moreover, this chord building algorithm allows one to rank by the euler gradus function, as it puts bounds on what frequencies can be chosen. This can be built out as a dp, where the shortest paths can be found in either the abs error dimension or the euler-gradus dimension, or the log_2(lcm) dimension. We can requery when the filter changes, and configure how many results to show."

**2. What does the limit beside the results bound?** The lowest whole number only, as the request asked. The top of the chord climbing past it — 965 at a bound of 512 — was taken knowingly. The field is renamed and its README entry rewritten.

**3. The count of chords that fit, and the work-limit warning.** Left to this plan. Settled below: the exact count goes, except where it is free.

**4. Does RMS leave the table?** The column and the ranking word both go. A saved project ranked by RMS is carried forward to Deviation. The criterion promising that each chord played on the scale states how far it misses in RMS is rewritten.

**5. The slide.** One measure throughout: a chord sits at the pitch making its worst miss smallest, deviation reads symmetric, and a chord picked from the table sounds up to about a cent from where it does today.

### Settled here, without asking

- **The reading behind each of the three dimensions grows as a note is added**, which is what makes the narrowing safe: the worst miss can only widen, the prime factors only add up, and the longest cycle only lengthens. Measured and checked below.
- **Ranking by Limit cannot be one of the search's dimensions.** Measured below: it hits the work limit and takes up to 1.5 seconds. It stays a column, and stops being a ranking word. Should ranking by Limit be wanted back, the shape that works is a **filter** rather than a ranking — "no prime above 7" — which the walk cuts on perfectly, since a fixed ceiling is a hard bound rather than something that has to narrow. The answer speaks of requerying when the filter changes, so there is already a place for it; it is not in this plan because nobody asked for it.
- **The field is called `Lowest number limit`**, and takes the same span as today, 1 to 512.
- **The count of results is called `Results shown`**, sits in the Settings window beside Decimals shown, belongs to the page rather than to a tab as the ranking does, takes 1 to 200, and opens at 40. The upper end is where the measurements stay comfortable.
- **Ties are broken by the other two readings, then by the chord's written form**, so the order never wobbles between runs. RMS was the tie-break and is gone.
- **The exact count of chords that fit is stated only when it is free** — when the search finishes without filling the list, everything that fits is on the page, so the caption can say so. Otherwise the caption says what was kept and what it was kept by.
- **A chord whose whole numbers share a factor never needs its own branch.** Dividing the factor out lowers the lowest number, so the simpler form is always reachable from a lower starting point and is found on its own.

## What was measured, before any of this was planned

The request opens with a condition — *if* it would speed up calculation — so the search was measured first. Every number below comes from running the app's own search code, and three rewrites of it, outside the page (Node 25, same machine, same maths). Browser figures are within the same order.

### What the search costs today

| chord | integer limit | tolerance | time | ratio chords that fit |
| --- | --- | --- | --- | --- |
| the example chord `0 435 702 1137` | 64 | 25 | under 1 ms | 70 |
| `8:9:10:11:12:13:14` (7 notes) | 128 | 25 | 86 ms | 28,182 |
| `0 200 400 600 800 1000` (6 notes) | 512 | 10 | 450 ms | 201,389, and the work limit was hit |
| 6 notes 137 cents apart | 512 | 100 | 1,325 ms | 737,004, and the work limit was hit |

So the compute limit the request names is real, and the acceptance criterion saying the worst case stays near one second is accurate.

### Where the time goes

Broken out by stage, for the six-note chord at limit 512 and tolerance 10: walking and testing the chords 214 ms, dividing out common factors and dropping repeats 71 ms, working out complexity and limit 85 ms, ranking 63 ms.

No single stage dominates, because none of them is the problem. The problem is the count in the last column: the search finds two hundred thousand chords that fit and shows forty. **The cost is the size of the answer, not waste in the walk.** Ten times better pruning would still leave two hundred thousand chords to build, factor and rank.

### What the request's scheme does on its own

Bounding the lowest whole number instead of the highest, judging a chord by its worst miss, and cutting a branch as soon as no slide can still serve every note chosen so far — walked to the end, with every chord kept:

| chord | lowest ≤ | tolerance | time | chords found | biggest whole number |
| --- | --- | --- | --- | --- | --- |
| `8:9:10:11:12:13` | 128 | 25 | 3 ms | 13,611 | 211 |
| `8:9:10:11:12:13:14` | 512 | 10 | 278 ms | 2,860,318 | 901 |
| `8:9:...:15` (8 notes) | 512 | 10 | 3,039 ms | 15,928,201 | 965 |

Per chord found it is roughly 25 times cheaper than today — the pruning is exact where today's window is loose and doubled. But bounding only the lowest whole number lets the top of the chord climb far past the bound, so the space it searches is much larger, and the run gets *slower*, not faster, at the settings that hurt today. **The scheme as written moves the compute limit rather than removing it.**

### What actually removes the compute limit

Add one thing the request does not mention: only forty chords are ever shown, so stop keeping the rest. Hold the best forty as you go and narrow the window to the worst one held. Once forty chords sit within 0.8 cents, no branch that already misses by more than 0.8 cents can produce a shown chord, and the walk collapses.

| chord | limit | tolerance | today | narrowing, bounding every whole number | narrowing, bounding the lowest only |
| --- | --- | --- | --- | --- | --- |
| the example chord | 64 | 25 | 0.4 ms | 0.0 ms | 0.1 ms |
| `8:9:10:11:12:13:14` | 128 | 25 | 86 ms | 0.5 ms | 0.3 ms |
| `0 200 400 600 800 1000` | 512 | 10 | 450 ms | 0.3 ms | 0.3 ms |
| 12 notes a semitone apart | 512 | 25 | over a second | 1.2 ms | 1.1 ms |
| 6 notes 137 cents apart | 512 | 100 | 1,325 ms | 3.0 ms | 1.4 ms |
| 8 notes 137 cents apart | 512 | 100 | 1,051 ms | 1.5 ms | 0.8 ms |

Nothing is lost by narrowing: the forty it keeps were checked against a full walk of the same space on four chords, and they are the same forty in the same order every time. The work limit and its warning stop being reachable at any setting the fields allow.

Two things follow, and both matter more than the speed:

1. **The narrowing is what wins, not the change of bound.** The last two columns are the same speed. Bounding the lowest whole number instead of the highest is a change to *which chords are found*, not to how fast they are found.
2. **The count goes.** "201,389 ratio chords, closest 40 shown" can only be said by walking the whole space, which is the 1.3-second run. Keeping the caption exact means keeping the cost.

### Why RMS has disappointed

Ranked by RMS at a high integer limit, the forty shown are all enormous:

- `0 200 400 600 800 1000`, limit 512, tolerance 10 — the top row today is `196:220:247:277:311:349`, complexity 1007.
- `0 231 497 764 1043`, limit 256, tolerance 15 — the second row today is `99:113:132:154:181`, complexity 349.

Judging by worst miss instead does not fix this; it makes it sharper, because bounding only the lowest whole number lets the numbers grow further. On the whole-tone chord the closest chord becomes `473:531:596:669:751:843`.

The measured alternative: keep the forty **simplest** chords that fit rather than the forty closest, pruning on the running prime-factor sum, which only ever grows as the walk climbs. Also fast — 0.1 ms to 3.4 ms across the same cases — and it answers the whole-tone chord with `45:51:57:64:72:81` and the example chord with `8:10:12:15` and `14:18:21:27`.

Today ranking by Complexity re-orders only the forty chords the search already picked by RMS, so it can never reach a simple chord that RMS did not shortlist. That, rather than RMS itself, looks like what has been disappointing.

### One more thing the change carries

Today a chord slides to the pitch that makes its RMS smallest. Judged by worst miss, the natural slide is the one that makes the worst miss smallest, which is a different pitch — up to a couple of cents apart. So the same ratio chord would **sound at slightly different frequencies**, report a different fundamental, and show a symmetric deviation such as `-0.66 – 0.66`. It also accepts slightly more chords at the same tolerance, the worst-miss slide being the kindest one there is.

## What was measured of the answered design

The scheme in the answer was built three times over — once per dimension — and run against the same chords. Every dimension holds the best results as it goes and narrows on its own reading.

### It is exact

Each dimension was checked against a full walk of the same space on small chords: the results it holds are the same results, in the same order, that come of keeping everything and ranking afterwards. Deviation on four chords, Complexity on four, Cycle on three. All match.

That check earned its place. A first draft of the Complexity dimension capped the whole number at the running budget, on the reasoning that a number costs at least as much as itself. It does not — 1024 costs 20, not 1024 — and the cap was quietly dropping every chord built on powers of two. The full-walk comparison caught it; nothing else would have.

### It is fast, in two of the three dimensions

Milliseconds, 40 results held, at the widest settings the fields allow:

| chord | limit | tolerance | today | by Deviation | by Complexity | by Cycle |
| --- | --- | --- | --- | --- | --- | --- |
| the example chord | 64 | 25 | 0.4 | 0.0 | 0.0 | 0.0 |
| `8:9:10:11:12:13:14` | 128 | 25 | 86 | 0.3 | 0.7 | 5.1 |
| `0 200 400 600 800 1000` | 512 | 10 | 450 | 0.3 | 0.0 | 5 |
| 12 notes a semitone apart | 512 | 100 | over a second | 8 | 0.4 | 20 |
| 8 notes 137 cents apart | 512 | 100 | 1,051 | 1.9 | 0.4 | 24 |
| 16 notes a quarter-tone apart | 512 | 100 | far over a second | 8 | 8 | 129 |
| 20 notes 60 cents apart | 512 | 100 | far over a second | 8 | 11 | 133 |

At 200 results held, the worst measured runs are Deviation 13 ms, Complexity 11 ms, Cycle 211 ms.

**Complexity needed one more idea to get there.** Adding up the prime factors as the chord climbs is not on its own a tight enough bound: at twelve notes and a wide tolerance it ran to the work limit. What fixes it is asking, before descending, what the notes still to come must add at least — each remaining whole number is larger than the last, and the least any whole number of a given size or more can come to is worked out once, up front. With that look-ahead the same case falls from the work limit to 1,292 steps and under a millisecond.

**Cycle is the dear one, and no bound was found for it.** log₂ of the LCM barely moves when a new whole number shares its factors with the ones already chosen, so the reading the search narrows on hardly narrows, and thousands of chords sit on the same value. It is still 10 to 50 times dearer than the other two — 211 ms at the worst measured setting, and it can still reach a work limit when many results are asked for. Two bounds were tried and both were worthless: the largest whole number still to come, and the reach of the notes above. This is stated plainly rather than planned around: **the work limit stays, and ranking by Cycle (oct) is the only way to reach it.**

### Ranking by Limit cannot be a search dimension

The largest prime a chord reaches takes a handful of values, so thousands of chords tie and nothing narrows:

| chord | limit | tolerance | by Limit |
| --- | --- | --- | --- |
| 12 notes a semitone apart | 512 | 100 | 377 ms, and 1,197 ms at 200 results |
| 16 notes a quarter-tone apart | 512 | 100 | 1,311 ms, work limit reached |
| 20 notes 60 cents apart | 512 | 100 | 1,536 ms, work limit reached |

It is worse than what the app does today. Limit stays a column and stops being a ranking word.

## The plan

Written against master at `f79dd5e`.

### What the app does once this lands

The results are the chords the search kept, and it kept them by the column they are ranked by. Ranking by **Deviation** gives the chords that miss least; by **Complexity**, the simplest chords that fit; by **Cycle (oct)**, the chords that repeat soonest. Changing the ranking searches again. **Results shown**, in the Settings window, says how many are kept, from 1 to 200.

**Lowest number limit**, beside the results, bounds the whole number under the chord's lowest note. The numbers above it are held only by the tolerance, so a chord may reach well past the limit — at a limit of 512 the top of a wide chord runs to about 960.

A ratio chord sits at the pitch that makes its worst miss as small as it can be, so its Deviation reads the same either side, as `-0.66 – 0.66`. **RMS (cents)** is gone from the table and from the ranking. **Limit** stays a column and no longer ranks.

The caption under the heading says what was kept: `12 on 19-EDO, then 7 ratio chords, all that fit.` when the search finished without filling the list, and `12 on 19-EDO, then the 40 simplest ratio chords that fit.` when it did. The work-limit warning stays, reworded, and only a Cycle (oct) ranking can now reach it.

Every measured search finishes in single-digit milliseconds except a Cycle ranking, which stays under a quarter of a second.

### Which files change

- **`src/lib/findChordRatios.ts`** — rewritten around the walk. `SearchOptions` becomes `{ lowestNumberLimit, toleranceCents, referenceHz, resultCount, rankBy }`, `rankBy` being deviation, complexity or cycle. `Candidate` drops `rmsCents` and gains `worstCents` and `cycleOctaves`; its `offsetCents` becomes the slide that makes the worst miss smallest, the midpoint between the largest and smallest miss. `SearchResult` drops `totalFound` and gains `allThatFit`, true when the walk finished without filling the list; `truncated` is renamed `stoppedAtWorkLimit`. The whole numbers' prime factors, and the least any whole number of a given size can come to, are worked out once into tables the walk reads. `fitRatioChord`, which draws a chord kept from an earlier search, slides the same new way.
- **`src/lib/chordPrimes.ts`** — gains the tables the walk needs, beside the readings it already gives. Its `chordComplexity` and the `cycleOctaves` that `euler-totient-complexity-metric` adds stay the one place each reading is defined; the walk's running versions are the same arithmetic done a note at a time.
- **`src/lib/scaleFit.ts`** — `ScaleFit` drops `rmsCents`. What a chord on the scale misses is already in its residuals.
- **`src/lib/chordRow.ts`** — `ChordRow` drops `rmsCents`.
- **`src/components/CandidateTable.tsx`** — the RMS column goes, header and cell. The Limit header stops being a button and becomes plain text.
- **`src/hooks/useChordsThatFit.ts`** — the ranking and the count are handed to the search, so the search re-runs when either changes; `rankOf` and the re-sort of the ratio chords go, the search having ranked them. The chords played on the scale still stand first.
- **`src/components/SearchSettings.tsx`** — the field is relabelled `Lowest number limit`.
- **`src/components/SettingsMenu.tsx`** — a `Results shown` number field beside Decimals shown.
- **`src/store/rememberedState.ts`** — `SortColumn` loses `'rms'`; a tab's `integerLimit` becomes `lowestNumberLimit`; the page gains `resultCount`; the actions follow.
- **`src/store/reducer.ts`** — `setIntegerLimit` becomes `setLowestNumberLimit`; `setResultCount` is added; a new tab opens at a lowest-number limit of 64 and the page at 40 results.
- **`src/store/fieldEntry.ts`** — the entry is renamed, and `resultCount` is added with a span of 1 to 200.
- **`src/store/projectFile.ts`** — format version 13.

`ARCHITECTURE.md` is unchanged: no code lands anywhere new.

### The saved format

Version 13, keyed at build time — `euler-totient-complexity-metric` also steps the format, and whichever lands second takes the next number.

- `results.sortColumn` no longer accepts `rms`; a project holding it is carried forward to `deviation`.
- `results.count` is added, a project carried forward from version 12 showing the usual forty.
- `tab.search.integerLimit` becomes `tab.search.lowestNumberLimit`, carrying its value across unchanged — the span is the same and every saved value is still a value the field would keep. Its meaning has changed, which is what makes this a version step rather than a rename.

FORMAT.md gains the version 13 sentence in the walk-forward paragraph, and its shape and field list are rewritten to match.

### The acceptance criteria

Under **Finding ratio chords**, these are rewritten:

- "No integer exceeds the integer limit." becomes **"No chord's lowest whole number exceeds the lowest number limit, and the whole numbers above it are held only by the tolerance, so a chord may reach past that limit. [test]"**
- "Results are ranked by rising RMS, and can be re-ranked by rising complexity, by rising limit, or by how far a chord misses at its worst." becomes **"Results are ranked by how far a chord misses at its worst, and can be ranked instead by rising complexity or by rising cycle length. The ranking is what the search keeps its results by, so changing it searches again rather than re-ordering what was already found. [test] [browser]"**
- "The closest 40 are shown, with the total found stated alongside." becomes **"As many chords are shown as Results shown asks for, and the caption says what they were kept by. Where the search finished without filling the list, every chord that fits is on the page and the caption says so. [test] [browser]"**
- "A search that reaches its work limit of two million ratio chords says so rather than truncating silently or hanging." becomes **"A search that reaches its work limit says so rather than stopping silently or hanging, and says that the chords shown may not be the best that fit. [test]"**
- "The default search — four notes, integers to 64 — completes in single-digit milliseconds, and the worst case stays near one second." becomes **"Every search ranked by deviation or by complexity completes in single-digit milliseconds, at every setting the fields allow and up to twenty notes. A search ranked by cycle length stays under a quarter of a second. [test]"**
- "Notes closer together than any pair of integers under the limit can span produce no results, and the message says to raise the limit." becomes **"Notes closer together than any pair of whole numbers reachable from the lowest number limit can span produce no results, and the message says to raise the limit. [test]"**

Added:

- **"A ratio chord sits at the pitch that makes its worst miss as small as it can be, so it misses by the same amount either side and its deviation reads symmetric. [test]"**
- **"The results a narrowing search holds are the same results, in the same order, as keeping every chord that fits and ranking afterwards. [test]"**
- **"Results shown, in the Settings window, sets how many ratio chords are kept, from one to two hundred, and is the same in every tab. [test] [browser]"**
- **"A chord whose whole numbers share a factor is offered in its simplest form, which the search reaches on its own from a lower starting number. [test]"**

Removed: nothing about RMS survives. Under **A chord is offered on your scale before any ratio chord**, "Each realization states the steps it stands on, how far it misses in RMS, and the frequency its lowest note sounds at." becomes **"Each realization states the steps it stands on, how far it misses at its worst either side, and the frequency its lowest note sounds at. [browser]"**

The criterion that Limit ranks is removed; **"A chord's limit is the largest prime any of its whole numbers is built from, shown for each chord. [test]"** replaces it.

### The tests

- **`src/lib/findChordRatios.test.ts`** — the exactness check first: a plain reference walk written in the test file, keeping every chord that fits and ranking afterwards, compared against the search's own results on several chords in each of the three dimensions. Then the slide is symmetric; the lowest whole number never passes the limit while the others may; a chord and its doubled form come back once; ranking by each dimension puts the right chord first; `allThatFit` is true only when the list was not filled; the timing criterion, run over the widest settings and up to twenty notes.
- **`src/lib/scaleFit.test.ts`** and **`src/lib/chordRow.test.ts`** — the RMS assertions become assertions about what the chord misses at its worst.
- **`src/hooks/useChordsThatFit.test.tsx`** — changing the ranking gives a different set of chords, not merely a different order; changing Results shown changes how many come back.
- **`src/store/projectFile.test.ts`** — version 13 joins the walk-forward test; a version 12 project ranked by RMS reads back ranked by Deviation, showing forty results, with its limit carried across.
- **`src/store/reducer.test.ts`** — the renamed action and the new one.

### What needs the running app

- The RMS column is gone from the table and the header no longer offers it. **[browser]**
- Clicking Complexity re-runs the search: type `0 231 497 764 1043` at a limit of 256 and tolerance 15, and the first row moves from a chord of numbers in the hundreds to `21:24:28:33:39`. **[browser]**
- Results shown in the Settings window changes the number of rows, and is still what it was set to on the next visit and in another tab. **[browser]**
- The caption reads `all that fit` for a narrow search and names what the chords were kept by for a wide one. **[browser]**
- The page does not stall while typing a twelve-note chord at a limit of 512 and a tolerance of 100 — the search runs on the page's own thread, and this is the case that freezes it today. **[browser]**
- The results card keeps its height as the ranking and the count change. **[browser]**

### The other documents

`README.md`, in the list of controls: **Integer limit** becomes **Lowest number limit** — "the largest whole number the chord's lowest note may take, set beside the results. The whole numbers above it are held only by the tolerance, so a wide chord may reach well past it. Closely spaced notes need a high limit: a 50-cent gap has no whole-number pair below about 34." **Results shown** is added beside Decimals shown — "how many ratio chords the search keeps, from 1 to 200. The search keeps them by whichever column the results are ranked by, so changing the ranking searches again." The **Deviation** entry drops its closing comparison with RMS and gains "A ratio chord sits at the pitch that makes its worst miss smallest, so it reads the same either side." The **Limit** entry drops "It separates chords that complexity ties," which described it as a ranking.

`ARCHITECTURE.md` is unchanged. `FORMAT.md` is rewritten as set out above. `CONTRIBUTING.md` is unchanged.

### Where this meets the other live requests

**`euler-totient-complexity-metric` and this request should be one piece of work.** Under this answer its two readings stop being columns worked out for the chords the search already chose, and become two of the three costs the search prunes on: the running sum of prime factors with its look-ahead, and the running exponent-per-prime that gives log₂ of the LCM. Both live inside the walk and nowhere else. Split apart, that plan adds a Complexity and a Cycle (oct) column, a fifth ranking word and a format step; this plan then deletes the call sites, rebuilds both readings as running costs, removes a ranking word, and steps the format again. Two steps, two rewrites of the same criteria, and the RMS tie-break its plan rests on is gone either way.

If they must stay apart, `euler-totient-complexity-metric` lands first and this one takes its columns as given, deletes its RMS tie-break, and takes format version 14.

`chord-display-decimal-places` loses the RMS column and gains nothing: two columns of decimals to cut, not three, once Cycle (oct) is counted.

`fuzzy-ratio-syntax` reads what is typed and does not reach the search.
