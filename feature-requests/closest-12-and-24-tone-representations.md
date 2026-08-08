# On chords that fit, provide options to give closest 12-tone and 24-tone representations, using the canonical note names (G3, etc Gdb3, etc)

Area: Frequency Comparison

## How this was settled

The request was filed on 8 August and not picked up until 9 August, by which time `fix-note-naming`, `drop-the-x-edo-marker`, `faster-chord-search-scheme` and `pin-chord-on-a-note` had all landed and changed what it means. **No questions were put to the author**: the pipeline is being run without bringing planning concerns to them, so every open point below was weighed and chosen here, with what was rejected and why written beside it so any of it can be reversed by reading this file alone.

## The confirmed reading

Every chord in the table of chords that fit gains a second way of being read: **its notes spelled as ordinary letter names on the nearest twelve-tone or twenty-four-tone grid** — `C4 E4 G4 B4`, `C4 E𝄲4 G4 B𝄲4` — in a column of its own, with one control in the Settings window saying which grid, or turning the column off. Nothing about how a chord is found, ranked, stored, keyed, pinned, played, or named changes.

### Half of the request is already delivered, and this is the half that is missing

The chord as a twelve-tone or twenty-four-tone **chord** already exists and always has: set **Divisions of the octave** beside the results to 12 or to 24 and the row at the head of the table *is* the closest realization of your chord on that grid — each note taking the step nearest it, both realizations listed where a note sits exactly halfway, playable, pinnable, and puttable back in the chord field. That is the closest 12-tone and 24-tone representation of your chord, as a chord.

What that row cannot do is **say it in letters**. It reads `12(0 4 7)@C4`, and its notes read `12(0)@C4`, `12(4)@C4`, `12(7)@C4`, because `fix-note-naming` settled that a note is named from the term that produced it and never from the frequency it lands on. Letter names now survive in exactly two places — the quarter tone a hovered note on the plot reports, and a tab's own name — and neither is a chord.

So the request is read as asking for the surviving thing back, in a specific place: **the letter-name spelling, for every chord that fits, at both grids.** That is what is built.

### What such a name is, given the naming rules that have landed

A nearest-grid spelling is worked out **from the frequency**, which is precisely what a note representation and a note display name are forbidden to be. It is therefore neither of those, and it never becomes either:

- It is **not** the row chord's representation. The row chord keeps `14:18:21:27@261.622613Hz` for storage, keying, equality, pinning and the chord history, exactly as today.
- It is **not** any of that chord's note display names. Its notes go on reading `5/4@…`, `19(6)@G3`, `(435)@C4` wherever they are drawn, on the plot, beside the volume sliders and in the anchor-note dropdown.
- It **is**, read on its own, a perfectly good **chord representation of a different chord** — the row's chord with every note moved to the nearest grid pitch. `C4 E4 G4` is text the chord field already takes, standing on its own, naming three pitches. Nothing in the grammar, the reader, the writer or the saved format has to change to make that true; it is true today.

That is the whole resolution: the spelling is drawn as plain text and is a representation of a rounded neighbour chord, never of the chord in the row. Since the app already offers that neighbour chord as a first-class object — the scale row at 12 or 24 divisions — this request adds **no** control for putting the spelling into the field, pinning it, or playing it. It adds a way to read.

## Worked examples

Base note `C4`, concert pitch 440, decimals 2 throughout. The 24-tone spelling uses the quarter-tone symbols where the font can draw them and `z`/`d` where it cannot, exactly as tab names and the plot's hover already do.

### The example chord a first visit opens on

Chord field `0, 435, 702, 1137`. The search answers `14:18:21:27`, sliding to fit, so its notes sound at about 261.62, 336.37, 392.43 and 504.69 Hz.

| Setting | The `Chord` column reads | The nearest-names column reads |
|---|---|---|
| Off | `14:18:21:27` | *(no column)* |
| 12-tone | `14:18:21:27` | `C4 E4 G4 B4` |
| 24-tone | `14:18:21:27` | `C4 E𝄲4 G4 B𝄲4` |

