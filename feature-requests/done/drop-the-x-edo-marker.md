# Remove "X-Edo" marker — use representation instead

Area: Frequency Comparison

---

## The reading that was agreed

A chord fitted to the scale is drawn today as two pieces — the steps `0 6 11` and a marker `19-EDO` beside them — and that marker exists nowhere in the input syntax. It is replaced by the chord's own **chord display text**, so a chord fitted to the scale reads `19(0 6 11)`, which says the same thing and reads back into the chord field as the same chord. The two-piece shape goes with it: a drawn chord stops carrying its steps and its scale as separate things, and every place a chord is named draws one plain run of text.

The removal reaches **everywhere the marker is drawn** — the results table's Chord column, a pinned chord's entry in the strip, the lane labels on the plot, and the spoken and hover labels that quote a chord. The word "EDO" survives in exactly one place, the sentence above the table that says `12 on 12-EDO, then 40 ratio chords`, where it names the tab's scale rather than marking a chord.

### Where the marker is today, and what it is doing

One function makes it, `scaleLabel(divisions)` in the scale-fit library, and a chord fitted to the scale carries it as its `scale` beside its `steps`. It reaches the reader in five places:

1. The results table's Chord column, boxed beside the steps.
2. A pinned chord's entry in the strip, the same boxed pair.
3. That chord's lane label on the plot, in a lighter hand, a box not being drawable around SVG text.
4. The spoken and hover labels that quote the chord: `Play 0 6 11 19-EDO`, `Take 0 6 11 19-EDO off the plot`, `Put 0 6 11 19-EDO in the chord field`.
5. The rule that two pinned chords "read alike" in the strip, which compares steps and scale and is what makes one of the two carry its pitch.

**What the reader would lose if it simply went.** The marker is the only thing telling `0 6 11` from a chord of three cent values. Dropped with the steps left behind, the column would read `0 6 11`, which typed back into the chord field is 0, 6 and 11 cents — a cluster inside a comma. So the replacement has to carry the divisions, and `19(0 6 11)` does.

**Nothing in flight delivers this.** `chord-display-decimal-places` routes that column through its display writer but deliberately feeds it today's text, saying there is nothing to shorten there. `any-chord-expression-is-a-representation` keeps `steps` and `scale` on a drawn chord and in fact **widens** the marker, naming the scale on any general chord whose divisions are not 1200. This request is what removes it.

## Worked examples

Base note C4 = 261.625565 Hz, divisions 19, chord field `0, 400, 700`, decimals shown 2.

1. **The scale row.** The notes fall on steps 0, 6 and 11 of nineteen, at 0, 378.947368 and 694.736842 cents, sounding 261.63 / 325.64 / 390.81 Hz. Today the Chord column reads `0 6 11` with `19-EDO` boxed beside it. After: **`19(0 6 11)`** — the chord display text of the representation `19(0 6 11)@C4`, whose anchor drops because it is already the reference pitch. It is narrower than today, and typed back into the chord field it gives those same three frequencies.
2. **The same tab on 12 divisions.** Steps 0, 4, 7. Today `0 4 7` + `12-EDO`; after, **`12(0 4 7)`**. The leading `12` stays even though twelve is the ordinary scale: without it the text is three cent values.
3. **A note below the base note.** Chord field `-400`, 12 divisions: the fit lands on step −4, and the row reads **`12(-4)`** where today it reads `-4` + `12-EDO`. Negative degrees are not new — the fit already produces them and the parser already reads them.
4. **The strip, the plot, and what is spoken.** Pin that first row. Its strip entry reads `19(0 6 11)` as one plain run with no box; its lane label on the plot reads `19(0 6 11)` in one hand with no lighter run; its play control is named `Play 19(0 6 11)`, its × `Take 19(0 6 11) off the plot`, and its ↦ `Put 19(0 6 11) in the chord field` — while ↦ goes on handing over the representation in full.
5. **A ratio row, which is where the anchor shows.** `4:5:6` fitted with no anchor note stands on a fundamental the search worked out, written `4:5:6@262.21718Hz`, so the column reads **`4:5:6@262.22Hz`**. Fitted while the Anchor note is the chord's first note, it stands on that note, is written `4:5:6@C4`, and the column reads **`4:5:6`**, the anchor being the reference pitch. So how tidy a ratio row reads follows from how it was anchored, not from any rule of this request's.

