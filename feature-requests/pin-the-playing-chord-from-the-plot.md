# Allow adding the currently playing chord to the pinned chords from the frequency comparison view

Area: Frequency Comparison

- In certian cases, this is the only view that will show the last playing chord. Clicking the dotted pill should pin the chord, if possible.

---

## The reading that was agreed

The strip above the frequency comparison plot gives every chord a small key at the left of its entry. A pinned chord's key is a solid bar in that chord's colour. The chord in the chord field has a thin upright bar. The chord the tab sounds on arrival, when no pinned chord names its pitches, has a key with no fill and a dashed outline — **the dotted pill**. That entry carries a play control, the dotted pill, the chord written out in full, and a control that puts the chord's own notes in the chord field. It carries no × and no way to pin.

Three chords are drawn or listed without being pinned, each held by a **slot** rather than by a colour: the chord the field holds, the chord the tab sounds on arrival, and — once `play-button-beside-your-chord` lands — the chord now sounding when neither the field nor a pin holds it, which that request calls **a chord of its own**. This request makes every one of them pinnable, from the strip, by pressing what the chord is written as. And it gives the reverse press an honest name: a pinned chord that a slot still holds carries a **minus** rather than a ×, because taking its pin away leaves it drawn.

### When the strip is the only place the last playing chord appears

The dotted pill is the record of the last chord played by hand that is neither the field's chord nor a pin — typically a row played out of the results table. It is the only handle on that chord whenever the results table no longer lists it:

- **The field is emptied.** The tab is a rest, the table lists nothing and says so, and the only thing naming the chord just heard is the dotted pill's entry and the muted row the plot keeps for it.
- **The field is retuned**, so the search runs from other notes and the row played is not among the answers.
- **The integer limit or the tolerance is narrowed past it**, or the divisions are changed under a chord that was fitted to the scale.

In each case the chord goes on sounding and goes on being what the tab plays on arrival, while the only control that reaches it is in this one card.

A chord of its own is worse off still: today it is named nowhere at all and drawn nowhere at all. The only sign of it is the control beside the chord field gone grey.

### What "if possible" comes to

Pinning is refused for three reasons, and no others:

1. **The plot already holds six chords.** No colour is free.
2. **The chord has no written form.** A chord is pinned by what it is written as, so a chord that cannot be written down cannot be pinned. Under `any-chord-expression-is-a-representation` this happens when the tab's base note does not itself name one pitch on its own — then the field's chord has no written form, and neither has a chord of its own that came from it.
3. **A pin already names those pitches.** Then the chord's entry *is* that pin's entry, so there is nothing to press: it carries the minus instead.

### Worked examples

Base note C4 = 261.625565 Hz throughout.

1. **The rest case, which needs nothing but this request.** Field `0, 400, 700`, nothing pinned. Play the row `4:5:6` from the results table: the strip gains a second entry — dotted pill, reading `4:5:6@261.625565Hz`, drawn bold as what the tab sounds, with a muted row on the plot. Empty the chord field. The table says the tab is a rest and lists nothing; the strip's dotted-pill entry and that muted row are all that is left of what is sounding. Press the words `4:5:6@261.625565Hz`: the chord takes the first free colour, and that same entry — one entry, moved into pin order, not a second one — now has a solid key in that colour, its own coloured row on the plot, and a **minus**. Ctrl+Z puts it back to the dotted pill.
2. **The minus, and why it is not a ×.** From the end of example 1, press the minus. The pin goes, the colour goes back to the free ones, the other pins do not repaint, and the chord is drawn again in the page's own ink on the row kept beneath the pins, its entry back to the dotted pill with no unpin control. Nothing about the sound changes. Pressing a × there would have promised to take the chord off the plot, which no press can do while the tab still sounds it — and that is what the × on such an entry silently does today.
3. **The field's own chord.** Field `0, 400, 700`, base note `C4`, nothing pinned. The strip's first entry reads `C4 E4 G4` behind its upright bar. Press those words: the chord is written `(0 400 700)@C4` and takes the first free colour. The first entry stays first and stays the field's, and its key is now that colour and it carries a minus; **no second entry appears**. The plot draws the field's reference lines and ticks as it always did, and a coloured row of dots at the same three cents beneath the pins. Now retype the field as `0, 386, 702`: the ticks move, the pinned row does not, and the first entry goes back to its upright bar with no minus — the pin is a chord of its own now and takes an entry of its own in pin order, since the field no longer holds it.
4. **A chord of its own.** With *Follow the chord field while playing* off, play `0, 400, 700` from the strip's first entry, then retype the field as `0, 386, 702` and press Enter. The same three oscillators go on sounding 261.625565 / 329.627557 / 392.437589 Hz. What is sounding is a chord of its own: the control beside the field is grey, no row of the plot is heavier, and the strip now carries an entry for it — a dotted pill, reading `(0 400 700)@C4`, its play control showing a stop, with no row on the plot, because what is sounding is not drawn. Press those words: it takes the first free colour, is drawn on its own coloured row, and its entry carries a minus. Press the minus: the pin goes and the entry falls back to the dotted pill with no row, the sound untouched throughout.
5. **A full plot.** Six chords pinned and the tab sounds a seventh chord, so the dotted pill is drawn. Its written-out chord is not pressable — no pointer, no underline under the cursor, not reachable by Tab — and hovering it says the plot holds six and one must be unpinned to add another. The press is refused before it is made.

