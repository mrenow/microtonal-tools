# The app crashes unrecoverably when a frequency goes past reasonable values

## As it was written

> App crashes unrecoverably when the frequency calculation exceeds reasonable values.

## Area

Reading a chord, working out its pitches, and whatever draws or plays them.

## Status

Filed 10 August 2026 from the inbox. Reproduced and planned 10 August 2026 against `ec48676`. Nothing here was put to the user: the pipeline is running autonomously, so every open point below was decided by the planner and is written down with what was rejected, so any of it can be reversed by someone reading only this file.

## What actually happens, reproduced before anything was planned

Driven in the running app at `http://localhost:5199`, a fresh project, base note C4, lowest number limit 64, tolerance 25 cents, forty results, ranked by deviation.

Type `0, 999999999` into the chord field and press Enter. **The whole page goes blank.** The page body is empty — 48,947 characters of page before, 0 after — and the console holds one uncaught error, `RangeError: Invalid typed array length: Infinity`, thrown while the page was being drawn. Nothing on the page is reachable: no field, no menu, no undo. The header, the tabs, the sound bar and every other tab's work are all gone with it, because the throw happens as the page is drawn and there is nothing anywhere in the app that catches it.

**The damage survives a reload, which is the user's word "unrecoverably".** The text is written to the browser's storage before the page dies, and it is intact there — the saved project reads `"chord": { "text": "0, 999999999" }` at format version 23. On the next visit the app loads that project, reads that chord, throws the same error while drawing, and blanks again. There is no way back in through the app: every route to the chord field is behind the page that will not draw. Only clearing the browser's storage from the developer tools brings the app back, and that throws the whole project away.

**It is not only absurd numbers.** The failure is exponential in how wide the chord is, so ordinary-looking cent values reach it:

| chord on a C4 tab | top note | what happens today |
| --- | --- | --- |
| `0, 12000` | 267,904 Hz | reads and draws, searched in 1 ms, silent |
| `0, 20000` | 27.2 MHz | 1.5 s frozen, then draws |
| `0, 25000` | 484 MHz | 4.0 s frozen, then draws |
| `0, 26000` | 861 MHz | 6.8 s frozen, then draws |
| `0, 28000` | 2.7 GHz | **blank page** — `RangeError: Array buffer allocation failed` |
| `0, 30000` | 8.8 GHz | **blank page** — same |
| `0, 35831` | 1.0 THz | **blank page** — `Invalid typed array length: 64154585400` |
| `0, 1e300` | — | **blank page** — `Invalid typed array length: Infinity` |
| `-21000, 14000` | 0.0014 Hz and 850,544 Hz | **blank page** — `Invalid typed array length: 39697616390` |

The line between the last chord that draws and the first that blanks the page sits between 26,000 and 28,000 cents **on this machine** and is decided by how much memory the browser will hand out, so it is not a number anyone can rely on. The chords that merely freeze are as bad in their own way: six seconds with no sign of life on one keystroke.

### Where it breaks, and why the whole page dies

The search sizes a table of whole numbers from how wide the chord is: `lowestNumberLimit × 2^((span + 2 × tolerance) / 1200)`. Nothing bounds that. At `0, 999999999` it comes to `Infinity` and the table cannot be built; at `0, 30000` it comes to 2,210,409,724 and the browser refuses the memory; at `0, 20000` it comes to 6,853,141 and the table alone is about 82 MB. The throw happens while the page is being worked out rather than in an event handler, and **there is no error boundary anywhere in the app**, so the page unmounts instead of showing a bad result.

The last row of the table matters most for the plan: **both notes of `-21000, 14000` are pitches the app already calls usable**, 0.0014 Hz and 850,544 Hz, and it still blanks the page. So bounding what pitch a note may land on does not by itself make the search safe, and bounding the search does not by itself stop `1e300` cents reaching the plot and the naming. Both are needed.

### Two further faults found on the same path

