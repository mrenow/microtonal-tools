# Instrument creation

Area: Sounds

Given by the user on 24 August 2026, with the sketch saved beside this file as `instrument-creation-screen.png`. The words below are the user's, unchanged.

## In the user's words

1.Instrument creation
- It's a different screen for the same project which allows the creation of instruements through the placement of harmonics.
- Instruments can be based on other instruments

See the screen below
[the sketch, `instrument-creation-screen.png`]

top view is the harmonic view
bottom is the dissonance curve

- on the harmonic view, scrolling should allow the view of the harmonics to shift.
- same with the dissonance view. The view is resampled and recalculated each time.
(Have some general scroll hook for this, which cant scroll past a fixed zero point, and has a max view width)
- The chords from the other tabs continue to play while switched to the sound tab
- If chords are playing and the currently selected sound is being played, modified the sounds will change what is being played immediately.
- The play button on the sound screen:
  - If chords are currently playing, and this sound is being played, it will show an active play button. Clicking it does nothing.
  - If chords are playing, but a different sound is being played, a grey background play button will be shown. clicking it will immediately switch the sound over.
  - If nothing is playing, show a black play button. clicking it will play the chord and switch to this sound.

## What the sketch shows

Read off `instrument-creation-screen.png`, which sits beside this file and is to be opened by whoever plans this:

- Two screen tabs at the top of the window, **Chords** and **Sounds**. The sketch is the Sounds screen.
- A play control at the top left, annotated *"Always a play button, never a stop button"*, and a sound picker at the top right reading *"My custom"*, whose open list holds `Sound 1`, `Sound 2` and `+ new sound`.
- **The harmonic view**, the upper panel: vertical lines with a circle at the top, standing on a horizontal axis marked `0` at the left and running to `400` in a box at the right. Annotations: *"Draggable upwards to increase amplitude"*, *"Double click on the graph to create a new harmonic at that height"*, *"Click to select. When selected: - backspace to delete"*, *"Draggable horisontally to change"*, *"Tick marks with cent values"*.
- **The dissonance curve**, the lower panel, titled *"Dissonance curve"*: a curve with circled local minima, vertical lines drawn across it, two boxed cent readings `400c` and `1100c`. Annotations: *"playing chord frequencies drawn in"* (against the green vertical lines), *"Local minima snappable, clickable"*, *"Tick marks with cent values"*, *"on same cents axis as above"*.
- Beside the window, a **Copy From** panel holding two lists: **Built in** — `Sine`, `Organ`, `Clarinet` — and **My sounds** — `My Custom`, `Sound 1`, `Sound 2`.

---

# The reading that was agreed

Agreed with the user on 24 August 2026, after one round of questions. The request text above is unchanged.

A second screen in the same project, reached by **Chords** and **Sounds** tabs at the top of the window, where a sound is built by placing its **harmonics** by hand. Each harmonic sits at any real multiple of the fundamental — 3.01 is allowed and is not the third harmonic — and carries a level in decibels. Under the harmonic view stands a **dissonance curve**: the sound sounded against a copy of itself as that copy is swept up in pitch, with its local minima circled and the notes of the chord now sounding drawn in over it. The project holds a list of these sounds; the **Sound Bar** on the Chords screen goes on being where the project's sound is chosen, and now lists your own sounds under the nine built-ins. Chords keep sounding while the Sounds screen is open, and an edit to the sound that is sounding is heard at once.

## What the intent is

This is the tuning following the timbre. Harmonics are placed off the whole multiples so that the dissonance curve's minima move off the just intervals, and the chord now sounding is drawn over the curve so you can see whether the chord you typed on the Chords screen sits in this sound's valleys or on its humps. That is what decides every close call below.

## Worked examples

Every number here comes from the algorithm the user gave in `instrument-creation-dissonance.cpp`, run against the harmonics named. Dissonance readings from this algorithm run from 0 to 0.5.

**1. A sound whose harmonics are whole multiples.** Harmonics at 1×, 2×, 3×, 4× at 0, −6, −9.5 and −12 dB — that is today's **organ**. Its dissonance curve, drawn on a C4 fundamental, has troughs at **498c (0.107), 702c (0.029), 1200c (0.000) and 1902c (0.000)**, with humps between: 400c reads 0.182 and 700c reads 0.047. The fourth, the fifth, the octave and the twelfth are circled, exactly where a just-intonation reader would expect them.

**2. Stretching the spectrum, which is the point of the screen.** On the same C4 fundamental, move those harmonics to 1×, 2.0595×, 3.1327× and 4.2377× (that is 1250, 1980 and 2500 cents up instead of 1200, 1902 and 2400). The troughs move to **520c (0.087), 730c (0.024), 1250c (0.000) and 1980c (0.000)**. The fifth is now at 730 cents and the octave at 1250. Type `0 730 1250` on the Chords screen with this sound chosen and the three lines land in three valleys; type `0 702 1200` and they sit on the shoulders — 702c now reads 0.166 against 0.024 at 730c, seven times as rough.

