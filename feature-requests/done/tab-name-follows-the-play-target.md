# The tab's default name follows its play target

Area: Tabs

The default name of the tab should be associated with its current play target, not the input field

> Filed 14 August 2026, sent while the run was starting.

## The reading, after round one

A tab's **play target** is the chord that tab sounds: what it plays when the reader arrives at it, what a run through the tabs sounds when it reaches it, and what the strip draws as the tab's own entry. It is either a chord written out in full — a pinned chord, a chord pressed in the results table, a chord on the tab's scale, a nearest-grid chord — or the chord field itself. Pressing any chord's play control is what chooses it.

Today a tab with no name of its own is named after the **chord field**, whatever the tab actually sounds. This request moves the name onto the play target: a tab is named after the notes the chord it sounds spans, lowest to highest, as `C4-G4`. While the play target is the chord field, that is exactly today's name, so nothing about a tab that has only ever played its own chord changes.

The name is read off the same frequencies the tab sounds, so the name says what the tab plays rather than what was typed. A tab named by hand keeps its name; emptying the name field hands the tab back to its play target rather than to its chord field.

`rest` and `no chord` follow the same rule. A tab whose play target is the empty chord is named `rest`. A tab whose play target is the chord field while that field holds text that will not read is named `no chord`.

## Worked examples

Reference pitch C4 = 261.6256 Hz throughout.

**1. The play target is the chord field.** C4 tab, chord field `0, 386, 702`. Named `C4-G4`, exactly as today.

**2. Playing another chord renames the tab.** On that same tab, press the play control on a pinned `4:5:6@440Hz`. It sounds 440, 550 and 660 Hz, and 660 Hz is 702 cents above A4. The tab is named `A4-E5` where today it is still called `C4-G4`. Press the chord field's own play control and the name is `C4-G4` again.