The supermajor third sits 35 cents above E4 and 15 below the half sharp, so the two grids give different letters — which is the case the reader wants the choice for. Hovering the cell gives the same chord written exactly in letters, each note carrying its distance from the pitch it is named after: `C4-0.02 E4+35.07 G4+2.55 B4-62.6` at the twelve-tone setting (figures approximate; the builder computes them).

### A chord on the scale, where the two grids agree

Chord field `0 400 700`, divisions 19. The row at the head of the table reads `19(0 6 11)`, its notes standing 0, 378.95 and 694.74 cents above C4.

Nearest 12-tone: `C4 E4 G4`. Nearest 24-tone: `C4 E4 G4`. Identical, because none of the three notes is near a quarter tone. About half of all notes read alike at the two settings, which is why one column with a choice beats two columns side by side.

### The request's own example spelling

A pitch three quarter tones below G3 — the request writes it `Gdb3` — is 179.68 Hz. The column spells it `F♯3` at the twelve-tone setting and `F𝄲3` at the twenty-four-tone setting.

**It is not spelled `Gdb3`, and that is deliberate.** The app's naming table has held one rule since before this request: every one of the 24 quarter tones has a name carrying exactly one accidental, and the three-halves spellings are written as a half step from the neighbouring letter. `G𝄳♭3` and `F𝄲3` are the same pitch; the app writes the second one everywhere already, in tab names and in the plot's hover. Changing that to satisfy this request's example would rewrite naming across the whole app and break the round-trip criterion. Reversible if the author wants the two-accidental spellings: it is one table in the pitch-naming library, and it would have to change everywhere at once.

### A note sitting exactly on the line

A note 50 cents above C4 is as near C4 as it is to C♯4. The column reads `C♯4` at twelve tones — a tie takes the upper name, one spelling, not two — and `C𝄲4` at twenty-four tones, where it is exactly on a grid pitch. This is a spelling rather than a realization, so unlike the scale rows at the head of the table it never lists both neighbours.

## Decided without asking

Each of these was open in the request. Each was weighed here.

**1. Options means one column plus one control, not two columns.** Rejected: a permanent `12-tone` column and a permanent `24-tone` column. The two read alike for roughly half of all notes, which makes a wide table wider to say the same thing twice, and the results table already carries eight columns inside a fixed-height horizontal scroller. One column whose header says which grid is in force — `Nearest 12-tone` or `Nearest 24-tone` — tells the reader the setting without opening Settings.

**2. Off, 12-tone, 24-tone, opening on 12-tone.** Rejected: opening Off. A feature nobody finds is a feature not delivered, and the twelve-tone spelling is the one nearly every reader wants — it says what the chord is against a piano. The cost is stated plainly: every project, saved or not, gains a column on the day this ships. Turning it off is one control away, and the setting travels with the project.

**3. The control goes in the Settings window, not on the search-settings line.** The line beside the results holds what changes **which chords are found** — the lowest number limit, the tolerance, the anchor note — and the divisions, which decide which rows exist. This changes nothing about what is found; it changes **how the answers are read**, which is what the Settings window already holds: the decimals, how many results are kept, and whether a chord's pitch goes into the base note field. That line has just gained the anchor-note dropdown as its fourth control and a fifth would crowd it. Rejected: a fifth control beside the results.

**4. Names alone in the cell; the offsets are on the hover.** Rejected: drawing `C4 E4+35.07 G4+2.55 B4-62.6` in the cell. The request asks for the *closest* 12-tone representation, which is the rounded chord, not the exact chord respelled; the offsets triple the width and duplicate what the deviation column is for. But hiding the rounding entirely would be dishonest, so the cell's hover gives the exact form, every note carrying its distance in cents from the pitch it is named after, in full and never shortened. That text reads back into the chord field as the row's own frequencies, so the information is there without the width. It follows the app's existing habit that hovering gives back what the drawing left out.

**5. No new control on the row.** Rejected: a button putting the spelling into the chord field or onto the plot. The rounded chord already exists as a playable, pinnable, put-in-field row — set the divisions to 12 or 24 — so a second route to it would be a second way of doing one thing, and a press inside a row cell would fight the row's own press, which pins the row's chord. The cell is text; it can be selected and copied like any text.

**6. Every row gets the column, scale rows included.** At 12 divisions the scale row's own name and its nearest-names cell name the same pitches, which reads as confirmation rather than repetition, and one rule over all rows beats a rule with an exception in it.

