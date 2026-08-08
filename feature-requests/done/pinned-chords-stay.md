# Pinned chords stay

Area: Frequency Comparison

- Pinned chords should survive changes to the input field.

## The reading, after round one

A pinned chord is held as the chord it is, written out in full in the app's own chord notation, pitch and all — `4:5:6@262.217374Hz`, `19@261.6256Hz(0 6 11)`. It carries its own pitch, so nothing typed into the chord field or the reference-pitch field can move it, shorten it, or take it off the plot. Only the × takes a pin off.

Two chords are the same chord when what they are written as is the same, once written the one way the app writes a chord. That is the notion of equality the page uses everywhere it asks "is this the same chord": whether a row of the table is on the plot, whether the chord making sound is one of the pins, whether the chord making sound is the one in the field.

The chord a tab sounds is a pin slot of its own, filled while a chord is sounding that no pin already holds. It is part of the work, so it is written into the project and reached by Ctrl+Z — but taking a change back never starts or stops the sound.

Today's shape, for contrast: a pin is held as a shape without a pitch (`4:5:6`), and it gets a pitch by being slid onto the notes in the field, one integer per note. That is why the field can take it away — a chord of four notes has nothing to slide a three-integer pin onto.

## Worked examples

Reference pitch C4 = 261.6256 Hz throughout.

**1. Adding a note to your chord leaves the pin alone.** Field `0, 400, 700`. Pin the `4:5:6` row: it slid up 3.91 cents to fit, so it is kept as `4:5:6@262.217374Hz` and sounds 262.2174, 327.7717, 393.3261 Hz. Now type `0, 400, 700, 1200` and press Enter. Today the pin is gone and its colour freed. Under this request it is untouched — same colour, same three dots, same three frequencies — while your own row shows four notes. No row of the table reads as pinned, since the table is now searching four-note chords. Type `0, 400, 700` back and the `4:5:6` row fits at 262.217374 Hz again, writes the same representation, and reads as pinned once more.

**2. Moving your chord no longer drags the pin with it.** Field `0, 400, 700`, pin `4:5:6@262.217374Hz`. Change the field to `0, 386.3, 702`. Today the pinned chord slides to the new best fit and its dots move under you. Now it stays where it is, and the `4:5:6` row of the table fits at a different pitch — a different chord by the equality above.

**3. A chord on a scale is fixed too.** Field `0, 400, 700`, 19 divisions. Pin the realization `0 6 11 19-EDO`: it is kept as `19@261.6256Hz(0 6 11)` and sounds 261.6256, 325.3195, 391.1116 Hz. Change the reference pitch to A4. Today the pinned realization moves with the reference, since its steps are counted from it. Now it holds its three frequencies: the reference-pitch field is a field like any other, and a pin survives it.

**4. Emptying the field leaves the plot standing.** Field emptied. Today the plot is replaced by "Nothing to draw until the chord and the pitch both read." Now every pin carries its own pitch, so the plot draws the pins with no row of your own.

**5. The chord making sound.** Nothing pinned, field `0, 400, 700`. Play the `9:11:13` row from the table: the sounding slot fills with `9:11:13@…Hz` and is drawn in the page's own ink on the row kept beneath the pins, as today. Pin that same chord and the slot empties, the pin's own coloured row being drawn heavier while it sounds. Press Ctrl+Z: the slot goes back to what it held before, and the sound carries on playing.

## Questions and answers

**Round one.**

*What does "survive" mean — keep the pin and draw it only when it fits, keep it drawn at a pitch of its own, or keep it in the strip but off the plot?* None of those. A pin is stored as its full written representation and keyed by that representation, so it carries its own pitch and is always drawable, whatever the field holds.

*If a pin stays drawn, where does its pitch come from — frozen at its last fit, anchored to your lowest note, or anchored to the reference pitch?* The question falls away: the representation carries the pitch. No separate saved pitch is needed.

*Does an unfitting pin still hold one of the six plot colours?* Falls away: no pin can fail to fit. Every pin holds its colour until it is unpinned.

*Does the chord a tab sounds on arrival get the same treatment?* Yes, and further: the chord being played is a special kind of pin slot, filled while a chord is sounding that is not equal to one of the pins. It belongs to the work, so it is written into the project and reached by Ctrl+Z — but Ctrl+Z must never start or stop the sound.

*A project arriving with a pin of a length its chord never had is dropped on opening. Should it still be?* Falls away: a pin's length has nothing to do with the chord in the field, so there is nothing to drop. That rule goes.

