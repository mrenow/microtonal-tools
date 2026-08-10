# Two checkboxes put the nearest semitone and quarter-tone chords at the top of the table

## As it was written

> Remove nearest 12 tone column, rather, have two vertically stacked checkboxes in the chords taht fit panel that toggle adding a Nearest semitone and quater-tone chords, as the first entries.
> Order in the chord table:
> - semitone chord
> - quarter tone chord
> - divisions of the octave chords
> - The rest of the ratio chords
>
> By default, tick both.
>
> Also, allow the divisions of the octave setting to be cleared, in which case no division of the octave chord is shown.
>
> Also, perform a migration to set all divisions of the octave = 12 or 24 settings to null, as they now get superceded by the new feature (though someone entering 12 or 24 in future should be allowed to without any commentary.)

## Area

The chords-that-fit panel and its table, the divisions-of-the-octave setting, and the saved format.

## History this request revises

`closest-12-and-24-tone-representations` landed on 8 August as commit `7ecb2a1`, format 23. It added a column giving the letter-name spelling of a chord's nearest 12- and 24-tone reading, plus one setting in the Settings window. That planner **deliberately added no row control**, on the reasoning that setting divisions of the octave to 12 or 24 already put such a chord at the head of the table, so a second route to the same object would be a second way of doing one thing. This request asks for exactly that row control and takes the column away.

Two findings from that work still hold and bear on this one:

- Such a name is worked out from frequency, so it is neither a chord representation nor a display name — both are forbidden to be derived that way.
- Every quarter tone carries exactly one accidental, so the spelling the original request asked for (`Gdb3`) does not appear; that pitch is spelled `F𝄲3`.

## Status

Planned 10 August 2026 against `main` at `fe67a9f`. Nothing was asked of the user: the pipeline is running on its own, so every open point below was decided here and is recorded with what was rejected and why.

---

## The confirmed reading

The Nearest names column and its Settings-window control go. In their place, the chords-that-fit panel gains two checkboxes, one above the other, each adding one chord to the head of the results table: **the nearest semitone chord** and **the nearest quarter-tone chord**. Both are ticked when the app opens and in every project carried forward. The divisions-of-the-octave box may be left empty, and an empty box lists no chord on a scale at all. A project carried forward has every tab holding 12 or 24 divisions emptied, since those two settings were how a reader used to reach these chords; typing 12 or 24 back afterwards is kept, and nothing is said about it.

### The load-bearing decision: which grid "nearest semitone" means

There are two candidate readings, and they are **not** the same chord.

- **On the tab's own octave** — the chord divisions-of-the-octave 12 already gives: a 12-step grid standing on the tab's base note, written `12(0 4 7 11)@C4`.
- **On the naming grid** — the grid every note name in this app is read against, standing on the concert pitch: written `C4 E4 G4 B4`.

Measured, on `main`, for the chord `0, 435, 702, 1137`:

| base note | grid on the tab's octave | grid the names are read on |
| --- | --- | --- |
| `C4` | `12(0 4 7 11)@C4` — 261.6256, 329.6276, 391.9954, 493.8833 Hz | `C4 E4 G4 B4` — the same four frequencies |
| `C4+13` | `12(0 4 7 11)@C4+13` — every note 13 cents sharp of a named pitch | `C4 E4 G4 C5` — a different chord, the top note landing on C5 rather than B4 |

**The naming grid is what is being built.** Four reasons, in order of weight:

1. On the tab's own octave the feature adds nothing the divisions box does not already give — which is precisely the argument the last planner used to refuse this control, and the user has overruled it. Overruling it means asking for something the divisions box does not give.
2. The name would be false. At base note `C4+13` the chord `12(0 4 7 11)@C4+13` is 13 cents from every semitone in the world; calling it "the nearest semitone chord" is a claim about pitches it does not make. The naming-grid chord is the nearest semitone chord at any base note.
3. The request's own lineage. `closest-12-and-24-tone-representations` asked for absolute letter names (`Gdb3`), and this request replaces that column with these rows.
4. It explains the migration. Divisions 12 and 24 are cleared because readers were using them to approximate this; on the naming grid they are superseded exactly, on the tab's octave they would only be duplicated.

