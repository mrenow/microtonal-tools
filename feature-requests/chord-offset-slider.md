# Chords should have an offset slider on their input panel (slider from -10 - +10 cents, with an input field)

Area: Main input panel

## The reading, after round one

The chord card carries a control called **Bend (c)**: a slider from −10 to +10 cents with a number field beside it holding the same value. It belongs to the tab, as the chord and the base note do, and it is kept with the project.

The bend is applied to every note of the chord **after that note's pitch has been worked out**, whatever kind of term produced it — a cent value against the base note, a note name, a frequency, a ratio, a whole-number chord, a term inside a group. So `C4, E4, G4` moves under the bend exactly as `0, 400, 700` does. The base note itself does not move, and neither does the scale grid standing on it. This is what makes the bend something the app cannot already do: writing `C4+7` in the `0 cents =` field moves only the notes that are measured from the base note, leaving `G3` where it was.

The chord field is never rewritten. There is no way to write "this chord, seven cents up" for every chord the field takes — a group hands its terms a scale and a pitch to count from, and a term that carries its own absolute pitch has nothing to count. So the bend is its own field on the tab, held beside the chord text, and the chord's written form is exactly what it always was. Pins, the chord history, and the shared written-form equality of `pinned-chords-stay` are untouched by it, and no new chord syntax is added, so `fuzzy-ratio-syntax` is free to write per-note offsets into ratios without meeting this.

Everything worked out from your chord follows the bend: the frequencies it sounds, its row on the plot, the tab's name, where the ratio chords slide to, and which steps of the scale it is played on. How far a ratio chord misses does not change, since your notes move together; which step of a scale a note falls to can change, since the grid stays put.

A bend moved while your own chord is sounding is heard as it moves: the notes already sounding are retuned rather than played again, the way a note volume moved is heard as it moves. The square control beside the chord field keeps the sounding colour through it.

## Worked examples

Base note C4 = 261.6256 Hz throughout.

**1. The chord moves, the base note stays.** Field `0, 400, 700`, bend `0`: the chord sounds 261.6256, 329.6276, 391.9954 Hz. Drag the bend to `+7`: the same three notes sound 262.6858, 330.9631, 393.5836 Hz, and the three dots move 7 cents to the right together. The `0 cents =` field still reads C4 and still reports 261.6256 Hz. The chord field still reads `0, 400, 700`.

**2. Absolute pitches move too.** Field `C4, E4, G4`, bend `−10`: the chord sounds 260.1188, 327.7291, 389.7378 Hz. Field `4:5:6@440Hz`, bend `+7`: the chord sounds 441.7827, 552.2284, 662.6741 Hz. Nothing about a term decides whether the bend reaches it — every note's pitch is worked out first, and then the whole chord is bent.

**3. The chord as your scale plays it can change step, because the grid stays put.** Field `0, 410, 700`, 19 divisions, bend `0`: 410 cents is 6.49 steps, so the realization at the head of the table is `0 6 11 19-EDO`. Bend `+10`: the notes stand at 10, 420, 710 cents, 420 is 6.65 steps, and the realization becomes `0 7 11 19-EDO`, the seventh step sitting 22.1 cents above your note. This is the one place the bend changes what the table says rather than only where it sits.

**4. The ratio chords slide with you; how far they miss does not change.** Field `0, 400, 700`, bend `0`: `4:5:6` fits at 262.217374 Hz, missing your notes by the amounts the table shows. Bend `+7`: the same rows are listed in the same order with the same deviation and RMS numbers, each fundamental 7 cents higher — `4:5:6` now fits at about 263.2798 Hz.

**5. Putting a row in the field keeps what you heard.** Bend `+7`, field `0, 400, 700`. Press the control at the end of the `4:5:6` row: the field takes `4:5:6@263.2798…Hz` — the pitch it actually sounded at, bend included — and the bend goes back to 0. The chord now in the field sounds the same three frequencies the row sounded, and searching it again matches itself. One press of Ctrl+Z takes back the chord and the bend together.

**6. Heard as it drags.** Field `0, 400, 700` sounding from the square control. Drag the bend from 0 to +10: the three oscillators already sounding are retuned as the slider moves, with no fresh attack and no restart of the circle plot, and the square control stays the sounding colour rather than going grey. Let go and the sound stands 10 cents up. Play the `4:5:6` row instead, then drag the bend: that chord carries its own frequencies, so the sound holds while your row on the plot moves under it.

