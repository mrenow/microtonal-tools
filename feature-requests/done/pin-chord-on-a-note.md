# Add option to pin the chord on a particular note

Area: Chords that fit view

- Add a dropdown on the same line as the other options which has selections for each of the notes in the chord
  -  This dropdown will use the same note names we found in fix note naming
- Search will only include chords that have that particular note at that position.
- Pinned chords will have their pinned note at the front, e.g. if the top note was pinned, then a chord might look like
  - 10:3:4:5
- In the frequency comparison page, pinned chords will take their base note as the name of the note that generated it.
- Create a setting to toggle this behaviour
  - When a chord with a pinned value is put in the input field, do not use the @noteExpr syntax, rather put that note into the base frequency field.
- If the base frequency is symbolically equal to the current base note, omit the @noteExpr.
- by default, pin on the base note, but have an option to select no note.

---

## The word this request is written in

The control is the **Anchor note**, and the note of your own chord that it names is a chord's **anchor note**. "Pinned" keeps its existing meaning throughout — a chord held on the plot — and is never used for this.

The word **anchor** now carries two related senses, which the author accepted knowingly:

- **The anchor note** is a note of the chord in the field. It is chosen in the dropdown, it is a position in the chord rather than a pitch, and it is what every answer must stand on.
- **A written form's anchor** is the pitch after an `@` in a chord representation. It is text.

The two meet in one sentence, which is the point of the request: **a chord found on an anchor note is written with that note as its anchor.** Everywhere else in this file, each sense is named in full — "the anchor note" or "the written form's anchor" — rather than left to the reader.

## The reading that was agreed

A dropdown beside the integer limit, the divisions and the tolerance names one note of the chord in the field — the **anchor note** — or no note at all. While a note is named there, the ratio search stops sliding its answers: every chord it offers stands **exactly** on that note at that place in the chord, so that note's deviation reads zero and every other note is measured from where the anchor note holds it. Such a chord is written with the anchor note's whole number first, `10:3:4:5`, and the written form's anchor is the note representation of the note of yours that produced it, so the chord says in its own text which note of yours it was built on. Where that anchor says what the tab's base note already says, it is left off what is drawn and off what is written into the fields. A setting decides what the put-in-field control does with the anchor: leave it in the chord text, or lift it out into the base note field with the chord text left bare.

The dropdown opens on **the chord's first note as typed**, so this changes what every existing project sees.

## What this costs, stated as a consequence rather than a footnote

The default is an anchor note, not "no note". So on the day this ships, **every project on the page changes what its results say**, with nothing typed:

- Ratio chords stop sliding. Today a chord is placed where it fits your notes best; from now on it is placed where your first note holds it.
- Deviations go one-sided. A chord that read `-7.82 – 7.82` reads `-13.69 – 1.96`.
- Chords fall out of the table. `4:5:6` against `0, 400, 700` goes from a worst miss of 7.82 cents to 13.69. At the default tolerance of 25 it survives; at a tolerance of 10 it disappears, where today it leads the table.
- A search may find nothing where it used to find plenty, and the reason will be the anchor note rather than the limit or the tolerance. The message that says nothing was found names the anchor note when one is set.

The reader gets it back by choosing **no note** in the dropdown, which is exactly today's behaviour.

## Worked examples

Base note `C4` = 261.625565 Hz throughout.

### 1. No anchor note — today's behaviour, kept

Chord `0, 400, 700`. `4:5:6` slides to where its worst miss is smallest and reads deviation `-7.82 – 7.82`. Written form `4:5:6@261.625565Hz`, as today.

### 2. The anchor note is note 1, `C4` — the default

`4:5:6` may not slide: its lowest note sits on 261.625565 Hz exactly, so it sounds 261.625565 / 327.031956 / 392.438347 Hz and reads deviation `-13.69 – 1.96`. Written form `4:5:6@C4`, the written form's anchor being the note representation of your first note. Drawn on this tab as `4:5:6`, the anchor saying what the base note already says. Put in the fields with the setting off: `4:5:6`, the base note field untouched.

### 3. The anchor note is note 3, `700`

