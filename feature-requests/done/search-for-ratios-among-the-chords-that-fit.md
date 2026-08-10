# Search the chords that fit for the ratios you name

## As it was written

> Allow filter search in the chords that fit box
> This will allow a user to search for ratios that match the integers entered.
> Search will take place over the chord field only.
> Search format will be:
>
> 3:4, 6:5 4:6:7
>
> Space or comma means "or", while the ratios themselves mean that the ratio given must be a subratio of the result.
>
> so the above would be satisfied by
>
> 6:7:8 (matches 3:4)
> 4:5:6:7 (matches 4:6:7)
> 51:52:53:68:69 (matches 3:4)

## Area

The chords-that-fit panel and the chord search it drives.

## Status

Filed 10 August 2026 from the inbox. Planned 10 August 2026 against `ed9d431`. **Nothing was put to the user:** the pipeline is running autonomously, so every open point below was settled by the planner and is written down with what was rejected, so any of it can be reversed by someone reading only this file.

## Confirmed reading

A box in the chords-that-fit panel holds one or more ratios, parted by spaces or commas. While it holds a ratio, a ratio chord is offered only when at least one of the ratios named stands inside it. The box is empty until someone types in it, and an empty box is the search exactly as it runs today.

The filter narrows **what the search looks at**, not what it shows: the results are the best chords **holding** your ratios, not the rows of today's answer that happen to hold them. This is the load-bearing decision and it is settled by measurement below — the difference in the headline case is **40 chords against 0**.

## What "subratio" means, checked against all three of the user's examples

**The rule.** A given ratio is inside a result when some of the result's whole numbers stand in that proportion. Written out:

- Take the result's whole numbers **in rising order** — the order the search holds them in, whatever order the answer is written in.
- Take the given numbers, **sort them upwards**, and divide them by their common factor, so `6:8` and `8:6` are both `3:4`.
- The given ratio is inside the result when there is one number in the result, and a multiplier, that turns every given number into a number the result holds. That is the same as saying: some of the result's numbers, taken in rising order, are in exactly the proportion given.

**Three things the rule settles, and how the examples decide them:**

| Question | Answer | The example that decides it |
| --- | --- | --- |
| Must the given numbers appear literally? | No — a proportion is enough. | `51:52:53:68:69` holds `3:4`, since 51 and 68 are 3 and 4 times 17. |
| Must the result's numbers be next to each other? | No. | `6:7:8` holds `3:4` as 6 and 8, with 7 between them. |
| Must a three-number ratio keep the result's own order? | It keeps the rising order, which is automatic once both sides rise. | `4:5:6:7` holds `4:6:7` as its first, third and fourth numbers, rising. |
| Does the order the ratio is typed in matter? | No — it is sorted upwards first, so `6:5` and `5:6` are one ratio. | Their own text holds `6:5`, which under any order-keeping rule could never match anything the search returns. |

Worked through the reader's own three lines, measured against the built matcher rather than by hand:

| Result | `3:4` | `6:5` | `4:6:7` | Kept by `3:4, 6:5 4:6:7`? |
| --- | --- | --- | --- | --- |
| `6:7:8` | yes (6 and 8) | no | no | yes |
| `4:5:6:7` | no | yes (5 and 6) | yes (4, 6, 7) | yes |
| `51:52:53:68:69` | yes (51 and 68) | no | no | yes |
| `4:5:6` (not theirs) | no | yes (5 and 6) | no | yes |
| `3:5:7` (not theirs) | no | no | no | no |

All three of their lines are kept, each by the ratio they named. `4:5:6:7` is also held by `6:5` under the order-free reading, where they named only `4:6:7`; they were naming a match, not the only match, and nothing in their text says a result may match only once.

A chord is inside itself: `4:6:7` holds `4:6:7`.

## Worked examples, measured

Every figure below was measured on 10 August 2026 by driving the real `findChordRatios` with the filter prototyped into it, on the machine this plan was written on, base note C4.

**1. The headline case — the chord `0, 435, 702, 1137` on C4, tolerance 25, lowest number limit 64, forty results, ranked by deviation, sliding.** With the box empty the table's forty ratio chords are headed by `14:18:21:27`, `64:82:96:123`, `62:80:93:120`, `60:77:90:116`.