## Questions and answers

**Round one.**

*What does the bend move — your chord against the base note, everything including the base note, or each note on its own?* Your chord. The user's words: "It's not the same as adding a base note — as there are absolute pitches that can be entered, like G3. The offset should be applied to all notes of the chord, after their pitches are calculated." So it is a shift of every note after its own pitch is worked out, which reaches absolute terms as well as relative ones.

*Is the bend held beside the chord rather than written into it?* Beside it. The chord text is never rewritten, so a chord's written form, its pins, and its record are what they were.

*What happens to the bend when a chord is put into the field from a results row or the strip?* It is folded in and the bend returns to 0. The text carries the pitch it sounded at, so what you hear does not change across the press.

*Does the tab's record of chords entered carry the bend?* No. The record holds the chord as typed and the pitch it was written against, as today, and picking one out leaves the bend where it stands.

*Is the bend heard while it is dragged, when your own chord is sounding?* Yes. The notes already sounding are retuned as the slider moves, like a note volume. The player cannot retune a sounding chord today, so that is built here.

*How fine is the control, and what does the number field take?* The slider steps by 0.1 cent, and the field takes a number from −10 to 10 with up to one decimal.

*Is ±10 the whole range?* Yes. The field refuses anything outside it and puts back the value it held, as the other number fields do.

*What is the control called?* **Bend (c)**, in the control, the README, and the criteria.

## The plan

Made against `master` at **ea72630**.

### What the app does once this lands

The chord card carries **Bend (c)**: a slider from −10 to +10 cents in steps of a tenth, with a number field beside it showing the same value. It stands with the chord field, the base note, and the beats, and belongs to the tab. A new tab opens at 0; a copied tab carries the bend it was copied from; the bend is kept with the project.

Whatever the bend reads, every note of the tab's chord is moved by that many cents once its own pitch has been worked out. A chord of cent values, a chord of note names, a chord of frequencies, and a chord of whole numbers on a named pitch all move alike. The base note does not move, so the chord moves against it and against the scale grid standing on it.

Everything the tab works out from its chord follows: the frequencies it sounds, its row on the plot, the name the tab takes from its notes, the pitch each ratio chord slides to, and which steps of the scale the chord is played on. The chords that fit are the same chords in the same order with the same deviations, each sitting at a pitch moved by the bend. The chord as the scale plays it may take other steps, since the grid stands still while the chord moves.

The chord field is never rewritten by the bend, and nothing is recorded in the tab's chord history by moving it. Putting a ratio chord into the field from a results row or from the strip writes that chord at the pitch it sounded at and returns the bend to 0, so the press changes no sound; that is one change Ctrl+Z takes back whole.

While your own chord is sounding, moving the bend retunes the notes already sounding as it moves, with no fresh attack, and the square control beside the chord field keeps the sounding colour. The circle plot carries on from where it was, so the figure is seen to turn as the chord goes out of tune. While something other than your own chord is sounding, the sound holds its own frequencies and only the plot moves.

The number field beside the slider keeps what is typed on Enter or on leaving it, writes what it keeps plainly, and puts back the value it held for anything it cannot keep — a number outside −10 to 10, or one that is not a number. Its half-typed text is handed to the page, so Ctrl+Z reaches it. A whole drag of the slider is one change, a pause of about half a second parting one drag from the next.

### Which files change

**`src/lib/numberIn.ts`** (new, beside `wholeNumberIn.ts`) — `numberIn(lowest, highest, decimals)` reads what was typed into a number field that takes decimals, answering the number written plainly or null for one the field will not keep. `wholeNumberIn` stays as it is; this is the same job where a fraction of a cent is allowed.

**`src/lib/chordPlayer.ts`** — `ChordPlayer` gains `soundAtFrequencies(frequencies)`, beside `soundAtVolumes`, which it is built to match: it moves the oscillators now sounding onto these frequencies, ramping rather than stepping, and answers the frequencies now sounding or null when the chord cannot be moved onto them — nothing sounding, or a different count of notes within hearing. Nothing is started, stopped, or re-attacked, and the moment the chord began is left as it was, so the circle plot keeps its trail.