`4:5:6` now stands with its **top** note on 391.995436 Hz: 261.330291 / 326.662864 / 391.995436 Hz, deviation `-15.64 – 0.00`. The anchor note's whole number comes first, so the written form is `6:4:5@(700@C4)`. Its notes are named `700@C4`, `4/6@(700@C4)`, `5/6@(700@C4)`, drawn on this tab as `700`, `4/6@(700)`, `5/6@(700)`.

Put in the fields with the setting **off**: chord field `6:4:5@(700@C4)`, base note field untouched.
Put in the fields with the setting **on**: chord field `6:4:5`, base note field `700@C4` — one change, one press of Ctrl+Z. The tab's base note moves to 391.995436 Hz and the chord sounds the same three pitches, since the bare chord text is read against that pitch.

### 4. The request's own `10:3:4:5`

Chord `0, 498, 884, 2084`, anchor note the top one. The search finds the whole numbers `3:4:5:10` in pitch order; the top note is the `10`, so the written form is `10:3:4:5@(2084@C4)`. Read back, the first whole number stands at the written form's anchor and every other is its fraction of it — `3/10`, `4/10`, `5/10` — landing below it, which is exactly the three lower notes. **That form already reads on master**: the reader anchors a chord of whole numbers on its *first* number and takes every other as a fraction of it, with no requirement that the numbers ascend. What is new is not the notation but that the app writes it.

### 5. The anchor note falls away

Chord `0, 400, 700` with the anchor note at note 3. Retype the chord as `0, 400`: there is no note 3, so the dropdown falls back to no note and the search slides again. Retype it as `0, 300, 700`: the anchor note is still note 3, now the note `700` of the new chord.

## Questions and answers

**1. What is this called on the page?** Answered: **Anchor note**, and "pinned" stays the plot's word alone. The double duty of the word `anchor` — the note of your chord, and the pitch after an `@` — was accepted knowingly, and this file names each sense in full wherever both are in reach.

**2. What is the dropdown's default?** Answered: **the chord's first note as typed**, with the cost above put to the author and taken.

**3. Does "has that note at that position" mean exactly?** Answered: exactly. The anchor note's deviation reads 0.00 and the chord is placed by that note alone.

**4. Where does the anchor note live — the tab, or the page?** Answered: **the tab**, beside the integer limit, the tolerance and the divisions, and saved with it.

**5. How is the choice remembered when the chord changes?** Answered: **by position**. Note 3 stays note 3 while the chord has one, and falls back to no note when it does not. Retyping the chord therefore moves the choice to whatever note now stands in that place, the position being the thing that was chosen.

**6. What is the written form's anchor spelled as?** The premise of the question was withdrawn. The author has corrected the always-hertz rule, in their own words: *"the anchor is not written in hertz… we always store fixedNoteExpr representation, and never convert to hz until we are playing the note or for some other display concern."* So a representation's anchor keeps its written form, and `6:4:5@(700@C4)` is the shape this request writes.

**6a. Do two representations naming one pitch compare equal?** **Still open, and not this request's to settle.** The author's words: *"I suppose we could pitch equality by the resolved pitch, as this is deterministic. However, I wonder if this will have consequences elsewhere. Whatever it is, the equality policy should be uniform across the app."* `any-chord-expression-is-a-representation` is enumerating the consequences and will come back with one answer for the whole app. What in this plan turns on it is listed under **What waits on the equality policy** below; nothing else does.

**7. What does the setting toggle, and where does it sit?** Answered: **the put-in-field control alone**, sitting in the Settings window beside Decimals shown, belonging to the page, and opening **off**. The author added, in their own words: *"when the setting is off, the base note field should be untouched."* That is a criterion below rather than an assumption.

**8. Is putting a chord in the fields with the setting on one change or two?** Answered: **one change**, so one press of Ctrl+Z puts both fields back.

## Decided without asking