| Box | Chords listed | Head of the table | What hiding rows would have given |
| --- | --- | --- | --- |
| empty | 40 (the closest of many) | `14:18:21:27` | — |
| `2:3` | 40 | `14:18:21:27`, `64:82:96:123`, `62:80:93:120` | 31 |
| `5:6` | 40, of 42 that fit | `55:70:84:106`, `55:70:84:107`, `63:80:96:121`, `51:65:78:100` | **0** |
| `6:5` | the same 40 — one ratio, either way up | | 0 |
| `3:4` | none, and all that fit is said | | 0 |
| `4:6:7` | none | | 0 |

`5:6` against **0** is the whole argument for filtering inside the walk: forty chords hold a `5:6` within tolerance, and not one of them is among the forty closest.

`3:4` finding nothing is right rather than a fault: `3:4` is 498 cents, and no two of `0, 435, 702, 1137` stand within reach of that.

**2. A chord that really is `6:7:8` — chord field `0, 267, 498` on C4, lowest number limit 24, tolerance 25.** With the box empty, fifteen ratio chords fit, headed by `6:7:8`.

| Box | Chords listed |
| --- | --- |
| `3:4` | 4 — `6:7:8`, `21:25:28`, `21:24:28`, `15:18:20` |
| `6:5 4:6:7` | 2 — `15:18:20`, `20:24:27` |
| `3:4, 6:5 4:6:7` (their own text) | 5 — the union of the two, in the ranking's order |
| `4:6:7` | none |

Space and comma read alike, and the ratios read as **or**.

**3. A plain triad `0, 400, 700` on C4, lowest number limit 24.** Empty box: nineteen chords, headed by `4:5:6`.

| Box | Chords listed |
| --- | --- |
| `4:5:6` | 1 — `4:5:6` |
| `5:6` or `6:5` | 1 — `4:5:6` |
| `2:3` | 6 — `4:5:6`, `22:28:33`, `18:23:27`, `14:18:21`, `24:31:36`, `22:27:33` |
| `7:9` | 2 — `14:18:21`, `21:27:32` |
| `3:4` | none |

**4. A chord field holding one note.** Its only answer is the whole number `1`, and a ratio needs two numbers, so every ratio search on a one-note chord lists no ratio chord at all. Confirmed for `3:4` and for `1:2`.

**5. Text that names no ratio.** `4` alone is a step of the scale and not a ratio; so are `x`, `3:`, `0:4` and `4:4`. The box keeps the text, nothing is filtered on, and the caption says which piece was not read.

## Looked at, not merely shown

The sibling request `a-box-for-the-filter-limit` established that a filter over this search must narrow what the search looks at, since the results kept are the closest ones. **The same holds here, and harder, measured rather than assumed:**

- **Looked at:** the headline chord with the box at `5:6` gives **40** chords, of the 42 that fit.
- **Shown:** running today's search and hiding the rows that do not hold `5:6` gives **0**.

Its case was 23 against 3; this one is 40 against 0, because holding a named ratio is a much rarer property of a chord than being under a prime limit. Hiding rows would also make **Results shown** mean nothing, and would make the caption's count wrong.

**Where the test is applied, and why it cannot prune a branch.** A prime-limit test can be made as each whole number is chosen, so it removes branches. A subratio test cannot: half a chord holding no `3:4` yet may hold one once its remaining notes are placed, so no partial chord can be turned away. The test is therefore made where a finished chord is offered — after the tolerance, the ranking bound, and the shared-factor test, and before the chord is fitted and read. What it narrows is what the walk **holds**, which is what the walk narrows itself towards, and that is what gives the results above.

**The seeding pass is filtered too, and it must be.** The opening window comes from one rounded chord per starting number; if those seeds are not filtered, the window is narrowed to a chord the reader is not asking for and real answers are pruned. With the seeds filtered, the filtered search was checked against an exhaustive unfiltered search filtered afterwards, over eight cases spanning sliding and anchored, all three rankings and four chords: **the same chords in the same order every time.** The filter loses nothing.

## What the filter costs, measured

**An empty box costs nothing.** It is today's search on today's code path: no ratios are read and no chord is tested. Measured against the unpatched search, the counts and the chords agree exactly — 354 whole numbers tried for the headline chord, 94,779 for twenty notes a semitone apart at the widest settings held on the top note, 916,311 for the sixteen-note cycle case. Same chords, same order, in all five cases checked.

**A tab as it opens costs nothing worth naming.** Lowest number limit 24, tolerance 25, forty results, ranked by deviation: over fifteen different ratio searches, three to eight notes, the dearest search tried exactly as many whole numbers as the empty box (55, 66, 91, 126 respectively) and took at most 0.5 ms.

**At the widest settings the fields allow, a ratio search widens a deviation-ranked walk far more than a limit filter does, and reaches the work limit.** Twenty notes a semitone apart, lowest number limit 512, tolerance 100, two hundred results:

| Search | Whole numbers tried, deviation, held on top | Deviation, sliding |
| --- | --- | --- |
| empty box | 94,779 | 10,077 |
| `3:4` | 139,334 | — |
| `4:5:6` | 2,000,001 (work limit) | 2,000,001 (work limit) |
| `4:6:7` | 2,000,001 (work limit) | 2,000,001 (work limit) |
| `51:52:53:68:69` | 2,000,001, nothing found | 2,000,001, nothing found |

Sweeping twenty different ratio searches over four note counts, three rankings, sliding and held, at the widest settings — 360 searches — **175 of them reach the work limit**, and the dearest is **1.34 seconds**: twenty notes sliding, ranked by deviation, searching for `5:6` (1296, 1333, 1342 ms over three runs). Next are `9:10` at 1.33 s and `8:9` at 0.93 s. Every one of those is at the work limit, so the work limit is what holds the time down; the app's existing backstop already says when a search stopped there.

**The rankings react the other way from the limit filter.** A cycle ranking already reaches the work limit with the box empty; a ratio search neither helps nor hurts it much. A complexity ranking mostly stays under the limit with a ratio search set (1,165,715 tried at `4:5:6` against 1,165,671 empty). So under a ratio search the advice "rank by deviation" is measured to be wrong, and the caption's work-limit sentence is rewritten accordingly.

**The subratio test itself is cheap and is not where the time goes.** Over 200,000 six-note chords: 0.031 microseconds each for one ratio, 0.076 for five, 0.295 for twenty, 0.666 for fifty. Two matchers were written and measured — one building a set of the chord's numbers per test, one halving the span of the chord's rising numbers with no allocation — and the halving one is 25–30% faster on the whole search (1,349 ms against 1,019 ms on the dearest case) and agrees with the other on 200,000 chords. **The builder writes the halving one.** What costs the time is the shape of the walk: with few chords matching, the window never narrows, so branches run to full depth.

## What was decided without asking, and what was rejected

**1. The order the ratio is typed in does not matter.** `6:5` and `5:6` are one ratio, sorted upwards before anything is compared. Rejected: keeping the typed order, under which the reader's own `6:5` could match nothing the search ever returns, since every result is held in rising order — their example text would have contained a dead term. The weak evidence the other way is recorded above: they named `4:6:7` alone for `4:5:6:7`, which also holds `6:5`. The app is already order-blind here in spirit: GRAMMAR.md says a chord of whole numbers need not ascend, and the search itself writes an anchored answer as `6:4:5`.

**2. The result's numbers are read in rising order,** not in the order the answer is written. So `6:4:5@700@C4` and `4:5:6` are searched identically, which is what keeps naming an anchor note from silently changing what a ratio search finds.

**3. The filter is applied inside the walk, at the point a finished chord is offered.** Measured above: 40 against 0. Rejected: filtering the rows of the finished table.

**4. The box has a reading of its own, not the app's chord reader.** It takes whole numbers parted by colons, ratios parted by spaces or commas, and nothing else — no offsets, no `@`, no note names, no brackets. Rejected: handing each piece to `readChordExpression`, which would accept `4+10:6@C4` and leave this feature owing an answer about what an offset or a base note means to a proportion, when the answer is that they mean nothing here. This keeps GRAMMAR.md's own reading untouched, and GRAMMAR.md gains one sentence saying this box is not read by it.

**5. A ratio is two or more whole numbers, each from 1 to 1,000,000, all different.** So `4` alone is not a ratio — which is exactly the grammar's own new rule that a whole number carrying no colon is a step — and neither are `0:4`, `4:4`, `2.5:3` or `x`. The ceiling of 1,000,000 is the widest table the search will build, so no ratio can name a number no chord could ever hold. Rejected: accepting `4:4` as a unison, which no ratio chord can hold, so it would be text that quietly matches nothing.

**6. Text that names no ratio filters on nothing, and the caption says why.** The box keeps what was typed, as the chord field does, and the piece that was not read is named. Rejected: putting back the previous text (a text field that rewrites what was typed is not what the chord field does, and the reader would lose their work); showing an empty table (it punishes a typing mistake by taking away answers that have nothing to do with it).

**7. One unreadable piece turns down the whole box, rather than searching on the readable half.** `3:4, x` filters on nothing and says `x` is not a ratio. Rejected: searching for `3:4` and ignoring `x`, which silently drops half of what was asked for.