**3. Why a uniform sweep is not enough, worked through.** For the stretched sound above, at the same fundamental, the offsets at which one copy's harmonic lands exactly on the other's are 1200·log₂(m_i/m_j) for every pair of multiples: **520.00, 730.00, 1250.00 and 1980.00 cents**. Those four numbers are precisely the four troughs. A sweep at one-cent steps finds 520, 730, 1250 and 1980 only because they happen to be whole; move one harmonic to 3.1300× and its trough moves to 1978.4c, which a whole-cent sweep walks straight past. So the sample set is the linear sweep **plus** every one of those alignment offsets.

**4. Dragging one harmonic, and hearing it.** Take the organ sound and drag the 3× harmonic to 2.9967× (1900 cents). On a C4 note that partial moves from 784.88 Hz to 783.99 Hz and beats about 0.89 times a second against a true third harmonic; the note is no longer a still wave. The trough near 702c drifts with it and the curve is redrawn as the drag happens.

**5. The play triangle's three faces.** Project sound is `organ`, nothing sounding, screen showing `My custom` → **black** triangle; pressing it sounds the active tab's chord and sets the project's sound to `My custom`. Same chord now sounding on `My custom`, screen showing `My custom` → **active** triangle; pressing it does nothing. Switch the screen's picker to `Sound 2` → **grey** triangle; pressing it leaves the same chord sounding and swaps the sound to `Sound 2` under it.

## The questions and the answers they got

1. **Is a harmonic's position free, or a whole multiple?** Free — *"Any cents value. However, since the harmonics are usually going to occur at large multiples, a cents value is not practical. Use multiples of the fundamental instead here."* So the harmonic view's axis is **multiples**, ticked at whole numbers, and the sketch's "tick marks with cent values" on the upper panel is overruled.
2. **Do the two panels share one axis?** No. The harmonic view is in multiples and the dissonance curve in cents; they scroll separately and line up with nothing. The sketch's "on same cents axis as above" is overruled.
3. **What is the boxed `400` on the harmonic axis?** Deleted — *"Right edge — and remove the box. that was originally going to be how the view gets adjusted but I opted for scrolling and forgot to update."*
4. **What is the vertical axis of the harmonic view?** Decibels. Custom sounds are level-matched like the nine built-ins, so dragging a harmonic changes balance and tone and never the app's output level.
5. **Is the harmonic at the fundamental special?** Yes: always there, never deletable, its level fixed at full.
6. **How does scrolling work?** *"Wheel zooms around the pointer, left edge cannot pass zero, drag pans. double click is what causes a new harmonic to be created. so dragging is unaffected. Shift scroll should still scroll left and right."*
7. **Can a harmonic be placed exactly rather than dragged?** Yes — *"it should be possible to enter the harmonics exactly, using the same syntax as elsewhere to enter frequencies. This should be doable by selecting the harmonic, and clicking the frequency label at the bottom (which will get automatically focused). if the frequency goes really far away, the graph view should expand to include it, and scroll it into view if it can't expand anymore. This also means that deletion should be cmd + backspace."* The sketch's plain "backspace to delete" is overruled.
8. **How many harmonics may a sound hold?** 64. A six-note chord costing 384 oscillators is accepted.
9. **Are the knock-on effects accepted?** Yes. The circle plot's figure will never close for an inharmonic sound and a single note stops drawing a still figure; the written promises are reworded to hold for whole-multiple sounds rather than the plot being changed. The clipping mark on the chord fader is worked out from the sound's own harmonics as it is edited.
10. **Where is the project's sound chosen?** Still the Sound Bar, which gains your own sounds under the nine built-ins. The Sounds screen's picker says only which sound is being **edited**.
11. **Are the built-ins shown on the Sounds screen?** No. They appear in Copy From as starting points and nowhere else.
12. **What does Copy From copy from a rich built-in?** As many harmonics as the cap allows, so 64. Soft square and soft sawtooth are written as 4096 and 8191 harmonics; plain sawtooth and square are the browser's own oscillator shapes with no written list at all, so their copies are worked out from the series they are named after.
13. **Is "based on" a copy or a link?** A copy taken once. The two are unrelated afterwards.
14. **What does `+ new sound` do?** Opens the Copy From popup. The Copy From box in the sketch is that popup, not a panel always on screen.
15. **Where do sounds live?** In the project — saved in the file, travelling with it, reached by Ctrl+Z.
16. **What happens when a sound in use is deleted?** The delete always goes through, and anything pointing at that sound is handed back to the default, `triangle`.
17. **How is a sound renamed?** Inline in the picker.
18. **What are the playing chord's lines measured from?** Cents above the playing tab's base note, drawn only while something is sounding. A note outside the scrolled view is simply not drawn — no edge marker, no widening.
19. **What do the local minima do?** Clicking one reads it out; that is what the `400c` and `1100c` boxes are. There is no snapping of harmonics to minima — *"dragging a harmonic won't make sense, as changing the harmonics should change the graph in realtime."* The curve is redrawn live as harmonics move, and a snap target that moves as you drag towards it is incoherent.
20. **What does the black play triangle sound?** The active tab's chord, exactly as pressing play on the Chords screen would, and it switches the project's sound to the one being edited.
21. **Does the Sound Bar stay on the Sounds screen?** Yes. Saved format takes version **33**; staccato has 32.
22. **Is the screen you were last on saved?** Yes, with the project.

