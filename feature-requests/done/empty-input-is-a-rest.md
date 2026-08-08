# Empty input should be a rest

Area: Main input panel

Empty input should be a rest. It is useful for organization (with beats = 0) or a rest during playback (with beats != 0 )

- default name should be "rest"

## The reading, after round one

A chord field left empty is a deliberate thing rather than a mistake: the tab stands for a rest. It searches nothing, draws nothing of its own, says nothing in the message slot, and is called **rest** in the strip rather than `no chord`. Text that will not read — `bananas` — is not a rest: it keeps its error and keeps the name `no chord`.

A rest during a run through the tabs is the silence the tab holds for its beats. It is not a guarantee of silence: a rest that last sounded a pinned chord sounds that pinned chord on arrival, since a pinned chord carries its own pitch and needs no notes in the field. Only a tab that sounded its own typed chord, or has sounded nothing, falls silent when its field is empty.

Beats may be set to zero, on any tab and not only on a rest. Zero beats means the tab is no part of the progression: a run through the tabs passes over it entirely — not visited, not sounded. That is how a tab is used to organise rather than to be heard, whether it holds a chord or not.

## Worked examples

Reference pitch C4 = 261.6256 Hz throughout.

**1. Making a rest.** Three tabs: `0, 386, 702` held for 2 beats, a middle tab, and `0, 400, 700`. On the middle tab, clear the chord field and press Enter. The strip names it `rest`. Today it says `no chord`, a red `Type a chord, e.g. 0, 386.3, 702 or 4:5:6 or C4, E4, G4` sits under the chord card, and the table window says `Type a chord to search.` Once this lands the message slot is empty, the plot says `This tab is a rest.`, and the table window says `This tab is a rest — nothing to search.` Press play in the Sound Bar: the first chord sounds for its 2 beats, the sound stops for the rest's beats, then the third chord sounds.

**2. A rest for organising, at zero beats.** Type `0` into that rest's beats field. Today the field puts the old count back, the smallest count a tab may be held for being 1/64. Once this lands `0` is kept and shown, and a run through the tabs goes straight from the first tab to the third — the rest is never brought to the front and never sounded. Set the third tab to `0` as well and a run covers the first tab alone.

**3. A rest that carries pins, and still sounds one.** The tab holds `0, 400, 700` with `4:5:6@262.217374Hz` pinned, and that pin is what the tab sounded last. Empty the chord field. The pin keeps its own three frequencies, so the plot still draws it, the strip still lists it, and the strip's play control still plays it. The tab is named `rest`, its own field being empty. Arriving at that tab with **Play the chord on moving tab** on sounds `4:5:6@262.217374Hz` — 262.2174, 327.7717, 393.3261 Hz — and a run through the tabs sounds it for the tab's beats. Had the tab last sounded its own typed chord instead, arriving would leave the output silent, there being no chord in the field to sound.

**4. Unreadable is not a rest.** Type `bananas` and press Enter. The strip still says `no chord`, the red message still names the problem, the plot still says `Nothing to draw until the chord and the pitch both read.`, and the table window still says `Type a chord to search.`

**5. A rest you have named.** Name the tab `bridge` in the tab name field, then empty its chord field. The strip keeps `bridge` — `rest` is the name a tab's own chord gives it, and a name written by hand outlives whatever the chord becomes. Clear the name field and the tab is `rest` again.

## Questions and answers

**Round one.**

*Beats at zero — accepted anywhere, accepted only on a rest, or read as the smallest count the field already keeps?* Accepted on any tab. A run through the tabs passes over a zero-beat tab entirely: not visited, not sounded. A tab holding a chord at zero beats is skipped too, so zero beats means "no part of the progression" whether or not the tab is a rest.

*Does a rest sound the chord it sounded last?* Yes. A tab whose field is empty and which last sounded a pinned chord replays that pinned chord on arrival. Only a tab that sounded its own typed chord falls silent. A rest is therefore a silence in the common case, not a guarantee of one.