The cost, taken knowingly: at an on-grid base note (`C4`, `440Hz`, anything named) the two readings coincide exactly, so most readers will never see the difference. The one place it shows is a base note that is not itself a named pitch, and there the new rows are the correct ones.

### What the rows are, as objects

A nearest-grid chord is written as its own note names, space separated — `C4 E4 G4 B4`, `F𝄲3 A4 C𝄳5`. Measured: all three of `C4 E4 G4`, `F𝄲3 A4 C𝄳5` and `Cz4 Ed4 G4` read as chord representations of the general kind and come back character for character, so such a row plays, pins, goes into the chord field, and is drawn on the plot exactly as any other row is. FORMAT.md already lists `C4 E4 G4` as a shape a pin may hold, so nothing about pinning widens.

This does not break the finding it inherits. The names are still worked out from frequency and are still neither a chord representation of one of your notes nor a display name of one: nothing about how the notes of *your* chord are named changes. What is new is a **chord of the app's own making, built from those names** — the same standing as a chord fitted to a scale, which is also built rather than typed.

## Worked examples

All measured against `main` at `fe67a9f`, concert pitch 440 Hz, both boxes ticked.

**1. The example chord a first visit opens on — `0, 435, 702, 1137` on C4, divisions empty.**

| | Chord | Complexity | Cycle | Limit | Deviation |
| --- | --- | --- | --- | --- | --- |
| 1 | `C4 E4 G4 B4` | — | — | — | −37.00 – 0.00 |
| 2 | `C4 E𝄲4 G4 B𝄲4` | — | — | — | −2.00 – 15.00 |
| 3… | `14:18:21:27` and the rest of the ratio chords | 14 | 8.56 | 7 | −0.08 – 0.04 |

Caption: *the nearest semitone chord, the nearest quarter-tone chord, then the 40 closest ratio chords that fit.*

**2. The same chord with divisions typed back to 19.** A third row joins between them: `19(0 7 11 18)@C4`, the realization on the tab's own scale, exactly as today. Caption: *the nearest semitone chord, the nearest quarter-tone chord, 1 on 19-EDO, then the 40 closest ratio chords that fit.*

**3. A chord already on the semitone grid — `0, 400, 700` on C4.** Both grids give the same chord: `C4 E4 G4` at twelve tones and `C4 E4 G4` at twenty-four. **One row is listed, not two** — the quarter-tone row is left out because the chord above it already names those pitches — and the caption says only *the nearest semitone chord*.

**4. An off-grid base note — `0, 435, 702, 1137` on `C4+13`.** Nearest semitone chord `C4 E4 G4 C5`, deviations running to −50.00 – +48.00; the divisions-12 realization the old route gave would have been `12(0 4 7 11)@C4+13`, a different chord. This is the case the reading above turns on.

**5. Two notes that round to one name — `0, 30` on C4.** The nearest semitone chord is `C4 C4`: a real chord, whose text is kept as written but which draws and sounds as the one pitch it names, since the app collapses notes at the same pitch. Its deviation still reads both notes, `−30.00 – 0.00`, because the miss is worked out per note of your chord before the collapse.

**6. A chord with a note below C0.** No nearest-grid row at all, either box. Measured: a note at 8 Hz is named `C-1`, and `C-1` read back is not that pitch but the note C lowered by one cent, so the name is refused rather than shown. Below 16.351598 Hz (C0 at concert pitch 440) no name reads back to the pitch it was made from, so the row is left out.

## Questions, and the answers they got

Nobody was asked. Every one of these was decided here.

1. **Which grid does "nearest semitone" mean — the tab's octave divided in twelve, or the grid the note names stand on?** *Decided: the grid the note names stand on, anchored at the concert pitch.* Reasoning and measurements above. **Rejected:** the tab's own octave, because it would make the feature a duplicate of the divisions box — the very thing the last planner refused to build — and because at an off-grid base note the row would carry a name that is not true of its pitches.