## Questions and answers

**1. Does the results table's Chord column draw the anchor too?** Answered, and the answer is about the chord rather than about the column. In the user's words:

> *"Depends: If we are anchoring a note, we can conceive of the base note as being set to the note currently being anchored upon. Note that this can be achieved by writing the reference note at the beginning for ratios (10:3:4) if reference is the top, and using negative scale degrees for scale rows. However, if there is no anchor note, and the chord is free to move, then we add the @…Hz, as we have no better way to express the Hz value."*

So there is no table rule and no strip rule: **every place draws the chord display text, and the anchor is whatever the chord's representation carries.** A chord held on a note is written against that note and carries no hertz; a chord free to slide carries the fundamental in hertz, there being no better way to write it. Which of those a chord is belongs to `pin-chord-on-a-note`, and this request draws the answer rather than deciding it.

**1a. Do negative scale degrees read today?** **They do, and nothing needs to add them.** A plain term that reads as a finite number is taken as that many steps of the scale in force, counted from the pitch the group stands on, and `-11` is a finite number like any other. Negative degrees are already produced as well as read: a chord field of `-400` on twelve divisions fits on step −4 today, and a test asserts that row's name. So no request owns adding this syntax — not this one, not `pin-chord-on-a-note`, not `note-base-syntax`.

**1b. Does anchoring a scale row contradict `pin-chord-on-a-note`?** **No, once two questions are kept apart.**

- **Which chords are offered.** `pin-chord-on-a-note` decided that the chords on your scale are not held on the anchor note, because they never slide and requiring a step to land exactly on one of your notes would empty those rows for nearly every chord. That is right and this request does not touch it.
- **What an answer is written against.** That is a separate question, and it is the one the user's answer reaches. It was put back to them and answered: **the tab's base note, always** — see below. So `pin-chord-on-a-note` keeps its plan unchanged, with no writing of scale rows added to it.

**2. How far does the removal reach?** Answered: **everywhere the marker is drawn.** The table, the strip, the plot's lane labels, and the spoken and hover labels. `steps` and `scale` leave a drawn chord entirely.

**3. Do the boxed scale and its lighter hand on the plot go with it?** Answered: **yes.** A chord is one plain run of text everywhere. `ChordName.tsx` and `chord-name.css` are deleted, and the criterion about the scale being boxed on the page and set in a lighter hand on the plot goes with them.

**4. What happens to the caption `12 on 12-EDO, then 40 ratio chords`?** Answered: **leave it.** "EDO" survives in that one sentence, where it names a scale rather than marking a chord. `faster-chord-search-scheme` keeps the same wording.

**5. The strip's rule that one of two pins reading alike carries its pitch after its name.** Answered: **drop it, and its criterion.** The anchor in a display text does that job wherever it is needed. Two pins can no longer read alike unless their display texts are the same text, which means the same terms on the same pitch.

**6. Build order.** Answered: **after `any-chord-expression-is-a-representation` and after `chord-display-decimal-places`.** Before the first, a chord on the scale is written `19@261.625565Hz(0 6 11)` — the form the user called cumbersome and poor on screen — and drawing it in the table would be a regression rather than this request. Before the second, there is no display writer and no rule dropping an anchor that is already the reference pitch, so the column would read `19(0 6 11)@C4` and every ratio row its fundamental to six decimals.

**7. What is a chord on the scale written against?** Answered: **the tab's base note, always.** Degrees are counted from it, negative below it, exactly as the fit already produces them. A scale row is written `19(0 6 11)@C4` and drawn `19(0 6 11)`, the anchor always dropping because it is already the reference pitch. So the Chord column gets shorter, which is what this request is for, and `pin-chord-on-a-note` keeps its plan unchanged with no writing of scale rows added to it.