**7. The column is read off frequency alone, so the base note never touches it.** Unlike the `Chord` column, whose anchor is dropped when it stands on the reference pitch, this column reads the same whether the base note is typed `C4` or `261.625565Hz`.

**8. The notes are spelled in the chord's own note order.** A chord held on one of your notes is written `6:4:5` with the anchor's whole number first, and its notes stand in that order everywhere — the volume sliders, the plot numbering, the deviation columns. The spelling follows, so name *n* answers whole number *n*, out of pitch order where the chord is.

**9. A note no name reaches makes the whole cell read `—`.** The same dash every other column uses for a chord with nothing to say. It takes a non-finite or non-positive frequency to get there.

**10. Nothing outside the results table changes.** Not the plot, not the strip, not the chord history, not the chord in the field, not the tab names. The request says *on chords that fit*, and the plot's hover already reports the nearest quarter tone per note.

**11. The concert pitch comes from the store.** `choose-what-note-a4-is` is READY and unbuilt, and left a standing note for this request: every name here hangs off the same anchor it makes settable, so a name worked out against a hard-coded 440 would disagree with every other name on the page the moment a reader sets 432. **This request lands after it**, and the naming reads `concertPitchHz` from the store, there being no constant left to read.

## The plan

Base commit: `fb91900` (`main`'s head; the branch was renamed from `master` during this run).

Build order: **after `choose-what-note-a4-is`**, for reason 11 above. Everything named below is named in the shape that request leaves it in.

### What the app does once this lands

The Settings window holds a third setting, **Nearest names**, saying which grid the chords that fit are spelled on: **12-tone**, **24-tone**, or **Off**. It opens on 12-tone and travels with the project.

While it names a grid, the table of chords that fit carries a column after `Chord`, headed `Nearest 12-tone` or `Nearest 24-tone`, giving every chord in the table — the realizations on your scale and the ratio chords alike — as ordinary letter names on that grid, in the chord's own note order: `C4 E4 G4 B4` at twelve tones, `C4 E𝄲4 G4 B𝄲4` at twenty-four. Each note takes the name nearest the pitch it sounds at, one name per note, a note exactly between two names taking the upper one. Quarter tones are drawn with the proper symbols where the font can draw them and as `z` and `d` where it cannot, as every other name on the page is. Hovering a cell gives the same chord in letters with each note's distance in cents from the pitch it is named after, in full, which is text the chord field takes.

The spelling is a way of reading and nothing more. Every chord is still kept, keyed, compared, pinned and played as its own representation, and every note of it is still named from the term that produced it, so nothing in the strip, on the plot, in the chord history or beside the volume sliders moves. The reader who wants the twelve-tone chord itself — to play it, pin it, or put it in the field — sets **Divisions of the octave** to 12 and takes the row at the head of the table, as they always could.

Setting **Off** takes the column away and leaves the table exactly as it is today.

### Which files change and what each change is

**`src/lib/pitchNames.ts`** — `formatPitchName` becomes `nearestPitchName(hz, grid, style, concertPitchHz)`, where `grid` is 12 or 24; the twelve-step case takes every second entry of the table already there, so the two grids share one table and one octave-numbering rule. Its two present callers — the plot's hover readout and the tab names — pass 24 and are otherwise untouched. Beside it, one function giving a chord's notes spelled on a grid, and one giving that same chord in letters with each note's offset in cents from the pitch it is named after, written through `writeOffsetCents` so it reads back. Both take frequencies, so neither knows what a row or a chord representation is.

**`src/store/rememberedState.ts`** — a `nearestNames` field beside `decimals`, holding 12, 24, or null for off, and a `{ type: 'setNearestNames'; nearestNames: 12 | 24 | null }` action.

**`src/store/reducer.ts`** — the field's opening value, 12, and the case holding a kept value.

**`src/store/history.ts`** — `'nearestNames'` joins the `settings` list of fields undo leaves alone, and `setNearestNames: 'recordsNothing'`.

**`src/store/projectFile.ts`** — `FORMAT_VERSION` up one, keyed at build time against whatever the other requests in this run have raised it to. `results.nearestNames` written and checked, turning down anything but 12, 24 or null, and one migration step adding `nearestNames: 12`.

**`src/components/SettingsMenu.tsx`** — a **Nearest names** dropdown under **Results shown**, with `Off`, `12-tone` and `24-tone`, and a help aside saying what the column gives and what it is not.

**`src/components/CandidateTable.tsx`** — the column, drawn between `Chord` and `Complexity` while a grid is named, its header saying which grid. It holds the accidental style in state from `supportedAccidentalStyle`, as the plot and the tab names each do, and reads the grid and the concert pitch from the store as it already reads the decimals.

**`src/styles/results-table.css`** — a width for the new column, the table keeping its fixed window and scrolling sideways as it does now.

`src/lib/chordRow.ts` is **not** touched: the spelling is a way of drawing frequencies rather than something a column says about a chord, and the hook that builds the rows knows nothing of the font.

### Criteria in `ACCEPTANCE.md`

A new section after **Finding ratio chords**:

> ## Every chord that fits can be read as letter names on the nearest grid
>
> - **Nearest names**, in the Settings window, spells the chords that fit as letter names on the nearest twelve-tone or twenty-four-tone grid, or takes the column away. It opens on twelve tones and is the same in every tab. **[test]** **[browser]**
> - The column stands after the chord itself and its header says which grid is in force, so the setting is readable without opening the Settings window. **[test]** **[browser]**
> - Every chord in the table is spelled, the realizations on your scale and the ratio chords alike, each note taking the name nearest the pitch it sounds at, one name per note. **[test]**
> - A note lying exactly between two names takes the upper one, a spelling naming one pitch per note rather than listing every equally near neighbour. **[test]**
> - The two grids differ exactly where a note lies nearer a quarter tone than a semitone: the chord `14:18:21:27` answering `0, 435, 702, 1137` against C4 is spelled `C4 E4 G4 B4` at twelve tones and `C4 E𝄲4 G4 B𝄲4` at twenty-four. **[test]**
> - A chord's notes are spelled in the chord's own note order, so a chord written anchor-note-first is spelled anchor-note-first. **[test]**
> - The spelling is read off the pitches the chord sounds at, so it reads the same whether the base note is typed `C4` or `261.625565Hz`. **[test]**
> - Hovering a spelling gives the same chord in letters with each note's distance in cents from the pitch it is named after, in full, and that text read into the chord field sounds the chord's own frequencies. **[test]** **[browser]**
> - The spelling is never kept, keyed, compared, pinned, or handed to a field by the app: a chord is still kept and keyed as its own representation, and its notes are still named from the terms that produced them wherever they are drawn. **[test]**
> - Turning the setting off leaves the table as it stands without it. **[test]** **[browser]**
> - The spelling reads against the pitch A4 stands at, as every other name on the page does. **[test]**
> - The reader who wants the chord on that grid rather than the spelling of it sets the divisions of the octave to 12 or 24 and takes the realization at the head of the table, which plays, pins, and goes back into the chord field. **[browser]**

Rewritten, under **Naming one note of a chord** — the criterion that says letter names appear only where one was typed, which the new column would otherwise contradict:

> - Alphabetical note names appear only where one was typed: a note that was not typed as a note name is never named after the quarter tone nearest it. The nearest-names column beside the results, the quarter tone under a hovered note on the plot, and a tab's own name are read off frequency by design and are not a note's name. **[test]** **[browser]**

Added, under **Nothing on the page changes height**:

> - The page is the same height whether the nearest-names column is shown or hidden, and at either grid. **[browser]**

### Tests

- **`src/lib/pitchNames.test.ts`** — a pitch three quarter tones below G3 is `F♯3` on the twelve-step grid and `F𝄲3` on the twenty-four-step grid; a note 50 cents above C4 is `C♯4` and `C𝄲4`; a name read back lands within half a semitone of the frequency it was made from on the twelve grid and within a quarter tone on the twenty-four; the octave rolls over between B3 and C4 on both grids; both grids read against the concert pitch given.
- **`src/lib/pitchNames.test.ts`**, the chord-level functions — the four notes of `14:18:21:27` fitted to `0, 435, 702, 1137` spell `C4 E4 G4 B4` and `C4 E𝄲4 G4 B𝄲4`; a chord written anchor-note-first spells in its own note order; the form carrying offsets read through `parseChordInput` gives back the frequencies it was made from.
- **`src/components/CandidateTable.test.tsx`** — the column is drawn after the chord with the header naming the grid, gives a known row's spelling, changes header and contents with the grid, and is absent while the setting is off; the row's own chord text and its hover title are unchanged by any of it.
- **`src/components/SettingsMenu.test.tsx`** — the dropdown opens on 12-tone and keeps each of the three settings. (New file, or the one `choose-what-note-a4-is` creates, whichever exists when this is built.)
- **`src/store/reducer.test.ts`** — the setting opens at 12, keeps 24 and off, and records nothing.
- **`src/store/history.test.ts`** — Ctrl+Z leaves the setting where the reader put it.
- **`src/store/projectFile.test.ts`** — the new version joins the walk-forward test; a project of the version before this step opens spelling at twelve tones; a project holding anything but 12, 24 or null is turned down.

### Confirmed in the running app

- On a first visit, read the column beside `14:18:21:27` — `C4 E4 G4 B4` — then set the grid to 24 and read `C4 E𝄲4 G4 B𝄲4`, the header following each time.
- Hover the cell and read the exact form; copy it into the chord field and confirm the search answers `14:18:21:27` again.
- Set the grid to Off and confirm the table is as it is on `main` today.
- Measure the page height across Off, 12-tone and 24-tone against the states already listed, since the table gains a column.
- Narrow the window until the table scrolls sideways and confirm the header still stays put and the card keeps its height.
- On a browser whose font cannot draw the quarter-tone symbols, confirm the twenty-four-tone spelling falls back to `z` and `d` rather than boxes, as the tab names do.
- Save a project at 24-tone, start a new project, open the file back, and confirm it opens at 24-tone.

### Other documents

- **`README.md`** — the paragraph on the table of chords that fit gains a sentence saying every chord in it can also be read as letter names on the nearest twelve-tone or twenty-four-tone grid. A new bullet under **What each control does**, after **Results shown**: **Nearest names** — which grid the chords that fit are spelled on in letters, twelve tones, twenty-four, or off; it is a way of reading the answers and changes nothing about what is found, what is kept, or what a note is called, and the chord *on* that grid is the realization at the head of the table when the divisions are set to it. The sentence *Alphabetical note names appear only where you typed one* gains the same exception the criterion gains.
- **`FORMAT.md`** — the document gains `"nearestNames": 12` under `results`; the field list gains `results.nearestNames` — which grid the chords that fit are spelled on in letters, `12`, `24`, or `null` for a table without the column, belonging to the page as the ranking does; the version list gains this step, saying a project carried forward is spelled at twelve tones.
- **`GRAMMAR.md`** — no change. Nothing new may be typed, and nothing new is written out: `C4 E4 G4` and `E4+35.07` are shapes that read today.
- **`ARCHITECTURE.md`** — no change. Everything new lands in `src/lib/pitchNames.ts`, which is not one of the files that document lists, and no hook or component is added.
- **`ACCEPTANCE.md`** — as above.

### Where this meets the other live requests

- **`choose-what-note-a4-is`** — the one hard ordering. It makes the anchor every name here hangs off settable and left this request a standing note to read the concert pitch from the store; this lands after it and does so. Building this first would put a hard-coded 440 into a column sitting beside names that move, which is the one way these two can disagree on screen.
- **`chord-offset-slider`** (`Bend (c)`) — it moves every note of a tab's chord after its pitch is worked out, so the chords that fit move with it and their spellings follow, the column reading frequencies. No shared code and no conflict.
- **`page-spacing-and-message-placement`** — the only real meeting point. Both touch the results table's own width and the page's fixed heights. Whichever builds second re-measures the height and the sideways scroll with the column shown at both grids.
- **`glide-between-back-to-back-chords`**, **`more-sounds`**, **`note-volume-panel-order-and-tooltip`**, **`sound-bar-shrinks-and-says-bpm`**, **`hotkeys-named-in-tooltips`** — nothing shared. Note that `note-volume-panel-order-and-tooltip` shows a note's *name*, which stays a note display name and is untouched by this.
- **Every request stepping the saved format** — this steps it too, keyed at build time against whatever it reads then.
