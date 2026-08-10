# Bring saved projects' lowest-number limit down to no more than 24

## As it was written

> bump version and migrate lowest number limit to be no larger than 24, (since they used to refer to largest number limit)

## Area

The saved format and its migrations, and the search settings the limit belongs to.

## Status

Filed 10 August 2026 from the inbox. Planned 10 August 2026 against `c9ec432`. Nothing here was put to the user: the pipeline is running autonomously, so every open point below was decided by the planner and is written down with what was rejected, so any of it can be reversed by someone reading only this file.

## The history, established before planning

The box on the search settings line was called **Integer limit** and bounded *every* whole number a ratio chord used. On 9 August 2026, commit `2979a07` ("Build a ratio chord up a note at a time and keep only the results you will show") rewrote the search to walk a chord up one note at a time and renamed the box to **Lowest number limit**, which bounds the whole number under the chord's **lowest note alone** — the numbers above it are held by the tolerance and may run far past it. That is the meaning change the request refers to, and the saved format stepped to 17 for it.

Two leftovers came through that commit untouched:

- **The migration carried the number across.** The version 16 → 17 step renames `search.integerLimit` to `search.lowestNumberLimit` and keeps the value exactly. Its own comment says so: *"The value carries across untouched: the span is the same and every saved number is one the field still keeps."* So a project that meant "no whole number above 512" now reads "the lowest note may be as high as 512".
- **The default came across untouched too.** The same commit turned `integerLimit: 64` into `lowestNumberLimit: 64` in the tab defaults. So every project made since — including one made today, at version 23, which the migration cannot tell apart from an old one — opens at 64 under the new meaning.

The field's span was 1–512 before the change and is 1–512 now, so **no saved value can be told apart by its size**: every number an old project can hold is also a number someone could type today. This decides question 1 below.

The saved format stands at version 23. Values actually sitting in projects: the default 64 unless the reader typed something, and anything from 1 to 512 where they did.

## Confirmed reading

Every saved project opens with each tab's lowest number limit at no more than 24, the format stepping to 24 for it. A tab holding 24 or less opens on the number it held. The box itself goes on taking 1 to 512, because closely spaced notes genuinely need a high limit, and the number a new tab opens at comes down from 64 to 24, that 64 being the same leftover.

## Worked examples, measured in the running app

All four were driven in the app at `http://localhost:5173`, base note C4, tolerance 25 cents, forty results, ranked by deviation.

**1. A project carrying the old meaning at its widest — chord `100, 150, 500, 1200`, limit 512.** The table fills with forty chords of the kind `446:459:562:842` (complexity 946, prime limit 421, deviation −0.26 – 0.23), `373:384:470:704`, `481:495:606:908`. Under the old meaning `512` forbade every one of them — 842, 704 and 908 all run past 512 — so the reader is now shown chords their own setting used to exclude. After the migration the same tab opens at 24 and lists three ratio chords, headed by `24:25:30:45` (complexity 16, deviation −13.69 – 20.67).

**2. The same chord at the default 64.** Head of the table is `35:36:44:66` (complexity 27, deviation −3.82 – 0.00), then `62:64:78:117`, `61:63:77:115` — complexity 107 and prime limit 61 on the third row. This is what "the default is a leftover" looks like on screen.

**3. An exact chord — `4:5:6` on C4.** At 512 the table holds 41 rows headed by `4:5:6` at 0.00 – 0.00; at 24 it holds 3 rows, still headed by `4:5:6` at 0.00 – 0.00. **The clamp costs nothing where the chord fits**; it only cuts the tail of near-miss high-number chords.

**4. The example chord a first visit opens on — `0, 435, 702, 1137`, at the new default of 24.** Nine rows, headed by the scale row `12(0 4 7 11)` and then `14:18:21:27` (complexity 14, deviation −0.04 – 0.08). So the criterion that a first visit opens on results rather than an empty table still holds at 24.

### Re-measured while building

All four were driven again in the built app, on a first visit and with each tab's answers held on the chord's first note, as a tab opens holding them. **Every figure above stands**: the same heads, the same complexities, the same deviations, the same row counts.

One number carried into the acceptance criterion was wrong, and has been corrected. The plan wrote that the closely spaced chord "fits within a quarter of a cent at 512 and no closer than 13.69 cents at 24". Measured: at 512 the closest chord misses by **0.26** cents at its worst, which is over a quarter of a cent rather than within it; and at 24 the closest chord, `24:25:30:45`, reads −13.69 – 20.67, so it misses by **20.67** cents at its worst — 13.69 is its nearest miss, not its worst, and the criterion is stated in worst misses. The criterion and README now carry 0.26 and 20.67.

## What was decided without asking, and what was rejected

**1. The ceiling applies to every tab's value, not only to values that could not have meant a lowest limit.** There is no such class of value: the box offered 1–512 before the meaning change and offers 1–512 now, so nothing about a stored number says which meaning wrote it. Rejected: clamping only above some line such as 64 or 128 — it would leave exactly the commonest case, the untouched default of 64, in place, and the line would be invented.