What decided it: **on the user's own rule a scale row is never free to move.** Their rule adds an `@…Hz` only where a chord slides and there is no better way to write where it landed. A chord fitted to the scale stands on the tab's base note by construction, so it is never in that case and never needs an anchor written on it.

The two readings that were weighed against it, kept because both cost real work to settle:

- **Writing a scale row against the step its anchor note fell on** — the degrees renumbered from it, as `19(-11 -5 0)@(19(11)@C4)`. It names the right pitches: with the Anchor note on your third note, `700`, that note falls on step 11 at 390.805569 Hz, and the form reads back to 261.63 / 325.64 / 390.81 Hz, the same three. It was turned down because its display text keeps that anchor — step 11 is not the reference pitch — so the column would read **longer** than today's `0 6 11 19-EDO` rather than shorter, and because `pin-chord-on-a-note` would gain the writing of scale rows, which its plan excludes.
- **Writing a scale row against your own note** — `19(-11 -5 0)@(700@C4)`. This is **wrong on the numbers**, not merely undesirable. Your note at 700 cents is not where the scale's eleventh step falls, which is 694.736842 cents, so the chord moves up 5.26 cents and sounds 262.42 / 326.63 / 391.99 Hz. No note of it lands on the tab's grid, so it stops being the chord as the scale plays it.

## Decided without asking

- **The shading on scale rows in the results table stays.** It marks which rows are the scale's and is not the marker; nothing about it can be confused with a chord's own text.
- **The caption keeps its own wording** and is not routed through the display writer. It is a sentence about the tab's scale, not a chord being named.
- **A drawn chord loses `name`, `steps` and `scale` together**, rather than keeping `name` for the spoken labels. Two of the three would be dead and the third would be a second way to name a chord sitting beside the display text, which is how the marker survived this long.
- **The Help window's example of a group** is `any-chord-expression-is-a-representation`'s to rewrite when it turns the form around; it names no scale marker and is left alone here.

## The plan

Base commit: **`a0a6480`** — `main`'s head, the branch having been renamed from `master` during this run. The plan assumes `any-chord-expression-is-a-representation` and `chord-display-decimal-places` are both merged, per question 6.

### What the app does once this lands

Every chord the page names is drawn as one plain run of text: its chord display text, which is its representation with the numbers cut to the decimals shown and an anchor already standing on the reference pitch dropped. A chord fitted to the scale reads `19(0 6 11)` — the divisions leading its steps, in text that reads back into the chord field as the same chord — in the results table, in the strip, on its lane of the plot, and in what its play, ↦ and × controls say aloud and on hover. The scale is no longer set apart in a box or a lighter hand, there being no separate marker to set apart. A chord that stands on a pitch other than the reference pitch says so, in its own anchor, and one that stands on the reference pitch says nothing extra.

The sentence above the results table goes on reading `12 on 12-EDO, then 40 ratio chords.`

### Which files change and what each change is

**`src/lib/scaleFit.ts`** — `scaleLabel`, `scaleSteps` and `scaleChordName` are deleted. Nothing else in the file moves: the fit itself, its degrees and its residuals are untouched.

**`src/lib/drawnChord.ts`** — `DrawnChord` drops `name`, `steps` and `scale`. A chord is named from its `representation` by whoever draws it, through the display writer, so there is one way to name a chord and it is the same one everywhere. The two builders stop composing the three fields; everything else about them stands.

**`src/components/ChordName.tsx`** — deleted. There is no longer a two-piece chord name to lay out.

**`src/styles/chord-name.css`** — deleted, and its `@import` line goes from `src/App.css`.

**`src/components/CandidateTable.tsx`** — the Chord cell draws the row's display text in place of `<ChordName steps scale />`. The coloured key beside it, the row shading, and the number columns are untouched.

**`src/components/CentsPlot.tsx`** — `stripLabel` collapses to one line: every entry draws its display text, the sounding case and the pinned case ceasing to differ. `readsAlike`, `carriesItsPitch` and the `strip__pitch` span go with it. The lane label draws the display text with no `tspan` for the scale. The play, ↦ and × labels quote the display text where they quoted `chord.name`.

  *If `pin-the-playing-chord-from-the-plot` has landed first*, the strip is by then one entry list and one `StripEntry.tsx`, and this change lands there instead — one entry component drawing one display text — with `CentsPlot.tsx` keeping only the lane labels. Nothing about the change differs beyond which file holds the strip.