- **The chords on your scale are not held on the anchor note.** They never slide — they stand on the tab's base note by construction — and requiring a scale step to land exactly on one of your notes would empty those rows for nearly every chord. The dropdown reaches the ratio search alone, and the scale rows keep their place at the head of the list.
- **A chord found on an anchor note is written anchor-note-first everywhere** — the results table, the strip, the plot, a pin, and the chord history — and not only where it is pinned. Writing a row one way and its pin another would stop the row reading as pinned, since a row is matched to a pin on its written form.
- **The rotation rule**: the anchor note's whole number first, then the rest in their own ascending order. `3:4:5:10` anchored on its top note is `10:3:4:5`.
- **A rotated chord's notes are paired against your own by pitch**, not by their place in the written form, so the deviation column keeps meaning what it means. The chord's own drawn order stays the written order, so note 1 of an anchored chord is the anchor note.
- **The written form's anchor is bracketed exactly when it carries an `@` of its own.** `4:5:6@C4` and `4:5:6@440Hz` stand bare; `6:4:5@(700@C4)` is bracketed, since without the brackets the split at the first `@` would read `700@C4` as two things.
- **A pinned chord is never rewritten when the dropdown moves.** A pinned chord is held as the chord it is; changing the anchor note is another kind of typing, and it changes what the *next* answer is written as, not what is already on the plot.
- **The anchor note is chosen by written position and handed to the search by pitch position.** The reader chooses "note 3 as typed"; the search reads notes in pitch order. The hook translates between them, which is the same seam `fix-note-naming` opens for the volume sliders.
- **A one-note chord** anchored on its only note is that note; nothing about it changes.
- **The dropdown is unavailable while the chord in the field reads as no chord**, there being no notes to name, and it keeps the position it held so the choice comes back when the chord does.

## The plan

Base commit: `0622b7d`.

### What the app does once this lands

Beside the integer limit, the divisions and the tolerance stands **Anchor note**, listing each note of the chord in the field by its name and, at the top of the list, **No note**. It opens on the chord's first note.

While a note is named there, every ratio chord the search offers stands exactly on that note: the chord does not slide, the anchor note's deviation reads 0.00, and every other note is measured from where the anchor note holds it. Fewer chords fit, and the ones that do are the ones that agree with you about that note.

Such a chord is written with the anchor note's whole number first — `6:4:5`, `10:3:4:5` — on the note of yours that produced it: `6:4:5@(700@C4)`. That is what it is called in the table, in the strip, on the plot, and what it is stored as when pinned. Where the anchor says what the tab's base note already says, it is left off what is drawn and off what is written into the chord field, so a chord found on the first note of a C4 tab reads plainly as `4:5:6`.

The put-in-field control writes the chord as the fields would take it. With **Put the anchor note in the base note field** turned on in the Settings window, it writes the chord's terms into the chord field and the anchor into the base note field, in one change. With it off — which is how it opens — the anchor stays in the chord text and the base note field is untouched.

Choosing **No note** gives back exactly what the app does today: chords slide to where they fit best, deviations read symmetric, and a chord is written on its own lowest note.

### Which files change and what each change is

**`src/lib/findChordRatios.ts`** — `SearchOptions` gains `anchorNote: number | null`, the place in the pitch-ordered notes that answers must stand on. With a note named, the slide is no longer chosen: it is whatever puts that note exactly on yours, the residual there is zero, and every other note is tested against the tolerance from there. The window each note's whole number is drawn from narrows to the tolerance itself rather than to twice it, the doubling being there only because a sliding chord moves every residual. `Candidate` gains `anchorNote: number | null`, carried through so the writer knows which whole number leads. `fitRatioChord`, which redraws a chord kept from an earlier search, takes the same anchor and slides the same way.

**`src/lib/chordRepresentation.ts`** — `ratioChordRepresentation` takes the written form of the pitch the chord stands on rather than a frequency, and the place of the whole number that stands there, and writes the numbers rotated with that one first, bracketing the anchor when it carries an `@` of its own. The reader needs no widening: the ratio-chord shape already anchors on the first whole number and reads every other as its fraction of it, whatever order they come in. A new `chordInTheFields(representation, baseNoteRepresentation, anchorInBaseNoteField)` gives the chord text and, where the setting asks for it, the base note text that the put-in-field control writes — dropping an anchor that says what the base note already says.

**`src/lib/drawnChord.ts`** — a chord of whole numbers drawn on its own notes keeps its written order, which for an anchored chord puts the anchor note first. Its name and its steps read in that order.

**`src/lib/chordRow.ts`** — the deviation column pairs the chord's notes against yours **by pitch**, since an anchored chord's notes are no longer in pitch order.

**`src/hooks/useChordsThatFit.ts`** — reads the tab's anchor note, turns the written position into the pitch position the search takes, hands the search the anchor, and hands the row builder the anchor note's own representation so each answer is written on it. Falls back to no anchor when the chord has no note in that place.

