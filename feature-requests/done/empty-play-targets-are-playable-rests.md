# Fix rests

Area: Playback

Fix rests. A rest is when the play target is empty. Empty play targets should be selectable and playable.

> Filed 14 August 2026 from the inbox. `feature-requests/done/empty-input-is-a-rest.md` is the earlier request this reports as still broken.

## The reading, after round one

**A rest is simply a played chord with no notes.** That sentence is the whole request. A rest is not a new kind of thing with controls of its own: it is the chord machinery the app already has, with an empty chord allowed through it. Everything that already works for a chord — pressing it, choosing it as what a tab plays, pinning it, taking the press back — works for a rest without a special case bolted on, and playing it gives no sound because a chord with no notes has nothing to sound.

A tab's **play target** is the chord that tab sounds when the reader arrives at it and when a run through the tabs reaches it. It is either a chord written out in full — a pinned chord, a chord pressed in the results table — or the chord field itself. Pressing any chord's play control is what chooses it. The **empty play target** is the chord field while that field is empty.

What the earlier build left undone is exactly the two words the request uses. The empty play target cannot be **selected**: the strip drops the chord field's own entry once the field is empty, so nothing on the page hands the tab back to its own field, and a tab that has once played a written-out chord goes on sounding that chord for ever. And it cannot be **played**: the control beside the chord field is greyed and says `Nothing to play`.

What text that will not read does is untouched. `bananas` names no chord at all, so it is no play target, empty or otherwise: the tab is `no chord`, the message stands, and the control stays greyed.

### What the app does today, measured

Read in the running app on 15 August 2026, on a page whose state was set in full immediately before reading: dev server started for this reading alone on port 5199; the chord field typed to `0, 386, 702` and kept; `C4 E4 G4` pressed in the results table and then stopped; the chord field emptied and kept. On that page:

- The tab is named `rest`, and the table window says `This tab is a rest — nothing to search.`
- The control beside the chord field reads `Play your chord`, titled `Nothing to play`, and is unpressable.
- The only chord control left is `Play C4 E4 G4`, the chord the tab sounds on arrival.
- Pressing **Play the tabs in turn from this one** sounds `C4 E4 G4`. The rest is audible, and no control on the page will silence it.

## Worked examples

Reference pitch C4 = 261.6256 Hz throughout.

**1. Choosing the rest back, from the strip.** The tab holds `0, 386, 702`; `C4 E4 G4` is pressed in the results table, so the tab's play target is that chord — 261.6256, 329.6276, 391.9954 Hz. Empty the chord field and press Enter. Today the strip drops the field's entry and the tab goes on sounding `C4 E4 G4`. Once this lands the strip's first entry is still the chord field's own, named `rest`, and its play control carries a rest symbol. Press it: nothing sounds, and the field is what the tab plays. Arriving at the tab with **Play the chord on moving tab** on now leaves the output silent, and a run through the tabs holds the tab's beats in silence.

**2. The control beside the chord field.** On that same rest, the control beside the field carries the rest symbol rather than a greyed triangle. It is pressable, and pressing it plays the rest: no sound. Press it while `C4 E4 G4` is sounding and the sound stops — the rest symbol stands in place of the stop square too, since playing a chord with no notes and stopping the sound come to the same silence. As with any play control, the press stops a run through the tabs.

**3. A pinned rest.** With the field empty, press the pin control beside it. The rest takes the first free colour, is listed in the strip as `rest` on that colour, and draws a row with no note on it. Type `0, 386, 702` back into the field: the pinned rest is still there, as every pin is. Press its play control and the tab's play target is the rest, so the tab is silent on arrival while its field holds a chord. Press its × and it comes off the plot. Its put-in-field control empties the chord field, that being what the rest is written as.

**4. Unreadable text is no play target.** Type `bananas`. The tab is `no chord`, the red message stands, the control beside the field stays greyed at `Nothing to play`, and the strip lists no entry for the field. Nothing here changes.