**`src/lib/usePlayer.ts`** — `Player` gains `soundAtFrequencies(frequencies)`, which retunes and, where the retune took, sets `soundingFrequencies` to what is now sounding. That is what keeps the square control's colour: the page reads the sound as still being the chord in the field.

**`src/store/rememberedState.ts`** — `ChordTab` gains `bendCents: number`, noted as the cents every note of this tab's chord is moved by once its own pitch is worked out. `FieldName` gains `'bend'`. `Action` gains `{ type: 'setBendCents'; bendCents: number }` and `{ type: 'putChordInField'; chordText: string }` — the latter noted as putting a chord into the field at the pitch it sounded at, the bend being folded into that pitch.

**`src/store/fieldEntry.ts`** — a `bend` entry with `readTyped: numberIn(-10, 10, 1)`, `keptBy` making `setBendCents`, and `range: BEND`. `FINISHES_A_FIELD` gains `putChordInField`, since that action lands a chord in the field without being any field's own change and must clear a chord half typed exactly as keeping one does.

**`src/store/reducer.ts`** — `newTab` gives `bendCents: 0`; `settingsOf` is left alone, so the bend is not carried into a new tab. `setBendCents` patches the tab. `putChordInField` does what keeping a chord in the field does and returns the bend to 0 in the same change.

**`src/store/history.ts`** — `setBendCents` and `putChordInField` are `recorded`. `burstOf` folds a run of `setBendCents` on one tab into one change, keyed on the tab, as a note volume is — so a drag is one change and two drags are two.

**`src/store/projectFile.ts`** — `chord` gains `bendCents`, written and read beside `text` and `referencePitch`. A project whose `chord.bendCents` is not a number the field would keep is turned down, through `wouldKeep('bend', …)`. **The version step is written against whatever `FORMAT_VERSION` reads at the moment of building, not against a number written here.** Raise `FORMAT_VERSION` by one; add one migration step keyed at the version it was before, giving every tab `chord.bendCents: 0`; add the new version to the walk-forward test. `pinned-chords-stay` and `update-playback-on-commit` are both stepping the format; whichever of us builds last keys the step at what the one before left behind.

**`src/hooks/useChordsThatFit.ts`** — the bend is applied once, in one named place: the notes read out of the chord field are moved by `tab.bendCents` and everything downstream is worked out from the moved notes — the ratio search, the scale fit, the rows, the pins, the chord sounding off the plot, and `yourFrequencies`. `ChordsThatFit` gains `noteCents: number[] | null`, the tab's notes as they sound, and `parsed` stays as it is, since it carries the message when the field will not read.

**`src/hooks/useTabNames.ts`** — a tab is named from its notes after the bend is applied, so the name follows the bend as it follows the chord.

**`src/components/ChordBend.tsx`** (new) — the slider and its number field under one **Bend (c)** label, in the chord card's row of fields. It reaches for the store, as the other controls on this card do: it reads the tab and dispatches `setBendCents`. It takes one prop, `onBend(bendCents)`, which is how the sound is moved as the slider is dragged — the same shape `NoteVolumes` already uses for its volumes. `data-testid="bend"` on the slider and `data-testid="bend-cents"` on the field.

**`src/components/ChordInput.tsx`** — `ChordBend` is placed after the beats field, and `onBend` is passed through from the page.

**`src/App.tsx`** — passes the moved notes where the parsed notes went (the plot, the chord the tab sounds in front, the note volumes). Hands `ChordInput` an `onBend` that works out where the notes would stand at the new bend and, while your own chord is what is sounding, retunes the sound onto them; where the retune will not take, it plays the chord again. `onPutInField` dispatches `putChordInField` rather than `setChordText`.

**`src/styles/chord-field.css`** — the bend control's own rules, beside the other fields of this card: the slider a fixed width, the number field narrow, both standing at `--field-height` so the card's row of fields does not grow a line.

**`src/store/statesUnderTest.ts`** — one of the pages the tests start from carries a bend.

### What the card must measure

The chord card is a column of rows with the fields wrapping inside one of them, and the input row's height is what must not change. The bend control is one more field block in that row, standing at `--field-height` like the fields beside it, so it takes width rather than height. `chord-master-volume-slider` is adding a control to the same row on the same card. Whichever of us builds second measures the input row's height against master at the usual window width and at a narrowed one, and confirms the row of fields has not wrapped to a further line and the card is no taller than it is on master. Where both controls together will not fit the row, they share a line of their own rather than either being made shorter.