*What is the tab called, and does a stray space count as empty?* `rest` for an empty field; `no chord` stays for text that will not read. Whitespace or commas alone count as empty, so a stray space does not turn a rest into an error.

*What do the plot and the results table say on a rest?* Both say the tab is a rest. The plot still draws any pinned chords the tab carries and gives its message only when there is nothing at all to draw.

*What does the message slot say on a rest?* Nothing. A rest is not a problem and reports none.

*Is anything added for making a rest, now that opening a tab makes a twin?* No. A rest is made by clearing the chord field; a twin of a rest is a rest.

*Is a chord volume of zero the same feature?* Two features. A tab at zero chord volume still holds a chord: it searches, it draws, it is named after its notes, its play control reads as sounding, and a run holds it for its beats while the output makes silence. A rest holds no chord at all: nothing searched, nothing of its own drawn, named `rest`, and the output left as it is unless the tab sounds a pinned chord.

*Does the example placeholder still show in a rest's empty field?* Yes, so this request and `placeholder-follows-example-chord` do not fight over the same text.

**Terminology fixed for the project:** a **chord representation** and a **note representation** are the full written forms, which storage, keying and equality work on; a **chord display text** and a **note display name** are what is drawn on screen with the decimal-place setting applied. The row holding the play control and beats-per-minute is the **Sound Bar**, the dropdown beside the project title is the **Project Menu**, and a tab's list of chords entered is its **chord history**.

## The plan

Made against `master` at **fdb0c3f**.

### What the app does once this lands

An empty chord field is a rest. The tab is named `rest` in the strip, unless it carries a name written by hand. The message slot under the chord card stays empty, a rest being nothing to report. The plot says `This tab is a rest.` where it would otherwise say there is nothing to draw, and still draws any pinned chords the tab carries. The table window says `This tab is a rest — nothing to search.` The play control beside the chord field is unavailable while there is nothing to play and nothing sounding; a sound already running is still stopped from it.

A rest is silent on arrival and through a run when what it sounded last was its own typed chord, or when it has sounded nothing. A rest that last sounded a chord representation of its own — a pinned chord, a chord from the results table — sounds that chord again, since such a chord carries its own pitch.

Text that will not read is unchanged: `no chord` in the strip, its error in the message slot, `Type a chord to search.` in the table window.

Any tab may be held for zero beats. A run through the tabs covers only the tabs held for more than zero beats, so a zero-beat tab is never brought to the front by a run and never sounded by one. Moving to such a tab by hand still sounds it as it always did. A run whose tabs are all held for zero beats plays nothing rather than hanging on the first of them.

### Which files change

**`src/lib/parseChordInput.ts`** — a chord field carrying no term at all reads as a rest rather than as a problem. `ChordInputParse` becomes three cases rather than two: notes with no problem, no notes and no problem (a rest), and no notes with the problem named. The reading already turns down a group holding nothing and brackets that do not match before it counts terms, so the case that answers a rest is exactly "nothing was written" — which is what makes whitespace and commas alone a rest. Every caller that only asks whether there are notes is unaffected.

**`src/lib/beats.ts`** — the fewest beats a tab may be held for becomes zero, so `0`, `0.0` and `0/4` are all kept, written back as the reader wrote them. The file states what zero means: a tab held for no beats is no part of a run.

**`src/hooks/useAutoplay.ts`** — the tabs one run covers drops the tabs held for zero beats, after the narrowing to the tabs picked out. Playing from the first tab starts at the first tab the run covers, and standing on a zero-beat tab and pressing play starts at the first tab the run covers, which is the rule already in force for a tab left out of a picking. With no tab left to cover, pressing play does nothing.

**`src/hooks/useSoundTabInFront.ts`** — a tab with no notes in its field no longer stops the sound outright. What the tab sounds last is looked at first: a chord representation of its own is sounded from its own frequencies, whatever the field holds; the value that points at the chord field falls back to the notes in the field, and stops the sound when there are none. This reads whichever shape `pinned-chords-stay` lands for the sounding slot and for the frequencies a written chord sounds at.