**5. Taking the press back.** Pressing the rest is a change like playing any chord. Ctrl+Z puts the previous play target back — `C4 E4 G4` — and leaves the sound exactly as it is, starting and stopping nothing.

## Questions and answers

**Round one.**

*Where is the empty play target selected from — the strip, the control beside the chord field, or both?* Both, as a pair, on the framing that a rest is an ordinary chord: the strip lists the chord field's entry whenever the field reads, an empty field included, and the control beside the field is that same chord's control.

*Does emptying the chord field itself make the tab fall silent?* No, and there is to be no control whose job is making a rest. In the user's words: *"there should be no specific control to make a rest. Probably the best way to communicate this is to keep the button functionality the same, (playing an empty chord gives no sound) but rather than a play or stop button, the button has a rest symbol if the play target is empty."* So the controls keep the job they have — they play the chord they stand for — and what changes is what the control shows: a rest symbol where the chord it plays has no notes.

*What does pressing the rest do to a sound already running?* It stops it, and it interrupts a run through the tabs, as reaching for any play control does.

*How does the control read once the rest is what the tab plays?* A rest symbol, in place of both the play triangle and the stop square.

*Is a rest pinned to the plot?* Yes. A rest gets a pin control and is kept among the pinned chords like any chord, a pinned rest being a pinned chord with no notes.

*Is pressing the rest a change Ctrl+Z reaches?* Yes, as playing any chord is: it puts the previous play target back and leaves the sound as it is.

### Settled without asking

- **What a rest is written as: nothing at all.** A chord with no notes is written as the empty chord text, so a pinned rest is kept as that text and a free colour is told from a taken one by whether the slot holds a text at all rather than by the text being long. This is what makes the round trip work: putting a pinned rest into the chord field empties that field, and an empty field is a rest again.
- **A rest is one chord.** Two rests name the same pitches — none — so they are the same chord wherever the app asks, and a rest is pinned once.
- **The strip calls it `rest`,** the word the tab's own name already uses for an empty chord field.
- **A pinned rest takes its colour's row on the plot and draws no note there.** The plot falls back to its message while nothing drawn has a note, so a tab that is a rest with nothing but rests pinned still says `This tab is a rest.`
- **A rest is not written into a tab's chord history,** which records what was entered as a chord of notes, exactly as today.
- **A pin belongs to the tab that made it,** as every pin does, and a twin of that tab carries it. Nothing here makes pins reach across tabs.
- **Text that will not read is not an empty play target.** The control beside the field stays unavailable there, and says `Nothing to play`.

## The plan

Made against `main` at **aa628de**. There is no `master` branch in this checkout.

### What the app does once this lands

A rest is a chord with no notes, and it goes everywhere a chord goes.

The strip lists the chord field's own entry whenever that field reads, an empty field included. An empty field's entry is named `rest`, and its play control carries a rest symbol in place of the play triangle and the stop square. Pressing it plays the rest: whatever was sounding stops, nothing starts, a run through the tabs gives way as it does under any play control, and the chord field becomes what the tab plays. Arriving at that tab, and a run reaching it, then hold its beats in silence.

The control beside the chord field is that same chord's control and reads the same way: a rest symbol while the field is empty, pressable, whatever is sounding. It is greyed and says `Nothing to play` only for a field whose text will not read, which names no chord at all.

The rest is pinned like any chord. The pin control beside an empty field puts it on the first free colour and then reads as a minus; the strip lists it as `rest` on that colour; the plot gives it its colour's row with no note drawn on it; its × takes it off; its put-in-field control empties the chord field, that being what a rest is written as. Pressing a pinned rest makes it what its tab plays, so a tab whose chord field holds `0, 386, 702` can still be silent on arrival. Two rests are one chord, so a rest is pinned once.

A plot with no note on it anywhere falls back to its message, so a tab that is a rest still says `This tab is a rest.` even while a rest is pinned to it.