### Which criteria change in `ACCEPTANCE.md`

Added, in a section of its own after **Setting the reference pitch**, headed **The chord is bent by up to ten cents without being retyped**:

- "The chord card carries a bend, a slider from −10 to +10 cents in steps of a tenth with a number field beside it holding the same value. **[test]** **[browser]**"
- "The bend moves every note of the chord by that many cents once each note's own pitch has been worked out, so a chord written as note names or as whole numbers on a named pitch moves exactly as a chord written in cents does. **[test]**"
- "The base note does not move with the bend, so the chord is bent against it and against the scale standing on it. **[test]**"
- "The bend never rewrites the chord field and records nothing in the tab's chord history. **[test]** **[browser]**"
- "The frequencies the chord sounds, its row on the plot, the name the tab takes from its notes, and the pitch each ratio chord slides to all follow the bend. **[test]**"
- "The chords that fit are the same chords under any bend, in the same order and missing by the same amounts, each sitting at a pitch moved by the bend. **[test]**"
- "The chord as the scale plays it may take other steps under a bend, the scale standing still while the chord moves. **[test]**"
- "The bend belongs to the tab: a new tab opens at none, and a copied tab carries the bend it was copied from. **[test]**"
- "A whole drag of the bend is one change Ctrl+Z takes back, a pause of about half a second parting one drag from the next. **[test]**"
- "The bend field keeps a number from −10 to 10 with up to one decimal, and puts back the value it held for anything else. **[test]** **[browser]**"

Added, under **Hearing a chord**:

- "A bend moved while your own chord is sounding is heard as it moves: the notes already sounding are retuned, with no fresh attack and no restart of the drawing, and the square control beside the chord field keeps the sounding colour. **[browser]**"
- "A bend moved while a chord carrying its own frequencies is sounding leaves that sound as it is. **[browser]**"

Rewritten, under **Putting a ratio chord in the chord field** — the criterion that today reads "Every results row carries a control at its end that replaces the chord field with that ratio chord's own whole numbers, on the pitch it sounds at — `4:5:6@440Hz`, never cent values rounded off.":

- "Every results row carries a control at its end that replaces the chord field with that ratio chord's own whole numbers, on the pitch it sounds at — `4:5:6@440Hz`, never cent values rounded off — and returns the bend to none, that pitch being where the chord sounded with the bend on it. What is heard does not change across the press. **[test]** **[browser]**"

Added, under **Putting a ratio chord in the chord field**:

- "The chord and the bend go back together under one press of Ctrl+Z. **[test]**"

Added, under **Everything on the page comes back on the next visit**, beside what each tab keeps: the list of what a tab holds gains the bend.

### Which tests are written, and where

- `src/lib/numberIn.test.ts` — `-3.5` and `+0` are kept and written plainly, `10.5` and `-11` and `1.25` and `abc` and nothing at all are not.
- `src/hooks/useChordsThatFit.test.tsx` — a bend moves the notes the chord sounds at; a chord of note names moves by the same amount as a chord of cent values; the rows found are the same rows missing by the same amounts, at pitches moved by the bend; at 19 divisions a bend of ten cents moves `0, 410, 700` from `0 6 11` to `0 7 11`; a bend of none leaves everything as it is today.
- `src/hooks/useTabNames.test.tsx` — a tab's name follows the bend.
- `src/store/reducer.test.ts` — the bend is set and kept on its own tab; a new tab opens at none while carrying the search settings over; a copied tab carries the bend; putting a chord in the field sets the text and returns the bend to none in one change, and clears a chord half typed.
- `src/store/history.test.ts` — a run of bend changes on one tab is one change; a pause parts two; one tab's drag is apart from another's; putting a chord in the field takes the chord and the bend back together.
- `src/store/projectFile.test.ts` — the walk-forward test gains the new version; a project written under the version before it opens with every tab at no bend; a project whose bend is outside the range, or is not a number, is turned down.

Retuning the sound is not unit tested: Web Audio does not exist in the test environment, so it is confirmed by reading the live audio graph out of the running app, as the rest of the playback is.

### Which criteria need the running app

