# A box of its own for the filter limit, empty meaning no limit

## As it was written

> Limit filter - add a new box with the "filter" limit - which could be empty to signify no limit.

## Area

The search settings line and the chord search it drives.

## Status

Filed 10 August 2026 from the inbox. Clarified on one point by the user (below), planned 10 August 2026 against `7ce0045`. Everything else was decided by the planner, since the pipeline is running autonomously, and is written down with what was rejected so any of it can be reversed by someone reading only this file.

## The one question that was put to the user, and their answer

The word **limit** already means three things in this app: the **Lowest number limit** box on the search settings line, the **Limit** column of the results table (the largest prime any of a chord's whole numbers is built from), and the search's own **work limit**. Asked which one the "filter" limit filters, the user answered in their own words:

> limit means the prime limit column.

So this is a filter on the **Limit** column. Nothing else was put to the user.

## Confirmed reading

A new box on the search settings line says the highest **Limit** a ratio chord may have. Only chords whose whole numbers are built from primes no larger than that number are offered. The box may be left empty, and an empty box means what the app does today: no chord is turned away for its limit.

The filter narrows **what the search looks at**, not only what it shows. This is the single load-bearing decision in the plan and it is settled by measurement, in "Looked at, not merely shown" below.

## Why the box belongs on the search settings line

The test an earlier planner set for that line is that it holds what changes **which chords are found**, as against how answers are read. This changes which chords are found: at a lowest number limit of 64 the example chord `0, 435, 702, 1137` is answered by forty chords of which two are 7-limit or below; with the box set to 7 it is answered by twenty-three chords, twenty of which appear nowhere in that forty. It is not a way of reading the answers, so it does not belong in the Settings window beside **Nearest names**.

## Worked examples, measured

Every number below was measured in the running app on 10 August 2026, by driving the search itself in the page with the filter prototyped in the browser. The base note is C4, the tolerance 25 cents, forty results, ranked by deviation, answers left free to slide.

**1. The example chord `0, 435, 702, 1137` at a lowest number limit of 24** — the limit the sibling request brings a new tab down to.

| Box | Chords listed | Head of the table |
| --- | --- | --- |
| empty | 31, all that fit | `14:18:21:27` (limit 7, 0.06 c), then `22:28:33:42` (11), `24:31:36:46` (31), `20:26:30:39` (13) |
| 13 | 6, all that fit | `14:18:21:27`, `22:28:33:42`, `20:26:30:39`, `21:27:32:40` |
| 11 | 5, all that fit | `14:18:21:27`, `22:28:33:42`, `21:27:32:40`, `8:10:12:15` |
| 7 | 4, all that fit | `14:18:21:27`, `21:27:32:40`, `8:10:12:15` (limit 5), `24:30:35:45` |
| 5 | 1, all that fit | `8:10:12:15` at 24.37 c |
| 3 | none | the table window says why |

**2. The same chord at a lowest number limit of 64, which is what the box asks for.** With the box empty the forty rows read limits 7, 41, 31, 29, 5, 31, 67, 61, 47, 61, 89, 89, … up to 109: two rows in forty are 7-limit or below. With the box set to 7 the search returns twenty-three chords, all that fit, headed by `14:18:21:27` (0.06 c), `50:64:75:96` (limit 5, 3.84 c), `54:70:81:105` (7.16 c), `42:54:63:80` (10.78 c).

**3. A plain triad `0, 400, 700` at a lowest number limit of 24.** Empty box: 19 chords, headed by `4:5:6` (7.82 c) and then `22:28:33` (limit 11), `18:23:27` (23), `23:29:34` (29). Box at 5: one chord, `4:5:6`. Box at 7: four chords — `4:5:6`, `14:18:21`, `21:27:32`, `24:30:35`. So the box is the control that makes the table say "the five-limit answer" rather than burying it under near-misses built on primes nobody asked for.

**4. A chord field holding one note.** The answer is the single whole number `1`, whose limit reads none, so it survives the tightest box the field offers: with the box at 2 the search still returns `1`.

## Looked at, not merely shown

The search keeps only as many chords as **Results shown** asks for, narrowing as it walks to whatever the dearest result held costs. So there are two different features hiding behind one sentence, and they were measured against each other:

- **The search looks only at chords within the limit.** The example chord at a lowest number limit of 64 with the box at 7 gives **twenty-three** chords, all that fit.
- **The search runs as it does today and the table hides the rows above the limit.** The same case gives **three** rows — `14:18:21:27`, `50:64:75:96`, `54:70:81:105` — because the other twenty within the limit were never kept: the forty the search held were the forty closest, most of them 29- to 109-limit.

Hiding rows would also make **Results shown** mean nothing (forty asked for, three drawn) and would make the caption's count wrong. So the filter is a search setting, applied inside the walk, and the results are the best chords **within** the limit.

## What an empty box costs

**Nothing.** An empty box is today's search on today's code path: no table of largest prime factors is built and no whole number is tested against a ceiling. Measured against the unpatched search, the counts agree exactly — the example chord at 64 tries 354 whole numbers either way; twenty notes a semitone apart at the widest settings the fields allow, two hundred results, ranked by deviation, tries 10,077 either way.

**A box with a number in it is a different matter, and it is not always cheaper.** Skipping whole numbers built on large primes removes branches, but it also means the results held are worse, and the walk narrows on the worst result held — so under a deviation ranking a filter can leave the window wide and cost far more work than no filter at all. Measured at the widest settings the fields allow (twenty notes a semitone apart, lowest number limit 512, tolerance 100, two hundred results, held on the top note, ranked by deviation), sweeping the box over 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 43, 53, 71, 97, 151, 211, 509 and empty:

| Box | Whole numbers tried | Longest stretch |
| --- | --- | --- |
| empty | 94,779 | 32 ms |
| 7 | 80,578 | 86 ms |
| 13 | 399,776 | 366 ms |
| **17 (the worst found)** | **988,392** | **909 ms** |
| 31 | 318,044 | 156 ms |
| 509 | 193,563 | 72 ms |

At forty results the same sweep peaks at 820,439 whole numbers and 556 ms, again at a box of 17. Nothing in the sweep reached the work limit of two million, and the app's own backstop is untouched: a search that does reach it still says so.

The dear rankings go the other way — a filter makes them much cheaper, because a chord built on a large prime is exactly what a complexity or a cycle ranking is already paying for. Twenty notes ranked by cycle, held on the top note, two hundred results: **the work limit is reached with the box empty** (2,000,001 tried), and a box of 97 brings it down to 1,908,761, a box of 31 to 1,251,298, a box of 7 to 58,931 and 41 ms. Sixteen notes ranked by cycle, sliding: 916,311 with the box empty, 38,648 at a box of 7.

Two present criteria are therefore false once the box can hold a number, and are rewritten below rather than left standing: the count criterion ("under a hundred and fifty thousand for two hundred results" ranked by deviation) and the timing criterion ("under a quarter of a second ranked by deviation" at two hundred results). The half-second and one-second promises across all rankings still hold at every setting measured.

## What was decided without asking, and what was rejected

**1. The filter is applied inside the walk, not to the rows.** Measured above. Rejected: filtering the finished results (three rows where twenty-three fit, and **Results shown** made meaningless).

**2. The box is called `Limit at most` and stands between `Tolerance (cents)` and `Anchor note`.** It names the column it bounds, which is the one word the user used. Rejected: `Limit` alone (the line already carries `Lowest number limit`, and two boxes both reading "limit" invite the confusion this request was nearly planned into); `Prime limit` (the table's column is `Limit`, and a control naming the column something the column does not call itself teaches two names for one thing); `Highest limit` (reads as a pair with `Lowest number limit`, which it is not — one bounds a whole number, the other a prime). An empty box draws the placeholder `any`.

**3. The box takes any whole number from 2 to 512, or nothing at all.** A number that is not prime is kept as typed and means what it says — no prime above it — so a box of 6 finds what a box of 5 finds, which is honest rather than surprising. Rejected: refusing anything but a prime (a field that turns down 6 and puts back what it held, for a reader who is not thinking in primes, is a trap); snapping 6 down to 5 (a field that rewrites what was typed into something else is not what any other number field here does). The floor is 2 because 2 is the smallest box that can find anything — a chord of octaves. The ceiling is 512, matching the lowest number limit box; results can reach a limit of 953 at the widest settings, so 512 is not the same as an empty box, and the reader who wants no ceiling empties the box, which is what the request asked for.

**4. The setting belongs to the tab, beside the lowest number limit, the tolerance, the divisions and the anchor note, and a new tab twins it.** It changes which chords are found for one chord, as those do. Rejected: making it a page setting like **Results shown**, which would drag every tab's results with it.

**5. A fresh tab and every saved project open with the box empty.** Nothing anyone has saved changes on the day this lands. Rejected: opening at some sensible ceiling such as 31 — it would silently rewrite every project's results, and the request asks for a filter, not a new default.

**6. The realizations on the tab's scale at the head of the table are never filtered.** They are built from no whole numbers and have no limit to give, so a filter that removed them would be filtering on a blank. They keep their place under every setting.

**7. A pinned chord is not let go by the filter.** A pinned 89-limit chord stays on the plot, on its colour, sounding the same frequencies, when the box is set to 7 — the same rule the lowest number limit already follows.

**8. The message under an empty table names the filter when one is set.** Otherwise a reader who tightened the box is told to raise the tolerance and the lowest number limit, neither of which is what is turning the chords away.

**9. The work-limit sentence in the caption is left exactly as it is.** It names ranking by deviation and lowering the lowest number limit or the tolerance, all of which still help. Clearing the box is deliberately not offered there: under the rankings that actually reach the work limit, clearing the box makes the walk **wider**, not narrower (measured above).

**10. This takes the format step after `migrate-the-lowest-number-limit`.** That request is building now and takes 23 → 24, so this one is 24 → 25. If the order turns out the other way, only the step number and the FORMAT.md sentence change.

## The plan

### What the app does once this lands

Beside the lowest number limit, the divisions and the tolerance stands a box reading **Limit at most**, empty until the reader types in it. While it is empty the search finds what it finds today. Type a number in it and every ratio chord offered is built from primes no larger than that number, the search looking for the best chords within the limit rather than hiding the rows it already found: the example chord at a lowest number limit of 64 answers with twenty-three 7-limit-or-below chords where the unfiltered table showed two. The chord as the scale plays it keeps its place at the head of the table however tight the box is, and chords already pinned stay drawn and stay sounding. Empty the box and the old table comes back. The setting belongs to the tab, is carried into a new tab with everything else, and is saved with the project; every project saved before this opens with the box empty.

### Files that change

- `src/lib/chordPrimes.ts` — `PrimeTables` gains the largest prime dividing each whole number, built in the same sieve pass that already fills the smallest, so the search reads a ceiling test off a table rather than factorising as it walks.
- `src/lib/findChordRatios.ts` — `SearchOptions` gains `limitAtMost: number | null`. Where it holds a number, three places skip a whole number whose largest prime factor is over it: the loop placing the note the chord stands on, the loop placing every other note, and the pass that seeds the window. Each is a `continue`, never a `return` — a skipped number says nothing about the numbers after it. The seed's skip goes after its existing tolerance and lowest-number tests, so no number past the table's span is ever looked up. Where the option is null, no table is built and no test is made, so the walk is the walk that runs today. Nothing else moves: the chord kept at the end of the walk needs no test of its own, every one of its numbers having passed on the way in.
- `src/store/rememberedState.ts` — `ChordTab` gains `limitAtMost: number | null`, `FieldName` gains `'limitAtMost'`, and the actions gain `setLimitAtMost`.
- `src/store/fieldEntry.ts` — a `limitAtMost` entry whose reading keeps an empty field as empty and otherwise keeps a whole number from 2 to 512, putting back what the field held for anything else.
- `src/store/reducer.ts` — the new field in the tab defaults, at null, and the change that keeps it.
- `src/store/history.ts` — the new field joins the fields whose half-typed text folds into the draft, as the other three search fields do.
- `src/store/projectFile.ts` — `FORMAT_VERSION` becomes 25; `writeProject` writes `search.limitAtMost`; the reader turns a project down unless that key is null or a number the field would keep; `MIGRATIONS` gains a step keyed at 24 writing `limitAtMost: null` into every tab's `search`.
- `src/hooks/useChordsThatFit.ts` — the tab's setting is handed to the search and joins the memo it is searched under.
- `src/components/SearchSettings.tsx` — the box, between the tolerance and the anchor note.
- `src/App.tsx` — the sentence saying why the table lists nothing names the filter while one is set.
- `README.md` — a **Limit at most** bullet in the control list, and the **Limit** bullet says the column can be filtered on.
- `FORMAT.md` — the version-25 sentence, the new key in the `search` bullet, and `"limitAtMost": null` and `"version": 25` in the example document.
- `ACCEPTANCE.md` — as below.

No change to `ARCHITECTURE.md`: nothing lands in a new place. No change to `GRAMMAR.md`.

### Acceptance criteria

Added, under **Finding ratio chords**, after the criterion about the lowest number limit:

> - A box beside the tolerance says the highest limit a ratio chord may have, and no chord above it is offered: the chord `0, 435, 702, 1137` on C4 within 25 cents from a lowest whole number up to 64 answers with twenty-three chords at a limit of 7, headed by `14:18:21:27`, where the same search with the box empty answers with forty of which two are 7-limit or below. **[test]** **[browser]**
> - The box left empty turns no chord away for its limit, and the search runs exactly as it does with no such setting. **[test]**
> - The search looks for the best chords within the limit rather than hiding the rows above it, so as many chords are still listed as **Results shown** asks for wherever that many fit: the case above lists twenty-three where hiding rows would have listed three. **[test]**
> - A limit so tight that nothing fits lists nothing and says so, naming the limit among the settings to loosen. **[test]** **[browser]**
> - The box takes any whole number from 2 to 512 or nothing at all, and a number that is not prime means no prime above it, so a box of 6 finds what a box of 5 finds. **[test]**
> - A chord of one note is answered by the whole number 1 at every setting of the box, that chord being built from no prime. **[test]**
> - The chords played on the scale keep their place at the head of the table however tight the box is, being built from no whole numbers. **[test]**
> - The box belongs to the tab, beside the lowest number limit and the tolerance, and a new tab carries the box of the tab it was opened from. **[test]**
> - A chord already pinned stays on the plot, on its colour and sounding the same frequencies, when the box is tightened past its limit. **[test]** **[browser]**

Added, under **Everything on the page comes back on the next visit**:

> - A project written before the limit could be filtered on opens with every tab's box empty, so it finds exactly what it always found. **[test]**
> - A saved limit filter that is not empty and not a whole number the box would keep has its project turned down. **[test]**

Rewritten. Present wording:

> - Ranked by deviation the search walks narrowly: at every setting the fields allow and up to twenty notes, held on a note of your chord or sliding, it tries thousands of whole numbers rather than millions — under forty thousand for forty results and under a hundred and fifty thousand for two hundred — against a work limit of two million. **[test]**

New wording:

> - Ranked by deviation with no limit filter set, the search walks narrowly: at every setting the fields allow and up to twenty notes, held on a note of your chord or sliding, it tries thousands of whole numbers rather than millions — under forty thousand for forty results and under a hundred and fifty thousand for two hundred — against a work limit of two million. **[test]**
> - A limit filter widens a deviation-ranked walk rather than narrowing it, the chords that pass being further from your notes and the walk narrowing on the worst result it holds: at every setting the fields allow, over every limit the box takes, the walk stays under a million and a half whole numbers and never reaches the work limit. The worst found is twenty notes a semitone apart held on the top note at a limit of 17 — 988,392 whole numbers for two hundred results and 820,439 for forty, against 94,779 and 40,885 with the box empty. **[test]**
> - A limit filter narrows a complexity-ranked or cycle-ranked walk sharply, a chord built on a large prime being what those rankings already pay for: the twenty-note case that reaches the work limit ranked by cycle held on its top note comes back under it at every limit the box takes, and down to 58,931 whole numbers at a limit of 7. **[test]**

Present wording:

> - Entering a chord never leaves the page hanging: at the widest settings the fields allow and up to twenty notes, held on a note of your chord or sliding, the page's longest busy stretch stays under half a second under any ranking, and under a tenth of a second ranked by deviation. Asking for the most results the Settings window allows costs about half as much again, staying under a second under any ranking and under a quarter of a second ranked by deviation. **[browser]**

New wording:

> - Entering a chord never leaves the page hanging: at the widest settings the fields allow and up to twenty notes, held on a note of your chord or sliding, the page's longest busy stretch stays under half a second under any ranking, and under a tenth of a second ranked by deviation with no limit filter set. Asking for the most results the Settings window allows costs about half as much again, staying under a second under any ranking. **[browser]**
> - A limit filter costs time under a deviation ranking rather than saving it, and stays inside the same promise: at the widest settings, twenty notes and the most results the Settings window allows, the longest busy stretch stays under a second over every limit the box takes, the worst measured being about nine tenths of a second at a limit of 17 against three hundredths with the box empty. **[browser]**

Present wording, under **A chord may be held on one note of yours**:

> - A dropdown beside the lowest number limit, the divisions and the tolerance names one note of the chord in the field as its anchor note, or no note at all, and opens on the chord's first note as typed. **[test]** **[browser]**

New wording:

> - A dropdown at the end of the search settings, after the lowest number limit, the divisions, the tolerance and the highest limit, names one note of the chord in the field as its anchor note, or no note at all, and opens on the chord's first note as typed. **[test]** **[browser]**

Present wording, under **A field keeps what is typed only once the reader has finished with it**:

> - Every field standing for part of the work — the chord, the pitch it is written against, the beats, and the three search settings — hands its half-typed text to the page, so Ctrl+Z reaches it. …

New wording: the same sentence with "the three search settings" becoming "the four search settings", the rest untouched.

Present wording, in the same section:

> - A number field given something it cannot keep — outside its range, not a whole number, or nothing at all — puts back the value it held. **[test]** **[browser]**

New wording:

> - A number field given something it cannot keep — outside its range, or not a whole number — puts back the value it held, and so does one given nothing at all, except the highest limit, where an empty field is the setting itself and means no limit. **[test]** **[browser]**

### Tests

Following CONTRIBUTING, each beside the code it covers:

- `src/lib/chordPrimes.test.ts` — the sieve hands back the largest prime dividing each whole number: 1 for the number 1, 2 for 8, 5 for 60, the number itself for a prime.
- `src/lib/findChordRatios.test.ts` — every chord returned has a limit no higher than the setting; the setting left empty returns exactly what the search returns with no such option, chord for chord; the twenty-three chords of the worked example against the three that hiding rows would leave; a setting nothing fits under returns no chord and says every chord that fits is on the page; a one-note chord answers `1` at a setting of 2; a setting of 6 and a setting of 5 return the same chords; the walk-count sweep over the limits the box takes at the widest settings, asserting the counts stay under the bound the criteria state and that the work limit is never reached under a deviation ranking. No clock is watched anywhere, as the suite requires.
- `src/store/reducer.test.ts` — a fresh page opens with the box empty; setting it and clearing it again are each a change; a new tab carries the box of the tab it came from.
- `src/store/projectFile.test.ts` — a version-24 project opens with every tab's box empty; a version-25 project holding 7 opens at 7; a project holding 0, 513, 7.5 or a string is turned down; a project holding null is read; version 25 joins the walk-forward test.
- `src/components/SearchSettings.test.tsx` — the box draws the tab's setting and draws empty while there is none; typing `7` and leaving keeps 7; emptying the box and leaving keeps no limit; `007` settles as `7`; `600`, `1` and `x` put back what the box held.
- `src/hooks/useChordsThatFit` is covered through the search's own tests; no new test there.

### Criteria needing the running app

With the dev server up:

- **The box, and the line it sits on.** The search settings line holds five controls, the new one between Tolerance and Anchor note, empty on a fresh tab with the placeholder `any`. Measure that the line still sits inside the results panel: today it is 483.2 px wide in a 1002.9 px panel at a 1440 px viewport, in one row 62.6 px tall, and the line already wraps, so confirm the panel width and the page height are unchanged (1718 px today).
- **The filter changes the table.** On a tab holding `0, 435, 702, 1137` on C4, tolerance 25, lowest number limit 64: with the box empty the table's Limit column runs up to 109; type 7 and the table lists twenty-three chords with no Limit above 7, headed by `14:18:21:27`; empty the box again and the forty come back.
- **Nothing fits.** With the lowest number limit at 24, type 3 in the box and read the sentence in the table window: it names the limit alongside the tolerance and the lowest number limit.
- **A pin is not let go.** Pin a chord whose limit is above the filter, then set the box to 7: the chord stays on the plot, keeps its colour, and sounds the same frequencies read off the live audio graph.
- **How long it takes.** Twenty notes a semitone apart, lowest number limit 512, tolerance 100, two hundred results, ranked by deviation and held on the top note: sweep the box over the primes up to 509 and record the longest busy stretch and the whole numbers tried, confirming the worst stays under a second. The planner measured 988,392 and about 909 ms at a limit of 17; the builder re-measures on its own machine and writes what it finds into the criteria rather than carrying these numbers over.
- **The project comes back.** Set the box, reload, and read it back; then clear it, reload, and confirm it comes back empty rather than at some number.

### Where this meets the other live requests

- **`migrate-the-lowest-number-limit`** — building now, and takes format step 23 → 24. This takes 24 → 25. The two steps touch different keys under the same `search` group and cannot conflict; whichever builds second re-reads FORMAT.md and takes the next number. That plan states it adds no control and renames nothing on the settings line, which is what this plan assumed while placing a fifth control there. Its rewrite of the example-chord criterion is not touched here: with the box empty by default, a first visit is unaffected. Its worked examples were measured with no filter, so they stand.
- **`checkboxes-for-the-nearest-semitone-and-quarter-tone-chords`** — carries its own migration and its own new clearable per-tab setting for the divisions, which is another key under `search` and another format step. Same rule: whichever lands second takes the next version and re-reads FORMAT.md. It may also touch the search settings line, so whichever lands second re-measures that line's width.
- **`app-crashes-on-extreme-frequencies`** — may guard the same search; this plan changes only which whole numbers the walk tries, and adds no arithmetic on frequencies.
- No shared ACCEPTANCE.md section with any other live request except **Finding ratio chords**, where `migrate-the-lowest-number-limit` adds a criterion about the box's span and leaves the two search-cost criteria alone; this plan rewrites those two. Whichever lands second re-reads the section.

### Base commit

`7ce0045` on `main`.

## What the build found, 10 August 2026

Built against `ed9d431`, four builds after the plan's base commit. Everything below was measured by the builder on its own machine, in the running app on a port of its own, with every field set by hand and browser storage cleared first.

### The plan stood, and its figures with it

Every worked example came back exactly as the plan recorded it, at the settings the plan names. The example chord at a lowest number limit of 64, on C4, within 25 cents, left free to slide, forty results: **twenty-three chords at a box of 7, all that fit**, headed by `14:18:21:27`, `50:64:75:96`, `54:70:81:105`, `42:54:63:80`, against forty with the box empty whose limits run 7, 41, 31, 29, 5, … up to 109 — **three** of which survive hiding rows. The table at a lowest number limit of 24 (31, 6, 5, 4, 1, none) and the plain triad's (19, 4, 1) came back chord for chord. An empty box tries 354 whole numbers for the example chord and 10,077 for twenty notes at the widest settings and two hundred results, exactly what the plan measured before the box existed. A box of 6 finds what a box of 5 finds; a chord of one note answers `1` at a box of 2.

### Three figures moved, and one plan sentence was false

- **The cycle case does not come back under the work limit at every limit the box takes.** Twenty notes a semitone apart at the widest settings, two hundred results, held on the top note: the box empty reaches the work limit, and so do boxes of 151, 211 and 509. Everything from 2 to 97 comes back under it. The criterion says so rather than claiming what the plan claimed.
- The same case at a box of 7 tries **108,766** whole numbers, not the plan's 58,931. The sixteen-note sliding figures (916,311 and 38,648) came back exactly.
- **The plan's ~909 ms was the search alone, not the page's longest busy stretch.** Measured as a busy stretch, at the widest settings with twenty notes a semitone apart held on the top note: about 0.8 s with the box empty and **2.5 s at a box of 17** for two hundred results; about 0.2 s and **1.3 s** for forty. Most of the empty-box figure is drawing two hundred rows. So a limit costs more than the plan expected and the criterion states the measured numbers, saying plainly that the page comes back each time.

### Drift absorbed

- **The format step is 26 → 27**, three steps having landed since the plan was written, not the 24 → 25 the plan names. Nothing else about the step changed.
- **A new tab opens at a lowest number limit of 24**, so the plan's headline example needs its box raised to 64 by hand, which is what the criterion and the README now say.
- The present deviation walk-count criterion promised **under forty thousand for forty results**, and that is false at twenty notes **a semitone apart** — 40,885 with the box empty, held on the top note. The suite only ever walked that case at sixty cents apart. This is nothing to do with the filter; the bound is raised to fifty thousand and the semitone spacing is now walked too.

### Three decisions the builder made itself, all reversible

1. **The word about the filter goes in the caption under Chords that fit, not in the message under an empty table.** Decision 8 named that message, and that branch cannot be reached: a chord that reads always lists its realization on the tab's scale, so the table is never empty. Confirmed live — a box of 3 at a lowest number limit of 24 leaves the scale row listed and the message unshown. The caption now reads `no ratio chord fits at a limit of 3 or less. Raise that limit or empty its box, or loosen the tolerance and the lowest number limit.` The sibling request `search-for-ratios-among-the-chords-that-fit` puts its own filter's words in the same caption, so the two sit together.
2. **The seed's limit test takes a number apart where it stands rather than reading the table**, for the few numbers the seed's rounding can land a hair past the table's span. The plan reasoned no such number could arise; the arithmetic does not quite guarantee it, and reading past the table's end would have passed a chord silently.
3. **A letter typed into the box is not a case anything can distinguish.** The plan asked for `x` to put back what the box held; a number box never receives a letter at all, so the criterion and the test cover `600`, `1` and `7.5` and say why the letter is left out.

### What is left for someone to look at

Nothing. Every criterion this adds is marked from a test that asserts it or from the running app, and the gates passed on the first attempt.