Pressing the rest is a change Ctrl+Z reaches, as playing any chord is: taking it back puts the previous play target back and leaves the sound exactly as it is. A rest is not written into a tab's chord history.

Text that will not read is untouched throughout: no chord, no entry in the strip, no pin, the message under the card, and a greyed control.

### Which files change

**`src/lib/chordRepresentation.ts`** — the chord of no notes joins the chords that can be written out. Text carrying no term at all is written out as itself, the empty chord text, needing no anchor since it names no pitch to count from; the frequencies it names are none rather than nothing; and it keys as the chord of no pitches, which is what makes two rests one chord. The pitch a written form names on its own is unchanged: a chord of no notes names no single pitch.

**`src/lib/canonicalChord.ts`** — the statement at the head of the file gains that a chord of no notes is a chord, and is the same chord as another chord of no notes, while text that will not read is still the same chord as nothing. No change to how sameness is worked out; it follows the key.

**`src/lib/drawnChord.ts`** — the chord of no notes is drawn as what it is: no notes, no frequencies, standing on the reference pitch, kept as the text it is written as. This file also states the word `rest` once, as the name a chord with no notes carries, so the strip and the tab names read one copy of it.

**`src/hooks/useTabNames.ts`** — reads that word rather than keeping its own. The naming rule itself is untouched.

**`src/hooks/useChordsThatFit.ts`** — the strip lists the chord field's entry whenever the field reads, an empty field included, that entry carrying no notes and the empty chord text as its written form. What the pin control can do with the field's chord is decided from whether the field reads rather than from whether it has notes, so a rest is pinned and only text that will not read is refused.

**`src/components/StripEntry.tsx`** — an entry naming no notes is drawn `rest`, and hands its play control the fact that the chord it plays has no notes.

**`src/components/PlayButton.tsx`** — takes whether the chord it plays is a chord with no notes. Such a control draws a rest symbol in place of both the triangle and the square, stays available, and never wears the colour kept for a sound that is no longer this chord. Everything else about it is unchanged, including that it is unavailable while there is no chord at all and nothing is sounding.

**`src/styles/play-button.css`** — how the rest symbol reads, at the size the other marks are drawn at.

**`src/components/ChordInput.tsx`** — hands its control the rest, names it `the rest` there, and keeps `Nothing to play` for a field that will not read.

**`src/App.tsx`** — pressing the control beside an empty chord field plays the rest, which stops a run, stops the sound and records the chord field as what the tab plays. The rest is taken before the rule that a press stops a sound the field does not hold, since playing the rest is that same silence and it also says what the tab plays. The plot falls back to its message while nothing drawn carries a note.

**`src/hooks/useSoundTabInFront.ts`** — no change beyond what it says of itself: a play target of a chord with no notes already comes to silence, a chord with no note within hearing being stopped rather than started in the one place that starts chords.

**`src/store/projectFile.ts`** — no change. A pinned entry and the chord a tab sounds on arrival are already kept as chord text and already read back as such, and the empty chord text passes both checks.

### Which criteria change in `ACCEPTANCE.md`

Rewritten, under hearing a chord — the existing line is "The play control beside the chord field is unavailable while the field holds nothing to play and nothing is sounding, and stops the sound while something is. **[test]** **[browser]**":

- "The play control beside the chord field carries a rest symbol while that field is empty, in place of the play triangle and the stop square, and is pressable. Pressing it plays the rest: whatever was sounding stops, nothing starts, and the chord field becomes what the tab plays. **[test]** **[browser]**"
- "The play control beside the chord field is unavailable while the field holds text that will not read and nothing is sounding, and stops the sound while something is. **[test]** **[browser]**"

Rewritten, under hearing a chord — the existing line is "The strip's first entry is the chord in the field, and carries a play control at its left, named after the notes it will sound. The entry and its control appear together whenever the field holds a chord that reads. **[test]** **[browser]**":