2. **What are the two rows ranked and sorted as, given the search never finds them?** *Decided: they are not ranked at all.* They stand at the head of the table in the order the request gives — semitone, quarter tone, then the chords on the tab's scale, then the ratio chords — under every ranking, exactly as the scale rows already do. The ranking is a way of reading the ratio chords against each other, and neither of these was found by ranking anything. **Rejected:** ranking them among the ratio chords, which would make a chord the search cannot find compete for the places the search kept.

3. **What do their Limit, Complexity and Cycle columns say?** *Decided: `—`, all three*, the same as a chord played on a scale, and for the same reason: a chord built from no whole numbers has no gradus, no common multiple and no prime to report. The Deviation column is filled in, worked out per note of your chord against the named pitch it took.

4. **What happens when the nearest semitone chord and the nearest quarter-tone chord are the same chord?** *Decided: one row.* The later of the two is left out when it names the same pitches as one already listed above it, and the caption names only the row that is there. Measured as common, not rare: any chord already near the twelve-tone grid gives it (`0, 400, 700` does). This dedup runs over the head of the table only — semitone, then quarter tone, then the tab's scale rows — first one wins. **Rejected:** listing both, which would key two React rows on one string and would light both rows when one of them is pinned.

5. **What happens when a nearest-grid chord and a ratio chord the search found are the same chord?** *Decided: both are listed, as they are today.* Measured on `main`: the chord `0, 1200` on C4 at divisions 12 already lists `12(0 12)@C4` and the ratio chord `1:2`, which name identical pitches. The ratio row carries a complexity, a cycle and a limit that the other row cannot, so dropping either loses something the reader came for. This is pre-existing and stays as it is.

6. **What does the reader lose when the letter-name column goes?** *Decided: the per-row spelling goes, and nothing replaces it.* The user asked for the column to go. What survives is that the two chords the column was most often read for are now objects in their own right at the head of the table — playable, pinnable, and puttable back into the chord field, which the column never was. The hover text that gave each name with its offset in cents goes with the column. **Rejected:** keeping the spelling as hover text on the two new rows, which would leave one kind of row hovering differently from every other for no rule anyone could state.

7. **Are the checkboxes per tab or shared by the page?** *Decided: shared by the page*, under `results` in the saved project, where the setting they replace lived and where the ranking, the decimals and the results count already live. They change how answers are read, not which are found, and the reader who ticks them means it for the whole project.

8. **Where on the panel do they go?** *Decided: at the right-hand end of the panel's head, one above the other, beside the search settings line* — the arrangement `the-two-playback-checkboxes-overflow` settled for the Sound Bar's pair. They do not join the search settings line itself, by the rule an earlier planner set for that line: it holds what changes which chords are found. Both the head and the settings line already wrap, so the pair drops to its own line rather than being drawn outside the card. Confirmed in the running app at build time.

9. **What does a project that had Nearest names turned off open with?** *Decided: both boxes ticked.* The user said tick both by default, and the setting being carried forward from is a different thing — a spelling on every row, not two chords at the head of the table.

10. **What does a new tab's divisions box open at?** *Decided: empty.* Today it opens at 12, and 12 is exactly what is being cleared everywhere else; opening a new tab at a value the migration exists to remove would put the duplicate row straight back.

11. **Which style are the quarter-tone accidentals written in, given the row's text is stored?** *Decided: whichever the browser can draw*, as the column did — `F𝄲3` where the font carries the symbols, `Fz3` where it does not. The landed criterion that a name never renders as an empty box holds either way. The cost, recorded: a pin made in one browser is stored in the spelling that browser could draw, and opening it elsewhere shows that spelling, since text is kept as written and never converted. It still matches the same chord anywhere, sameness being by pitch.

12. **What does an empty divisions box do to everything else that reads the setting?** *Decided, having read every reader.* Only four places read it: the fit onto a scale (which lists nothing), the caption (which drops its `N on 19-EDO` phrase), the box itself (which draws empty), and the saved project (which accepts `null`). Nothing else — not the plot, not the strip, not the player, not the chord reader, not a pinned realization, which holds its own divisions in its own text and is untouched by the box at any time.