**`src/components/PutInFieldButton.tsx`** — its spoken and hover labels quote the display text rather than `chord.name`. What it hands over stays the representation in full, as it already does.

**`src/styles/plot.css`** — `.lane-label__scale` and `.strip__pitch` are deleted.

**No store field, no parser change, no saved-format step**, so `FORMAT.md` does not move. Nothing stored, keyed or compared is touched: this request changes what is drawn and nothing else.

### Criteria in `ACCEPTANCE.md`

**Rewritten.** Under **A chord reads the same on the plot, in the strip, and in the table**:

> - A chord reads the same wherever it appears — the plot, the strip, and the table — and a chord played on a scale names its scale after the steps it stands on, as `0 6 11 19-EDO`. **[test]** **[browser]**

becomes

> - A chord reads the same wherever it appears — the plot, the strip, and the table — as one run of text: its display text, which reads back into the chord field as the chord it names. A chord played on a scale leads its steps with the divisions they are counted on, as `19(0 6 11)`. **[test]** **[browser]**

**Removed.** The criterion beneath it, there being no separate marker left to set apart:

> - The scale is set apart from the notes wherever a chord is named: boxed beside them on the page, and in its own lighter hand on the plot, where a box cannot be drawn around text. **[browser]**

**Rewritten.** Under **A chord is offered on your scale before any ratio chord**:

> - A drawn realization is labelled by its scale and steps, and the readout on one of its notes names the step it stands on rather than an integer. **[browser]**

becomes

> - A drawn realization is labelled by the steps it stands on, led by the divisions they are counted on, and the readout on one of its notes names the step it stands on rather than an integer. **[browser]**

**Removed.** Under **Chords stay on the plot until they are let go**, the rule that two pins reading alike are told apart by a pitch after the name — answer 5. Its wording is the criterion saying a pinned chord carries its pitch in the strip only where another pin would otherwise read alike and its own base note differs from the tab's. Two chords now read alike only when their display texts are the same text, so there is nothing left for the rule to catch.

**Added**, in that same section:

> - Two pinned chords are told apart by their own display texts, each carrying whatever anchor it stands on, so no chord is given a pitch it did not already say. **[test]** **[browser]**

The sentence above the results table is unchanged, so no criterion about it moves.

### Which tests are written and where

Following `CONTRIBUTING.md`, each beside the code it covers.

- **`src/lib/drawnChord.test.ts`** — the assertions on `name`, `steps` and `scale` go; what stands in their place is that a chord fitted to the scale carries the representation `19(0 6 11)@C4` and sounds 261.625565 / 325.644 / 390.806 Hz, and that a chord below the base note carries `12(-4)@C4`.
- **`src/lib/scaleFit.test.ts`** — the assertion on `scaleChordName` goes; the fit's own assertions on degrees and residuals stand.
- **`src/lib/chordRow.test.ts`** — the row's assertion on `chord.name` becomes one on `chord.representation`.
- **`src/hooks/useChordsThatFit.test.tsx`** — its helper reads each row's representation in place of its name, so `0 6 11 19-EDO` becomes `19(0 6 11)@C4` and `-4 12-EDO` becomes `12(-4)@C4`; the ratio-chord assertions gain the anchor their representations carry.
- **`src/components/CandidateTable.test.tsx`** — a chord fitted to the scale draws `19(0 6 11)` in the Chord column, in one element with no boxed marker beside it, and the row's play control is named `Play 19(0 6 11)`.
- **`src/components/CentsPlot.test.tsx`** — a pinned chord fitted to the scale reads `19(0 6 11)` in the strip and on its lane, and its × is named `Take 19(0 6 11) off the plot`; two pins standing on different pitches read differently without either being given a pitch after its name.

### Criteria needing the running app, and how to drive them

With `pnpm dev`:

- **The table.** Base note `C4`, divisions 19, chord field `0, 400, 700`, Enter. The first row's Chord column reads `19(0 6 11)` as one run of text with no box. Select the text and type it back into the chord field: three notes are drawn at 261.63, 325.64 and 390.81 Hz — the same three the row named.
- **The strip and the plot.** Pin that row. Its strip entry and its lane label both read `19(0 6 11)`, in the same hand as everything around them. Hover its ×, its ↦ and its play control and read what each says.
- **Two pins that used to need telling apart.** Pin the scale row, change the base note to A4, and pin the new scale row: the two read `19(0 6 11)@C4` and `19(0 6 11)` — each saying where it stands in its own text, with no pitch appended by the strip.
- **The caption.** Confirm the sentence above the table still reads `1 on 19-EDO, then …`, the one place "EDO" survives.
- **The height.** Measure the results card and the plot card against `main`. The Chord column narrows for scale rows and may widen for a ratio row carrying an anchor, so confirm the fixed card heights and the page height are unchanged, and that the table scrolls sideways rather than the page.

### Which other documents move

- **`README.md`** — the sentence *"A chord reads the same there as in the table: `4:5:6`, or `0 6 11 19-EDO` for one played on a scale"* is rewritten to say a chord reads the same there as in the table, as one run of text: `4:5:6`, or `19(0 6 11)` for one played on a scale, which is what the chord field takes back. The paragraph on pinned chords loses its clause about the one not standing on the tab's own base note carrying its pitch after its name.
- **`ACCEPTANCE.md`** — as above.
- **`ARCHITECTURE.md`** — no change. No code lands anywhere new; two files are deleted and the rest lose fields.
- **`FORMAT.md`** — no change and no version step. Nothing a project holds is touched.

### Where this meets the other live requests

- **`any-chord-expression-is-a-representation`** (BUILDING) — this lands after it and depends on it entirely: it is what makes a chord on the scale write as `19(0 6 11)@C4` instead of `19@261.625565Hz(0 6 11)`. One thing to tell it: it plans to name the scale on any general chord whose divisions are not 1200, which is the marker widened to a new kind of chord. That part of its plan is retired by this request, and if it is cheap to leave out, leaving it out saves building something to delete.
- **`chord-display-decimal-places`** (READY) — the ownership is clean. It owns the display text itself: cutting every number to the decimals shown and dropping an anchor that is already the reference pitch. This request owns **what text each place is handed** — the chord's representation rather than an invented steps-and-scale pair. Its own note says the results table's Chord column has nothing to shorten today because a scale row is `0 6 11 19-EDO`; after this, that column carries a real representation and its writer does real work there. Its plan needs no change beyond that sentence.
- **`pin-chord-on-a-note`** (READY) — it owns what a chord is anchored on, and this request draws whatever that comes to. **Its plan needs no change.** Its decision that the chords on your scale are not held on the anchor note stands untouched, being about which chords are offered; and question 7 settles that a scale row is written against the tab's base note however the Anchor note is set, so no writing of scale rows is added to it. The only thing it gains is a reason to record: a scale row is never free to move, so it never carries an `@…Hz`.
- **`faster-chord-search-scheme`** (READY) — no conflict. It removes the RMS column, adds `Cycle (oct)` and renames the integer limit; none of that is the Chord column. The two meet as neighbouring lines in `CandidateTable.tsx` and whichever lands second rebases. Its caption wording keeps `12 on 19-EDO`, which answer 4 leaves alone.
- **`fix-note-naming`** (READY) — no conflict. It names the **notes** of a chord; this names the chord. Worth telling it that a chord on the scale is called `19(0 6 11)`, so the note names it derives sit under a chord name written the same way round.
- **`pin-the-playing-chord-from-the-plot`** — overlapping, and settled here: it rebuilds the strip into one entry list and one entry component and says the thing pressed is "the whole written-out chord", without settling whether a pinned scale chord's entry reads `0 6 11` + `19-EDO` or `19(0 6 11)`. This request settles it: the display text, one run of text, in every entry alike. Whichever lands second carries the change into the file the other left.