- "The strip's first entry is the chord in the field, and carries a play control at its left, named after the notes it will sound. The entry and its control appear together whenever the chord field reads, an empty field included, where the entry is named `rest` and its control carries the rest symbol. **[test]** **[browser]**"

Rewritten, under playing the tabs in turn — the existing line is "A tab that sounded a chord written out in full sounds it again on arrival even while its chord field is empty; only a tab sounding its own typed chord falls silent when that field holds no chord that reads. **[test]** **[browser]**":

- "A tab that sounded a chord written out in full sounds it again on arrival even while its chord field is empty. Pressing the rest hands the tab back to its own chord field, so the tab falls silent on arrival and holds its beats in silence in a run. **[test]** **[browser]**"

Rewritten, under how a chord reads on the plot, in the strip, and in the table — the existing line is "A tab whose chord field is empty says it is a rest where the plot would otherwise say there is nothing to draw, and says the same in the table window in place of the reason nothing is listed. Pinned chords are still drawn. **[browser]**":

- "A tab whose chord field is empty says it is a rest where the plot would otherwise say there is nothing to draw, and says the same in the table window in place of the reason nothing is listed. Pinned chords carrying notes are still drawn, and a plot with no note on it anywhere says the tab is a rest. **[browser]**"

Added, under hearing a chord:

- "A rest is a chord with no notes: it is pressed, chosen as what a tab plays, put on the plot and taken off it as any chord is, and playing it leaves nothing sounding. **[test]** **[browser]**"
- "Two rests are one chord wherever the app asks, so a rest is pinned once. **[test]**"
- "Pressing the rest is a change Ctrl+Z reaches: taking it back puts back what the tab played before and leaves the sound as it is. **[test]**"
- "A rest is never written into a tab's chord history. **[test]**"

Added, under how a chord reads on the plot, in the strip, and in the table:

- "The pin control beside an empty chord field puts the rest on the plot on the first free colour, and reads as a minus once it is pinned. **[test]** **[browser]**"
- "A pinned rest is listed in the strip as `rest` on its colour and takes that colour's row on the plot with no note drawn on it. **[browser]**"
- "Putting a pinned rest into the chord field empties that field and leaves the base note alone. **[test]** **[browser]**"

Added, under playing the tabs in turn:

- "Pressing a pinned rest makes it what its tab plays, so that tab is silent on arrival while its chord field still holds a chord. **[test]** **[browser]**"

### Which tests are written, and where

- `src/lib/chordRepresentation.test.ts` — an empty chord field is written out as the empty chord text; spaces or commas alone come to the same; it names no frequencies; it keys as the chord of no pitches; text that will not read still has no written form and no key.
- `src/lib/canonicalChord.test.ts` — two rests are the same chord; a rest is not `4:5:6`; `bananas` is still the same chord as nothing, itself included.
- `src/lib/drawnChord.test.ts` — the rest drawn from its written form carries no notes, no frequencies and no names, and stands on the reference pitch.
- `src/hooks/useChordsThatFit.test.tsx` — an empty field is the strip's first entry, with no notes and the empty written form; the pin control offers to pin it and then to unpin it; a pinned rest and the field's rest are one entry, marked as both; a field that will not read lists no entry and refuses the pin.
- `src/components/StripEntry.test.tsx` — an entry with no notes is drawn `rest`, its play control carries the rest symbol and is pressable, and the control at its end is a × while only the pin holds it.
- `src/components/ChordInput.test.tsx` — the control carries the rest symbol on an empty field, is pressable, and is named for the rest; it carries the rest symbol while another chord is sounding rather than the stop square; it is greyed at `Nothing to play` on `bananas`.
- `src/hooks/useSoundTabInFront.test.tsx`, a new file beside the hook — a tab whose play target is the empty chord field sounds nothing on arrival and stops what was sounding; a tab whose play target is a pinned rest does the same while its chord field holds a chord; a tab whose play target is a chord written out in full still sounds it while its field is empty.
- `src/store/reducer.test.ts` — pinning the rest takes the first free colour; pinning it again takes it off; playing the rest is recorded as what the tab sounds on arrival; an empty chord field adds nothing to the chord history.
- `src/store/projectFile.test.ts` — a tab carrying a pinned rest and the rest as the chord it sounds on arrival is written and read back with both, at the version the format already carries.