- **A wide chord reaches the search's work limit in 13.5 seconds.** `0, 16666` at a lowest number limit of 512, tolerance 100, 200 results, ranked by complexity: 13,548 ms, two million whole numbers tried, work limit reached. `ACCEPTANCE.md` today carries the note *"No setting the fields allow reaches this state"* against the work-limit criterion. **That note is false on `main`.** The plan makes it true again.
- **A note's pitch can be `Infinity` without any number looking extreme.** `2000000+1Hz` reads as a note today: the app works out 2,000,000 cents above the base note as a frequency, gets `Infinity`, adds one hertz, checks only that the result is above zero, and lets it through. Confirmed: that chord parses with no error and a note at `Infinity` cents.

## What "reasonable values" means in numbers

Four real boundaries were measured rather than guessed at, and they do not agree, so the plan says which one governs what.

- **What a person can hear: 20 Hz to 20,000 Hz.** This is already the app's own rule for what it will sound — the player drops any frequency outside it, so a note above or below is silent today. On a C4 tab that is −4,451.3 to +7,507.6 cents, a span of 11,959 cents.
- **What the audio hardware will take: up to 24,000 Hz here.** The output runs at a 48,000 Hz sample rate, so nothing above 24,000 Hz can be represented as sound at all. The app's own 20,000 Hz ceiling already sits under it, so this boundary never binds.
- **What the app already calls a usable pitch: 0.001 Hz to 1,000,000 Hz.** This is not invented for this plan — it is in the app today, as the span the base note field will take, and it is already worded in `ACCEPTANCE.md` as *"one landing outside the usable span of frequencies"*. Confirmed live in the base note field: `1000000Hz` and `0.001Hz` are accepted, `1000001Hz` and `0.0009Hz` are turned down with *"…" lands outside any usable frequency*. Between those two ends there are 35,876.8 cents.
- **What floating point still holds.** A frequency stops being a number at all above about `1.8e308`, and `2^(cents/1200)` reaches `Infinity` at 1,228,800 cents. This is far outside the other three and is a failure boundary rather than a musical one; the plan keeps `Infinity` and `NaN` out by refusing everything long before it, rather than testing for them.

**The plan uses the third as the rule for what a note may be, and takes the first as the promise the search must keep.** A note has to land between 0.001 Hz and 1,000,000 Hz, because that is the app's own existing answer to this exact question and using anything else would leave the base note field and the chord field disagreeing. The search separately refuses to build a table of more than 1,000,000 whole numbers — and 1,000,000 is chosen so that **every chord a person could hear is always searched**: the widest audible chord, 20 Hz to 20,000 Hz, asks for 574,722 whole numbers at the very widest settings the fields allow, and that search was measured at 558 ms.

## Worked examples, measured

All on a C4 tab (reference 261.625565 Hz).

**1. `0, 999999999` — the request's own case.** Today: blank page, blank again on the next visit, project unreachable. After: the line above the chord field reads `"999999999" lands outside any usable frequency`. The tab is named `no chord`, the plot and the table say there is nothing to draw, and every other tab, the sound bar and the Project Menu go on working. Reloading opens the same project on the same message, and deleting one digit brings the chord back.

**2. `0, 30000` — 8.8 GHz, and not obviously absurd to type.** Today: blank page, `Array buffer allocation failed`. After: `"30000" lands outside any usable frequency`.

**3. `2000000+1Hz` — a note whose pitch is `Infinity` today.** Today: reads with no complaint, and its `Infinity` frequency goes on to the plot, the naming and the scale fit. After: `"2000000+1Hz" lands outside any usable frequency`.

**4. `0, 12000` — 267,904 Hz, well above hearing but a usable pitch. Nothing changes.** It reads, it is named, it is drawn, it is searched (66,752 whole numbers, 1 ms), and it stays silent because the player sounds only 20 Hz to 20,000 Hz. This is the case the plan deliberately does **not** turn down.

**5. `-21000, 14000` — two usable pitches, 0.0014 Hz and 850,544 Hz, spanning 35,000 cents.** Today: blank page; the search would need 39,697,616,390 whole numbers. After: the chord reads, is named, is drawn on the plot, and the notes are listed on the tab's scale — and the commentary under Chords that fit reads *"1 on 12-EDO, then no ratio chord fits. The chord is too wide to search: bring its notes closer together, or lower the lowest number limit."* No ratio chords, no freeze, no blank page.