### Decided without asking

- **One entry per chord, at the first place that claims it.** A chord drawn or listed for more than one reason gets one entry, never two. The order of claim is the field's chord first, then pin order, then the slots — so a pin naming the field's chord is shown at the head of the strip rather than in pin order, and a pin naming the chord the tab sounds is shown in pin order rather than at the dotted pill's place, which is where it is shown today.
- **A chord's key says why it is drawn**: the pin's colour when a pin holds it, the upright bar when it is the field's chord and no pin holds it, the dotted pill otherwise.
- **A chord's unpin control says what a press would leave behind**: a × when only the pin holds it, a minus when a slot holds it too, and no control at all when no pin holds it.
- **Pinning is not playing.** It starts, stops and retunes nothing, and it does not stop a run through the tabs. It is one change Ctrl+Z reaches, exactly as pinning a results row is.
- **Pressing the written-out chord only ever pins.** It never unpins, the minus and the × being what unpin, so a press cannot undo itself by accident. On an entry whose chord is already pinned the words are not a press at all.
- **A chord of its own is not drawn on the plot**, keeping `play-button-beside-your-chord`'s answer, so no second row is reserved and the plot's height is unchanged. Its entry is the handle, and pressing it is what puts the chord on the plot. This also settles the one case where two unpinned chords would want the single reserved row — arriving at a tab that sounds an unpinned chord of its own while a chord of its own is sounding — since only one of the two is ever drawn.
- **A chord of its own is reachable only while it sounds.** Stopping the sound leaves it nowhere, the arrival slot going on pointing at the chord field. Remembering it would be `play-button-beside-your-chord`'s answer reversed.
- **The words that are pressed are the whole written-out chord**, the pill and the two controls beside it keeping their own presses. A pressable one takes a pointer, underlines under the cursor and on focus, sits in tab order, and is named `Pin 4:5:6@261.625565Hz to the plot`. An unpressable one is plain text. Text that cannot be pressed keeps its ink rather than greying, a chord's name being there to be read; what it cannot do is said in its hover instead.
- **The sound gains a written form when it becomes a chord of its own.** `play-button-beside-your-chord` renames the sound to a marker at that moment; it is renamed to the written form of the chord it is sounding instead, which is what makes it pinnable and what makes a pinned chord's play control honest when the pin happens to name those pitches. Where the field's chord has no written form the sound keeps that request's marker and takes no entry, which is exactly today's state.

## Questions and the answers they got

**1. Which chord is this about — the chord behind today's dotted pill, or a chord of its own too?** — **Both**, and the field's own chord with them. In the user's words: *"while we are at it here, the dotted pill and 'your chord' should both be pinnable."*

**2. What is pressed, and what takes a pin away?** — In the user's words:

> *"Clicking on the entire text. For a chord that is currently playing, or is the 'your chord' chord, instead of a cross button, there should be a minus button to change it's status back to it's temporary pin due to the slot it's taking."*

So the chord's written-out text in the strip is what pins it — not the pill, and not a control of its own. And a pinned chord that a slot still holds carries a minus rather than a ×: pressing it takes the pin away and leaves the chord where the slot puts it.

**3. A full plot — what does the reader see?** — The press is refused before it is made: the words draw as unavailable while six chords are pinned.