**8. The box is called `Holds ratios`, stands on the search settings line after `Limit at most` and before `Anchor note`, and draws the placeholder `any` while it is empty.** It names what an answer must do. Rejected: `Ratio search` (names the control rather than what it asks of an answer); `Contains` (says nothing about what); putting it after the dropdown, which would make the sibling request's rewrite of the anchor-note criterion — "a dropdown at the end of the search settings" — false the day this lands, for nothing. It belongs on that line under the rule an earlier planner set: the line holds what changes **which chords are found**, and this changes which chords are found.

**9. The setting belongs to the tab,** beside the lowest number limit, the tolerance, the divisions, the highest limit and the anchor note, and a new tab carries it from the tab it was opened from. Rejected: a page setting, which would drag every tab's results with it.

**10. Every project saved before this opens with an empty box,** so nothing anyone has saved changes on the day it lands.

**11. The rows at the head of the table that are not ratio chords are never filtered** — the chords played on the tab's scale, and the two nearest-grid rows `checkboxes-for-the-nearest-semitone-and-quarter-tone-chords` adds. They are built from no whole numbers and hold no ratio to test, so a filter over them would be filtering on a blank. They keep their place under every ratio search, as they already do under every ranking.

**12. A pinned chord is not let go by the filter.** A pinned chord holding none of the named ratios stays on the plot, on its colour, sounding the same frequencies — the same rule the lowest number limit and the anchor note already follow.

**13. The caption under the table carries every word about the ratio search, and the empty-table message in the page is left alone.** The table is never actually empty — a readable chord always lists at least one chord on its scale — so the empty-table branch is unreachable, as `pin-chord-on-a-note` recorded. The caption is the line that is always read, holds one line's height whatever it says, and its subject is exactly what the table lists.

**14. While a ratio search is set, the work-limit sentence asks first for the ratio search to be cleared, and stops asking for a deviation ranking.** Measured: clearing the box is by far the largest saving (2,000,001 down to 10,077 whole numbers on the twenty-note case), and a deviation ranking is the **dearest** ranking under a ratio search, not the cheapest. This is deliberately the opposite of the sibling request's decision 9 about the limit filter, because the measurement is the opposite.

**15. The one-second promise is rewritten rather than defended by a second work limit.** The dearest ratio search measured is 1.34 s at the widest settings and the most results, where the promise today says under a second. Rejected: a tighter work limit while a ratio search is set — it would cut off exactly the searches that need the most looking, to save four tenths of a second that the caption already announces, and it would give the same chord at the same settings two different answers for reasons no reader could see.

**16. The format step is keyed at build time.** The format stands at 26; `a-box-for-the-filter-limit` takes 26 → 27 and two more queued requests may take steps. The builder reads FORMAT.md and takes the next free number.

## The plan

### What the app does once this lands

On the search settings line, after **Limit at most** and before **Anchor note**, stands a box reading **Holds ratios**, empty and showing `any`. Type `3:4, 6:5 4:6:7` into it and press Enter, and the table lists only ratio chords holding at least one of those three — the search looking for the best chords that hold them rather than hiding rows from the answer it already had, so `5:6` on the example chord lists forty chords where hiding rows would have listed none. Space and comma read alike and the ratios read as **or**. A ratio is inside a chord when some of the chord's whole numbers stand in that proportion, wherever they sit and in whatever order the ratio was typed: `6:7:8` holds `3:4`, `51:52:53:68:69` holds `3:4`, `4:5:6:7` holds `4:6:7`. The chords played on the scale, and the nearest-grid rows, keep their place at the head of the table however tight the search is, and chords already pinned stay drawn and stay sounding. Type something that is no ratio and the box keeps it, nothing is filtered on, and the line under the table names the piece it could not read. Empty the box and the old table comes back. The setting belongs to the tab, is carried into a new tab, and is saved with the project; every project saved before this opens with the box empty.

### Files that change

