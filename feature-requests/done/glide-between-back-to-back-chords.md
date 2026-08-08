# Glide between chords played back to back

Area: Playback

- Whenever a chord starts while another is already sounding, the notes already sounding should slide to their new pitches rather than the old chord fading under a fresh attack.
- This is a general strategy, not one control's behaviour: it applies any time a play start overwrites an existing playing sound — walking the tabs, pressing play on another chord, and re-making the sound when the input is committed.
- Work out what happens when the two chords have different numbers of notes, since there is no note to slide to.

## The reading that was agreed

A chord starting while another chord is sounding no longer cuts the old chord loose to fade under a fresh attack. The notes already sounding stay sounding and slide to the arriving chord's pitches. This is how every chord takes over from another: walking the tabs, arriving at a tab, playing a results row, a pinned chord or the typed chord, and the re-make that happens when the chord field is kept with **Follow the chord field while playing** on. Starting from silence still attacks as it does today, and stopping still fades over the decay time.

Two controls govern it, and they compose:

- **`Glide (ms)`**, in the Sound Bar beside Decay, shared by the whole project: how long a slide takes. Zero is today's behaviour — the old chord fades under a fresh attack, everywhere.
- **Glide in**, on each tab beside its Beats: whether that tab slides in from whatever was sounding before it. A tab with it off is struck fresh even where the glide length is generous, which is how a reader marks a phrase boundary in a run.

So the length is the project's and the choice is the tab's: a chord slides in when the glide length is above zero **and** the tab in front has Glide in on **and** something is already sounding **and** the arriving chord has a note within hearing.

Notes are paired by nearest pitch, taking the nearest pair first and letting voices cross. A note with no partner keeps its own pitch: one leaving fades to silence over the slide, one arriving fades in over the slide. The slide is even in cents, so every note travels the same musical distance at each moment and they all arrive together.

## Worked examples

Base note C4 = 261.625565 Hz throughout, glide length 120 ms, Glide in on.

**A — same size, everything moves.** Tab 1 holds `0 400 700` (261.63, 329.63, 392.00 Hz). Tab 2 holds `4:5:6@293.664768Hz` (293.66, 367.08, 440.50 Hz). The three notes already sounding slide up by 200.0, 186.3 and 202.0 cents over 120 ms and arrive together. Nothing attacks, no note gain changes, and the chord's loudness never dips.

**B — three notes down to two.** Sounding C4 E4 G4 at their usual volumes; the arriving chord is `C4, G4`. Pairing takes C4→C4 and G4→G4, both nought cents. E4 is left over: it holds 329.63 Hz and fades to silence across the 120 ms. The two notes that stay ramp from a gain of 0.3333 each to 0.4082 each over the same 120 ms, since a chord of two notes is levelled differently from a chord of three, so the chord stays as loud as it was. What the chord reaches at full line-up falls from 1.00 to 0.8165.

**C — two notes up to three.** Sounding C4 G4; the arriving chord is `C4, E4, G4`. C4 and G4 stand still, and a new note fades in at 329.63 Hz across the slide while those two ramp from 0.4082 down to 0.3333.

**D — voices crossing.** Sounding `0, 100` (261.63, 277.18 Hz); the arriving chord is `-50, 30` (254.18, 266.26 Hz). The nearest pair is the lower note to +30 cents, thirty cents up, so it is taken first; the upper note is then left with −50 cents and falls 150 cents, passing the other on the way. The lower voice ends above where the upper voice ends.

**E — a run through the tabs.** Tabs 1 and 2 both hold `0 400 700` on C4, both gliding in. Nothing moves and nothing attacks: one chord is heard held across both beats. Tab 3 holds `4:5:6@293.664768Hz` with **Glide in off**: it is struck fresh, the chord before it fading over the decay time, so the phrase is heard to begin again there.

**F — the field kept while a chord sounds.** With Follow the chord field on, a chord sounding on `0, 400, 700` and the field kept as `0, 386, 702` slides the middle note down 14 cents and the top note up 2 cents, over the glide length, with no re-attack.

## Questions and answers