23. **What fundamental is the sound drawn and analysed at?** One fixed pitch, **C4 at 261.625565 Hz**, stated on the screen. Every sound's curve is therefore always the same picture, so two sounds can be compared and a valley stays where it was learned. This means the curve stops describing the register you are working in: the same harmonics read 0.348 at the fifth on a C2 fundamental and 0.014 on C6, and the curve is drawn at neither. That cost was named in the answer chosen.
24. **What does the label at a stem's foot take?** The app's existing expression syntax, read against the fundamental rather than against a base note — *"right, what I meant is that 5/4 or 300 (cents) are both valid inputs"*. So `5/4` and `300` are both valid, and `300` means 300 cents exactly as it does everywhere else. A bare number keeps the meaning it already has, so `GRAMMAR.md` gains nothing. The label is not a frequency in hertz, so the fixed pitch does not have to be on screen for it to make sense, though it is on screen anyway.
25. **How is the given algorithm's licence handled?** Ported, with an attribution header on the ported source and an **AGPL v3 licence file at the root of the repository**, chosen over deferring it and knowing it makes the whole app AGPL if it is ever served.

### The dissonance algorithm was given, not chosen

The user supplied the exact algorithm as `feature-requests/instrument-creation-dissonance.cpp` — Essentia's `Dissonance`, after Plomp & Levelt 1965. It is a Bark critical-bandwidth model with a fitted fifth-order polynomial, A-weighted loudness applied twice because the input is intensities, harmonics below 50 Hz and above 10 kHz left out, each harmonic's contribution capped at its own share of the loudness, and the total halved. The curve is **one copy of the harmonics swept against another copy, both at the same level, sounded as an interval** — not against anything else that is sounding.

## Settled without asking

- **Clicking a local minimum reads it out and sounds nothing.** The screen's one play control is emphatically a play button and the chord from the Chords screen goes on sounding underneath; a click that seized the output would fight both.
- **Two harmonics may sit at the same multiple.** Nothing breaks — two oscillators at one frequency simply add — and forbidding it would make a typed value fail for a reason nobody could see.
- **One drag is one step of Ctrl+Z**, landed when the pointer is released, the way a field lands what was typed when the reader finishes with it.
- **Dragging a harmonic to the floor of the decibel axis makes it silent, not deleted.** Deleting is ⌘+backspace and nothing else, so a harmonic is never lost by a slip of the hand.
- **Pressing the play triangle, and thereby switching the project's sound, is a change Ctrl+Z reaches**, since choosing a sound in the Sound Bar already is.
- **No keyboard shortcut switches screens.** The shortcut list is a documented surface and adding to it is a request of its own.
- **The decibel axis runs from 0 dB at the top to −60 dB at the floor**, with the fundamental pinned at 0 dB and no harmonic above it. That follows from the fundamental's level being fixed at full. A 1/n series reaches −36 dB at the 64th harmonic, so the floor leaves room.
- **A harmonic carries no phase.** The nine built-ins carry one because the soft pair spreads its phases; a placed harmonic begins its cycle at zero.
- **The label reads back the multiple, to the decimals the reader has set, and shows the value in full while it holds the caret.** The store holds a multiple as a number, so `5/4` cannot be kept as written the way a chord is; typing it puts the harmonic at 1.25× and the label reads `1.25`, and typing `300` puts it at 1.189207× and the label reads `1.19` at the usual two decimals. Every other number on the page is drawn to the decimals set and given in full on hovering, so taking the caret is this field's version of that, and a value typed exactly is never coarsened by being read back.
- **The three Bark helpers the given file calls but does not contain** — `hz2bark`, `bark2hz` and `barkCriticalBandwidth` — are taken from Essentia's `essentiamath.h`, which is the Traunmüller Bark scale and the Zwicker critical bandwidth: `bark = 26.81f/(1960+f) − 0.53`, corrected by `+0.15(2−bark)` below 2 and `+0.22(bark−20.1)` above 20.1; the inverse undoes those two corrections and returns `1960(z+0.53)/(26.28−z)`; and the bandwidth is `52548/(z² − 52.56z + 690.39)`. Every number in the worked examples above was produced with these. They come from the same Essentia release as the file the user gave, so the attribution and the licence below cover them too.
- **A flat stretch of the curve is not a trough.** At a high fundamental the algorithm returns exactly zero over wide spans; circling every sample in such a span would litter the curve with hundreds of marks. A trough is a sample strictly lower than the nearest differing sample on each side, and a stretch reading zero is never circled.

# The plan

Planned against `8371f02` on `main`, which is the staccato build merged. Saved format goes to **33**; staccato took 32.

Every question this plan rests on has been answered. Nothing in it is waiting.

## What the app does once this lands

Two tabs stand above the Sound Bar: **Chords** and **Sounds**. The Chords screen is everything the app already is. The Sounds screen holds a play triangle at its top left, a picker at its top right naming the sound being edited, the **harmonic view**, and the **dissonance curve** beneath it. The Sound Bar stays visible on both, so a run through the tabs goes on playing and stays controllable while a sound is being built.