- `src/lib/ratioSearch.ts` — **new.** Two things: reading the box's text into ratios, each sorted upwards and divided by its common factor, or naming the first piece that is no ratio; and whether a chord's rising whole numbers hold any of them, by halving the span of the chord's own numbers with nothing allocated per test. No ARCHITECTURE.md change: the twelve files it lists are the vocabulary the app speaks in, and neither `findChordRatios.ts` nor `scaleFit.ts` is among them.
- `src/lib/findChordRatios.ts` — `SearchOptions` gains `heldRatios: number[][] | null`. Where it holds ratios, two places pass a chord over that holds none of them: the pass that seeds the window, and the point a finished chord is offered — after the tolerance, the ranking bound and the shared-factor test, so the cheapest tests still run first and no chord is fitted before it is known to be wanted. Where it is null, nothing is read and nothing is tested, so the walk is the walk that runs today. No branch is pruned on it: a partial chord says nothing about whether the finished chord will hold a ratio.
- `src/store/rememberedState.ts` — `ChordTab` gains `ratioSearchText: string`, `FieldName` gains `'ratioSearch'`, and the actions gain `setRatioSearchText`.
- `src/store/fieldEntry.ts` — a `ratioSearch` entry with no `readTyped`, so everything typed is kept and the reader is told what is wrong with it rather than having it taken away, exactly as the chord field works.
- `src/store/reducer.ts` — the new field in the tab defaults, at the empty string, and the change that keeps it.
- `src/store/history.ts` — the new field joins the fields whose half-typed text folds into the draft.
- `src/store/projectFile.ts` — `FORMAT_VERSION` steps to the next free number; `writeProject` writes `search.holdsRatios`; the reader turns a project down unless that key is a string; `MIGRATIONS` gains a step writing `holdsRatios: ""` into every tab's `search`.
- `src/hooks/useChordsThatFit.ts` — the tab's text is read into ratios in a memo of its own, the ratios join the search's memo, and both the ratios and the fault are handed on for the caption.
- `src/components/SearchSettings.tsx` — the box, between the highest limit and the anchor note.
- `src/components/ResultsCaption.tsx` — what the caption says while a ratio search is set, and while its text names no ratio.
- `README.md` — a **Holds ratios** bullet in the control list, saying what a subratio is with the three examples.
- `FORMAT.md` — the new version's sentence, the new key in the `search` bullet, and `"holdsRatios": ""` in the example document.
- `GRAMMAR.md` — one sentence saying the ratio search box is not read by this grammar: it takes whole numbers parted by colons, ratios parted by spaces or commas, and nothing else.
- `ACCEPTANCE.md` — as below.

No change to `ARCHITECTURE.md`.

### What the caption says

- Chords found, the list full: `the 40 closest ratio chords holding your ratios.`
- Chords found, the walk finished: `5 ratio chords holding your ratios, all that fit.`
- Nothing found: `no ratio chord that fits holds your ratios.`
- The text names no ratio, added to whatever else the caption says: `"4" is not a ratio — a ratio is whole numbers parted by colons — so nothing was filtered on.`
- Stopped at the work limit while a ratio search is set: `The search stopped at its work limit, so the chords shown may not be the best that fit. Clear the ratio search, or lower the lowest number limit or the tolerance.`

### Acceptance criteria

Added, under **Finding ratio chords**, after the criteria about the lowest number limit:

> - A box on the search settings line holds ratios, parted by spaces or commas, and only a ratio chord holding at least one of them is offered: on a C4 tab the chord `0, 267, 498` within 25 cents from a lowest whole number up to 24 answers with fifteen ratio chords, and with `3:4, 6:5 4:6:7` in the box it answers with five — `6:7:8`, `21:25:28`, `21:24:28`, `15:18:20` and `20:24:27`. **[test]** **[browser]**
> - A ratio is inside a chord when some of the chord's whole numbers stand in that proportion, wherever in the chord they sit: `6:7:8` holds `3:4`, `4:5:6:7` holds `4:6:7`, and `51:52:53:68:69` holds `3:4`. A chord holds itself. **[test]**
> - A ratio is read the same way up whichever way it is typed, and whatever it is written over: `6:5` and `5:6` are one ratio, `6:8` and `3:4` are one ratio, and a chord written anchor-note-first is searched by its whole numbers in rising order, so `6:4:5` and `4:5:6` answer alike. **[test]**
> - The search looks for the best chords holding your ratios rather than hiding the rows that do not: the chord `0, 435, 702, 1137` on C4 within 25 cents from a lowest whole number up to 64 answers with forty chords holding `5:6`, where hiding rows from the unfiltered answer would have listed none. **[test]**
> - The box left empty turns no chord away, and the search runs exactly as it does with no such setting, chord for chord. **[test]**
> - A ratio nothing holds lists no ratio chord and says so: `3:4` on the chord `0, 435, 702, 1137` at those settings finds nothing, no two of its notes standing near a fourth apart. **[test]** **[browser]**
> - A ratio needs two or more whole numbers parted by colons, each from 1 to 1,000,000 and all different, so `4`, `0:4`, `4:4` and `x` name no ratio. Text naming no ratio is kept in the box, nothing is filtered on, and the line under the table names the piece that was not read. One unread piece turns down the whole box. **[test]** **[browser]**
> - A chord field holding one note is answered by the whole number `1`, which holds no ratio, so any ratio search on it lists no ratio chord. **[test]**
> - The chords played on the scale keep their place at the head of the table under every ratio search, being built from no whole numbers. **[test]**
> - The box belongs to the tab, beside the lowest number limit and the tolerance, and a new tab carries the box of the tab it was opened from. **[test]**
> - A chord already pinned stays on the plot, on its colour and sounding the same frequencies, when a ratio search it does not hold is set. **[test]** **[browser]**
> - A ratio search that reaches the work limit asks first for the ratio search to be cleared, that being the largest saving there is, and does not ask for a deviation ranking, which is the dearest ranking under a ratio search rather than the cheapest. **[test]**