**3. The chord field emptied under a written-out play target.** With `4:5:6@440Hz` as the play target, empty the chord field and press Enter. The tab goes on sounding `4:5:6@440Hz` on arrival, so it goes on being named `A4-E5`. Today it is named `rest` while sounding a chord — which is the mismatch this request is about. Press the rest (the chord field's own entry, once `empty-play-targets-are-playable-rests` has landed) and the tab is named `rest`, sounding nothing.

**4. The bend.** The name is read off the frequencies the tab sounds, so it follows the bend exactly as far as the sound does. A tab whose play target is its own chord field, holding `0, 620`, is named `C4-F#4`; bend it up 10 cents and the top note crosses the midpoint between two quarter tones, so the name becomes `C4-Gd4`. A tab whose play target is a chord written out in full keeps its name under the bend, because that chord goes on sounding its own frequencies — measured below.

**5. Text that will not read.** Type `bananas` with the play target still the chord field: the tab is `no chord`, as today. Type `bananas` while the play target is `4:5:6@440Hz`: the tab is `A4-E5`, that being what it sounds, and the red message about the field still stands under the chord card.

## What the app does today about the bend, measured

Read in the running app on 15 August 2026, on a page whose state was set in full immediately before reading. A dev server was started for this reading alone on port 5211. The page was taken to a new project through Project → New project, so every field below is one this reading set. `window.AudioContext.prototype.createOscillator` was wrapped before any chord was played, and the frequencies below are read off the oscillators the app actually created.

State set: chord field `0, 386, 702` on the default C4 base note, bend `+10`, and the results row `4:5:6@C4+10` pressed.

- With the bend at `+10`, the search offers `4:5:6@C4+10` — a ratio chord found against the bent notes, so the pitch it is written at already carries the bend. Playing it sounds **263.141, 328.926, 394.712 Hz**, which is C4 raised ten cents and a just triad on it.
- Moving the bend to `-10` leaves that sound exactly where it is: the oscillators stay at 263.141, 328.926, 394.712 Hz. The bend moves the notes of your own chord that are already sounding and leaves a chord carrying its own frequencies alone.
- With the bend at `-10`, pressing **Play the tabs in turn from this one** sounds the tab's play target, `4:5:6@C4+10`, again at **263.141, 328.926, 394.712 Hz**. A bend of −10 would have put it at 259.60, 324.51, 389.39 Hz. So the tab's bend does not reach a play target written out in full, on arrival or in a run.
- On that same page, the tab's own typed chord plays bent: pressing the chord field's entry at bend `-10` sounds **260.119, 325.089, 390.188 Hz**, which is `0, 386, 702` on C4 moved down ten cents.

So today the bend reaches the chord in the field and nothing else. The user's answer — *"The bend should affect the ultimate sound output on the playback. it should not selectively target the input."* — describes a playback that bends every chord a tab sounds, including a pinned or a results chord. **That is not what the app does, and it is a change to playback, not to tab names. It needs its own request.** What would have to change is where a play target's frequencies are worked out: `src/lib/soundedChord.ts` hands back a written-out chord's own frequencies untouched, and every caller — arrival, a run through the tabs, the play controls, the bend-while-sounding path in `src/App.tsx` — reads them from there. The plot, the strip and the pinned chords would all have to say what pitch such a chord is drawn at under a bend, and a pinned chord is documented as unmoved by anything typed, so that question is worth putting to the user rather than answering here. This plan does not touch it.

What this request needs follows from the answer without argument, and is planned below: **the tab's name says the pitch the tab actually sounds, bend included, whatever kind of chord the play target is.** Reading the name off the same frequencies the tab plays is what makes that true now and true afterwards — if playback later bends every chord, the name follows with no further change.

## Questions and answers

**Round one.**

*Is "play target" the chord the tab sounds on arrival — your typed chord, or a ratio, scale, nearest-grid or pinned chord — while "input field" is the chord field?* Yes; the user answered the questions that depend on this reading without contradicting it.

*How is a play target that is not the typed chord written as a name?* The span of pitches, `A4-E5` — the same shape as today, lowest name to highest, so the strip reads consistently whatever the tab plays.

*What is a tab called whose chord field is empty but whose play target is a chord written out in full?* In the user's words: *"after the play target, and if the play target is empty, then the text is 'rest'"*. One rule: the name always follows the play target, and `rest` is what a tab is called when its play target is the empty chord, not when its chord field happens to be empty.

*Does the name follow the bend?* In the user's words: *"The bend should affect the ultimate sound output on the playback. it should not selectively target the input."* The name says the pitch the tab sounds, bend included, whatever kind of chord the play target is. Whether playback itself already bends every chord was measured, above: it does not, and that gap is left to its own request.

### Settled without asking

- **A tab whose chord field will not read but whose play target is a chord written out in full is named after that chord**, not `no chord`. The name says what the tab sounds; the message under the chord card is what says the field will not read.
- **The name follows the play target whether or not Play the chord on moving tab is on**, since the play target is also what a run through the tabs sounds and what the tab's own play control plays.
- **A play target whose stored text names no chord** — a project edited by hand — names the tab `no chord`.
- **A chord sounding that no field and no pin holds is never remembered as a play target**, so it can never name a tab. Nothing here changes that.

## The plan

Made against `main` at **aa628de**. There is no `master` branch in this checkout.

This plan expects **`empty-play-targets-are-playable-rests`** to be built first. It relies on that build for three things: the word `rest` stated once in `src/lib/drawnChord.ts`, which this plan reads rather than keeping its own copy; a chord with no notes being a chord that can be written out, pinned and played, which is what makes "the play target is empty" a state the reader reaches on purpose; and the chord field's own entry being listed while that field is empty, which is how a tab is handed back to its own field. If that build were to land after this one, this plan would still work, keeping its own `rest` word, with the empty play target reachable only as the chord field of a tab that has played nothing else.

### What the app does once this lands

A tab with no name of its own is named after the chord it sounds. While that is the chord field, the name is the field's notes as it is today — the span lowest to highest, `C4-G4`, one name for a chord of one note, `rest` for the empty chord, `no chord` for text that will not read, all following the bend. Press the play control on a pinned chord, a results row, a chord on the tab's scale or a nearest-grid chord and the tab takes its name from that chord's own pitches; press the chord field's own control and the name comes back to the field.

Because the name is read off the frequencies the tab would sound, it says what the reader will hear: a tab sounding `4:5:6@440Hz` is named `A4-E5` whether its chord field holds `0, 386, 702`, is empty, or holds text that will not read. A tab whose play target is the empty chord — its own empty field, or a pinned rest — is named `rest`, so `rest` marks a tab that sounds nothing rather than a tab whose field is empty.

A tab named by hand keeps its name throughout; emptying the name field hands the tab back to its play target.

### Which files change

**`src/hooks/useTabNames.ts`** — the name is worked out from the tab's play target rather than from its chord text. It asks for the play target's frequencies the one way the app asks for them, so a tab's name and what that tab sounds cannot drift apart: the chord field's own marker gives the field's notes with the tab's bend applied, and a chord written out in full gives its own frequencies. No frequency at all is `rest`; nothing that reads is `no chord`; otherwise the lowest and the highest are named as the nearest quarter tone and joined as `C4-G4`, one name where they are the same. The word `rest` comes from `src/lib/drawnChord.ts`, as the rests build leaves it. The file's own statement of what it does is rewritten to say the tab is named after the chord it sounds.

**`src/lib/soundedChord.ts`** — no change. `frequenciesOfChord` already answers exactly the question the naming asks, and `src/hooks/useSoundTabInFront.ts` asks it the same way.

**`src/store/`** — no change. The play target is already kept per tab, and `FORMAT.md` needs no version step.

**`src/components/`** — no change. The strip draws the names it is given.

### Which criteria change in `ACCEPTANCE.md`

Rewritten, under working in tabs — the existing line is "A tab is named after the notes its chord spans, lowest to highest, as `C4-G4`, and after that one note alone when the chord holds one. **[test]**":

- "A tab is named after the notes the chord it sounds spans, lowest to highest, as `C4-G4`, and after that one note alone when that chord holds one. **[test]**"

Rewritten, under working in tabs — the existing line is "A tab is named after the note its chord is built on — its reference pitch shifted by its lowest cent value — so a quarter-tone root shows a quarter-tone name. **[browser]**":

- "A tab is named after the note the chord it sounds is built on, so a quarter-tone root shows a quarter-tone name. **[browser]**"

Rewritten, under working in tabs — the existing line is "A tab whose chord field is empty is named `rest`; a tab whose chord field will not read is named `no chord`. A tab named by hand keeps its own name either way. **[test]** **[browser]**":

- "A tab whose play target is the empty chord is named `rest`; a tab sounding its own chord field while that field will not read is named `no chord`. A tab named by hand keeps its own name either way. **[test]** **[browser]**"

Rewritten, under the chord is bent by up to ten cents without being retyped — the existing line is "The frequencies the chord sounds, its row on the plot, the name the tab takes from its notes, what each note is called, and the pitch each ratio chord slides to all follow the bend. **[test]** **[browser]**":

- "The frequencies the chord sounds, its row on the plot, what each note is called, and the pitch each ratio chord slides to all follow the bend, and so does the tab's name while the tab sounds the chord in its field. **[test]** **[browser]**"

Added, under working in tabs:

- "A tab's name is read off the frequencies that tab sounds, so it says what will be heard rather than what is typed. **[test]**"
- "Pressing a chord's play control names the tab after that chord: a tab holding `0, 386, 702` that sounds a pinned `4:5:6@440Hz` is named `A4-E5`, and pressing the chord field's own control names it `C4-G4` again. **[test]** **[browser]**"
- "A tab sounding a chord written out in full keeps that name while its chord field is empty or holds text that will not read. **[test]** **[browser]**"
- "A play target whose text names no chord names the tab `no chord`. **[test]**"

### Which tests are written, and where

All in `src/hooks/useTabNames.test.tsx`, beside the hook, on the pages `src/store/statesUnderTest.ts` already sets up:

- A tab whose play target is the chord field is named as it is today: the span, one name for one note, `rest` for an empty field, `no chord` for text that will not read, and the reader's own name over all of them.
- A tab whose play target is `4:5:6@440Hz` is named `A4-E5` while its chord field holds `0, 386, 702`.
- The same tab keeps `A4-E5` with its chord field emptied, and with its chord field holding `bananas`.
- Handing the play target back to the chord field names the tab after the field again.
- A tab whose play target is the empty chord is named `rest`, both as its own empty chord field and as a pinned rest while its chord field holds a chord.
- A play target whose text names no chord names the tab `no chord`.
- The bend moves the name while the play target is the chord field — a chord whose top note sits ten cents below the midpoint between two quarter tones is renamed by a bend of ten cents — and leaves the name where the play target is a chord written out in full.
- A tab named by hand keeps its name whatever it sounds, and emptying the name hands it back to the play target rather than to the chord field.

### Which criteria need the running app

Start it with `pnpm dev`, take the page to a new project first so every field is one this run set, and read the strip's tab name at each step:

- Type `0, 386, 702` on the C4 tab: the tab reads `C4-G4`.
- Pin `4:5:6@440Hz` — type it in the field, pin it, then type the original chord back — and press the pinned chord's play control: the tab reads `A4-E5`. Press the chord field's own play control: the tab reads `C4-G4` again.
- With `4:5:6@440Hz` as the play target, empty the chord field: the tab still reads `A4-E5`, and the plot and table window still say the field is a rest. Type `bananas`: the tab still reads `A4-E5` and the message about the field stands.
- Press the rest (the chord field's own entry) with the field empty: the tab reads `rest` and sounds nothing on arrival.
- Type `0, 620`, with the play target the chord field, and move the bend from 0 to +10: the tab's name changes as the top note crosses the midpoint between two quarter tones. Press the pinned chord and move the bend again: the name does not move, which is the same reading as the frequencies measured above.
- Confirm the strip's own height does not move as a name grows from `rest` to `A4-E5`.

### Which other documents move

- **`README.md`** — the tab paragraph, "A tab is named after the notes its chord spans, lowest to highest — `C4-G4` — unless you name it yourself… A tab whose chord field is empty is a rest, and is named `rest`; a tab whose chord field will not read is named `no chord`", is rewritten to name the tab after the chord it sounds: the span of that chord's notes, `rest` where it sounds nothing, `no chord` where it sounds its own field and that field will not read, and the reader's own name over all of it. The sentence in the opening section listing what follows the bend, "the name the tab takes from its notes", gains that this holds while the tab sounds the chord in its field.
- **`ARCHITECTURE.md`** — the line for `useTabNames` is rewritten: it names each tab after the chord that tab sounds, asking for that chord's frequencies the one way everything else asks.
- **`FORMAT.md`** — unchanged. Nothing a tab holds changes, so there is no version step.
- **`GRAMMAR.md`** — unchanged.

### Where this meets the other live requests

- **`empty-play-targets-are-playable-rests`** (READY, building first) — it states the word `rest` once in `src/lib/drawnChord.ts` and has `src/hooks/useTabNames.ts` read it; this plan reads that same copy and rewrites the rule around it. It makes the empty play target reachable and pinnable, which is what turns `rest` into a name for a tab that sounds nothing. The two agree: it leaves the naming rule to this request, and this request expects its build underneath.
- **`replace-glide-in-with-glide-out`** (planning) — same chord card, no shared behaviour. How a chord ends changes nothing about what a tab is called.
- **`staccato-as-a-third-option`** (unclaimed) — no overlap.
- **A separate request is owed** for the bend reaching every chord a tab sounds, described under the measurement above. It is not planned or built here.