The harmonic view draws one stem per harmonic on an axis of multiples of the fundamental, ticked at whole numbers, with a circle at the head of each stem and a label at its foot. The stem at 1× is always there and cannot be moved, deleted or made quieter. Dragging a circle up and down sets that harmonic's level between 0 and −60 decibels; dragging it sideways moves its multiple. Double-clicking empty graph puts a new harmonic there at that height. Clicking a stem selects it and focuses its label, which takes an exact position typed in, in the grammar the chord field already takes read against the fundamental: `5/4` puts the harmonic at 1.25× and `300` at 300 cents, which is 1.189207×. The label reads the multiple back to the decimals the reader has set, and gives it in full while it holds the caret. A value far outside the view widens the view to hold it, and scrolls it into view once the view cannot widen further. ⌘+backspace deletes the selected harmonic. A sound holds at most 64 harmonics. Dragging empty graph pans the view, the wheel zooms about the pointer, shift and the wheel pans, and the left edge never passes zero.

The dissonance curve beneath draws, on its own cents axis scrolled its own way, how rough this sound is against a copy of itself at each interval. It is worked out at one fixed pitch, **C4**, which the panel states, so every sound's curve is always the same picture and two sounds can be held against each other. It therefore describes C4 and not the register the reader is working in. Its local minima are circled, and clicking one reads its cents out in a box. While a chord is sounding, that chord's notes are drawn in as upright lines at their cents above the playing tab's base note; a note outside the view is not drawn. The curve is redrawn as harmonics are dragged, so the valleys move under the hand.

The picker at the top right names the sound being edited and lists the project's own sounds, each renamed in place, each deletable, and ends with **+ new sound**, which opens the **Copy From** popup. That popup offers the nine built-in sounds and your own sounds as starting points; picking one takes a copy of its harmonics, up to 64 of them, into a new sound, and the copy is unrelated to what it came from afterwards.

The Sound Bar's Sound picker lists the nine built-ins and then the project's own sounds. The play triangle on the Sounds screen is always a triangle: black while nothing is sounding, pressing it sounds the active tab's chord and makes this the project's sound; grey while something is sounding on another sound, pressing it swaps the sound under what is playing without a fresh attack; and drawn as sounding while what is playing is already this sound, where pressing it does nothing. Deleting a sound that something points at hands that thing back to `triangle`. Every one of these is a change Ctrl+Z reaches, and all of it is saved with the project, including which screen you were last on.

## Which files change

### New, in `src/lib` — the maths, knowing nothing of React or the store

- **`dissonance.ts`** — the given algorithm, ported line for line from `instrument-creation-dissonance.cpp`, under an attribution header naming the Music Technology Group, Universitat Pompeu Fabra, Essentia, the Affero GPL v3 it is under, and Plomp & Levelt 1965 — covering the three Bark helpers taken from the same release. Ported quirks included: the loudness weighting applied twice, the 50 Hz and 10 kHz gates, the cap at each harmonic's own share, the halving at the end. One reading comes out of it: given frequencies rising and their intensities, how rough they are together, from 0 to 0.5. It carries the Bark scale, the critical bandwidth, the A-weighting and the fitted polynomial as named helpers, so each can be held to its own numbers by a test. It takes a list of frequencies rather than a sound, so the queued request for a dissonance reading on a whole chord needs no new maths at all — it calls this with the chord's own partials.
- **`dissonanceCurve.ts`** — where the sweep is worked out, always at the fixed C4 fundamental. Three things: the offsets at which one copy's harmonic lands on the other's, which is 1200·log₂(m/n) for every pair of multiples inside the span; the sample set, which is the linear sweep merged with those offsets and sorted; and the troughs, each a sample strictly lower than the nearest differing sample either side, with a stretch reading zero never counted.
- **`customSound.ts`** — what a sound the reader built is: a drawn id, a name, and harmonics, each a multiple and a level in decibels. It says the cap of 64, the 0 dB ceiling and the −60 dB floor, turns a sound into the partials the output plays, says whether every multiple is a whole number, and works out how far a note of it reaches once it is level-matched, which is what the chord fader's clipping mark reads.

### Changed, in `src/lib`

- **`sounds.ts`** — a partial's `harmonic`, today a whole multiple, becomes a `multiple` that is any positive number. The nine built-ins are untouched in what they hold. `partialsHeardAt` takes a list of partials rather than a sound name, so a custom sound sheds what would reach half the sample rate exactly as a built-in does. Nothing about the level match changes: the root sum of squared amplitudes is the right answer whatever the multiples are.
- **`chordPlayer.ts`** — one note stops being one oscillator. A note becomes a **bank**: one oscillator per harmonic, each at the note's frequency times its own multiple, each at its own gain, all under the note's single gain. Where every multiple of the sound is a whole number the existing single-oscillator wave table is kept exactly as it is, so the nine built-ins and any copy of them cost what they cost today and go on drawing a still figure on the circle plot; only a sound with a harmonic off the whole numbers pays for a bank. Sliding from one chord into the next ramps every oscillator of a note rather than one, paired by nearest pitch as it already is; a note rung alone from the plot builds its own bank; changing the sound while a chord sounds rebuilds the banks under it without a fresh attack. The wave cache is keyed by the sound's identity rather than by one of nine names.
- **`hotkeys.ts`** — the harmonic view's ⌘+backspace, so it is described in one place with the others.

### New, in `src/hooks`