13. **What becomes of the empty-table message?** *Decided: it becomes reachable again, and stays.* A build note from `pin-chord-on-a-note` recorded that branch as unreachable, since a readable chord always listed a scale row. With the divisions box empty and both boxes unticked, a chord that no ratio chord fits now lists nothing, so the message has a case again.

## The plan

### What the app does once this lands

The chords-that-fit panel carries two checkboxes at the right of its heading, one above the other: **Nearest semitone chord** and **Nearest quarter-tone chord**, both ticked. Each puts one chord at the head of the results table — your chord's notes each moved to the nearest pitch of the twelve-tone, or the twenty-four-tone, naming grid, written in letters as `C4 E4 G4 B4`. Those two chords stand above the chords on the tab's own scale, which stand above the ratio chords, under every ranking. Each says how far it misses at its worst either side, and nothing in the Complexity, Cycle or Limit columns, having no whole numbers to read. Each plays, pins to the plot, and goes back into the chord field as its own letters.

The Nearest names column and its setting are gone.

Divisions of the octave may be left empty, and an empty box lists no chord on the tab's scale. A project made before this opens with any tab set to 12 or 24 divisions emptied, and both boxes ticked; a tab set to anything else keeps it. Typing 12 or 24 into the box afterwards keeps 12 or 24, and the table lists that realization beside the nearest-grid chords, saying nothing about the two being close.

### Which files change, and what each change is

**New — `src/lib/nearestGridChord.ts`.** Your chord's notes laid onto the grid the note names stand on: one name per note, the miss in cents per note, the frequencies, and the chord written out in full as those names. Nothing where the chord has no notes, and nothing where any note's name does not read back to the pitch it was made from — which is the printer's own round-trip rule and is what keeps a note below C0 from being written `C-1` and read back as the note C one cent low. Carries its own `.test.ts`.

**`src/lib/scaleFit.ts`** — `fitChordInScale` takes divisions of `number | null` and lists nothing for an empty setting, so the one sentence about a scale with no divisions to speak of covers the empty box too.

**`src/lib/chordRow.ts`** — `playedOnTheScale: boolean` becomes `kind: 'nearestSemitone' | 'nearestQuarterTone' | 'onTheTabsScale' | 'ratio'`, since the caption, the row styling and the criteria all now have to tell three kinds of non-ratio row apart. New `nearestGridChordRow`, filling Complexity, Cycle and Limit with nothing and the deviation from the per-note misses.

**`src/hooks/useChordsThatFit.ts`** — builds the two nearest-grid chords when their boxes are ticked, puts them at the head of `rows` before the scale fits, and leaves out any head row naming pitches a head row above it already names. Holds the accidental style once. `scaleChordCount` is joined by counts for the two new kinds so the caption can read the rows rather than the checkboxes.

**`src/components/CandidateTable.tsx`** — the Nearest names column, its header and its hover text go, with `nearestChordNames`/`nearestChordNamesWithOffsets` and `supportedAccidentalStyle` no longer read here. The scale-row styling is drawn for every row that is not a ratio chord.

**New — `src/components/NearestChords.tsx`** — the two checkboxes, reading the page's settings and dispatching to them. A card by the architecture's rule, since it reaches for the store.

**`src/App.tsx`** — the panel's head wraps the search settings and the new pair in one container, so the heading still stands alone at the left; passes the tab's divisions, now possibly empty, to the caption.

**`src/components/ResultsCaption.tsx`** — takes what is at the head of the table rather than a scale count, and names each part in turn: *the nearest semitone chord, the nearest quarter-tone chord, 1 on 19-EDO, then …*. Divisions of `number | null`, the EDO phrase appearing only where the box holds a number and a realization was listed.

**`src/components/SettingsMenu.tsx`** — the Nearest names dropdown and its paragraph go.

**`src/store/rememberedState.ts`** — `nearestNames: NameGrid | null` goes; `listsTheNearestSemitoneChord: boolean` and `listsTheNearestQuarterToneChord: boolean` arrive, with their two actions. `ChordTab.divisions` becomes `number | null`.