**6. The widest chord anyone can hear, `-4451, 7507`, at the widest settings the fields allow** — lowest number limit 512, tolerance 100, 200 results, ranked by complexity. Today and after: searched in full, 574,722 whole numbers asked for against the search's ceiling of 1,000,000, measured at 558 ms. The promise that no audible chord is ever declined is exactly this measurement.

## What was decided without asking, and what was rejected

**1. A note must land between 0.001 Hz and 1,000,000 Hz, and a chord holding a note that does not is turned down whole.** These are the numbers the base note field already enforces, under the message it already uses, so the two fields say the same thing about the same question. Turning the whole chord down rather than dropping the one note follows what the app already does with every other bad term (`4/0` turns the whole chord down). *Rejected:* bounding notes to hearing, 20 Hz to 20,000 Hz — it would make the search safe with no second guard, but it would refuse `0, 12000`, which is a perfectly meaningful thing to write in a tuning tool, and it would leave the base note field accepting `1000000Hz` while every chord note on that base was refused. *Rejected:* dropping only the offending note and keeping the rest — the note count would silently change under the reader, and the note volumes, the naming and the plot are all numbered by written position.

**2. The search refuses to build a table of more than 1,000,000 whole numbers, and says the chord is too wide rather than trying.** Needed even with decision 1, because two usable pitches can still be 35,876 cents apart and ask for 4×10¹⁰ whole numbers (example 5). The number is picked from two measurements, not by feel: the widest audible chord needs 574,722 at the widest settings, and a table of about a million was measured at 953 ms end to end. *Rejected:* raising it to two million to match the work limit — measured at 2,055 ms for one keystroke. *Rejected:* leaving the search alone and trusting the memory to hold — the line between drawing and blanking moves with the machine, which is how this reached a user at all.

**3. The chord's span, not the tolerance or the limit, is what the commentary blames — but it offers the limit too.** Lowering the lowest number limit genuinely helps just past the line, since the table grows in step with it, and stops helping at very wide spans. Both are offered, in that order. *Rejected:* reusing the existing work-limit sentence, which says *"the chords shown may not be the best that fit"* when none are shown at all and tells the reader to lower the tolerance, which does almost nothing here.

**4. No error boundary is added.** It would turn a blank page into a message, but at the point it fired the only thing it could honestly offer is discarding the saved project, which is the one action that loses work. This crash is fixed at its cause instead. *Reversible:* if the page is ever to survive an unexpected throw, that is its own request and needs a way to rescue the project, not just a message.

**5. The bound is checked where the note finally lands, bend included.** So a chord whose top note stands at 999,999 Hz stops reading when the bend is raised. That is consistent — the bend is part of where a note ends up, and everything else about a note already follows it — and it is only reachable at the very edge of a span nine orders of magnitude wide.

**6. Intermediate pitches inside one term are not checked, only where the note lands.** A term that passes through an unrepresentable pitch and comes back is not a shape anyone can write: an offset in hertz hung on an overflowed pitch stays overflowed, and an offset in cents never becomes a frequency at all. Checking every intermediate would put the bound in five places instead of one.

**7. There is nothing stored to repair, and no format step.** A project holds chord text, never frequencies — confirmed field by field in the saved format. The text `0, 999999999` is a perfectly good string; what was fatal was reading it. So the guard alone makes a wedged project open again, on its own message, with every other tab intact. *Rejected:* a migration that strips such chords out of saved projects — it would throw away the reader's own text to fix a fault that no longer exists once the reading is guarded.

**8. One statement of the bound, in `cents.ts`.** The base note field's own copy of these two numbers goes, and its check is served by the same rule in the fold, so the two cannot drift apart. If moving it changes the wording a reader sees in the base note field, the builder leaves the base note field's check where it is and has both read the same constants — the criterion for the base note field must keep saying what it says today.

## The plan

### What the app does once this lands

A chord's notes have to land on pitches the app can work in — between 0.001 Hz and 1,000,000 Hz. A note that lands outside that is named back to you on the line above the chord field, in the words the base note field already uses, and the chord does not read: the tab is named `no chord`, nothing is drawn and nothing sounds, and everything else on the page goes on working. **No text typed into the chord field blanks the page, and no saved project blanks it on opening.**