**2. The clamp lives in one new step, 23 → 24, and the existing 16 → 17 step is left as it is.** Correcting the old step would reach only documents still sitting at version 16 or below. The browser rewrites the stored project on every visit, and every project opened since 9 August was rewritten at version 17 or later with the bad number already baked in, so the old step reaches almost nothing. Rejected: correcting 16 → 17 (misses the common case, and changes what a landed step means); doing both (two clamps for one rule, and the second makes the first unobservable).

**3. A project saved after the meaning changed is touched too, where it holds more than 24.** This is the cost taken knowingly, and it is unavoidable given decision 1. It is smaller than it looks: where the chord fits, the head of the table does not move (example 3); where it does not, the reader loses the close-fitting high-number chords (example 1) and gets them back with one keystroke in the box. Rejected: leaving post-change projects alone, which cannot be done, since they cannot be told apart.

**4. The box keeps its span of 1 to 512. Nothing stops the reader typing a number the migration would have clamped.** Closely spaced notes need a high limit — README already says a 50-cent gap has no whole-number pair below about 34, and example 1 measures it: that chord's best fit is 13.69 cents out at a limit of 24 and 0.26 cents out at 512. Narrowing the box to 24 would remove real work the app does today. It would also mean a project holding anything above 24 is **refused whole**, since a saved number is turned down unless its own field would keep it — hand-edited files and anything the migration did not reach would be lost rather than corrected. So this is a one-time correction of a meaning change, not an invariant the app enforces from here.

**5. The number a new tab opens at comes down from 64 to 24.** It is the same leftover from the same commit, and leaving it means the app contradicts itself the day this lands — every saved project pulled to 24 while every new one starts at 64, so the first thing anyone does after the migration re-creates it. The example chord is still found at 24 (example 4). Rejected: leaving the default at 64 as out of scope — the request's reason ("since they used to refer to largest number limit") is the reason the default is wrong too.

**6. The step clamps only a number.** Where `search.lowestNumberLimit` is missing or is not a number, it is left exactly as it is, so the reader's own field check still turns that project down. A migration must not turn a value that should be refused into an acceptable one.

**7. A project written at version 24 is never clamped on reading.** The clamp is the step, once. A reader who raises the box to 64 afterwards keeps 64 across visits.

## The plan

### What the app does once this lands

Every saved project opens with each tab's lowest number limit at no more than 24. A tab that held 24 or less opens on the number it held; a tab that held more — including every tab still on the old default of 64, and every tab whose number was written when it meant the largest whole number in the chord — opens at 24. The project is written back at format version 24, so it happens once. A new tab opens at 24 as well. The box goes on taking any whole number from 1 to 512, so a reader chasing closely spaced notes raises it as before, and what they raise it to is kept.

### Files that change

- `src/store/projectFile.ts` — `FORMAT_VERSION` becomes 24, and `MIGRATIONS` gains a step keyed at 23 returning the document as version 24 with every tab's `search.lowestNumberLimit` brought down to at most a new exported ceiling, leaving a value that is not a number as it is. The ceiling is named beside the other format constants, in the language of the settings line.
- `src/store/reducer.ts` — `DEFAULT_SETTINGS.lowestNumberLimit` becomes 24.
- `src/store/projectFile.test.ts` — the version-24 builder at the head of the downgrade chain, the new criteria below, and version 24 added to the walk-forward test.
- `src/store/reducer.test.ts` — a fresh page opens at a limit of 24.
- `FORMAT.md` — the version-24 sentence appended to the steps paragraph, `"version": 24` and `"lowestNumberLimit": 24` in the example document, and the `search` bullet left as it stands, its meaning being unchanged.
- `README.md` — the **Lowest number limit** bullet says where the box opens and what it takes.
- `ACCEPTANCE.md` — as below.

No change to `ARCHITECTURE.md`: nothing lands in a new place. No change to `GRAMMAR.md`.

### Acceptance criteria

Added, under **Everything on the page comes back on the next visit**, beside the other "A project written before …" criteria:

> - A project written before the lowest number limit meant the lowest whole number alone opens with every tab's limit at no more than 24, so a limit that used to bound every whole number of a chord no longer lets the lowest note climb to it. A tab holding 24 or less opens on the number it held. **[test]**
> - A project holding a limit above 24 is brought down once and written back, so raising the box again afterwards is kept across visits. **[test]**
> - A saved limit that is not a whole number the box would keep still has its project turned down, rather than being brought down to 24. **[test]**

Added, under **Finding ratio chords**, after the criterion about where the limit and tolerance are set:

> - A tab opens at a lowest number limit of 24, and the box takes any whole number from 1 to 512, so closely spaced notes are still reached by raising it: a chord with a 50-cent gap in it fits within a quarter of a cent at 512 and no closer than 13.69 cents at 24. **[test]** **[browser]**

Rewritten. Present wording:

> - The example chord reads as a chord and is found by the search under the default lowest number limit and tolerance, so a first visit opens on results rather than on an empty table. **[test]**

New wording:

> - The example chord reads as a chord and is found by the search under the default lowest number limit and tolerance, which put `14:18:21:27` at the head of the ratio chords, so a first visit opens on results rather than on an empty table. **[test]**

Nothing else in `ACCEPTANCE.md` moves. The two search-cost criteria are stated at "every setting the fields allow", and the fields go on allowing 512, so their measured counts stand.

### Tests

All in `src/store`, beside the code they cover, following CONTRIBUTING:

- `src/store/projectFile.test.ts` — a `versionTwentyThree` builder at the head of the existing downgrade chain (the current `writeProject` output with the version put back to 23), then: a version-23 project holding 512 and 64 in two tabs opens with both at 24; one holding 12 opens at 12; one holding 24 opens at 24; a version-16 project holding `integerLimit: 512` opens at 24 through the whole chain; a project holding a limit of `null` or a limit of 1000 is refused. Version 24 joins the walk-forward test that writes a project of every past version and reads each one back.
- `src/store/reducer.test.ts` — a fresh page's tab, and a tab added to it, open at a lowest number limit of 24.

### Criteria needing the running app

- **A project holding the old number opens at 24.** With the dev server up, put a project holding `"lowestNumberLimit": 512` into the browser's storage — write the key `microtonal-tools/chord-ratio-finder` from a page that is not the app, since the app flushes its own state to that key on `pagehide` and overwrites a hand-written one across a reload — then load the app and read the box. It reads 24, and the table for `4:5:6` on C4 is still headed by `4:5:6` at 0.00 – 0.00.
- **The box still takes 512.** Type 512 into the box on that project and confirm the chord `100, 150, 500, 1200` on C4 at a tolerance of 25 again lists forty chords headed by one deviating by about a quarter of a cent, and that typing 24 brings it back to three chords headed by `24:25:30:45`.
- **A first visit opens on results.** Clear storage, load the app, and confirm the box reads 24 and `14:18:21:27` stands at the head of the ratio chords.

### Where this meets the other live requests

`a-box-for-the-filter-limit` adds a second box to the same search settings line, holding a "filter" limit that may be left empty. What this plan assumes about that line: **it adds no control, renames nothing, and leaves the Lowest number limit box with its label, its span of 1 to 512 and its meaning.** The only visible change on that line is the number a new tab opens at.

Order: this should land first. It is a step and two constants, and it fixes a number the other request's planner would otherwise have to reason around while deciding what a second limit means. If the filter box lands first instead, nothing here changes but the step number — the clamp becomes 24 → 25 and the FORMAT.md sentence is renumbered. The two steps touch different keys under `search` and cannot conflict; whichever builds second re-reads `FORMAT.md` and takes the next number.

One thing to hand that planner: the word "limit" is already used three ways in this app — the lowest number limit on the settings line, the **Limit** column (the largest prime a chord's whole numbers are built from), and the search's own work limit. The prime limit was also a ranking that was dropped at version 17. A new box called a filter limit needs to say which of those it filters.

### Base commit

`c9ec432` on `main`.

## Decided by the builder

Nothing here came from the user; each is the builder's own reading of the plan, written down so it can be reversed by someone reading only this file.

**The step brings down only a limit the box itself would keep, and leaves anything else exactly where it is.** Decision 6 above says the step "clamps only a number", and gives as its reason that *a migration must not turn a value that should be refused into an acceptable one*. Read strictly as "any number", the step would bring a hand-written limit of 1000 down to 24 and let that project in — which is the very thing the reason forbids, and which contradicts the plan's own criterion that a saved limit the box would not keep still has its project turned down. So the step reaches a limit only when the box would keep it, which is a whole number from 1 to 512; a limit that is missing, is not a number, or falls outside that span is carried through untouched and the reader's own field check turns the project down as before. Both the plan's stated reason and both of its criteria hold under this reading.

**A test that had counted on the old default was widened rather than dropped.** One test asked that the table list exactly as many ratio chords as **Results shown** is set to, using an exactly just triad. At a limit of 24 that chord has only two ratio chords to find, so the count is settled by how few there were rather than by the setting. The test now raises the limit to 64 first, which is what it was silently relying on before, and goes on asking what it always asked.

## Confirmed in the running app

Driven on a dev server built from this branch, with the browser's storage seeded from outside the app so the page could not overwrite it on the way in.

- **A project saved at the old version opens at 24.** A version-23 project holding `"lowestNumberLimit": 512` opens with the box reading 24, and is written straight back at version 24 holding 24. Its `4:5:6` on C4 is still headed by `4:5:6` at 0.00 – 0.00.
- **The box still takes 512, and what is typed into it is kept.** On that project, 512 lists forty chords headed by `446:459:562:842` at −0.26 – 0.23; typing 24 brings it back to three ratio chords headed by `24:25:30:45` at −13.69 – 20.67. Raising the box to 64 and revisiting the page opens at 64, so nothing is brought down on reading.
- **A first visit opens on results.** With storage empty the box reads 24 and the table holds nine rows, headed by the scale row `12(0 4 7 11)` and then `14:18:21:27` at −0.04 – 0.08.