**`src/store/reducer.ts`** — `DEFAULT_NEAREST_NAMES` goes; both new settings default to true; `DEFAULT_DIVISIONS` becomes empty; the two new actions are handled.

**`src/store/history.ts`** — the settings list swaps `nearestNames` for the two new names, so taking back a change reaches them the same way.

**`src/store/fieldEntry.ts`** — the divisions field keeps an empty entry as empty, and keeps a whole number from 1 to 1200 as it does today; keeping an empty entry sets no divisions.

**`src/components/SearchSettings.tsx`** — the divisions box draws empty for no divisions.

**`src/store/projectFile.ts`** — one new step, **keyed at build time** rather than at a number named here, since `a-box-for-the-filter-limit` and `retire-the-decay-input` each take a step of their own and the order they land in is not settled. The step drops `results.nearestNames`, writes both new settings as `true`, and empties `search.divisions` on every tab holding 12 or 24. A tab whose divisions the box itself would refuse — missing, not a number, outside 1 to 1200 — is left exactly as it stands, so the reader still turns that project down; the discipline `withTheLowestNumberLimitBroughtDown` set. The version-3 step, which today hands a carried-forward tab `DEFAULT_DIVISIONS`, is pinned to the literal twelve it was written against, so changing the default does not change what an old step does; such a tab then reaches the new step and is emptied, which is right, since a version-3 project never chose twelve.