Start it with `pnpm dev`.

- Type `0, 400, 700` and play it from the square control. Drag the bend slowly from 0 to +10 and listen: the chord bends without re-striking, the circle plot goes on turning rather than starting again at the top, and the square control stays the sounding colour. Read the live audio graph at +7 for 262.6858 / 330.9631 / 393.5836 Hz and confirm the oscillator count and their start times are unchanged through the drag.
- Play the `4:5:6` row from the table, then drag the bend: the audio graph holds its frequencies while your row on the plot moves.
- With the bend at +7, press the control at the end of a results row: the field takes that chord on its own pitch, the bend reads 0, and the audio graph is unchanged. Press Ctrl+Z once and both go back.
- Type `-11`, `10.5`, and `abc` into the bend field: each puts back the value it held. Type `-3.5`: it is kept and the slider moves to it.
- Set 19 divisions with `0, 410, 700` and bend from 0 to +10, watching the chord as the scale plays it change from `0 6 11` to `0 7 11`.
- Measure the input row's height against master at the usual window width and narrowed, confirming the row of fields has not wrapped and the card is no taller.
- Confirm the bend slider and field are reachable and labelled from the keyboard, and read in both light and dark.

### Which other documents move

- **`README.md`** — the paragraph on what a chord is gains that the bend moves every note of the chord once its pitch is worked out, leaving the base note and the chord field alone. The playback paragraph gains that a bend moved while your own chord is sounding is heard as it moves. The list under **What each control does** gains **Bend (c)** — how far the whole chord is moved, up to ten cents either way, applied to every note after its own pitch is worked out; the chord field is not rewritten. The sentence on putting a ratio chord in the field gains that the bend returns to none, the pitch written carrying it.
- **`FORMAT.md`** — the shape block gains `bendCents` in `chord`, the field list gains a note for it, and the version list gains the new step, saying a project carried forward from the version before it opens with no bend.
- **`ARCHITECTURE.md`** — no move is needed: every file is a new one beside its own kind, or an existing one doing more of its own job.

### Where this meets the other live requests

- **`chord-master-volume-slider`** (planning) — the same card, `src/styles/chord-field.css`, `ChordTab` and its actions, the drafted-field list, and a format step. Its slider belongs to the tab and goes both quieter and louder from a neutral middle, so the two are the same shape of control on the same row and neither reads the other's value. Whichever builds second rebases and measures the row as written above.
- **`update-playback-on-commit`** (READY) — both touch the player, and they agree. That request re-makes the sound by playing the chord again when a commit moves what it should sound at; this request retunes the notes already sounding when the bend moves. They do not overlap in the code: it adds a hook that calls `player.play`, this adds `soundAtFrequencies` to the player and calls it from the bend control. They do not overlap in what they answer to either — a bend is a slider, which takes effect as it moves and is never a commit, so a bend never triggers that hook, and a commit never comes through the bend. Where both have landed, a bend and then a commit leave the sound where the commit put it, at the bend then standing. The two behaviours it names for restarting rather than gliding are its own; the bend is a slider heard as it moves, in the same class as a note volume, which that request already leaves alone.
- **`pinned-chords-stay`** (READY) — no meeting in the code, and none in the written form: the bend never changes what a chord is written as, so their equality, their pins, and the chord history mean exactly what they mean without it. It does change what a bend looks like on the plot, and either order is correct. Once pins carry their own pitch, a bend moves your row alone and every pin stands still, which is what worked example 6 describes. Before that lands, a pin is drawn slid onto your notes, so a bend carries the pins with it. No criterion written here says anything about pins, so neither request rewrites the other's.
- **`fuzzy-ratio-syntax`** (unclaimed) — it writes per-note offsets into a ratio, in the chord text. The bend writes nothing into the chord text and is one number for the whole chord, so the two are separate: a chord may carry both, its written offsets first and the bend over all of them.
- **`base-note-accepts-any-note-expression`** (planning) — the two are different things and both are wanted. An expression in the base-note field moves the notes measured from it and the scale grid with it; the bend moves every note of the chord, absolute ones included, and leaves the grid.
- **`glide-between-back-to-back-chords`** (unclaimed) — that request decides how one chord gives way to another. A bend is one chord moving rather than one chord replacing another, so it is not in that request's ground.