**`src/components/SearchSettings.tsx`** — the `Anchor note` dropdown, fourth on the line, listing `No note` and then each note of the chord by its display name, unavailable while the chord reads as no chord.

**`src/components/SettingsMenu.tsx`** — the checkbox `Put the anchor note in the base note field`, beside Decimals shown.

**`src/components/PutInFieldButton.tsx`, `src/App.tsx`, `src/components/CandidateTable.tsx`, `src/components/CentsPlot.tsx`** — the control hands back a chord and a pitch rather than a chord text alone, and the page keeps both in one change.

**`src/store/rememberedState.ts`** — a tab gains `anchorNote: number | null`; the page gains `anchorInBaseNoteField: boolean`. Two actions join: `setAnchorNote`, and `putChordInFields`, which keeps the chord text and the base note text together so Ctrl+Z reaches both at once.

**`src/store/reducer.ts`** — those two actions; a new tab opens on the first note of its chord and the page opens with the setting off. A twin carries its source's anchor note, as it carries the other search settings.

**`src/store/projectFile.ts`** — the saved format steps by one, keyed at build time against whatever the other requests in this run have raised it to. `search.anchorNote` is written per tab, and `results.anchorInBaseNoteField` for the page. A project carried forward from the version before takes the first note of each tab's chord as its anchor note, so it opens on the same setting a fresh tab would, and the setting off.

**`src/store/fieldEntry.ts`** — nothing to add: a dropdown keeps its change as it is made, as sliders and pickers do.

**`src/store/statesUnderTest.ts`** — the pages the tests start from carry the new field.

**`src/styles/search-settings.css`** — the dropdown is drawn as the fields beside it are, and the line holds its height with four controls on it.

### Criteria in `ACCEPTANCE.md`

Added, as a section of its own, **A chord may be held on one note of yours**:

> - A dropdown beside the integer limit names one note of the chord in the field as its anchor note, or no note at all, and opens on the chord's first note as typed. **[test]** **[browser]**
> - The notes are named by their own display names, so the dropdown says what the volume sliders and the plot say. **[browser]**
> - Every ratio chord offered while an anchor note is named stands exactly on that note at that place in the chord, so that note's deviation reads 0.00 and no chord slides. **[test]**
> - A chord that would fit by sliding and does not fit while held is not offered, so naming an anchor note narrows the results. **[test]**
> - The anchor note is remembered by its place in the chord: retyping the chord keeps that place, and a chord with no note in that place falls back to no note. **[test]**
> - With no note named, chords slide as they always did and deviations read symmetric. **[test]** **[browser]**
> - The anchor note belongs to the tab, beside the integer limit and the tolerance, and a new tab carries the anchor note of the tab it was opened from. **[test]**
> - The chords played on the scale are not held on the anchor note and keep their place at the head of the list. **[test]**
> - A chord found on an anchor note is written with that note's whole number first and the rest in ascending order after it, so a chord `3:4:5:10` held on its top note is written `10:3:4:5`. **[test]**
> - A chord written that way reads back to the same frequencies, every whole number being its fraction of the first, and is written the same way wherever it appears: the table, the strip, the plot, a pin, and the chord history. **[test]** **[browser]**
> - The pitch such a chord is written against is the note representation of the note of yours that produced it, bracketed where that representation carries a pitch of its own, so `4:5:6@C4` and `6:4:5@(700@C4)` are both written out in full. **[test]**
> - A chord's notes are paired against your own by pitch when the deviation is worked out, so a chord written anchor-note-first reports what it misses by correctly. **[test]**

Added, under **Putting a ratio chord in the chord field**:

> - The pitch a chord stands on is left off the chord text when it says what the tab's base note already says, so a chord held on the first note of a C4 tab is written into the field as `4:5:6`. **[test]** **[browser]**
> - With **Put the anchor note in the base note field** turned on in the Settings window, the control writes the chord's terms into the chord field and the pitch it stands on into the base note field, and the chord sounds the same pitches it was drawn at. **[test]** **[browser]**
> - With that setting off, which is how it opens, the pitch stays in the chord text and the base note field is untouched. **[test]** **[browser]**
> - Both fields are written in one change, so one press of Ctrl+Z puts both back. **[test]** **[browser]**