A chord whose notes are all usable pitches but which spans more of the range than the search can work over is read, named, drawn and listed on the tab's scale as any other chord is; only the ratio chords are missing, and the line under Chords that fit says the chord is too wide to search and what to change. Every chord whose notes a person could hear is searched as before, at every setting the fields allow.

### Files that change

- `src/lib/cents.ts` — gains the span of pitches this app can work in, 0.001 Hz to 1,000,000 Hz, as the one place stating it, with a reading that asks whether a frequency stands inside it. Written so that a frequency that is not a number at all fails it. Also the widest distance in cents that span allows, 35,876, worked out from the two ends rather than written down twice.
- `src/lib/parseChordInput.ts` — the fold turns down a note landing outside that span, naming the note as it was written, after the bend has moved it. Where the chord is read with no reference pitch at all, the same bound is applied to how far the note stands from the reference, which the span allows 35,876 cents of either way.
- `src/lib/noteExpression.ts` — its own copy of the two numbers goes, the fold now doing that work. Everything the base note field turns down today it still turns down, in the same words.
- `src/lib/findChordRatios.ts` — the largest whole number the search would need is worked out as it is today, and a chord asking for more than the search will build is declined before anything is allocated: no ratio chords, nothing tried, and a new fact on the result saying the chord was too wide. The ceiling is named beside the work limit, with what it is chosen from.
- `src/components/ResultsCaption.tsx` — a chord declined as too wide gets its own sentence under Chords that fit, in place of the work-limit sentence.
- `src/lib/parseChordInput.test.ts`, `src/lib/findChordRatios.test.ts`, `src/components/ResultsCaption.test.tsx`, `src/lib/noteExpression.test.ts` — as below.
- `README.md` — the chord section says a note has to land on a pitch the app can work in; the search paragraph says a chord too wide to search is declined rather than attempted.
- `GRAMMAR.md` — one bullet under **What is turned down, and what it is told**.
- `ARCHITECTURE.md` — the `parseChordInput.ts` bullet says the fold also turns down a note landing outside the span of pitches the app works in, and the `noteExpression.ts` bullet no longer claims that span for itself.
- `ACCEPTANCE.md` — as below.

**No change to `FORMAT.md` and no version step:** nothing a tab holds changes, and nothing stored is repaired, because nothing stored is broken (decision 7). No new file, so nothing lands in a new place.

### Acceptance criteria

Added under **A chord is read as any mixture of cents, names, frequencies, and whole numbers**, after *"A step or an offset that would land below any pitch is turned down"*:

> - A note landing outside the span of pitches this app can work in, below 0.001 Hz or above 1,000,000 Hz, is turned down and named back to you in the words the base note field uses, so no chord reaches the page carrying a pitch nothing can be worked out from. On a C4 tab that turns down `999999999`, `30000` and `2000000+1Hz`, and leaves `12000` alone at 267,904 Hz. **[test]** **[browser]**
> - A note is judged where it finally lands, the bend included, so raising the bend on a chord whose top note already stands at the edge of that span turns the chord down. **[test]**
> - Nothing that can be typed into the chord field blanks the page, and no saved project blanks it on opening: a chord the app cannot work with is named back to you with every other tab, the plot, the strip and the menus still working, and the same project opens on the same message on the next visit. **[browser]**

Added under **Finding ratio chords**, after the criterion naming where the limit and tolerance are set:

> - A chord too wide for the search to work over is declined before the search builds anything: the chord still reads, is named, is drawn, and has its notes listed on this tab's scale, and the line under Chords that fit says the chord is too wide to search and asks for its notes closer together or a lower lowest number limit. **[test]** **[browser]**
> - No chord whose notes a person could hear is ever declined. The widest such chord — 20 Hz to 20,000 Hz, 11,959 cents apart — asks for 574,722 whole numbers at the widest settings the fields allow, against the 1,000,000 the search will build for one chord. **[test]**

Rewritten. Present wording:

> - A search that stopped at its work limit says so in the commentary under Chords that fit, beside the lowest number limit and the tolerance it asks the reader to lower. **[test]** No setting the fields allow reaches this state, since the search now prunes far below the work limit at the widest limit and tolerance on offer; the sentence was seen landing in the commentary by lowering the work limit in a dev server.

New wording:

> - A search that stopped at its work limit says so in the commentary under Chords that fit, beside the lowest number limit and the tolerance it asks the reader to lower. **[test]** No chord the field accepts reaches this state: a chord narrow enough to be searched at all prunes far below the work limit at the widest limit and tolerance on offer, and a chord wide enough to reach it is declined as too wide before the search starts. The sentence was seen landing in the commentary by lowering the work limit in a dev server. Measured before this change: a chord 16,666 cents wide at a lowest number limit of 512 and a tolerance of 100 reached the work limit after 13.5 seconds, so the claim that no setting reached it was false.

Rewritten. Present wording:

> - Entering a chord never leaves the page hanging: at the widest settings the fields allow and up to twenty notes, held on a note of your chord or sliding, the page's longest busy stretch stays under half a second under any ranking, and under a tenth of a second ranked by deviation. Asking for the most results the Settings window allows costs about half as much again, staying under a second under any ranking and under a quarter of a second ranked by deviation. **[browser]**

New wording:

> - Entering a chord never leaves the page hanging, whatever is typed into the field: at the widest settings the fields allow and up to twenty notes, held on a note of your chord or sliding, the page's longest busy stretch stays under half a second under any ranking, and under a tenth of a second ranked by deviation. Asking for the most results the Settings window allows costs about half as much again, staying under a second under any ranking and under a quarter of a second ranked by deviation. A chord too wide to search is declined rather than attempted, so it costs nothing, and the widest chord that is searched — every note of it within hearing — stays under a second at the widest settings. **[browser]**

The criterion under **Setting the reference pitch** — *"A frequency of zero, and one landing outside the usable span of frequencies, are turned down"* — keeps its wording, the behaviour being unchanged.

### Tests

Beside the code they cover, following `CONTRIBUTING.md`:

- `src/lib/parseChordInput.test.ts` — on a C4 reference: `0, 999999999`, `0, 30000`, `0, 1e300`, `0, -999999999` and `2000000+1Hz` each turned down with the exact message, naming the term; `0, 12000` (267,904 Hz) and `0, -21000` (0.0014 Hz) each read as a note; the two ends of the span read and one step past each end turned down; a chord whose top note is inside the span read with no bend and turned down at a bend of `+10`; and, with no reference pitch, a note 35,876 cents out read and one further out turned down. Also that no note the fold hands back is ever `Infinity` or not a number, since that is what everything downstream rests on.
- `src/lib/findChordRatios.test.ts` — a chord asking for more whole numbers than the search will build hands back no ratio chords, nothing tried, and says it was too wide, without reaching the work limit; a chord just inside the line is searched normally; the widest audible chord at the widest settings the fields allow asks for 574,722 whole numbers and is searched in full. Counts, not clocks, following `CONTRIBUTING.md`.
- `src/components/ResultsCaption.test.tsx` — a chord declined as too wide gets the too-wide sentence and not the work-limit sentence, and the chords on the tab's scale are still counted in the line.
- `src/lib/noteExpression.test.ts` — the base note field's existing criteria still hold with the bound read from one place: `1000000Hz` and `0.001Hz` accepted, `1000001Hz` and `0.0009Hz` turned down in the same words.

### Criteria needing the running app

With `pnpm dev` up:

- **The request's own case, and that it is no longer unrecoverable.** Type `0, 999999999` in the chord field on a project holding several tabs. The page stays drawn; the line above the chord field reads `"999999999" lands outside any usable frequency`; the tab is named `no chord`; the other tabs, the Sound Bar and the Project Menu all still work. Reload: the same project opens on the same message with every other tab's work intact. Confirm the page body is not empty by measuring it, and that the console holds no uncaught error — the fault was seen as an empty page body, 48,947 characters down to 0.
- **A wedged project from before the fix opens.** Write a project holding `"text": "0, 999999999"` into the browser's storage under `microtonal-tools/chord-ratio-finder` from a page that is not the app — the app writes its own state over that key on leaving — then load the app. It draws, on the message, with nothing lost.
- **A chord too wide to search.** Type `-21000, 14000` on a C4 tab. The chord reads and is drawn, the scale row is listed, and the line under Chords that fit reads *"1 on 12-EDO, then no ratio chord fits. The chord is too wide to search: bring its notes closer together, or lower the lowest number limit."* Today the same text blanks the page.
- **An out-of-hearing chord is untouched.** `0, 12000` reads, is named, is drawn, and is listed with its ratio chords; pressing play sounds only the note within hearing.
- **The widest audible chord is searched, and quickly.** `-4451, 7507` at a lowest number limit of 512, a tolerance of 100, 200 results and ranked by complexity: the table fills and the busy stretch stays under a second. Measured while planning at 558 ms.