- **`useGraphView.ts`** — the general scroll hook the request asks for, used by both panels. It holds a left edge and a span, zooms about the pointer, pans on shift and the wheel and on a drag over empty graph, never lets the left edge pass zero, holds to a widest span, and widens or scrolls to bring a named value into view.
- **`useDissonanceCurve.ts`** — the samples and the troughs for the sound being edited over the view now shown, worked out again only when the harmonics, the fundamental or the view change.

### New, in `src/components`

- **`ScreenTabs.tsx`** — reaches the store; the two tabs above the Sound Bar.
- **`SoundsScreen.tsx`** — reaches the store; lays the screen out and hands each panel what it draws.
- **`SoundPicker.tsx`** — reaches the store; names the sound being edited, renames one in place, deletes one, and opens Copy From from `+ new sound`.
- **`CopyFromDialog.tsx`** — takes props; the popup, drawn through the existing `Modal`, listing the built-ins and your own sounds.
- **`HarmonicView.tsx`** — takes props; the upper panel, drawn as SVG the way the cents plot is, so a stem is its own hit target.
- **`HarmonicLabel.tsx`** — takes props; the label at a stem's foot and what is typed into it, built on the existing committed-input behaviour so what is typed lands the one way every other field lands it.
- **`DissonanceCurve.tsx`** — takes props; the lower panel, one SVG path over the samples, the trough circles, the readout boxes and the sounding chord's lines.
- **`SoundPlayButton.tsx`** — takes props; the triangle in its three faces.

### New, at the root

- **`LICENSE`** — the GNU Affero General Public License v3, because the dissonance algorithm the user gave is under it and this app carries a port of it. `package.json` names the licence alongside it. The repository has carried no licence file until now.

### Changed, elsewhere

- **`src/App.tsx`** — draws the screen tabs and the Sound Bar always, then either today's page or the Sounds screen.
- **`src/components/SoundBar.tsx`** and **`src/styles/sound-bar.css`** — the Sound picker's list grows to hold the project's own sounds under the nine built-ins. The picker is given a width of its own so that a long sound name is cut short inside it rather than widening the bar: the staccato build measured the bar wrapping between 1040 px and 1055 px with its fourth slider in place, and a name the reader chose must not be able to move that.
- **`src/store/rememberedState.ts`** — the page gains the project's sounds, which sound is being edited, and which screen is in front; the output settings' sound widens from one of nine names to either a built-in name or one of the project's sounds.
- **`src/store/reducer.ts`** — actions for choosing a screen, adding a sound from a copy, renaming one, deleting one, choosing which is edited, and adding, moving, levelling and deleting a harmonic. Deleting a sound hands anything pointing at it back to `triangle`.
- **`src/store/projectFile.ts`** — format 33: the project gains `sounds`, `editingSoundId` and `screen`, and `playback.waveform` widens to name one of the project's own sounds. Every field is checked as every other field is: a sound with no harmonic at 1×, a level outside 0 to −60, a multiple that is not a positive number, more than 64 harmonics, or a name that is not text is a project turned down. One migration step from 32: a project carried forward holds no sounds of its own, is editing none, opens on the Chords screen, and keeps the built-in sound it named, so it sounds exactly as it did.
- **`src/styles/`** — `sounds-screen.css`, `harmonic-view.css` and `dissonance-curve.css`, listed in `App.css` in the order the page reads them.

## Which criteria change

### Rewritten

- *"Every sound holds an exact steady pitch, built from partials at whole multiples of the note, so a note never wavers or beats against itself."* becomes: **"A built-in sound holds an exact steady pitch, built from partials at whole multiples of the note, so a note never wavers or beats against itself. A sound whose harmonics you have placed off the whole multiples beats against itself, which is what placing them there is for."** **[test]**
- *"The Sound picker offers nine sounds: sine, triangle, sawtooth, square, organ, clarinet, harmonic stack, soft square, and soft sawtooth."* becomes: **"The Sound picker offers nine built-in sounds — sine, triangle, sawtooth, square, organ, clarinet, harmonic stack, soft square, and soft sawtooth — and beneath them every sound this project holds, by name."** **[test]** **[browser]**
- *"A sound carries no partial at or above half the sample rate at the note being played…"* gains: **"A sound you built sheds its high harmonics the same way, so a harmonic at 40× is dropped from a note high in the range and kept low in it."** **[test]**
- *"A single note draws one still figure, of two lobes on a sound built from odd harmonics only and one lobe on a sound carrying an even harmonic…"* gains: **"This holds for a sound whose harmonics are whole multiples. A single note of a sound with a harmonic off the whole multiples draws a figure that turns and never closes, since its partials share no cycle."** **[test]** **[browser]**
- *"A just 4:5:6 closes into a still figure, taking four turns to do so…"* gains: **"…on a sound whose harmonics are whole multiples. On any other sound it turns, whatever the chord."** **[browser]**
- *"A sound reaching further than a sine brings the mark down the fader."* gains: **"How far a sound you built reaches is worked out from its own harmonics, so the mark moves up the fader as a harmonic is made quieter and down it as one is added."** **[test]** **[browser]**

### Added, under a new heading **A sound is built from its harmonics**