**4. Once pinned, does the entry keep the bold marking that says the tab sounds it?** — Yes; it becomes an ordinary pinned entry in its colour, still drawn bold when the tab sounds it.

## The plan

Base commit: `8e44255` (`main`'s head). Lands after `any-chord-expression-is-a-representation` and `play-button-beside-your-chord`, both of which it builds on.

### What the app does once this lands

Every chord in the strip above the frequency comparison plot is pinned by pressing what it is written as. That reaches three chords nothing could pin before: the chord the field holds, the chord the tab sounds on arrival, and the chord now sounding when neither the field nor a pin holds it. The press puts the chord on the plot on the first free colour and nothing else — no sound is started, stopped or retuned, and a run through the tabs carries on. The words are not a press while six chords are already pinned, while the chord has no written form, or while a pin already names its pitches; each says why when hovered.

Each chord has one entry in the strip however many reasons there are to show it, and that entry says what holds the chord. Its key is the pin's colour when a pin holds it, the upright bar when it is the chord in the field, and the dotted pill otherwise. Its unpin control is a × when only the pin holds it, taking the chord off the plot; a minus when a slot holds it as well, taking the pin away and leaving the chord drawn where the slot puts it, its colour going back to the free ones; and nothing at all when no pin holds it. A pinned chord that a slot holds never carries a × — no press can take it off the plot while its slot holds it.

The chord now sounding, when it belongs to no field and no pin, is written out and listed in the strip behind a dotted pill with a stop on its play control. It is not drawn on the plot until it is pinned. It is listed only while it sounds.

### Which files change

**`src/hooks/useChordsThatFit.ts`** — the strip's entries are worked out here, in one list, so no component can invent a second arrangement. Each entry carries the chord on its own notes, the pin slot holding it or none, and which slots hold it — the chord field, the chord the tab sounds, the chord now sounding. One chord gets one entry, claimed in that order: the field's chord, then pin order, then the slots. `selectedOffPlot` becomes the slot marking on an entry rather than a field of its own, and the plot's lanes are drawn from the same list, so what is listed and what is drawn cannot drift apart. The chord now sounding is the one entry that takes no lane.

**`src/components/StripEntry.tsx`** — new. One entry of the strip: its play control, its key, its written-out chord pressable or plain, its put-in-field control, and its × or minus or neither. Today's three arrangements are written out three times in `CentsPlot.tsx`, which is what would let a builder give one kind of entry the wrong control; one component with the rules in it leaves no room for that.

**`src/components/CentsPlot.tsx`** — the strip becomes the entry list mapped over `StripEntry`, and the plot's lanes come from the same list. The component keeps working out the field's frequencies for the plot.

**`src/styles/plot.css`** — a pressable written-out chord (pointer, underline under the cursor and on focus, no other chrome, so the strip's own reading is unchanged), and the minus drawn as the × is drawn, in the page's own ink rather than the colour that warns.

**`src/hooks/useSoundKeepsItsChord.ts`** (`play-button-beside-your-chord`'s) — when the sound stops being your chord it is renamed to the written form of the chord it is sounding, rather than to a marker, so it can be pinned and so a pin naming those pitches shows a stop. The hook holds the written form of the field's chord as it stood while the sound was still the field's, and uses it. Where the field's chord has no written form, the marker is kept and no entry appears.

**`src/App.tsx`** — hands the entry list to the plot, and the press to `togglePinned`. The pin dispatch is the same action a results row already uses; nothing new is added to the store.

**No store field, no saved-format step, no parser change**, so `FORMAT.md` does not move.

### Criteria in `ACCEPTANCE.md`

**Rewritten.** The terms paragraph, where it says what the strip is:

> the **strip** above the plot lists every chord on the plot and the chord now sounding, one entry per chord

**Rewritten**, under *Chords stay on the plot until they are let go* — `A pinned chord is let go only when its × is pressed.`:

> - A pinned chord is let go only when its × or its minus is pressed. Retuning the chord in the field, adding a note to it, taking one away, emptying it, or changing the base note leaves every pinned chord on the plot, on its colour, sounding the same frequencies. **[test]** **[browser]**

**Rewritten** — `Each pinned chord's entry in the strip carries a control that takes it off the plot.`:

> - A pinned chord that no slot holds carries a × in the strip that takes it off the plot. **[browser]**
> - A pinned chord that a slot holds — the chord the field holds, the chord the tab sounds, or the chord now sounding — carries a minus instead, which takes its pin away and leaves it drawn where its slot puts it, its colour going back to the free ones and the other pins keeping theirs. **[test]** **[browser]**
> - Such an entry never carries a ×, no press being able to take a chord off the plot while its slot holds it. **[test]** **[browser]**

**Rewritten**, under *A chord reads the same on the plot, in the strip, and in the table* — the criterion about the chord a tab sounds, which gains the rule that settles how many entries a chord gets:

> - Each chord has one entry in the strip however many reasons there are to show it, claimed by the chord in the field first, then in pin order, then by the chord the tab sounds and the chord now sounding. An entry's key is the pin's colour when a pin holds the chord, an upright bar when it is the chord in the field, and a dashed outline otherwise. **[test]** **[browser]**

**Added**, as a section of its own, **Any chord in the strip is pinned by pressing what it is written as**:

> - Pressing what a chord is written as in the strip puts it on the plot on the first free colour. This is the only way to pin the chord the field holds, the chord the tab sounds, and the chord now sounding. **[test]** **[browser]**
> - The press pins and never unpins, the × and the minus being what let a chord go. **[test]**
> - Pinning from the strip starts, stops and retunes no sound, and leaves a run through the tabs walking. **[test]** **[browser]**
> - Pinning from the strip is one change Ctrl+Z reaches, and taking it back leaves the chord drawn where its slot puts it. **[test]** **[browser]**
> - A written-out chord that can be pinned takes a pointer, underlines under the cursor and on focus, sits in tab order, and is named after putting that chord on the plot. **[browser]**
> - A written-out chord that cannot be pinned is plain text, keeping its ink so the chord still reads, and says in its hover why it cannot: six chords are already pinned, the chord has no written form, or a pinned chord already names its pitches. **[test]** **[browser]**
> - A chord whose pitches a pinned chord already names is shown by that pin's own entry, so there is nothing to press and a minus is offered instead. **[test]** **[browser]**

**Added**, beside the criteria on the chord the tab sounds:

> - The chord now sounding, when neither the chord field nor any pinned chord holds it, is written out and listed in the strip behind a dashed key, its play control showing a stop. It is not drawn on the plot until it is pinned, and it is listed only while it sounds. **[test]** **[browser]**
> - A chord now sounding whose written form cannot be worked out is listed nowhere, as it is today. **[test]**

**Rewritten**, from `any-chord-expression-is-a-representation`, whose two criteria on pinning the field's chord this request replaces in the strip:

> - The chord in the field is pinned by pressing what it is written as in the strip's first entry, and from a control in the chord card. **[browser]**
> - Pinning the field's chord adds no second entry: the strip's first entry stays first, takes the pin's colour, and carries a minus. **[test]** **[browser]**

**Rewritten**, from `play-button-beside-your-chord`, on what a chord of its own is called:

> - The sound is called your chord exactly while the chord field in front of the reader holds what is sounding. Once that field holds a different chord, what is sounding is a chord of its own, belonging to no field and no pin, and is called by the written form of the chord it is sounding, so it can be put on the plot and a pinned chord naming its pitches shows a stop. **[test]** **[browser]**

### Tests

Each beside the code it covers, as `CONTRIBUTING.md` asks.

- **`src/hooks/useChordsThatFit.test.tsx`** — one entry per chord over every arrangement: the field's chord unpinned and pinned; the chord the tab sounds unpinned and pinned; the field's chord and the chord the tab sounds being one chord; a chord now sounding that no slot and no pin holds; and every entry's slots and pin slot read back. That the chord now sounding takes no lane while every other entry does.
- **`src/components/StripEntry.test.tsx`** — new. A × on a pinned chord no slot holds; a minus and no × on each of the three slot-held cases; no unpin control on an unpinned entry; the written-out chord pressable and naming the pin it would make; plain and saying why for each of the three reasons pinning is refused; the press reaching the pin handler and never the unpin handler.
- **`src/components/CentsPlot.test.tsx`** (created by `play-button-beside-your-chord`) — the strip drawn from the entry list, in the claimed order, with the field's chord first whether or not it is pinned.
- **`src/hooks/useSoundKeepsItsChord.test.tsx`** (created by `play-button-beside-your-chord`) — the sound renamed to the written form of what it is sounding when the field moves off it, reading back to the same frequencies; the marker kept and no name written where the field's chord has no written form; the name going back to your chord when the field comes back.
- **`src/store/reducer.test.ts`** — pinning the field's written form and the chord the tab sounds; the minus taking the pin away while the tab goes on sounding that chord; a pin taken away by minus freeing its colour without moving the others; pinning refused with six pinned.

### Criteria needing the running app, and how to drive them

With `pnpm dev`:

- **The rest case.** Base note `C4`, field `0, 400, 700`, Enter. Play the row `4:5:6`. Empty the field: the table says the tab is a rest. Press the words in the dotted-pill entry: the entry takes a colour, gains its own coloured row, and shows a minus. Press the minus: it goes back to the dotted pill and the muted row, and reading the audio graph shows the same three oscillators untouched throughout.
- **The field's chord.** Field `0, 400, 700` on `C4`. Press the words in the first entry: it takes a colour and a minus, and no second entry appears — count the entries. Retype `0, 386, 702`: the pinned row holds still, the ticks move, the first entry loses its colour and its minus, and the pin appears as an entry of its own in pin order.
- **A chord of its own.** With *Follow the chord field while playing* off, play the field's chord from the strip, retype the field, press Enter. An entry appears behind a dotted pill showing a stop, with no row on the plot. Press its words: a coloured row appears. Read the audio graph before and after: same oscillator nodes, same frequencies, no restart.
- **A full plot.** Pin six chords, then play a seventh from the results table. Its words take no pointer, do not underline under the cursor, cannot be reached by Tab, and say in their hover that the plot holds six.
- **Height.** Measure the page height with nothing pinned, with six pinned, and with a chord of its own sounding, against `main`.

### Which other documents move

- **`README.md`** — the paragraph on pinned chords says every chord in the strip is pinned by pressing what it is written as, that this is how the chord in the field, the chord a tab sounds and the chord now sounding get onto the plot, and that a pinned chord a slot still holds carries a minus rather than a × because taking its pin away leaves it drawn. The sentence about the × keeps its meaning for a pinned chord no slot holds.
- **`ARCHITECTURE.md`** — a note that the strip's entries are worked out in one place, alongside the plot's lanes, and drawn by one component, so what is listed and what is drawn cannot drift apart.
- **`ACCEPTANCE.md`** — as above.
- **`FORMAT.md`** — unchanged. Nothing stored changes.

### Where this meets the other live requests

- **`any-chord-expression-is-a-representation`** — needed first, and the ownership is settled here: **the strip is mine, the chord card is theirs.** They own every part of writing a typed chord out in full, the migration, the format step, and the pin control in the chord card. Their planned pin *control* on the strip's first entry is dropped — the user has since answered that pressing the chord's written-out text is what pins, in every entry alike, and two ways to pin one chord in one entry is what "do not build the same control twice" rules out. If they land with that control in place, this request takes it out. Two of their criteria are rewritten above. One correction to their worked example: pinning the field's chord adds no second strip entry; the first entry becomes the pin's own. **Recommended to them, needing their agreement rather than mine:** the chord card's control should also show the minus while a chord equal to the field's is pinned, so the two places agree; if they keep it merely unavailable, nothing in this plan breaks.
- **`play-button-beside-your-chord`** — needed first, and it deliberately left this room: *"a chord of its own could be written out, given its own entry in the strip with its own play control ... that is theirs to do."* This takes it, and changes their hook in one way: the sound is renamed to the written form of what it is sounding rather than to a marker. Their criterion on what a chord of its own is called is rewritten above; their criteria on the grey control and the heavy row stand, both being about whether the sound is your chord, which is unchanged. Their answer that a chord of its own is never remembered as what a tab sounds on arrival stands, so such a chord is reachable only while it sounds.
- **`chord-display-decimal-places`** — rewrites the text inside a strip entry; this request makes that text pressable. Different lines, no clash, but whichever lands second should confirm the pressable text still reads at every decimal setting.
- **`glide-between-back-to-back-chords`** — no meeting. Pinning starts and stops no sound, so no glide is ever asked for.
- **`pin-chord-on-a-note`** — no meeting. It decides which note a search answer is anchored to; this decides what a press in the strip does.
- **`fix-note-naming`** — the strip's first entry names the field's chord by its notes; whatever that request calls them, the words stay one press.