### Where this meets the other live requests

- **`migrate-the-lowest-number-limit`** is the one real meeting point. Both change the search's behaviour and both add criteria under **Finding ratio chords**; whichever lands second re-reads that section. Nothing conflicts in substance: that plan brings the number a tab opens at down from 64 to 24 and keeps the box's span at 1 to 512, and the ceiling here is stated against the span the box allows, so a lower opening number only makes every measurement here more comfortable. The one figure to re-check after it lands is example 5's declined chord, which is declined at any limit the box allows.
- **`a-box-for-the-filter-limit`** adds a control to the search settings line and does not touch how wide a search may grow. If the new box can widen what the search reaches for, its planner should know that the search now declines above 1,000,000 whole numbers for one chord.
- **`normalize-note-letter-case`** and **`drop-unneeded-brackets-in-chord-names`** own how a note and a chord are *written*; this owns one rule about where a note may *land*, in the fold. No shared code. Both add to `GRAMMAR.md`, in different sections.
- **`more-colours-up-to-sixteen`** — nothing shared.

### Base commit

`ec48676`.

## What was built, and where it differs from the plan

Built 10 August 2026 against `638400b`. Everything below the heading was decided by the builder and is written down so it can be reversed by someone reading only this file. Nothing here was asked of the user, and nothing here is attributed to them.

### The drift, absorbed

`313e326` had landed `migrate-the-lowest-number-limit` since the plan was written: the saved format is at version 24 and a new tab opens at a lowest number limit of 24 rather than 64. Only that one commit changed any code; the rest were plan files. Nothing in the plan rests on the old default, so it stands — but every measurement taken at 64 is stale, and the fault was reproduced again at 24 before anything was built.

**Reproduced at a lowest number limit of 24, tolerance 25, forty results, on a C4 tab.** `0, 999999999` still blanks the page: the body falls from 18,047 characters to 87 and the console holds one uncaught `RangeError: Invalid typed array length: Infinity`, thrown while the page is drawn. It still blanks again on the next visit, the text reaching storage intact at format version 24. `-21000, 14000` still blanks, both its notes being pitches the app calls usable. **The line between freezing and blanking has moved**, exactly as the plan warned it would move per machine and per setting: at 24, `0, 26000` freezes 2.3 seconds where it froze 6.8 at 64, `0, 28000` now freezes **9.5 seconds** rather than blanking, and the first blank is at `0, 30000`. A lower limit buys a wider chord before the memory runs out and pays for it in a longer freeze.

### `2000000+1Hz` is an endless loop, not a note at `Infinity`

The plan records this as a note whose pitch is `Infinity`, which undersells it. What it actually does is **spin a core forever**. One note at `Infinity` cents makes the chord's span `NaN`; the table of primes is then built at length zero; and the walk's factorisation loop, reading a factor that is not there, never divides its number down. There is no page left to close and no error to catch — the tab has to be killed from outside the browser. It cost this build about ninety minutes and wedged the shared browser for every other session.

That is a third fault on the same path, and this change kills it at its cause: the note is turned down before any search is reached. Confirmed after the fix in the running app — `2000000+1Hz` is named back in 19 ms.

### Two places, not one, and why

The plan puts the bound in one place, the fold, and decision 6 keeps intermediate pitches inside a term unchecked. That holds, with one addition: **an offset in hertz has to be measured from a frequency there is one of**, so a pitch that has already run past what a number can hold is named back where the offset is applied rather than carried on with. Without it the message read `"2000000+Infinity" lands outside any usable frequency`, naming a note nobody wrote. This is a guard on the arithmetic, not a second statement of the app's span — it sits beside the guard already there for an offset landing at or below no pitch at all, and it turns nothing down that the fold would have let through, since an overflowed pitch stays overflowed however far an offset moves it.