**Rewritten.** Under **Finding ratio chords**:

> - "An exactly just chord is found with zero error, and its offset places the fundamental where the arithmetic says." → **"An exactly just chord is found with zero error, and the pitch it stands on is where the arithmetic says, whether it was placed by its anchor note or by the fit. [test]"**
> - "With nothing listed, the table window itself carries the reason — the tolerance and limit that found nothing, or that a chord and reference pitch are still needed." → **"With nothing listed, the table window itself carries the reason — the tolerance and limit that found nothing, the anchor note that held every chord too far off, or that a chord and reference pitch are still needed. [browser]"**

Under **Working in tabs**, the criterion listing what each tab keeps gains the anchor note, and the criterion listing what a twin carries gains it too.

Under **One press of Ctrl+Z takes back one change, wherever it was made**, the criterion listing what is left alone by taking a change back gains the anchor-note-in-the-base-note-field setting, it being a setting.

### Tests

Following `CONTRIBUTING.md`, each beside the code it covers.

- **`src/lib/findChordRatios.test.ts`** — a chord held on each of its notes in turn stands exactly there, that note's residual being zero; the worked examples above, deviations and all; a chord that fits by sliding and not while held is absent; the anchor note narrows the results rather than reordering them; with no anchor note every existing assertion in the file stands unchanged.
- **`src/lib/chordRepresentation.test.ts`** — the rotation, on `3:4:5:10` held at each place; a rotated form read back to the frequencies it was written from; the anchor bracketed when it carries an `@` and bare when it does not; `chordInTheFields` in its four cases — anchor kept, anchor dropped for saying what the base note says, anchor lifted into the base note field, and no anchor to lift.
- **`src/lib/chordRow.test.ts`** — the deviation of a chord written anchor-note-first, paired by pitch, matching the deviation of the same chord written in pitch order.
- **`src/lib/drawnChord.test.ts`** — an anchored chord drawn on its own notes, named anchor-note-first, sounding the pitches its written form says.
- **`src/hooks/useChordsThatFit.test.tsx`** — the written position turned into the pitch position; the fallback to no note when the chord has no note there; the anchor note's representation reaching the rows.
- **`src/store/reducer.test.ts`** — `setAnchorNote`; `putChordInFields` writing both fields as one change; a twin carrying its source's anchor note; a new tab opening on the first note.
- **`src/store/projectFile.test.ts`** — the new version joins the walk-forward test; a project of the version before opens with each tab anchored on its first note and the setting off.
- **`src/components/SearchSettings.test.tsx`** — new, beside the component: the options offered for a three-note chord, the fallback shown when the chord reads as no chord.

### Criteria needing the running app, and how to drive them

With `pnpm dev`:

- **The dropdown.** Base note `C4`, chord `0, 400, 700`. The Anchor note dropdown reads the chord's first note. Its list holds `No note` and the three note names. Choose note 3 and watch the table change; choose `No note` and watch it change back to what it shows today.
- **The one-sided deviation.** With note 1 named, `4:5:6` reads `-13.69 – 1.96`; with `No note`, `-7.82 – 7.82`.
- **A chord written anchor-note-first.** With note 3 named, a row reads `6:4:5`; pin it and the strip and the plot read the same; press its put-in-field control and the chord field takes `6:4:5@(700@C4)`.
- **The anchor dropped.** With note 1 named on a C4 tab, the put-in-field control writes `4:5:6` and the base note field does not move.
- **The setting.** Turn on **Put the anchor note in the base note field** in the Settings window, press the same control on the note-3 row: the chord field reads `6:4:5`, the base note field reads `700@C4`, and the chord sounds the pitches it was drawn at. One press of Ctrl+Z puts both fields back.
- **The height.** The search settings line holds its height with the dropdown on it, and the page height is unchanged across the states the height criteria list.

### Which other documents move