### Which criteria need the running app

Start it with `pnpm dev` and work the four examples above, reading the live audio graph for what is sounding rather than trusting the controls:

- Type `0, 386, 702`, press `C4 E4 G4` in the results, stop the sound, empty the chord field. Read the strip: the first entry is `rest`, marked as what the tab sounds on arrival, its control carrying the rest symbol. Press it, then press the tabs in turn from the Sound Bar and confirm the audio graph carries no oscillator through that tab's beats.
- Press `C4 E4 G4` again so it sounds, then press the control beside the empty chord field: the graph falls silent and the run, if one was going, has stopped.
- With the field empty, press the pin control: the rest takes a colour, is listed as `rest`, and its row on the plot carries no note. Type `0, 386, 702` back in and confirm the plot still holds the pinned rest's row and the chord in the field is drawn. Press the pinned rest and confirm the tab is silent on arrival; press its × and confirm it goes.
- Empty the field with the rest pinned and confirm the plot says `This tab is a rest.`
- Type `bananas` and confirm the greyed control, the message, and no entry in the strip.
- Measure the page height across a tab holding a chord, a rest, and a rest with a rest pinned, and confirm it does not move.

### Which other documents move

- **`README.md`** — the sentence "with nothing to play and nothing sounding it is greyed and unpressable" is rewritten: an empty chord field carries a rest symbol and is pressable, playing it leaves nothing sounding and hands the tab back to its own field, and the greying is for text that will not read. The paragraph on pinned chords gains that a rest is pinned, listed and taken off like any chord and draws a row with no note. The paragraph on tabs gains that pressing the rest is how a tab that played a chord of its own becomes silent again.
- **`FORMAT.md`** — the note on `plot.pinnedChords` and the note on `playback.chordToSound` each gain that the empty chord text is the rest, a chord with no notes. No version step: both fields already hold chord text, both checks already keep it, and every project written before this opens unchanged.
- **`ARCHITECTURE.md`** — the line for `chordRepresentation.ts` gains that a chord of no notes is written as nothing at all, and the line for `drawnChord.ts` that such a chord is drawn as a chord with no notes and is named `rest`.
- **`GRAMMAR.md`** — unchanged. What the chord field takes is untouched: an empty field has always been a rest, and a group holding no terms is still turned down.

### Where this meets the other live requests

- **`replace-glide-in-with-glide-out`** (planning, likely to land after this) — a rest arriving while a chord sounds is a chord ending with nothing to glide into. What I expect, so the two plans can be compared: the chord ends the way that tab says it ends — a tab set to glide out fades it over its glide time, a tab set to stop cuts it. This plan changes nothing there: a chord with no note within hearing stops the sound in the one place every chord is started from, `src/hooks/useStartChord.ts`, which is where that request should hang the ending. Because pressing the rest by hand goes down that same path, whatever is decided applies to a rest pressed by hand as well as to a rest reached in a run. That request settles it; I have not planned it.
- **`tab-name-follows-the-play-target`** (planning) — it reads a tab whose play target is the rest as named `rest`, which agrees with this reading; the naming rule is left to that request. The one place the two touch is the word `rest` itself, which this plan states once in `src/lib/drawnChord.ts` and has `src/hooks/useTabNames.ts` read; that request should read the same copy rather than adding another.
- **`staccato-as-a-third-option`** (unclaimed) — a third option on the control the glide-out request leaves behind. It meets this request only through that request's answer about how a chord ends before a rest.