Added, under **Everything on the page comes back on the next visit**:

> - A project written before ratios could be searched for opens with every tab's box empty, so it finds exactly what it always found. **[test]**
> - A saved ratio search that is not a run of text has its project turned down. **[test]**

Rewritten. Present wording, under **Finding ratio chords**:

> - Ranked by deviation the search walks narrowly: at every setting the fields allow and up to twenty notes, held on a note of your chord or sliding, it tries thousands of whole numbers rather than millions — under forty thousand for forty results and under a hundred and fifty thousand for two hundred — against a work limit of two million. **[test]**

New wording:

> - Ranked by deviation with nothing filtered on, the search walks narrowly: at every setting the fields allow and up to twenty notes, held on a note of your chord or sliding, it tries thousands of whole numbers rather than millions — under forty thousand for forty results and under a hundred and fifty thousand for two hundred — against a work limit of two million. **[test]**
> - A ratio search widens the walk rather than narrowing it, the chords that pass being further from your notes and the walk narrowing on the worst result it holds, and at the widest settings it reaches the work limit: twenty notes a semitone apart at a lowest number limit of 512, a tolerance of 100 and two hundred results tries 10,077 whole numbers sliding with the box empty and 2,000,001 searching for `4:5:6`. Reaching the work limit is said rather than hidden, and the chords listed are still chords that hold your ratios. **[test]**
> - A ratio search costs nothing at the settings a tab opens at: at a lowest number limit of 24, a tolerance of 25 and forty results, from three notes to eight, a search for any of fifteen different ratios tries exactly as many whole numbers as the empty box. **[test]**

Present wording:

> - Entering a chord never leaves the page hanging, whatever is typed into the field: at the widest settings the fields allow and up to twenty notes, held on a note of your chord or sliding, the page's longest busy stretch stays under half a second under any ranking, and under a tenth of a second ranked by deviation. Asking for the most results the Settings window allows costs about half as much again, staying under a second under any ranking and under a quarter of a second ranked by deviation. A chord too wide to search is declined rather than attempted, so it costs nothing — 21 ms for `-21000, 14000`, which used to blank the page — and the widest chord that is searched, every note of it within hearing, stays under a second at the widest settings and the most results: 954 ms ranked by complexity, 71 ms ranked by deviation. **[browser]**

New wording: the same criterion with "under a second under any ranking and under a quarter of a second ranked by deviation" left as it stands for a search with nothing filtered on, and one criterion added after it:

> - A ratio search costs time rather than saving it, and the work limit is what holds it: at the widest settings the fields allow, twenty notes and the most results the Settings window allows, the longest busy stretch stays under a second and a half over every ratio searched for, the worst measured being 1.34 seconds searching for `5:6` sliding, ranked by deviation, against three hundredths of a second with the box empty. **[browser]**

Present wording, under **A field keeps what is typed only once the reader has finished with it**:

> - Every field standing for part of the work — the chord, the pitch it is written against, the beats, and the three search settings — hands its half-typed text to the page, so Ctrl+Z reaches it. …

New wording: the same sentence with "the four search settings" — which `a-box-for-the-filter-limit` is making it say — becoming "the five search settings", the rest untouched.

### Tests

Following CONTRIBUTING, each beside the code it covers:

- `src/lib/ratioSearch.test.ts` — reading: `3:4, 6:5 4:6:7` reads as three ratios; space and comma read alike and runs of them are one parting; `6:8` reads as `3:4`; `6:5` reads as `5:6`; `4`, `x`, `3:`, `0:4`, `4:4`, `2.5:3` and `1000001:2` each name no ratio and the piece is named back; one unread piece turns down the whole text; an empty box and a box of spaces alone read as no ratio search at all. Holding: the three examples from the request, each against each of the three ratios, with the whole table above pinned; a chord holds itself; a ratio longer than the chord is held by nothing.
- `src/lib/findChordRatios.test.ts` — every chord returned holds one of the ratios asked for; no ratios asked for returns exactly what the search returns with no such option, chord for chord, over a sliding case, an anchored case and all three rankings; the filtered search returns the same chords in the same order as an exhaustive unfiltered search filtered afterwards, which is what guards the seeding pass; the forty chords of the `5:6` worked example against the none that hiding rows would leave; the five chords of the reader's own text on `0, 267, 498`; a one-note chord lists no ratio chord under any ratio search; the walk-count claims in the criteria above, at the settings they name. No clock is watched anywhere, as the suite requires.
- `src/store/reducer.test.ts` — a fresh page opens with the box empty; setting it and clearing it again are each a change; a new tab carries the box of the tab it came from.
- `src/store/projectFile.test.ts` — a project of the version before this opens with every tab's box empty; one holding `3:4` opens holding `3:4`; one holding a number, null or a list is turned down; the new version joins the walk-forward test.
- `src/store/history.test.ts` — half-typed text in the box folds into the draft and Ctrl+Z reaches it, as the other search fields do.
- `src/components/SearchSettings.test.tsx` — the box draws the tab's text and draws empty with the placeholder `any` while there is none; typing `3:4, 6:5` and leaving keeps that text; emptying it and leaving keeps no ratio search; `4` is kept as typed rather than put back.
- `src/components/ResultsCaption.test.tsx` — the caption's four ratio-search wordings, and the work-limit sentence with and without a ratio search set.

### Criteria needing the running app

With the dev server up, and **every field set by the person measuring before anything is read** — storage cleared, base note, chord, tolerance, lowest number limit and the box all typed in, since the browser is shared:

- **The box, and the line it sits on.** The search settings line holds six controls, the new one between **Limit at most** and **Anchor note**, empty on a fresh tab with the placeholder `any`. Measured with both new controls stood into the line as they will be drawn: the line goes from 483.2 px to **788.6 px** in **1002.9 px** of room, stays one row, holds its height at 62.6 px, and the page stays 1718 px — at a 1633 px window. Re-measure after both sibling requests have landed, and at a narrow window, where the line is expected to wrap inside the panel rather than spill.
- **The filter changes the table.** On a C4 tab holding `0, 267, 498`, tolerance 25, lowest number limit 24: fifteen ratio chords with the box empty; type `3:4, 6:5 4:6:7` and five are listed — `6:7:8`, `21:25:28`, `21:24:28`, `15:18:20`, `20:24:27`; empty the box and the fifteen come back.
- **Nothing holds it.** On a C4 tab holding `0, 435, 702, 1137`, tolerance 25, lowest number limit 64, type `3:4`: no ratio chord is listed, the chord on the scale still is, and the caption says no ratio chord that fits holds your ratios.
- **Text that is no ratio.** Type `3:4, x`: the box keeps `3:4, x`, the table lists what it listed with the box empty, and the caption names `x`.
- **A pin is not let go.** Pin a chord, then set a ratio search it does not hold: the chord stays on the plot, keeps its colour, and sounds the same frequencies read off the live audio graph.
- **How long it takes.** Twenty notes a semitone apart, lowest number limit 512, tolerance 100, two hundred results, ranked by deviation, sliding: sweep the box over `1:2`, `2:3`, `3:4`, `4:5`, `5:6`, `6:7`, `8:9`, `9:10`, `11:13`, `4:5:6`, `4:6:7`, `10:12:15` and `51:52:53:68:69`, and record the longest busy stretch. The planner measured 1.34 s at `5:6`; the builder re-measures on its own machine and writes what it finds into the criterion rather than carrying this number over.
- **The project comes back.** Set the box, reload, read it back; clear it, reload, confirm it comes back empty.

### Where this meets the other live requests

