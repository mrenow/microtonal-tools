# The search's speed test fails now and then

Area: Global

- `findChordRatios` carries a test asserting the search finishes in single-digit milliseconds. During the build of `pin-the-playing-chord-from-the-plot` it failed once at 10.66 ms and passed on the next two runs, in a change that touches nothing in the search.
- A timing assertion that fails intermittently costs every later build a re-run and teaches whoever sees it to ignore a red gate, which is worse than having no check.
- Decide what the check is really for and make it say that: a guard against the search going quadratic again is worth having, but it has to be worded so a loaded machine cannot trip it.

---

## The reading that was agreed

No questions went to the user. The pipeline has asked planners to choose rather than escalate, so every decision below was made without asking and is recorded so it can be reversed by someone reading only this file.

What this asks for: keep the guard against the ratio-chord search going quadratic again, and stop the guard from being a clock. The search's speed promise is real and worth keeping, but a promise measured in milliseconds belongs where the real machine is — in the running app — and what belongs in the test suite is something the same on every machine.

## Every timing assertion in the suite

There are exactly two tests with a clock in them, both in `src/lib/findChordRatios.test.ts`, under `describe('is fast at every setting the fields allow')`. Nothing anywhere else in `src` reads `performance.now()` or `Date.now()` in an assertion. (`useAutoplay.test.tsx` uses fake timers, which is the opposite thing — it removes the clock.) So the search rewrite added ten timing assertions and no others exist.

| assertion | notes | ranking | results | bound |
| --- | --- | --- | --- | --- |
| 1 | `0, 435, 702, 1137` at the default limit 64 / tolerance 25 | deviation | 40 | under 10 ms |
| 2 | 12 notes 100 c apart, limit 512 / tolerance 100 | deviation | 40 | under 10 ms |
| 3 | 16 notes 50 c apart, widest | deviation | 40 | under 10 ms |
| 4 | 20 notes 60 c apart, widest | deviation | 40 | under 10 ms |
| 5–7 | the same three wide chords | complexity | 40, 40, 200 | under 500 ms |
| 8–10 | the same three wide chords | cycle | 40, 40, 200 | under 500 ms |

**What each is really guarding against.** All ten guard one thing: that the walk stays narrow. The search was rewritten (`02ac546`) from an exhaustive walk that took 1.3–3.0 seconds on eight notes into one that holds the best results as it goes and narrows the window to the worst it holds. If a later change breaks the narrowing — or reintroduces the bound that only held the lowest whole number — the walk explodes by orders of magnitude and the app freezes as you type. That is the regression worth catching, and it is a regression in *how many chords are examined*, not in how fast a machine runs.

**Can a loaded machine trip them?** Yes, all ten. Measured on this machine, unloaded, outside vitest, each search run twice and the second timed:

| chord | deviation | complexity | cycle |
| --- | --- | --- | --- |
| `0, 435, 702, 1137`, defaults | 0.93 ms | 0.59 ms | 0.39 ms |
| 12 × 100 c, widest | 4.28 ms | 21.1 ms | 46.3 ms |
| 16 × 50 c, widest | 4.69 ms | 81.9 ms | 174.5 ms |
| 20 × 60 c, widest | 6.08 ms | 93.6 ms | 185.1 ms |
| 20 × 60 c, widest, 200 results | 21.3 ms | 263.2 ms | 278.4 ms |

The deviation bound of 10 ms sits 1.6× above a case measuring 6.08 ms — that is the one that failed at 10.66 ms, and it will fail again. The 500 ms bound sits 1.8× above a case measuring 278 ms, so the second test is barely less flaky than the first; it has simply not been unlucky yet. A garbage collection, another vitest project running in parallel, or a busy laptop covers a factor of two easily.

## What the walk counts, and why that is the honest measure

The search already counts the whole numbers it tries — the counter the two-million work limit is compared against. It is not returned. That count is exactly what goes wrong when the search goes quadratic, and it depends on nothing outside the arithmetic. Measured, and identical on two consecutive runs:

| chord | deviation | complexity | cycle |
| --- | --- | --- | --- |
| `0, 435, 702, 1137`, defaults | 354 | 768 | 1,181 |
| 12 × 100 c, widest | 2,054 | 182,091 | 448,628 |
| 16 × 50 c, widest | 2,895 | 884,021 | work limit |
| 20 × 60 c, widest | 3,399 | 956,382 | work limit |
| 20 × 60 c, widest, 200 results | 12,677 | work limit | work limit |

A deviation-ranked search at the widest settings the fields allow tries a few thousand whole numbers against a limit of two million. A regression to an exhaustive walk moves those figures by two to three orders of magnitude, so a ceiling with generous headroom still catches it outright.

## The decision

**Chosen: the suite counts whole numbers, the running app keeps the clock.** The two timing tests are replaced by two count tests, and the wall-clock promise moves out of `**[test]**` and into a `**[browser]**` criterion, confirmed the same way every other promise that depends on the real machine is confirmed here. After this lands the test suite contains no clock at all.

What the count tests still catch: any change that widens the walk — the narrowing being dropped, the window being bounded on the lowest whole number only, the seeding pass being removed, a branch that should be left being walked. That is every regression the request is worried about, caught by a factor of a hundred rather than a factor of 1.6.

What they do not catch: a change that keeps the step count but makes each step much dearer, and a change that makes the seeding pass itself expensive, since the seed does not touch the counter. Both are caught only in the running app, by the browser criterion.

**Rejected — loosen the bound.** A ceiling wide enough that a loaded machine cannot trip it is a ceiling too wide to catch anything. The deviation cases would need something like 50 ms, which is still trippable under parallel test load; the dear rankings would need seconds, and the old exhaustive walk finished eight notes in 1.3 s, so a two-second ceiling would let a genuine regression through. It keeps the flake and loses the guard.

**Rejected — keep the clock and mark the test as allowed to be re-run.** vitest can retry, and it would go green. It hides the flake rather than removing it: a test given three tries is a test whose failures nobody reads, and it teaches exactly the habit the request names — that a red gate is something you run again.

**Rejected — drop the timing assertion and lean on the acceptance criterion alone.** That loses the guard against the search going quadratic, which is not hypothetical: the first rewrite scheme measured *slower* than what it replaced, and only measurement caught it. The count tests cost nothing and hold that ground.

## How this sits with the acceptance criterion

Today one criterion carries both promises at once and marks them both `**[test]**`:

> A search ranked by deviation completes in single-digit milliseconds at every setting the fields allow and up to twenty notes. A search ranked by complexity or by cycle stays under half a second, and is the only ranking dear enough to reach the work limit. **[test]**

That is the awkwardness the request points at: a wall-clock promise carried by a test that cannot honestly keep it. It is also mismarked — it promises times that depend on the machine and claims a test asserts them, with no `**[browser]**` beside it, even though the builder of the rewrite confirmed the live figures in the app and reported them (a worst frame of 40 ms while typing the twelve-note case).

This splits it in two, along the line that already exists in `CONTRIBUTING.md`: what the arithmetic decides is asserted in the suite, what the real machine decides is confirmed in the running app. The phrase "single-digit milliseconds" leaves `ACCEPTANCE.md` entirely — the suite no longer claims it, and the browser criterion states what a reader actually feels, which is that entering a chord never leaves the page hanging.

## Decided without asking

- The count is exposed on the search's result as one new field rather than reached by any other route, so the test asserts the same number the work limit is compared against, not a re-implementation of it.
- The counter is left counting the walk alone; the seeding pass, which is one turn per starting number and bounded by the integer limit, stays uncounted. Folding it in would shift every figure by up to 512 for no gain, and the seed cannot go quadratic without the walk going with it. The cost: a regression confined to the seed passes the suite.
- The ceilings are round numbers roughly three times what was measured, not the measured figures pinned exactly. `Math.log` and `Math.pow` may differ in the last bit between engines, which can nudge a count across a branch boundary; three times leaves that no room while still catching a regression that costs a hundredfold.
- The dear rankings are asserted by which cases reach the work limit and which do not, since three of the six sit at the limit and a count assertion there says nothing. Which cases reach it is user-visible — it is when the app shows the "stopped at its work limit" warning.
- The browser criterion promises a tenth of a second under a deviation ranking rather than single-digit milliseconds, because what is measured live is the whole busy stretch including drawing the results table, not the search alone.