*Should picking a chord out of the tab's record still release pins?* No. Nothing releases a pin but the × beside it.

*Where does the equality live?* One place, shared with the chord-history request, which needs the same notion for deciding when two recorded chords are the same chord.

**Round two.**

*Does the sounding slot empty when the sound stops?* It remembers. Stopping leaves the slot holding what was sounded, so arriving at the tab replays it as it does today, and the row stays drawn on the plot in the page's ink while nothing sounds.

*When what is sounding is your own typed chord, does the slot hold that text or point at the field?* It points at the field, so arriving at the tab plays whatever the field now holds. The cost is accepted: one slot value that is a pointer rather than a written chord like the others.

*After your chord moves, does the matching row of the table read as pinned?* No. It fits at a different pitch, so it is a different chord, and pinning it puts a second `4:5:6` on the plot at the new pitch. One notion of sameness throughout.

*What does hovering a note of a pin say when it carries a different count of notes from yours?* Its name and its frequency alone. Your own note's frequency and the deviation are shown only when the pin carries one note per note of yours.

*Does the strip show a pin's pitch?* Only when both hold: another pin would otherwise read alike, and the pin's own base note is not the tab's own base note. A pin sitting on the tab's base note reads plainly even when another pin shares its name.

**Terminology fixed for the project:** the row holding the play control and beats-per-minute is the **Sound Bar**; the dropdown beside the project title is the **Project Menu**.

## The plan

Made against `master` at **b480ea0**.

### What the app does once this lands

A chord is pinned as the chord it is, written out in full with the pitch it sounds on. Nothing typed moves it: adding a note to your chord, taking one away, retuning it, changing the base note, or emptying the field leaves every pin exactly where it is, on its own colour, sounding the same frequencies. A pin lets go only when its × is pressed.

The plot draws each pin on its own notes rather than one dot per note of yours, so a three-note pin and a five-note chord in the field share the plot without either bending to the other. The axis spans everything drawn. Hovering a note of a pin gives where it stands in the chord, what it is named, and the frequency it lands on; your own note's frequency and the deviation come with it when the pin carries one note per note of yours. The plot is drawn whenever there is anything to draw — the chord in the field, or any pin — and only falls back to its message when there is nothing at all.

The strip names each pin as it does today. Where two pins would read alike, the one whose base note is not the tab's own base note carries its pitch after the name.

Two chords are the same chord when they are written the same, once written the one way the app writes a chord. A row of the results table reads as pinned when what it is written as matches a pin. Edit your chord so the same whole numbers now fit at another pitch and the row reads as unpinned; pinning it puts a second chord of those numbers on the plot.

The chord a tab sounds is a slot of its own, filled while a chord is sounding that no pin already holds, and drawn in the page's ink on the row kept beneath the pins. It holds what was sounded after the sound stops, so arriving at the tab plays it again. When what sounded was the chord in the field, the slot points at the field rather than at the text, so arriving plays whatever the field now holds. Playing a chord is a change of its own that Ctrl+Z reaches; taking that change back changes what the tab remembers and leaves the sound exactly as it is.

### Which files change

**`src/lib/canonicalChord.ts`** — gains the equality the whole page uses, beside the canonical form it already writes. `sameChord(one, other)`: two chords are the same when their canonical text matches. `sameNote(one, other, referenceHz)`: two note terms are the same note when both, written as hertz the one way hertz is written, come out the same — so `C4` and `261.625565Hz` are one note. This is the function `recently-selected-chords-to-top` swaps to; it is landed here.

**`src/lib/chordKey.ts` → `src/lib/writtenChord.ts`** — the file stops deciding a key's shape and starts reading a written chord back into what it is made of. `YOUR_CHORD` stays here, now standing for the slot value that points at the chord field. `readWrittenChord(text)` answers `{ kind: 'yours' }`, `{ kind: 'ratio', integers, baseHz }`, `{ kind: 'scale', divisions, degrees, baseHz }`, or `{ kind: 'other' }` for a chord written any other way. `ratioChordKey`, `scaleChordKey` and `noteCountOfKey` go: the writers in `candidateChordText.ts` and `scaleFit.ts` already write the full form, and nothing counts a key's notes any more.

**`src/lib/drawnChord.ts`** — `drawnChordOfKey(key, noteCents, referenceHz)` becomes `drawnChordOfWritten(text, referenceHz)`: it reads the text for its notes and for what it is made of, and needs no notes of yours. `DrawnChord` stops carrying `rmsCents` — how far a chord misses is the table's to say, and only the table reads it.