- The page has two screens, Chords and Sounds, named in tabs above the Sound Bar. The Sound Bar stands on both, so a run through the tabs goes on playing and stays controllable while a sound is being built. **[browser]**
- Which screen you were last on is kept with the project. **[test]**
- The harmonic view draws one stem per harmonic, on an axis of multiples of the fundamental ticked at whole numbers, with the level of each in decibels from full at the top to sixty decibels down at the floor. **[browser]**
- The harmonic at 1× is always there: it cannot be moved, cannot be made quieter, and cannot be deleted. **[test]** **[browser]**
- Dragging a stem's head up and down sets its level and sideways sets its multiple, and one drag is one change Ctrl+Z takes back. **[test]** **[browser]**
- Double-clicking empty graph adds a harmonic at that multiple and that level. **[browser]**
- Clicking a stem selects it and puts the caret in the label at its foot, which takes a position typed in the grammar the chord field takes, read against the fundamental: `5/4` puts the harmonic at 1.25× and `300` at 1.189207×, a bare number meaning cents as it does everywhere else. **[test]** **[browser]**
- The label reads the multiple back to the decimals the reader has set and gives it in full while it holds the caret, so a value typed exactly is never coarsened by being read back. **[test]** **[browser]**
- A value typed that falls outside the view widens the view to hold it, and scrolls it into view once the view can widen no further. **[browser]**
- ⌘+backspace deletes the selected harmonic. Dragging one to the floor makes it silent and leaves it where it is. **[test]** **[browser]**
- A sound holds at most 64 harmonics, and two may sit at the same multiple. **[test]**
- The wheel zooms the view about the pointer, shift and the wheel pans it, dragging empty graph pans it, and the left edge never passes zero. **[browser]**
- The dissonance curve draws how rough the sound is against a copy of itself at each interval, on its own cents axis scrolled its own way. **[test]** **[browser]**
- The curve is worked out at one fixed pitch, C4, which the panel states. Two sounds are therefore drawn on the same footing and a valley stays where it was learned; the curve describes C4 rather than the register the reader is working in. **[test]** **[browser]**
- The curve is sampled at even steps and at every offset where one copy's harmonic lands on the other's, since that is where the troughs are and an even sweep walks past them. **[test]**
- Every local minimum of the curve is circled, and clicking one reads its cents out. A flat stretch is not a minimum. **[test]** **[browser]**
- A sound of harmonics at 1×, 2×, 3× and 4× has troughs at 498, 702, 1200 and 1902 cents. Moved to 1×, 2.0595×, 3.1327× and 4.2377×, the same sound's troughs stand at 520, 730, 1250 and 1980 cents. **[test]**
- A sound named in the Sound picker never widens the Sound Bar, however long its name: the picker cuts the name short inside its own width, and the bar goes on standing in one row down to the width it wrapped at before sounds could be named. **[browser]**
- The curve is redrawn as a harmonic is dragged, so the troughs move under the hand. **[browser]**
- While a chord is sounding, its notes are drawn over the curve as upright lines at their cents above the playing tab's base note. A note outside the view is not drawn, and nothing is drawn while nothing sounds. **[browser]**
- The picker at the top right names the sound being edited, renames one in place, deletes one, and ends with **+ new sound**, which opens the Copy From popup. **[browser]**
- Copy From offers the nine built-in sounds and the project's own sounds, and takes a copy of one, up to 64 harmonics of it. The copy is unrelated to what it came from afterwards. **[test]** **[browser]**
- A built-in sound is never shown in the harmonic view; it is a starting point in Copy From and nothing else. **[browser]**
- Deleting a sound always goes through, and anything pointing at it is handed back to triangle. **[test]**
- The play control on the Sounds screen is always a play triangle and never a stop. **[browser]**
- With nothing sounding it is drawn in plain ink, and pressing it sounds the active tab's chord and makes the sound being edited the project's sound. **[test]** **[browser]**
- With a chord sounding on another sound it is grey, and pressing it swaps the sound under what is already sounding, with no fresh attack and no restart of the drawing. **[test]** **[browser]**
- With a chord sounding on the sound being edited it is drawn as sounding, and pressing it does nothing. **[test]** **[browser]**
- An edit to the sound that is sounding is heard at once, without a fresh attack. **[browser]**
- The project's sounds are saved with the project and travel with the file, and every change to one is a change Ctrl+Z reaches. **[test]**
- A project written before sounds could be built opens holding none, editing none, on the Chords screen, and sounding the built-in sound it named. **[test]**

## Which tests are written and where

Beside the code they cover, as `CONTRIBUTING.md` asks.