**1. How long is the slide, and is it a control?** — A `Glide (ms)` control in the Sound Bar beside Decay, kept with the project, zero restoring today's cross-fade. That means a new field on the shared output settings and a saved-format step.

**2. How are the notes paired?** — By nearest pitch, crossings allowed: least distance per note rather than least overall.

**3. What do notes with no partner do?** — A note leaving holds its pitch and fades over the slide; a note arriving fades in at its own pitch. Nothing slides that has nowhere to slide.

**4. Is gliding always what happens, or a setting?** — Governed by the glide length, zero meaning today's behaviour, together with the per-tab choice from question 5.

**5. A run through the tabs loses its attacks — is that wanted?** — Neither of the offered answers. In the user's words: *"Whether to glide from the previous chord should be configurable per tab."* So there is a second setting, on each tab, saying whether that tab glides in from whatever was sounding before it.

**6. What does the circle plot measure its angles from after a glide?** — Neither of the offered answers. In the user's words: *"The figure should rotate gradually over the duration of the glide. This would be the least visually invasive I think."*

## What that means for the circle plot, said plainly

The plot draws each moment of sound at the angle the lowest note has turned to since it began. Today that is worked out as elapsed time times the base note's frequency, which is right only because the note never moves. Under gliding it becomes the cycles the lowest note has actually turned through, counted across the slide as its frequency moves — the same number, worked out honestly. Nothing jumps at either end of the slide: the anchor turns gradually, at the base note's own changing rate, and settles as the notes arrive. This is what the answer to question 6 asks for.

What it cannot promise: **the figure a chord settles into after a glide is not the figure that chord draws when struck from silence.** A struck chord starts every one of its notes from the same moment, so its notes stand in a fixed relation to one another and the same chord always draws the same shape. A glided chord's notes carry the phases they came in with, which depend on where they came from and how far they travelled, so the shape differs — it is not merely the same shape rotated. What does hold is the anchor: the lowest note's cycle begins at the top of the circle, glided or struck. The criterion is rewritten to promise that and no more.

## Decided without asking

- The slide is even in cents, not in hertz, so notes arrive together and the slide sounds even. The pitch ramp is exponential in hertz, which is what evenness in cents means.
- A slide interrupted by another chord starts from wherever the notes have got to, at the frequencies and gains standing at that moment, rather than from where the last slide set out.
- Note gains ramp over the same length as the slide, so a chord changing size never steps its gains — a step in gain is a click.
- A tab held for less than the glide length has its slide cut short by the next chord, which picks up from wherever the notes got to. No length is capped against the beat.
- The per-tab choice read is the tab in front's at the moment the chord starts — the tab being arrived at, in a run.
- **Where the controls live.** The glide length is a slider in the Sound Bar's output controls beside Decay, since it describes the one output. The per-tab choice is a checkbox in the chord card beside Beats, which is where the other thing a tab says about how it plays in a run already lives.
- **What things start as.** The glide length is zero for a new project and zero for every project carried forward, so no saved work changes how it sounds until the reader asks; the per-tab choice starts on, so raising the one slider makes the whole project glide. A twin carries its source's choice, as it carries everything else about it.
- The glide length is an output setting, so taking a change back leaves it alone. The per-tab choice is part of the tab's work, so Ctrl+Z reaches it, as it reaches the beats.
- A chord arriving with no note within hearing stops the sound, as it does today; there is nothing to slide to.
- A chord arriving on exactly the pitches already sounding moves nothing and attacks nothing.
- The readings beside the circle plot name the arriving chord's lowest note from the moment the slide begins, rather than following the note as it moves.
- Where the arriving chord's lowest note is one that appears during the slide, the circle takes up that note's own cycle from the moment it begins.
- The player gains one call — retune the notes now sounding to these frequencies over this long — shared with `Bend (c)`. Ringing one note from the plot, the volume sliders, the sound picker and the decay are untouched.

## The plan

Base commit: `075cc63`.

### What the app does once this lands