The span itself is stated once. **The base note field's own copy of the two numbers is gone** and its check is served by the fold, reached through the same reading; the four criteria for that field were pinned first and still hold in the same words.

**The ends of the span carry a hair of slack**, one part in a thousand million. A frequency written as `1000000Hz` is worked out through cents and comes back a hair above 1,000,000, so without the slack the app would have refused the very number it documents as its ceiling. `1000001Hz` and `0.0009Hz` are still turned down, being far outside any rounding.

### Measurements that came out differently

- **The widest audible chord calls for 574,702 whole numbers, not 574,722.** The plan's figure was taken from the span rounded to 11,959 cents; 20 Hz to 20,000 Hz is 11,958.5 cents. The conclusion is untouched: it is well under the 1,000,000 the search will build, and it is never declined.
- **"Deleting one digit brings the chord back" is false**, and was left in the plan's worked example 1. One digit off `999999999` is still `99999999`, which is still far outside. A note on a C4 tab may stand up to 14,280 cents above it, confirmed live: `0, 14280` reads and `0, 14281` is turned down. What brings the chord back is editing the field down to a pitch the app can work in, which the same live check confirms.
- **The widest audible chord at the widest settings is dearer than the plan's 558 ms under one ranking.** At a limit of 512, a tolerance of 100 and 200 results: 954 ms ranked by complexity, 63 ms by cycle, 71 ms by deviation. All under a second, and the table fills to 200 rows every time.

### The work-limit note was made honest rather than made true

The plan proposed to rewrite `ACCEPTANCE.md`'s claim that no setting the fields allow reaches the work limit into a claim that none can, now that a wide chord is declined. **That would have been false too.** The work limit is reached by chords well inside the new ceiling: the suite already holds a sixteen-note chord ranked by cycle that reaches it, and the criteria two lines below already said so, so the document contradicted itself before this change. Seen live during this build: `0, 12000` on a C4 tab at a limit of 512 and a tolerance of 100, ranked by complexity, reaches the work limit — two notes, and a chord the app searches happily.

So that criterion now says what is true: settings the fields allow do reach the work limit, as the walk-count criteria below it set out, and what no longer reaches it is a chord wide enough to break the search on its own. The planner's own 16,666-cent case is recorded there as the measurement that showed the old claim false, and is now declined as too wide before the search starts.

### One reading added to what a search hands back

Alongside the whole numbers the walk tried, a search now says **how many whole numbers the chord asked for** — the size of the table it would have to build. It is the same on every machine, so the promise that no audible chord is ever declined is pinned by a count rather than by a clock, following `CONTRIBUTING.md`.

### Confirmed in the running app

On a dev server of this worktree, on a project holding two tabs, with no uncaught error in the console across any of it:

- `0, 999999999`: the page stays drawn, the line above the chord field reads `"999999999" lands outside any usable frequency`, the tab is named `no chord`, and the other tab, the Sound Bar and the Project Menu all go on working. 17 ms. Reloading opens the same project on the same message with the other tab's chord intact.
- A project wedged from outside the app: the fatal text written into the browser's storage from a page that is not the app, then the app opened. It draws, on its own message, with the search settings and both tabs as they were.
- `-21000, 14000`: reads, is named `F♯-14-G♯15`, is drawn on the plot, is listed on the tab's scale as `12(-210 140)`, and the line under Chords that fit reads *"1 on 12-EDO, then no ratio chord fits. The chord is too wide to search: bring its notes closer together, or lower the lowest number limit."* 21 ms, where the same text blanked the page before.
- `0, 12000`: reads, is named, is drawn, and fills the table with forty ratio chords. Pressing play made **one** oscillator, at 261.63 Hz — the 267,904 Hz note is silent, hearing being where the sound stops and not where the reading stops.
- `2000000+1Hz`: named back in 19 ms, where before it spun forever.
- `-4451, 7507` at a limit of 512, a tolerance of 100 and 200 results: 200 rows filled under every ranking, longest busy stretch 954 ms.

### What was not done

No error boundary, following decision 4. No format step and no migration, following decision 7 — confirmed again here, since a project holding the fatal text opens on its own message with nothing lost.