**`src/hooks/useTabNames.ts`** — a tab whose chord field reads as a rest is called `rest`. That is answered before the reference pitch is looked at, so a rest with an unreadable pitch is still a rest. `no chord` stays for text that will not read.

**`src/App.tsx`** — the table window's empty message says the tab is a rest when the field reads as one, and keeps `Type a chord to search.` for a field that will not read. The plot's message says the tab is a rest under the same condition, whatever condition `pinned-chords-stay` settles on for drawing. The chord card is told whether there is anything to play.

**`src/components/ChordInput.tsx`** — the play control beside the field is handed whether there is a chord to play, and is unavailable while there is none and nothing is sounding.

**`src/components/PlayButton.tsx`** — takes whether there is nothing to play, and is unavailable when that holds and nothing is sounding, its title saying so.

**`src/styles/play-button.css`** — how the control reads while it is unavailable, following the other unavailable controls on the page.

### Which criteria change in `ACCEPTANCE.md`

Rewritten, under how a chord is read — the existing line is "An empty input asks for a chord rather than reporting an error. **[test]**":

- "An empty chord field is a rest: it reads as no notes, reports no problem, and puts no message on the page. Whitespace or commas alone are an empty field. **[test]** **[browser]**"

Added, under working in tabs:

- "A tab whose chord field is empty is named `rest`; a tab whose chord field will not read is named `no chord`. A tab named by hand keeps its own name either way. **[test]** **[browser]**"

Rewritten, under working in tabs — the existing line is "A tab with no readable chord says so in place of a name. **[browser]**", now said by the criterion above, so it goes.

Rewritten, under working in tabs — the existing line is "Each tab is held for a count of beats, typed as a whole number, a decimal, or a fraction such as `3/2`. **[test]**":

- "Each tab is held for a count of beats, typed as a whole number, a decimal, or a fraction such as `3/2`, and zero is a count a tab may be held for. **[test]**"

Rewritten, under playing the tabs in turn — the existing line is "A tab holding no chord falls silent for its beats rather than carrying the chord before it. **[test]** **[browser]**":

- "A tab whose chord field is empty holds its beats without sounding the chord before it. It sounds the chord it sounded last where that chord carries its own pitch, and falls silent where what it sounded last was the chord in its own field. **[test]** **[browser]**"

Added, under playing the tabs in turn:

- "A run through the tabs passes over a tab held for zero beats: it is neither brought to the front nor sounded, whether or not it holds a chord. **[test]** **[browser]**"
- "Playing from the first tab starts at the first tab held for more than zero beats. **[test]**"
- "Pressing play with every tab of the run held for zero beats sounds nothing. **[test]**"
- "Moving to a tab held for zero beats by hand sounds it as any other tab does, a count of zero belonging to the run rather than to the tab. **[browser]**"

Added, under hearing a chord:

- "The play control beside the chord field is unavailable while the field holds nothing to play and nothing is sounding, and stops the sound while something is. **[test]** **[browser]**"

Added, under how a chord reads on the plot, in the strip, and in the table:

- "A tab whose chord field is empty says it is a rest where the plot would otherwise say there is nothing to draw, and says the same in the table window in place of the reason nothing is listed. Pinned chords are still drawn. **[browser]**"

Unchanged and worth stating: the criterion that an entry which cannot be read as cent values is never recorded already covers a rest, so emptying the field adds nothing to the chord history.

### Which tests are written, and where