The Sound Bar carries a `Glide (ms)` slider beside Decay, from 0 to 500 ms, opening at 0. Each tab carries a `Glide in` checkbox beside its Beats, on until the reader turns it off. With the slider above zero, a chord starting while another sounds on a tab that glides in slides the notes already sounding to their new pitches over that long, pairing notes by nearest pitch and letting voices cross, fading in what has no partner to come from and fading out what has no partner to go to, with the note gains ramping over the same stretch. Nothing attacks and nothing is cut loose. With the slider at zero, or on a tab that does not glide in, a chord starts exactly as it does today. The circle plot follows the lowest note through the slide, so the figure turns and morphs continuously and settles as the notes arrive.

### Files that change

**`src/lib/glideVoices.ts`** — new. Pure: given the frequencies now sounding and the frequencies arriving, which sounding voice goes to which arriving pitch, which fade out, and which arrive with no voice behind them. Pairs are taken nearest first in cents, each voice and each pitch taken once, ties settled by the lower pitch and then by place in the chord.

**`src/lib/waveformCircle.ts`** — `angleSincePlay` is replaced by the angle a count of base-note cycles stands at, plus the cycles a note turns through over a stretch at a steady frequency and over a stretch where its frequency slides. The sliding case is worked out in closed form, and comes to the steady case when the two frequencies are equal.

**`src/lib/chordPlayer.ts`** — a voice becomes an oscillator with its own gain and the frequency it now stands at. A new call retunes the chord now sounding to a set of frequencies and volumes over a number of seconds: it ramps each paired voice's frequency, ramps every note gain to what the arriving chord asks for, starts a voice for each arriving pitch with nothing behind it, and fades and stops each voice with nowhere to go. It reports the arriving frequencies within hearing, or nothing when none are, and updates what the chord reaches at full line-up. The player also keeps the recent stretches of the lowest note's frequency, and the stretch of sound handed back for drawing carries the cycles that note has turned through at any moment in it.

**`src/lib/usePlayer.ts`** — the player gains that same call beside `play`, setting the chord's key and its frequencies at once.

**`src/hooks/useStartChord.ts`** — new. One place deciding how a chord takes over: it slides when the glide length is above zero, the tab in front glides in, and something is already sounding; otherwise it strikes. It hands back a start and a toggle, the toggle stopping the sound when the key already sounding is asked for again.

**`src/hooks/useSoundTabInFront.ts`, `src/hooks/useSoundFollowsTheField.ts`, `src/App.tsx`** — every place that starts a chord goes through that hook rather than calling the player's `play` and `toggle` itself.

**`src/components/PlayerControls.tsx`** — the `Glide (ms)` slider, 0 to 500 in steps of 10, reading its milliseconds beside its label as Decay reads its seconds.

**`src/components/ChordInput.tsx`** — the `Glide in` checkbox beside Beats.

**`src/components/WaveformCircle.tsx`** — the angle of a sample comes from the cycles the base note has turned through at that moment, rather than from elapsed time times a fixed frequency.

**`src/store/rememberedState.ts`** — `glideMilliseconds` joins the shared output settings, `glidesIn` joins a tab, and a `setGlidesIn` action.

**`src/store/reducer.ts`** — the defaults: zero milliseconds in the output settings, `glidesIn` true on the first tab; the twin already carries everything a tab holds.

**`src/store/history.ts`** — `setGlidesIn` is recorded; the glide length rides in the output settings, which record nothing.

**`src/store/projectFile.ts`** — a format step keyed at build time: the shared `playback` gains `glideMilliseconds`, each tab's `playback` gains `glidesIn`. A project carried forward gets zero milliseconds and every tab gliding in. Both fields are checked when a project is read back.

**`src/styles/chord-field.css`** — room for the checkbox in the chord card's row of fields.

### Acceptance criteria

A new section, **Sliding from one chord into the next**, after *Hearing a chord*:

- `Glide (ms)` in the Sound Bar says how long a chord takes to slide into the next, from none at all to half a second, and is shared by every tab. **[test]** **[browser]**
- Each tab says whether it glides in from whatever was sounding before it, from a checkbox beside its beats, on until the reader turns it off. **[test]** **[browser]**
- A chord starting while another is sounding slides into it when the glide length is above nothing and the tab in front glides in: the notes already sounding stay sounding and travel to the new pitches, with no fresh attack and nothing cut loose. **[browser]**
- With the glide length at nothing, or on a tab that does not glide in, a chord starting replaces whatever was sounding, the old chord fading over the decay time under the new chord's attack. **[browser]**
- A chord starting from silence attacks, whatever the glide length says. **[browser]**
- The slide is even in cents, so every note covers the same musical distance at each moment and all of them arrive together. **[test]** **[browser]**
- Notes are paired by nearest pitch, the nearest pair taken first, and voices may cross: two notes a hundred cents apart sliding to a pair fifty cents below and thirty cents above end with the lower voice above the upper one. **[test]**
- A note with no note to slide to holds its pitch and fades to silence across the slide; a note with no note to come from fades in at its own pitch across the slide. **[test]** **[browser]**
- The note gains ramp across the slide, so a chord changing size stays as loud as it was and no gain steps. **[browser]**
- A slide broken into by another chord starts again from where the notes have got to. **[browser]**
- A chord arriving on the pitches already sounding moves nothing and attacks nothing. **[browser]**
- A chord arriving with no note within hearing stops the sound, there being nothing to slide to. **[test]**
- Sliding is how every chord takes over from another: walking the tabs, arriving at a tab, playing a chord from the plot or the results table, playing the typed chord, and a chord played again because the sound follows the chord field. **[test]** **[browser]**
- A tab that does not glide in is struck fresh in a run however generous the glide length, which is how a phrase is heard to begin again. **[browser]**
- Whether a tab glides in is part of that tab's work, so Ctrl+Z reaches it; the glide length is a setting, so Ctrl+Z leaves it where the reader put it. **[test]**

Criteria rewritten where they touch this:

- *Working in tabs*, the twin: "A new tab is a twin of the tab in front: the same chord and base note, the same integer limit, tolerance and divisions, the same beats, the same choice of gliding in, the same note volumes, the same pinned chords on the same colours, the same chord sounded on arrival, and the same colour in the strip. It comes to the front and is the only tab picked out. **[test]** **[browser]**"
- *Working in tabs*: "Volume, waveform, decay, and how long a slide takes are shared by every tab. **[test]**"
- *Hearing a chord*: "Volume, sound, decay, and how long a slide takes stand with the speed the tabs play at, one output being what they all describe. **[browser]**"
- *Hearing a chord*: "Starting a chord takes the output from whatever was sounding, and the button of the sounding chord shows a stop control. **[browser]**"
- *Seeing the sound itself*: "The last stretch of it is wrapped around a circle that turns once per cycle of the lowest note sounding, following that note as it slides. **[test]** **[browser]**"
- *Seeing the sound itself*, in place of the criterion that a chord is drawn in the same place every time: "Angles count the cycles the lowest note has turned through since it began, so a chord struck from silence starts at the top of the circle and is drawn the same way every time it is struck. **[test]** **[browser]**" and, added beside it: "A chord reached by sliding is anchored the same way, its lowest note's cycle beginning at the top, and the figure turns and changes shape continuously across the slide rather than jumping at either end. Its notes carry the phases they arrived with, so the shape it settles into depends on the chord it came from rather than matching the same chord struck from silence. **[browser]**"
- *Keeping the work*: the list of what comes back on the next visit gains how long a slide takes and whether each tab glides in.

### Tests

- `src/lib/glideVoices.test.ts` — pairing: same size pairs in order; a note added in the middle leaves the outer notes standing; a note taken out of the middle leaves the outer notes standing and the middle one fading; crossing; ties; one note to many and many to one; nothing sounding.
- `src/lib/waveformCircle.test.ts` — cycles over a steady stretch come to time times frequency; cycles over a sliding stretch come to the steady answer when the two frequencies are equal, sit between the two steady answers otherwise, and add up across two stretches taken in one; an angle wraps at a whole cycle.
- `src/lib/chordPlayer.test.ts` — the note gains a chord of each size asks for, already covered, used to state what a slide ramps between.
- `src/hooks/useStartChord.test.tsx` — against a stub player: strikes with nothing sounding; strikes at a glide length of nothing; strikes on a tab that does not glide in; slides otherwise, for the length set; the toggle stops on the key already sounding.
- `src/hooks/useSoundFollowsTheField.test.tsx` — the chord played again while the sound follows the field slides rather than striking, and strikes where the tab does not glide in.
- `src/store/reducer.test.ts` — a tab's glide-in choice is kept, and a twin carries it.
- `src/store/projectFile.test.ts` — a version-12 project reads back with no glide and every tab gliding in; a project holding neither field is turned down; the two fields round-trip.
- `src/store/history.test.ts` — the glide-in choice is a change of its own; the glide length records nothing.