---

# Plan

Base commit: `88afcc9` (`main`'s head).

## What the app does once this lands

Nothing changes for a reader. The search behaves exactly as it does today; what changes is what the suite watches and what the criteria promise.

## Files that change

**`src/lib/findChordRatios.ts`** — the search's result gains one field beside `stoppedAtWorkLimit`, giving the whole numbers the walk tried. It is the value the existing internal counter already holds, returned rather than dropped, and it is also set on the early return that hands back nothing. Three lines, no behaviour.

The field is named for what it is — the whole numbers tried — and documented as the count the work limit stops at. Nothing outside the library reads it; `App.tsx` and `useChordsThatFit` take the result whole and are untouched, and no code anywhere builds a result of this shape by hand, so nothing else needs changing to type-check.

**`src/lib/findChordRatios.test.ts`** — `describe('is fast at every setting the fields allow')` and its `timed` helper are deleted outright. In its place, `describe('walks narrowly at every setting the fields allow')` holding two tests, using the `evenly` helper and the `widest` settings that are already there:

- `it('tries a few thousand whole numbers ranked by deviation')` — the whole numbers tried stay under 1,500 for `0, 435, 702, 1137` at the defaults; under 6,000 for twelve notes 100 c apart at the widest settings; under 9,000 for sixteen notes 50 c apart; under 10,000 for twenty notes 60 c apart; and under 40,000 for those twenty notes with two hundred results asked for. All at forty results except the last.
- `it('walks wider ranked by complexity or by cycle, and says when it reached the work limit')` — over the same five chords under both dear rankings, whether the search stopped at its work limit matches this table, and where it did not stop the whole numbers tried stay under 1,200,000:

| chord | complexity | cycle |
| --- | --- | --- |
| `0, 435, 702, 1137`, defaults | finishes | finishes |
| 12 × 100 c, widest | finishes | finishes |
| 16 × 50 c, widest | finishes | reaches the limit |
| 20 × 60 c, widest | finishes | reaches the limit |
| 20 × 60 c, widest, 200 results | reaches the limit | reaches the limit |

The builder re-measures before setting the ceilings and records what it measured here; the figures above are this planner's measurements of `88afcc9` and the ceilings assume them. If a measurement disagrees, the measurement wins and the ceiling moves with it, with the reason written down.

The existing test `says when it stopped at its work limit rather than searching on` stays as it is. It overlaps the new table on one row and that is fine — it asserts the warning the app shows, not the shape of the walk.

**`ACCEPTANCE.md`** — the one criterion quoted above, in *Chords that fit*, is replaced by three:

> - Ranked by deviation the search walks narrowly: at every setting the fields allow and up to twenty notes it tries a few thousand whole numbers, under ten thousand for forty results and under forty thousand for two hundred, against a work limit of two million. **[test]**
> - Ranked by complexity or by cycle the walk is far wider — hundreds of thousands of whole numbers at the widest settings — which is why those are the only rankings dear enough to reach the work limit. A cycle ranking reaches it from sixteen notes, a complexity ranking only when two hundred results are asked for. **[test]**
> - Entering a chord never leaves the page hanging: at the widest settings the fields allow and up to twenty notes, the page is busy for under half a second under any ranking, and under a tenth of a second ranked by deviation. **[browser]**

**`CONTRIBUTING.md`** — one bullet added to *Confirm the browser criteria in the running app*, beside the ones about Web Audio and height stability, so the next person does not write the same test again:

> - How long something takes is confirmed in the running app too. No test here watches a clock: a bound loose enough that a loaded machine cannot trip it is too loose to catch anything, and a bound that fails now and then teaches the reader to re-run a red gate. What the suite guards instead is the count the work limit is set against — how many whole numbers the search tries — which is the same on every machine.

**`README.md`** — no change. It says the search "stops at a work limit and says so", with no figure and no timing claim, and that stays true.

**`FORMAT.md`** — no change and no version step. Nothing a tab holds moves.

**`ARCHITECTURE.md`** — no change. No code lands anywhere new.

**`GRAMMAR.md`** — no change. The parser is untouched.

## Confirming the browser criterion

The third criterion is the only one needing the running app. With `pnpm dev` on `http://localhost:5173`:

1. In the Settings window set Results shown to 200; on the tab set the integer limit to 512 and the tolerance to 100 cents.
2. Watch the longest stretch the page is busy, by installing a long-task observer on the page that records the longest entry it sees, and reading it after each step below.
3. Enter the twenty-note chord `0, 60, 120, 180, 240, 300, 360, 420, 480, 540, 600, 660, 720, 780, 840, 900, 960, 1020, 1080, 1140` and press Enter, with the results ranked by deviation. Read the longest stretch: it must stay under a tenth of a second.
4. Rank the results by Complexity, then by Cycle, reading the longest stretch after each. Both must stay under half a second.
5. Repeat steps 3 and 4 with Results shown at 40, which is the setting most readers are on.

Record every figure measured in this file. If the worst measured stretch is above half a second, the criterion is written to what was actually measured and the difference is noted here — a criterion has to state the truth, and the point of this request is that a promise nobody can keep is worse than a smaller promise that holds.

## Gates

`pnpm test`, `pnpm build`, `pnpm exec oxlint`, all clean. `pnpm test` should be run several times over: the whole point is that it now gives the same answer every time, and a run that still varies means a clock was missed.

## Where this meets the other live requests

- **`pin-chord-on-a-note`** — the real overlap. It changes where a ratio chord is anchored, which changes which chords the walk keeps and therefore how many whole numbers it tries and which cases reach the work limit. Both of the new tests' figures move under it, and it rewrites criteria in the same *Chords that fit* section. Whichever lands second re-measures the five counts and the work-limit table and updates the two criteria; the shape of the tests survives either order.
- **`any-chord-expression-is-a-representation`**, **`chord-offset-slider`**, **`glide-between-back-to-back-chords`**, **`more-sounds`** — no contact. None touches `findChordRatios.ts`, the *Chords that fit* criteria, or the test file.
- No other live request quotes the criterion being replaced, and none adds a timing assertion of its own.

---

# What was built

Built on `8197b2a`, `main`'s head, which is `pin-chord-on-a-note` merged after this plan was written. That is the overlap the plan named, and this build is the one that re-measures.

## The eleventh timing assertion

The plan says there are exactly ten, all in one place. `pin-chord-on-a-note` landed an eleventh — twelve notes 100 c apart held on the lowest note, under 10 ms, inside its own section — after the plan was written. It is the same assertion in the same shape, so it goes the same way, and the anchored cases it was watching are covered by the count tests instead. With it gone, nothing in the suite reads a clock.

## The counts, measured against the landed code

Each search run twice; the count was identical both times in every one of the forty-five cases below, so the figure is byte-identical across runs as the plan expected. Sliding, held on the lowest note, and held on the top note, at forty results except the last row.

| chord | ranking | sliding | held lowest | held top |
| --- | --- | --- | --- | --- |
| `0, 435, 702, 1137`, defaults | deviation | 354 | 316 | 324 |
| 12 × 100 c, widest | deviation | 2,054 | 1,267 | 4,062 |
| 16 × 50 c, widest | deviation | 2,895 | 1,576 | 4,049 |
| 20 × 60 c, widest | deviation | 3,399 | 1,874 | 11,182 |
| 20 × 60 c, widest, 200 results | deviation | 12,677 | 8,330 | 41,731 |
| `0, 435, 702, 1137`, defaults | complexity | 768 | 409 | 590 |
| 12 × 100 c, widest | complexity | 182,091 | 64,558 | 89,646 |
| 16 × 50 c, widest | complexity | 884,021 | 485,425 | 858,613 |
| 20 × 60 c, widest | complexity | 956,382 | 825,470 | 1,353,424 |
| 20 × 60 c, widest, 200 results | complexity | work limit | 1,368,883 | work limit |
| `0, 435, 702, 1137`, defaults | cycle | 1,181 | 534 | 790 |
| 12 × 100 c, widest | cycle | 448,628 | 185,811 | 313,508 |
| 16 × 50 c, widest | cycle | work limit | 1,410,269 | work limit |
| 20 × 60 c, widest | cycle | work limit | 1,524,008 | work limit |
| 20 × 60 c, widest, 200 results | cycle | work limit | work limit | work limit |

**Every sliding figure is exactly the planner's**, to the last digit, and the sliding work-limit table is unchanged. So `pin-chord-on-a-note` moved nothing for a chord that slides, and the whole of the re-measurement is the two held columns.

**What the held columns say.** Holding on the lowest note narrows the walk — between a third and three quarters of the sliding count — because the pitch is settled at the first step and every note is turned away as it is placed. Holding on the top note widens it, by up to 3.3× against sliding at twenty notes ranked by deviation, which is dearer than the 1.7× the anchoring build measured in time; the walk is rooted at the top and works downwards, so the lowest note, the one under the limit, is reached last. Two rows change which side of the work limit they fall on: ranked by cycle, sixteen and twenty notes finish when held on the lowest note where a sliding search stops.

## The ceilings set, and two departures from the plan's

Round numbers about three times the dearest of the three anchorings, as the plan asks. Ranked by deviation: under 1,500 for the example chord at the defaults, under 15,000 for twelve and for sixteen notes, under 40,000 for twenty, and under 150,000 for twenty at two hundred results. The last three are above the plan's 9,000 / 10,000 / 40,000 because the plan measured only the sliding case and the top-anchored one is the dearest.

**A departure the plan did not foresee.** The plan asks for one ceiling of 1,200,000 over every dear case that finishes. Held on the top note, twenty notes ranked by complexity now tries 1,353,424, and three times that is past the work limit of 2,000,000 — so no ceiling above it could ever fail, the search having stopped at the limit first. A ceiling that cannot fail asserts nothing, so it is not written. The dear cases carry a ceiling only where three times the measurement still sits under the work limit: under 4,000 for the example chord and under 1,500,000 for twelve notes. For the three widest cases, whether the search reached the work limit is the whole of what is asserted, and it is the user-visible half anyway — it is when the app shows the work-limit warning.

## The criteria

The one criterion is replaced by three, as planned. The deviation figures follow the ceilings measured above rather than the plan's. The complexity-and-cycle criterion gained a sentence the plan could not have: holding the chord on its lowest note narrows the walk enough that both finish where a sliding search stops, and holding it on the top note does not.

## What the running app measured

Driven in the app at the widest settings the fields allow — lowest number limit 512, tolerance 100 cents — on the twenty-note chord `0, 60, … , 1140`, with an observer on the page recording the longest stretch it was busy for. Read after each ranking was pressed and after each anchoring was chosen. Under 50 ms nothing is recorded at all, which is what "no long stretch" below means.

| results shown | ranking | sliding | held lowest | held top |
| --- | --- | --- | --- | --- |
| 40 | deviation | no long stretch | no long stretch | 63 ms |
| 40 | complexity | 242 ms | 230 ms | 321 ms |
| 40 | cycle | 409 ms | 367 ms | 399 ms |
| 200 | deviation | | 159 ms | |
| 200 | complexity | | 609 ms | |
| 200 | cycle | | 680 ms | |

**The criterion is written to this rather than to the plan's wording.** The plan proposed one sentence — under half a second under any ranking, under a tenth of a second by deviation — covering every setting at once. It does not hold at two hundred results: complexity reaches 609 ms, cycle 680 ms, and deviation 159 ms. It holds comfortably at forty, which is what a project opens on. So the criterion says both: under half a second, and a tenth by deviation, at forty results; under a second, and a quarter by deviation, at two hundred. Those are round numbers above what was measured, and they are the truth about this machine rather than a promise the plan hoped for.

**Two rows of the count table were confirmed live as well**, though the criterion holding them is marked `**[test]**`. Ranked by cycle at forty results the app shows the work-limit warning sliding and held on the top note, and does not show it held on the lowest note — exactly the row the counts predicted, a walk of 1,524,008 whole numbers finishing where the sliding walk stops. At two hundred results held on the lowest note the warning comes back, as the counts also say.

## Gates

`pnpm test`, `pnpm build` and `pnpm exec oxlint` all clean. The suite was run three times over and gave 44 files and 1,029 tests passed each time, with no figure moving — which is the whole point of the change.