**`src/lib/chordRow.ts`** — `ChordRow` gains `rmsCents`, filled from the candidate or the scale fit, which is where the two places that read it already look.

**`src/lib/soundedChord.ts`** — `frequenciesOfChord` reads a written chord for its own frequencies; only the chord in the field is still worked out from your notes.

**`src/store/rememberedState.ts`** — the notes on `pinnedChords` and `lastPlayed` are rewritten: each holds a chord written in full, and `lastPlayed` also takes the value that points at the chord field.

**`src/store/reducer.ts`** — `withPinsFittingTheChord` is deleted, along with its three call sites (keeping a chord, keeping a base note, picking one out of the record) and the `noteCountOfKey` import. `togglePinned` finds a held pin with `sameChord`.

**`src/store/history.ts`** — `setLastPlayed` becomes `recorded`. Nothing in the reducer or the history touches the audio, so taking a change back moves what the tab remembers and leaves the sound running.

**`src/store/projectFile.ts`** — `FORMAT_VERSION` to 11, and a migration step keyed at 10. A pin written `4:5:6` is fitted onto that tab's own saved chord and base note and rewritten `4:5:6@<its lowest note>Hz`, so old work opens with its pins where they were drawn; where that tab's chord will not read or takes another count of notes, the pin is left as `4:5:6`, which stands on the base note and loses nothing that was on the screen. A pin written `19edo:0,6,11` becomes `19@<the tab's base note in hertz>Hz(0 6 11)`, or is let go when that tab's base note will not read. `playback.chordToSound` is carried the same way, `your chord` staying as it is. The readers already take any text for a pin, so they are left alone.

**`src/hooks/useChordsThatFit.ts`** — `pinned` is built from each pin's own written form and no longer watches the notes in the field. `selectedOffPlot` likewise. `pinSlots` matches a row against the pins with `sameChord` over what the row is written as.

**`src/components/CentsPlot.tsx`** — each lane draws its own notes; the axis spans your notes and every drawn chord's notes; your own row is drawn only while the field reads; the hover readout drops the comparison lines when the lane carries another count of notes; the strip label carries the pitch under the two conditions above.

**`src/components/CandidateTable.tsx`** — the RMS column reads the row rather than the chord; the pin control hands over what the row is written as.

**`src/App.tsx`** — the plot is drawn whenever there is anything to draw; `soundIsYourChord` compares with `sameChord`.

**`src/store/statesUnderTest.ts`** — the pages the tests start from pin a written chord.

### Which criteria change in `ACCEPTANCE.md`

Rewritten, in the plot section:

- "A pinned chord is held as the chord it is, written out in full with the pitch it sounds on, so narrowing the integer limit or the tolerance past it leaves it on the plot. **[test]** **[browser]**"
- "A pinned chord is let go only when its × is pressed. Retuning the chord in the field, adding a note to it, taking one away, emptying it, or changing the base note leaves every pin on the plot, on its colour, sounding the same frequencies. **[test]** **[browser]**"

Deleted: the criterion that a project arriving with a pin of a length its chord never had lets it go on opening — no pin's length has anything to do with the chord in the field.

Added, in the plot section:

- "Each pinned chord is drawn on its own notes, so a pin and the chord in the field may carry different counts of notes and share the plot. **[test]** **[browser]**"
- "The axis spans every note drawn, your own and every chord's, so nothing drawn falls off it. **[browser]**"
- "The plot is drawn whenever there is anything to draw — the chord in the field or any pinned chord — and gives its message only when there is nothing. **[browser]**"
- "Hovering a note of a chord gives your own note's frequency and the deviation only when that chord carries one note per note of yours; otherwise it gives the note's name and the frequency it lands on. **[browser]**"
- "Where two pinned chords would read alike in the strip, the one whose base note is not the tab's own base note carries its pitch after its name. A pin standing on the tab's base note reads plainly. **[browser]**"

Added, on what counts as the same chord:

- "Two chords are the same chord when they are written the same, once written the one way a chord is written. A row of the chords that fit reads as pinned when what it is written as matches a pinned chord. **[test]**"
- "A row that fits at another pitch after the chord in the field is edited reads as unpinned, and pinning it puts a second chord on the plot at that pitch. **[test]** **[browser]**"

Rewritten, on the chord a tab sounds:

- "The chord a tab sounds holds a row of its own beneath the pinned chords, filled while a chord is sounding that no pinned chord already holds, and holding what was sounded after the sound stops. **[test]** **[browser]**"
- "That row points at the chord field when the field's own chord is what sounded, so arriving at the tab plays whatever the field now holds. **[test]** **[browser]**"

Added, under taking a change back:

- "Playing a chord is a change of its own that Ctrl+Z reaches. Taking it back changes what the tab sounds on arrival and leaves the sound exactly as it is, neither starting nor stopping it. **[test]** **[browser]**"

The criterion listing what each tab keeps, and the two listing what comes back on the next visit and what opening a project puts on the page, keep their wording — pins are still pins.

### Which tests are written, and where

- `src/lib/canonicalChord.test.ts` — the same chord written with commas and with spaces; two chords of the same pitches written differently are not the same chord; `C4` and its own frequency are the same note; a base note in hertz against one by name.
- `src/lib/writtenChord.test.ts` (from `chordKey.test.ts`) — reading a ratio chord with its pitch, a chord on a scale with its scale and steps, the value that points at the field, and text that names no chord.
- `src/lib/drawnChord.test.ts` — a chord drawn from its written form lands on its own frequencies with no notes given; a chord of three notes and one of five are drawn alike; a chord on a scale keeps its name and its scale.
- `src/lib/soundedChord.test.ts` — the frequencies a written chord sounds at, whatever the field holds.
- `src/lib/chordRow.test.ts` — the row carries how far its chord misses.
- `src/store/reducer.test.ts` — a pin survives a chord of another count of notes, a retuned chord, a changed base note, and picking a chord out of the record; pinning the same written chord twice leaves one; the same whole numbers at another pitch are a second pin.
- `src/store/history.test.ts` — playing a chord is one change Ctrl+Z reaches, and taking it back leaves the pins alone.
- `src/store/projectFile.test.ts` — the walk-forward test gains version 11; a version-10 pin opens at the pitch it was drawn at; a version-10 pin whose tab's chord takes another count of notes still opens.
- `src/hooks/useChordsThatFit.test.tsx` — the test that let a pin go on another count of notes becomes one that keeps it; a row reads as pinned by what it is written as.

### Which criteria need the running app

Start it with `pnpm dev`. Pin `4:5:6` against `0, 400, 700`; type `0, 400, 700, 1200` and press Enter — the pin stays, on its colour, on its own three dots. Empty the field — the pin is still drawn. Change the base note to A4 — the pin holds its frequencies. Hover a note of the pin at each of those counts and read what the tooltip gives. Pin a second chord of the same whole numbers at another pitch and read both strip labels, then move one of them onto the tab's base note and read them again. Play a chord that is not pinned, stop it, and step away and back to hear it again. Play a chord and press Ctrl+Z — the sound carries on. Measure the page height across an empty field, one pin, and six.

### Which other documents move

- **`README.md`** — the paragraph saying a pin "lets go only when the field takes a different count of notes" is rewritten to say a pin holds the chord it is, pitch and all, and lets go only to its ×; and the sentence about the strip gains when a pin carries its pitch.
- **`FORMAT.md`** — the shape block, the `plot.pinnedChords` and `playback.chordToSound` field notes, and a version 11 in the list of what each step did.
- **`ARCHITECTURE.md`** — the three vocabulary files in `src/lib`: `chordKey.ts` becomes `writtenChord.ts` and is described as what a written chord is made of, and `canonicalChord.ts` is named as where sameness is decided.

### Where this meets the other live requests

- **`recently-selected-chords-to-top`** (READY) — it keeps its comparison in one named place and swaps to `sameChord` from `src/lib/canonicalChord.ts`, which this request lands. Whichever builds second does the one-line swap.
- **`update-playback-on-commit`** (planning) — it writes the sounding slot this request redefines. If this lands first, it reads and writes a written chord rather than a key, and falling back to the typed chord means the value that points at the field.
- **`pin-chord-on-a-note`** (unclaimed) — a pin now carries its own base note, which is half of what that request wants. Its rotated whole numbers (`10:3:4:5`) are not chord-field notation, so under this plan they belong either in how a chord is written or beside the written form, not inside it.
- **`base-note-accepts-any-note-expression`** (planning) — this request deletes the clause saying a changed base note can take a pin away, since it no longer can.
- **The saved format** — this is the only request in the run stepping the format. Anything else that steps it rebases onto version 11.