### What needs the running app

Web Audio does not exist in the test environment, so everything about how the sound moves is read off the live audio graph in `pnpm dev`:

- With the glide length above zero, play one chord, then another of the same size, and read the oscillators: the same oscillator nodes are still there, no new ones were made, and their frequencies are ramping to the new pitches over the length set.
- With the length at zero, the same two chords give a fresh set of oscillators and a gain ramping down on the old ones.
- Three notes to two: one oscillator's gain ramps to nothing and it stops at the end of the slide, and the two that stay ramp from 0.3333 to 0.4082.
- Two notes to three: a new oscillator starts at its own pitch with its gain ramping up from nothing.
- A tab with Glide in off in the middle of a run: the run strikes there and slides on either side of it.
- The circle plot through a slide: the figure turns and changes shape continuously with no jump at either end, and holds still once the notes arrive.
- The page height with the two new controls in place, measured against master.

### Where this meets the other live requests

- **`chord-offset-slider` (`Bend (c)`)** — the same player call. Bend retunes a chord already sounding with the note count unchanged; a glide retunes with the note count possibly changed. Whichever lands first builds the call; I expect that to be Bend, which is ready and touches the chord card as well. If it lands first, this request adds the pairing, the fading in and out, and the cycle counting to a call that already exists; if this lands first, Bend passes a short smoothing time and the pairing is the identity.
- **`chord-volume-normalization`** (merged, `0622b7d`) — its note gains are what a slide ramps between, and what the chord reaches at full line-up is taken from the arriving chord at the moment the slide begins.
- **`chord-master-volume-slider`** (building) — its per-tab chord volume is part of the chord's gains, so a slide between two tabs at different chord volumes ramps that volume across the slide too: the crescendo happens over the slide rather than at its end. A tab that does not glide in takes its chord volume on its fresh strike, as it does today. Whichever of us lands second wires the per-tab volume into the retune call.
- **`more-sounds`** — confirmed: a note is one oscillator today and stays one oscillator carrying a shaped periodic wave under that request, so retuning a note is setting one frequency, and a slide is one ramp per note either way.
- **`chord-master-volume-slider`, `chord-offset-slider`, `per-note-instrument-override`** all add to the chord card, where the `Glide in` checkbox also lands; the row of fields there is getting crowded and whoever lands last should check the card's height against master.
- The format step is keyed at build time, as several other requests' steps are.

## What was built, and where it left the plan

- The saved format step is keyed at **19 → 20**, the version the app read when this was built.
- The player's one call is `soundAtFrequencies`, the call `Bend (c)` had already built, widened to take the loudness the chord arrives under and the seconds the move takes. Bend passes the short retune time it always used, and the pairing is the identity for it, exactly as the plan said it would be if Bend landed first.
- The Sound Bar's slider reads **`Glide 120 ms`**, following Decay's shape (`Decay 0.35 s`) rather than carrying `(ms)` in a fixed label, since the plan asked for it to read its milliseconds beside its label as Decay reads its seconds.
- The player kept one way of starting a chord: `usePlayer`'s own `toggle` went, every caller now going through the hook that decides between sliding and striking.
- A chord arriving with no note within hearing stops the sound, decided in that hook rather than in the player, so it holds for a struck chord as well as a slid one.
- The chord card's row of fields was one field too wide once the glide-in choice joined it, and the bend dropped to a second line, making the card 59 px taller than master. The chord field now starts 40 px narrower, which puts every field back on one line at the usual window width and at a narrowed one, and the card and the Sound Bar both measure exactly what they measure on master.