- `src/lib/dissonance.test.ts` — the Bark scale, the critical bandwidth, the A-weighting and the fitted polynomial each held to their own numbers at named frequencies; the reading moving with the pitch it is taken at, so the fixed fundamental is a choice the code states rather than one it hides; the reading held to 0 for one harmonic alone, to 0 for two copies at the same pitch, and to the worked figures above for the organ harmonics at a C4 fundamental; the 50 Hz and 10 kHz gates; and the reading never leaving 0 to 0.5.
- `src/lib/dissonanceCurve.test.ts` — the alignment offsets for the organ multiples coming to 498.04, 701.96, 1200, 1901.96 and 2400 cents; the sample set holding every one of them and staying sorted with no repeats; the troughs of the two worked sounds landing where example 1 and example 2 say; a trough found only because an alignment offset was sampled, using a harmonic at 3.13× whose trough at 1978.4 cents an even sweep misses; and a flat zero stretch yielding no trough.
- `src/lib/customSound.test.ts` — the cap, the floor and ceiling, the fundamental's fixed level, the turn into partials, whether every multiple is whole, and how far a sound reaches.
- `src/lib/sounds.test.ts` — extended for a partial at a multiple that is not whole, and for the level match holding whatever the multiples are.
- `src/lib/chordPlayer.test.ts` — extended: a whole-multiple sound still building one oscillator per note, a sound with a harmonic off the whole multiples building one per harmonic at the right frequencies and gains, a slide ramping every oscillator of a note, and a sound swapped under a sounding chord leaving the note gains where they stand.
- `src/store/reducer.test.ts` — every new action, including deleting a sound in use handing the project back to triangle, one drag landing one change, and the fundamental refusing to move or be deleted.
- `src/store/projectFile.test.ts` — version 33 in the walk-forward test that writes a project of every past version and reads each one back; the step from 32; and each new field's check, with a project turned down for a sound holding no harmonic at 1×, a level outside the span, more than 64 harmonics, or a multiple that is not a positive number.
- `src/components/HarmonicView.test.tsx`, `DissonanceCurve.test.tsx`, `SoundPicker.test.tsx`, `CopyFromDialog.test.tsx`, `SoundPlayButton.test.tsx`, `ScreenTabs.test.tsx` — what each draws and hands back, including the triangle's three faces, Copy From taking 64 harmonics from soft sawtooth, and the label reading `5/4` to 1.25× and `300` to 1.189207× and drawing each back to the decimals set.
- `src/hooks/useGraphView.test.tsx` — zooming about the pointer, panning on shift and on a drag, the left edge held at zero, the widest span, and widening to bring a value in.

## Which criteria need the running app

Everything marked **[browser]**, driven at `pnpm dev` on a port of this worktree's own, with the page's own address read back on every reading and the page's state set in full immediately before each one.

- **The screens and the Sound Bar.** Set a project holding two sounds, press play in the Sound Bar to start a run through the tabs, switch to Sounds, and read the audio graph to confirm the run is still walking and the Sound Bar still answers.
- **The harmonic view's hands.** Drag a stem's head and read the harmonic back off the store; drag it sideways; double-click empty graph; click a stem and confirm the caret is in its label; type a multiple far outside the view and read the view's left edge and span back; press ⌘+backspace; try all four on the stem at 1× and confirm nothing moves.
- **Zoom and pan.** Wheel over the panel at a known pointer position and read the left edge and span back; shift and wheel; drag empty graph; wheel out past the widest span; pan left past zero.
- **The curve.** Confirm the panel states C4 and that moving between tabs and changing the concert pitch leave the curve exactly where it is. Read the drawn path's points out of the page and check them against the same sound run through the maths; drag a harmonic and read the path again in the same frame to confirm it moved; click a trough circle and read the box.
- **The sounding chord's lines.** Play a chord, read the lines' cents off the page against the playing tab's base note, scroll the curve until a note leaves the view and confirm it is simply gone.
- **The play triangle's three faces.** Read its drawn state and the live audio graph together in each of the three, and confirm the grey press swaps the oscillators' waves without the note gains stepping.
- **An edit heard at once.** With a chord sounding on the sound being edited, drag a harmonic and read the oscillator bank's frequencies and gains back without the note gains having been re-attacked.
- **Height.** Measure the page height across: Chords screen, Sounds screen with no sound, with a sound of one harmonic, with a sound of 64, with a chord sounding and without.
- **The Sound Bar's width.** Measure where the bar wraps with the picker holding only the nine built-ins, and again with a sound named far longer than any of them, and confirm the two agree and sit where the staccato build left them, between 1040 px and 1055 px.
- **Colour.** The curve, the trough circles, the stems and the sounding chord's lines through the palette validator in the `dataviz` skill, in light and dark.

## Which other documents move

- **`README.md`** — a section for the Sounds screen beside the one on seeing the sound itself; the **Sound** control's paragraph rewritten to say the picker now lists your own sounds under the nine.
- **`FORMAT.md`** — the document shape, the field list, and the step from 32 to 33.
- **`ARCHITECTURE.md`** — the three new files in `src/lib`, the two new hooks, the new components and which of the two kinds each is, the new style files, and the fact that the page now has two screens.
- **`GRAMMAR.md`** — no change. The label at a stem's foot takes the grammar the chord field already takes, and a bare number goes on meaning cents, so no shape and no meaning changes.
- **`ACCEPTANCE.md`** — as above.

## Where this meets the other live requests

- **`staccato-as-a-third-option`** — **landed and merged as `8371f02`**, which this plan is written against. It took format **32**, so I take **33** and my migration step reads what its step wrote. It added a fourth slider to the **Sound Bar**, moving where the bar wraps from between 890 and 920 px to between 1040 and 1055 px, and it added `staccatoPercent` to the output settings beside the sound. Neither touches how a note is turned into oscillators, so my change to the player sits beside its field rather than over it. The two meet in `SoundBar.tsx`, in `sound-bar.css` and in `projectFile.ts`, and nowhere else.
- **`the-bend-reaches-every-chord-a-tab-sounds`** — touches which frequencies a tab sounds. I touch how those frequencies are made into oscillators. They meet in `chordPlayer.ts` but not in the same words of it.
- **`dead-single-note-rows-pile-up-in-the-chords-that-fit-window`** — the results table. No overlap.
- **`a-dissonance-reading-for-each-chord-from-its-sound`**, open and unclaimed, and coming after this run. This plan puts the whole of its arithmetic in `src/lib/dissonance.ts`, shaped to take a list of frequencies rather than a sound and reachable from outside the Sounds screen, so that request becomes a reading drawn somewhere and no new maths at all.