- `src/lib/parseChordInput.test.ts` — an empty field reads as a rest with no problem named; a field of spaces and a field of commas read the same way; a group holding nothing is still turned down; `bananas` still names its problem.
- `src/lib/beats.test.ts` — `0` is kept and written back as `0`; `0/4` is kept as written; a count above the most a tab may be held for is still turned down.
- `src/hooks/useTabNames.test.tsx` — an empty field names the tab `rest`; text that will not read still names it `no chord`; an empty field with an unreadable pitch is still `rest`; a name written by hand outlives an emptied field.
- `src/hooks/useAutoplay.test.tsx` — a run passes over a zero-beat tab holding a chord and over a zero-beat rest; playing from the first tab starts past a leading zero-beat tab; a run whose every tab is held for zero beats sounds nothing; the tabs picked out are narrowed first and the zero-beat tabs dropped after.
- `src/hooks/useArrivalSound.test.tsx` — arriving at a tab whose field is empty and which last sounded a chord of its own sounds that chord; arriving at a tab whose field is empty and which last sounded the chord in that field stops the sound.
- `src/components/CommittedInput.test.tsx` is left alone; the play control's unavailability is asserted in a new `src/components/ChordInput.test.tsx` — the control is unavailable on a rest with nothing sounding, and available while something is sounding.
- `src/store/projectFile.test.ts` — a saved tab held for zero beats opens with that count, which the existing check that a tab's beats must be a count its own field would keep now allows.

### Which criteria need the running app

Start it with `pnpm dev`. Empty a tab's chord field: read the strip name, the empty message slot, the plot message, and the table window, and confirm the page height is unchanged against a tab holding a chord. Pin a chord, empty the field, and confirm the pin is still drawn and still plays from the strip, and that arriving at the tab with **Play the chord on moving tab** on sounds the pin — read the oscillator frequencies out of the live audio graph. Empty a tab that last sounded its own chord and confirm arriving leaves the output silent. Type `bananas` and confirm the error, the name `no chord`, and today's plot and table messages. Set a tab to zero beats and run the tabs from the Sound Bar: the tab is never brought to the front. Move to it by hand and confirm it still sounds. Set every tab to zero beats and confirm pressing play sounds nothing. Read the play control beside an empty field, then play a chord from the results table and read it again.

### Which other documents move

- **`README.md`** — the paragraph on tab names gains that an empty chord field names a tab `rest`; the beats sentence and the **Beats** bullet under what each control does gain that zero is a count and what it means for a run; the autoplay sentence gains that a run passes over the tabs held for zero beats.
- **`FORMAT.md`** — the `beats` field note gains that a count of zero leaves the tab out of a run. No version step: a rest is an empty chord text, which every version already holds, and a zero count passes the check that a saved number must be one its own field would keep.
- **`ARCHITECTURE.md`** — unchanged; no code lands anywhere new.

### Where this meets the other live requests

- **`pinned-chords-stay`** (building) — the two must agree, and do. That request has the plot draw whenever there is anything to draw; this one only chooses the words for the message when there is nothing. That request gives a pinned chord its own pitch and gives the sounding slot a value that points at the chord field; this one leans on both to decide what a rest sounds on arrival. Whichever of the two shapes the sounding slot lands in, this request reads it rather than redefining it. It steps the saved format to version 11; this request steps nothing, so the two do not meet in the format.
- **`new-tab-duplicates-current-tab`** (ready) — a blank tab is no longer reachable from the plus, so a rest is made by clearing a twin's field, and the twin opens with its chord selected so one keystroke and Enter does it. A twin of a rest is a rest. Nothing is added here for making one.
- **`chord-master-volume-slider`** (ready) — two features, not one, and both stay. A tab at zero chord volume holds a chord and is held for its beats while the output makes silence; a rest holds no chord at all. That request's worked example 5 says a zero volume "is what an empty chord field already does" — that line is the only place the two disagree, and it should read that the two make silence in different ways.
- **`placeholder-follows-example-chord`** (planning) — the example placeholder still shows in a rest's empty field, so that request owns that text alone.
- **`update-playback-on-commit`** (ready) — it watches what a tab wants sounded as the reader commits a field. Committing an emptied chord field is a commit like any other; under this request the tab then wants either silence or the chord it sounded last, which is what this plan already says.