**Documents** — `FORMAT.md` (the shape, the `search` and `results` field lists, the version paragraph, and the new step's own sentence); `README.md` lines about the table opening on the scale realization, about where alphabetical names appear, the **Divisions of the octave** entry and the **Nearest names** entry; `ACCEPTANCE.md` as below. `ARCHITECTURE.md` gains one line for `nearestGridChord.ts` in the `src/lib` list. `GRAMMAR.md` is untouched — no syntax changes, and a chord of note names already reads.

### Acceptance criteria

**Removed whole:** the section **Every chord that fits can be read as letter names on the nearest grid**, all thirteen criteria. The behaviour goes, so the criteria go.

**New section, in its place — "The nearest semitone and quarter-tone chords head the table":**

- Two checkboxes stand at the right of the Chords that fit heading, one above the other: **Nearest semitone chord** and **Nearest quarter-tone chord**. Both are ticked until the reader says otherwise, and both are the same in every tab. **[test]** **[browser]**
- Each ticked box puts one chord at the head of the results table: every note of the chord in the field moved to the nearest pitch of the twelve-tone, or the twenty-four-tone, grid the note names stand on, written in letters. The chord `0, 435, 702, 1137` on C4 gives `C4 E4 G4 B4` and `C4 E𝄲4 G4 B𝄲4`. **[test]**
- The grid stands on the concert pitch, not on the base note, so the chord named is the nearest semitone chord wherever the base note sits: on a base note of `C4+13` the same chord gives `C4 E4 G4 C5`, which is not the realization the divisions of the octave 12 would give. **[test]**
- The two chords stand above the chords on the tab's scale, which stand above the ratio chords, and none of the three is moved by the column the results are ranked by. **[test]**
- Each of the two says how far it misses at its worst either side, worked out per note of the chord in the field, and says nothing in the Complexity, Cycle or Limit columns, being built from no whole numbers. **[test]**
- Each plays, is drawn on the plot by clicking its row, and its control puts it back in the chord field as its own letters, which then read to the pitches it sounds. **[test]** **[browser]**
- A chord already standing on the semitone grid names one chord on both grids, and it is listed once: `0, 400, 700` on C4 lists `C4 E4 G4` and no second row of the same pitches. **[test]**
- Two notes of the chord that take one name give a chord naming that pitch twice, whose deviation still reads both notes: `0, 30` on C4 gives `C4 C4` reading `−30.00 – 0.00`. **[test]**
- A chord with a note below the lowest pitch a name can be written for is given no such row, since a name that does not read back to the pitch it was made from would name another chord. **[test]**
- The names carry the proper quarter-tone symbols where the font can draw them and the letters you would type where it cannot, as every other name on the page does. **[test]** **[browser]**
- The commentary under Chords that fit names each part of the table in turn, so a table headed by both chords and one realization on a scale of nineteen reads *the nearest semitone chord, the nearest quarter-tone chord, 1 on 19-EDO, then the 40 closest ratio chords that fit.* **[test]** **[browser]**
- Unticking a box takes its chord off the table and its phrase out of the commentary, leaving everything else where it stands. **[test]** **[browser]**
- The two settings are kept with the project, and a project written before them opens with both ticked. **[test]**

**Rewritten in "A chord is offered on your scale before any ratio chord":**

- Old: *"The table of chords that fit opens with the chord as the scale plays it, above the ratio chords."* New: **"The chord as the tab's scale plays it stands above the ratio chords, below the nearest semitone and quarter-tone chords where those are shown. **[browser]**"**
- Old: *"The scale is set by the divisions of the octave beside the results, and stands on the reference pitch, repeating every octave."* New: **"The scale is set by the divisions of the octave beside the results, and stands on the reference pitch, repeating every octave. The box may be left empty, and an empty box offers no chord on a scale at all. **[test]** **[browser]**"**
- Added: **"A project written before the box could be emptied opens with every tab set to 12 or 24 divisions emptied, those being how a reader used to reach the nearest semitone and quarter-tone chords, and every other tab on the number it held. Typing 12 or 24 back into the box keeps it and lists that realization, with nothing said about it. **[test]** **[browser]**"**
- Added: **"A new tab opens with no divisions of the octave. **[test]**"**

**Rewritten in "Finding ratio chords":**

- Old: *"A chord played on a scale has no complexity, no cycle, and no limit to give, being built from no whole numbers."* New: **"A chord played on a scale, and a chord on the nearest semitone or quarter-tone grid, have no complexity, no cycle, and no limit to give, being built from no whole numbers. **[test]**"**
- Old: *"The chords played on the scale keep their place at the head of the list under every ranking."* New: **"The chords the search did not find — the nearest semitone chord, the nearest quarter-tone chord, and the chords played on the tab's scale — keep their place at the head of the list, in that order, under every ranking. **[test]**"**
- Old: *"With nothing listed, the table window itself carries the reason…"* — reworded only to note that this is reached with the divisions box empty and both checkboxes unticked, the case that makes the branch reachable again.

**In "Naming pitches between the semitones"** — no change. All ten criteria are about naming a pitch, which is unchanged; only the table column that displayed such names is going.

### Tests, and where they sit

- `src/lib/nearestGridChord.test.ts` — the grid standing on the concert pitch and not the base note (the `C4+13` case); one name per note; the per-note misses; the written form reading back to the pitches it was made from; nothing for a note below C0; nothing for no notes; both accidental styles; the grid moving with the concert pitch.
- `src/lib/chordRow.test.ts` — a nearest-grid row's four columns, three of them empty.
- `src/lib/scaleFit.test.ts` — no divisions lists nothing.
- `src/hooks/useChordsThatFit.test.tsx` — the order of the head of the table under each of the three rankings; the duplicate head row left out; each box on and off; an empty divisions box listing no scale row.
- `src/components/CandidateTable.test.tsx` — the Nearest names assertions go; the head rows draw with the same styling as a scale row and with `—` in three columns.
- `src/components/ResultsCaption.test.tsx` (in `CandidateTable.test.tsx`'s neighbour, `ResultsCaption.test.tsx`) — each combination of head phrases, including the empty divisions box.
- `src/components/SettingsMenu.test.tsx` — the Nearest names assertions go.
- `src/components/SearchSettings.test.tsx` — clearing the box keeps it clear; typing 12 keeps 12.
- `src/store/fieldEntry` coverage in `src/store/reducer.test.ts` — an empty entry keeps no divisions, and leaving the field mid-entry comes to the same change as pressing Enter.
- `src/store/projectFile.test.ts` — the new step on its own (12 and 24 emptied, 19 kept, a refused value left to be refused, both settings written true, `nearestNames` gone), and the version added to the walk-forward test.

### What the running app has to confirm

- The two checkboxes stand one above the other at the right of the Chords that fit heading, inside the card, at 1440 px and at a narrow window; the panel's head wraps rather than drawing anything outside the card, and the page height is unchanged against `main` with the table in the same state. Measured, not judged by eye.
- Ticking and unticking each box adds and removes exactly one row and one phrase of the commentary.
- A nearest-grid row plays through its own control, pins to the plot on a colour, is drawn there labelled by its own letters, and its put-in-field control lands the letters in the chord field, where they read with no message.
- The divisions box can be emptied by selecting its contents and pressing Enter, and by tabbing away, and the scale rows go; typing 12 brings a realization back beside the nearest semitone chord, with nothing said.
- The quarter-tone symbols draw as symbols in this browser rather than as boxes.

### Where this meets the other live requests

- **`a-box-for-the-filter-limit`** adds a `Limit at most` box between Tolerance and Anchor note on the search settings line. My pair sits beside that line, not in it, so no control is moved by either. What is shared is the room: both make the panel's head wider, and the head wraps. **This should land second**, so its browser measurement of the head is taken against the final set of controls; if it lands first, the filter-limit build should re-measure the head. Both also edit ACCEPTANCE.md's **Finding ratio chords**, in different criteria — whichever lands second re-reads the section.
- **The saved format** is at 24 with three requests each taking a step. Mine is keyed at build time and never names a number in the code.
- **`app-crashes-on-extreme-frequencies`** bounds every note to 0.001–1,000,000 Hz. It meets this only at the bottom: a note below 16.351598 Hz is inside its bound and still gets no nearest-grid row, for the separate reason that no name written for it reads back. Independent, and both hold together.
- **`migrate-the-lowest-number-limit`** has landed; nothing shared but the file the steps live in.
- **`retire-the-decay-input`** and **`more-colours-up-to-sixteen`** touch nothing here.

### Base commit

`fe67a9f` on `main`.

## What the build found

Built against `main` at `4077de8`, five builds on from the plan's base `fe67a9f`. The step landed at **28**, the `Limit at most` box having taken 27. Drift absorbed: the note names the rows are written as already carry capital letters; `C4 E4 G4` and a quarter-tone chord still read back character for character under the grammar that dropped the brackets; and the pitch bound of 0.001 to 1,000,000 Hz turns out to refuse the *high* end of the naming before the round-trip rule has to — a note at 999,999 Hz is nearest a name above a million, which reads as nothing, so no row — while the low end is still refused by the round trip alone, a name below C0 reading as a letter one cent low.

Two things measured in the running app that the plan did not foresee:

- **On a base note standing on a named pitch, the divisions-12 realization is the nearest semitone chord**, note for note, so the head of the table lists it once: the realization is left out as a duplicate and the caption says nothing of 12-EDO. Typing 12 back into the box is still kept and still says nothing, and at a base note off the naming grid — `C4+13` — the two are different chords and both are listed, the nearest semitone chord reading `C4 E4 G4 C5` against the realization's `12(0 4 7 11)@C4+13`. This is the cost the user accepted, seen from the other side: where the two readings coincide, the reader gets one row rather than two.
- **The "why the table lists nothing" branch is reachable again**, as the plan expected: with the divisions box empty, both boxes unticked and a chord no ratio chord fits (`0, 33, 67` on C4 at the usual settings), the table window carries its message.

The panel's head was measured with the `Limit at most` box present: at 1440 px the pair stands at the head's right-hand end, one above the other, inside the card, and the head is 63 px tall — exactly the height the search settings alone make it. At 760 px the controls drop below the heading and the pair takes a line of its own inside the card, with no horizontal overflow at either width.

The quarter-tone symbols are drawn as the typed letters in the browser used here (`C4 Ez4 G4 Bz4`), that browser's fonts carrying no glyph for them, so the fallback half of the accidental criterion was seen live and the symbol half rests on its test.