- **`a-box-for-the-filter-limit`** — the closest meeting point. It adds **Limit at most** to the same line and takes format 26 → 27; this adds **Holds ratios** to that line after it and takes the next free step. It should land first: this plan places its box against a line that already holds five controls and re-measured the line with both new controls in place. Its rewrite of the anchor-note criterion — "a dropdown at the end of the search settings" — stays true, because this box goes before the dropdown. Both plans rewrite the same two search-cost criteria under **Finding ratio chords**; whichever lands second re-reads that section and keeps both rewrites, which do not contradict: its limit filter widens a deviation walk to about a million whole numbers, this one to the work limit. **One thing to tell its builder:** its file's decision 8 puts the filter's name into the sentence saying why the table lists nothing, and that sentence is unreachable — a readable chord always lists at least one chord on its scale, so the table is never empty. This plan puts every word about its own filter into the caption instead.
- **`checkboxes-for-the-nearest-semitone-and-quarter-tone-chords`** — puts two checkboxes at the right of the panel's heading and two rows above the ratio chords. No control of it stands on the search settings line, so the line measurement above holds whichever way round they land. Its two rows are not ratio chords and are never filtered by this box, which this plan states as a criterion. It carries a format step and a new per-tab setting of its own; same rule on the step number.
- **The order the three should land:** `a-box-for-the-filter-limit`, then `checkboxes-for-the-nearest-semitone-and-quarter-tone-chords`, then this one. This is the only one of the three whose plan depends on where the other two leave the panel, and it is the only one that must state what happens to rows it does not filter.
- **The crash guard**, merged as 31e0ced, bounds a note between 0.001 Hz and 1,000,000 Hz and declines a chord asking for more than a million whole numbers. This plan adds no arithmetic on frequencies and changes only which finished chords are kept, so a declined chord is still declined and still says so, with the ratio search making no difference to it.
- **The grammar's new rule** — a chord of whole numbers needs a colon, and a lone whole number is a step — is carried into this box's own reading: `3:4` is a ratio and `4` is not. The box does not use the app's chord reader, and GRAMMAR.md gains one sentence saying so.

### Base commit

`ed9d431` on `main`.

## Built

Built 10 August 2026 on `bd805d2`, two builds after the plan's base `ed9d431`. Format stepped 28 → 29. What the builder decided, absorbed and re-measured, in its own words:

**Drift absorbed.** `4077de8` put **Limit at most** between Tolerance and Anchor note, so the ratios box went after it, exactly where the plan placed it. `bd805d2` put two checkboxes at the right of the panel's heading, took the nearest-names column away, and left the divisions box empty by default; none of that touches the search settings line, and the plan's decision 11 — that the two nearest-grid rows are never filtered — is now a criterion confirmed both in a test and in the running app. Both siblings' rewrites of the two search-cost criteria were kept and each gained the words "and no ratio search", since both now describe a walk with nothing filtered on.

**Where the words go, decided afresh.** The plan's decision 13 rested on the empty-table branch being unreachable, and `bd805d2` made it reachable again. So the caption still carries the counts and everything about the ratios — `the 40 closest ratio chords holding your ratios`, `5 ratio chords holding your ratios, all that fit`, `no ratio chord that fits holds your ratios`, the unread piece, and the work-limit sentence — and the table window's own message gains the ratios where it is reached, since with a ratio search set it would otherwise ask the reader to raise the tolerance when chords do fit and the box is what turned them away. Confirmed live on `0, 33, 67` with the divisions box empty, both checkboxes unticked and `3:4` in the box: *No ratio chord within 25 cents from a lowest whole number up to 24 holds your ratios. Empty the ratios box, or raise the tolerance or the lowest number limit.*

**The equivalence check was re-run, and it bites.** Eight new cases spanning sliding and anchored, four chords and one to five ratios, each under all three rankings: the filtered search returned exactly the chords an exhaustive unfiltered search filtered afterwards returned, in the same order, every time. Taking the filter off the seeding pass alone makes one of those cases fail, which is the plan's claim about seeding, proved rather than repeated.

**Re-measured, and the plan's own figures held.** Every count the plan measured came back identical on this machine: the headline chord at `5:6` lists 40 where hiding rows gives **0**; `0, 267, 498` gives 15 with the box empty and 5 under the reader's own text; the plain triad gives 19, 1, 6 and 2; a search at a tab's opening settings tries exactly as many whole numbers as the empty box (55, 66, 78, 91, 126); the widest settings give 10,077 sliding with the box empty, 17,440 at `3:4` and the work limit at `4:5:6` and `4:6:7`.

**The cost claim was corrected.** The plan's 1.34 s was the search alone. The page's longest busy stretch, driven in the running app at the widest settings — twenty notes a semitone apart, lowest number limit 512, tolerance 100, two hundred results, ranked by deviation, left free to slide, every field typed in on a cleared page — runs to **2.81 s** at `5:6` and 2.80 s at `9:10`, against **about half a second** with the box empty, over thirteen ratios swept three runs each. So the criterion says about 2.8 seconds, not 1.34, and the app's one-second promise is rewritten for a ratio search rather than defended, as the plan decided.