## Where the line would go if this is too much for one build

The whole is planned for one build and nothing here is left for a later one. If it has to be cut, cut it here, in this order.

1. **The screen and the sounds.** Screen tabs, the sound library in the project, format 33, the Sound Bar's picker growing, Copy From, the harmonic view with all its hands, and the player's oscillator bank. The app can build and hear a sound. No curve.
2. **The dissonance curve.** The maths, the sampling, the troughs, its own scroll, the readout boxes, and the sounding chord's lines.
3. **The finishing.** Widening the view for a far typed value, and the curve redrawing live under a drag.

## What can be built alongside

If the builder spawns agents of its own, four parts are genuinely separate:

- **The maths** — `dissonance.ts` and `dissonanceCurve.ts` with their tests. No React, no store, no dependency on anything else in this plan. Can start first and alone.
- **The output** — `sounds.ts`, `chordPlayer.ts` and `customSound.ts` with their tests. Depends on nothing above.
- **The store and the format** — `rememberedState.ts`, `reducer.ts`, `projectFile.ts` with their tests. Needs only the shape of a sound from `customSound.ts`.
- **The screen** — the components, the two hooks and the styles. Needs the other three, so it goes last.

## The one thing weighed rather than asked

**One oscillator per harmonic, and no quantising of multiples.** The alternative offered was reading a multiple as a fraction over a fixed denominator, so the sound repeats at a lower pitch and stays one oscillator with a large wave table. It was rejected on two counts. A denominator of 100 puts a harmonic at 3.01× only 5.8 cents from 3.00×, which is coarser than the ear and far coarser than a value the reader typed exactly, and the request asks for exact entry by name. And the table must be built on the fundamental over the denominator — 2.6 Hz for a C4 note at a hundredth — where the output can carry only about 8,400 harmonics before half the sample rate, which a 64× harmonic at a hundredth already needs 6,400 of; a lower note breaks it outright. So the multiples stay exact and a note becomes a bank. The cost is bought back where it can be: **a sound whose multiples are all whole numbers keeps today's single oscillator and its wave table**, so the nine built-ins, every copy of one left alone, and every project that exists today cost exactly what they cost now.

---

# What the building corrected

Built against `8371f02`, which is the base the plan names, so nothing had moved under it. Four things came out other than the plan said, all found by running the algorithm and the app rather than by re-reading the plan.

**The stretched spectrum's multiples were mistyped.** Worked example 2 names the stretched harmonics as `2.0595×, 3.1327×, 4.2377×` and says their troughs stand at 520, 730, 1250 and 1980 cents. Those multiples in fact trough at 523, 726, 1251 and 1977. Worked example 3 asserts the alignment offsets *are* 520.00, 730.00, 1250.00 and 1980.00, and the narrative tells the reader to type `0 730 1250`, so the spectrum meant throughout is the one standing 1250, 1980 and 2500 cents above the fundamental — that is `2.058604×, 3.138336×, 4.237852×`. Built and tested on those, every headline figure comes out exactly as the plan states: troughs at 520 (0.087), 730 (0.024), 1250 (0.000) and 1980 (0.000), with 702c reading 0.172 against 0.024 at 730c, which is the seven times the plan claims. The organ figures were right as written.

**The 3.13× trough is at 1975.4 cents, not 1978.4.** The point it is there to make is untouched: it is not a whole number of cents, so an even whole-cent sweep walks straight past it, and a test holds both halves of that.

**A trough had to be told from a flat stretch by more than exact equality.** The plan says a trough is a sample strictly lower than the nearest differing sample on each side, with a stretch reading zero never circled. Taken exactly, that circled some forty marks between 41 and 146 cents, where the reading saturates at a half and drifts in the last digit of the arithmetic. Readings a hair apart now count as one reading, which covers the flat-zero case the plan named and the saturated case it did not, and a trough two samples land on together is marked once.

**Pressing the play triangle is not a change Ctrl+Z reaches.** The plan settled this by saying that choosing a sound in the Sound Bar already is one. It is not: the Sound Bar's sound is a setting, which taking back a change leaves alone. The consistency the plan was after is kept — the project's **sounds** are work that Ctrl+Z reaches, and which sound is playing stays a setting, exactly as the Sound Bar has always behaved.

Two things the running app settled that the plan left open:

- **The empty Sounds screen is shorter than one holding a sound**, by 67 px at the page's usual width — the two panels scale with the width and a reserved block cannot match them at every size. Making the first sound is a change of what the screen shows rather than a shift under the same content, as moving between the two screens is, so the criterion promises one height for the screen whatever sound is open on it and says the empty screen reserves its own room.
- **The chord now sounding is drawn in `--series-16`** rather than the green first chosen, which measured 2.74:1 against the light surface. The one it wears now clears the contrast floor and separates from the curve's own ink by ΔE 40.9 in light and 44.9 in dark.