- **`README.md`** — a new bullet in **What each control does**: **Anchor note** — which note of your chord every answer must stand on, set beside the results, opening on the chord's first note. While one is named, ratio chords do not slide: that note reads no deviation at all and the rest are measured from where it holds them, so fewer chords fit and the ones that do agree with you about that note. Choose **No note** to let them slide. The **Deviation** bullet gains a sentence saying a held chord's deviation is one-sided. The paragraph on putting a ratio chord in the field gains the anchor-dropping and the setting. A **Put the anchor note in the base note field** bullet joins Decimals shown.
- **`FORMAT.md`** — the version steps by one and joins the walk-forward paragraph; `search` gains `anchorNote` and the field list says what it holds and that it is a place in the chord rather than a pitch; `results` gains `anchorInBaseNoteField`; the description of a tab's pinned chords gains the anchor-note-first shape, saying the first whole number is the one the chord stands on and that the numbers need not ascend.
- **`ARCHITECTURE.md`** — unchanged. No code lands anywhere new.
- **`ACCEPTANCE.md`** — as above.

### What waits on the equality policy

One question is open across the app: whether two representations naming one pitch compare equal by resolving the pitch or stay apart because the text differs. `any-chord-expression-is-a-representation` owns it. Exactly three things here turn on the answer, and all three are decided in one place — `sameChord` and `sameNote` in the canonical-chord library — so this plan needs no branch of its own:

1. **Whether `4:5:6@C4` and `4:5:6@261.625565Hz` are one pinned chord or two.** Under text equality they are two chords on two colours, reached by pinning the same sounding chord from a tab whose base note is written one way and then the other.
2. **Whether a row reads as pinned** when the pin was made before the base note field was rewritten from `C4` to its own frequency. Same comparison, same answer.
3. **How "says what the base note already says" is tested** when the anchor is dropped from what is drawn and from what the field is given. This plan asks the same question the rest of the app asks, whatever it comes to.

Nothing else in this plan reads that decision.

### Where this meets the other live requests

- **`fix-note-naming`** — this request cannot land before it. The dropdown lists its display names, and the written form's anchor is its note representation, which is a fixed note expression and so may stand where a pitch stands. Its rule that a note of a chord of whole numbers is its fraction of the first number is what makes the rotation name its notes correctly: `10:3:4:5` names `3/10`, `4/10`, `5/10`, unreduced, of the anchor note. Its rule that a note landing on the pitch the chord is written against is named by that pitch names the anchor note itself. It expects this request to hand the base note field a representation unchanged, which is what the setting does.
- **`any-chord-expression-is-a-representation`** — it owns the split at `@`, the bracketed anchor, and now the equality policy. Its "the anchor is always written as hertz" rule has been withdrawn by the author and must come out of its plan; this request writes anchors that are note representations. It also owns the display rule that an anchor saying what the reference pitch already says is dropped from what is drawn; this request carries the same rule into what the put-in-field control writes.
- **`faster-chord-search-scheme`** — two things for its plan, and this request lands after it.
  - **An anchor note makes its walk cheaper, not dearer.** With no slide to allow for, each note's whole number is drawn from a window the width of the tolerance rather than twice it.
  - **Its walk should be rooted at the anchor note rather than at the lowest note.** Rooted at the lowest note, the pitch the chord stands on is unknown until the walk reaches the anchor note, so nothing below it can be rejected as it is placed. Rooted at the anchor note — whose whole number runs over the range — the pitch is fixed at the first step and every note after it, above or below, is tested as it is placed. The bound on the lowest whole number is then checked on the way down. Its narrowing on the worst result held is untouched, and so are its gradus and cycle dimensions, neither of which cares what order the notes are taken in.
  - Its criterion "a ratio chord sits at the pitch that makes its worst miss as small as it can be, so its deviation reads symmetric" holds only with no anchor note, and needs that condition written into it.
- **`note-base-syntax`** — it reads a bracketed expression standing where a pitch stands, which is what `6:4:5@(700@C4)` needs. This request writes that shape and reads none of it.
- **`base-note-accepts-any-note-expression`** — the setting hands the base note field a note representation such as `700@C4`, which only that request makes acceptable there. This request lands after it.
- **`chord-display-decimal-places`** — it owns the decimals in a display name; this request never touches them. The anchor-dropping lives in the same function and the two do not collide.
- **`empty-input-is-a-rest`** — a rest has no notes, so the dropdown falls back to no note and comes back when a chord does. Nothing else meets it.
- **`chord-offset-slider`**, **`chord-master-volume-slider`**, **`chord-volume-normalization`** (merged as `0622b7d`) — untouched. None of them reads the search's options or the written form.
