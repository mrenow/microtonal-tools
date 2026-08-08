# Select what note corresponds to A4 in settings (behind the settings button)

Area: Global

## The reading that was agreed

One control in the Settings window, beside **Decimals shown**, saying what pitch the note name **A4** stands at — 440 Hz until the reader says otherwise, and the numbers people ask for are 415 for period instruments, 432, 442 and 444. Nothing else about the app's naming changes: the letters, the octave numbers, the quarter-tone accidentals, and twelve-tone equal temperament all stay as they are. Only the one frequency the whole naming grid hangs off moves, so every note name typed reads as a different frequency and every name the app draws is worked out against the new grid.

**Why this reading rather than the other.** The request could have meant choosing which note name the app anchors its naming on — say, anchoring on `C4` instead of `A4`. On its own that is a no-op: `A4 = 440 Hz` and `C4 = 261.625565 Hz` describe the same grid, so nothing would move. It only becomes real as a name-to-name mapping — "the note I call A4 is what others call B♭4" — and that is this reading restricted to whole semitones, since it is the same as setting A4 to 466.163762 Hz. The frequency reading contains the other one, which is why it is the one taken. The author confirmed it.

**What the app hard-codes today.** One line, `A4_HZ = 440` in the pitch-naming library, with `A4_MIDI = 69` beside it. Everything reads through it, in four places: the base note field when a name is typed there, a note name typed as a term of a chord, naming a note beside a volume slider or on the plot, and naming a tab after the notes its chord spans. Two documents state the number in prose — `README.md` under `0 cents =`, and `ACCEPTANCE.md` under **Setting the reference pitch**.

## Worked examples

Throughout: one tab, base note `C4`, chord field `0, 386.3, 702`.

### Note names move; the chord's shape does not

| | A4 = 440 | A4 = 432 | A4 = 415 |
|---|---|---|---|
| base note `C4` reads | 261.625565 Hz | 256.867827 Hz | 246.760475 Hz |
| the three notes sound | 261.626 / 327.032 / 392.438 Hz | 256.868 / 321.085 / 385.302 Hz | 246.760 / 308.451 / 370.141 Hz |
| the whole chord moves by | — | 31.77 cents down | 101.31 cents down |

The chords that fit, their deviations, their complexity and limit, the ranking, and the tab name `C4-G4` are identical in all three columns, because each of those is about the intervals. Only the fundamental-frequency column and what comes out of the speaker move.

### The base note field

`A4` reads 432 Hz where the setting says 432. `440Hz` still reads 440 Hz. `A4+7` reads 433.75 Hz. So the two ways of writing what used to be one pitch come apart, which is the point of the feature.

### A pinned chord does not move, and that is visible

Pin `4:5:6@440Hz` on that tab. It sounds 440 / 550 / 660 Hz at every concert pitch, because it is written in hertz. At A4 = 432 the pin therefore sits 31.77 cents higher than the tab's own A, so on the plot the field chord and the pin drift apart by 31.77 cents where at 440 they lined up. Its lowest note is named `A4+31.77` in the hover readout, and a tab holding it is named from the nearest quarter tone, which at 31.77 cents above A is the half sharp — `A𝄲4`.

The rule the three examples come to: **anything anchored on a note name moves with the setting; anything anchored in hertz stays put** — and one tab can hold both.

### A saved project

A project written at 415 Hz carries the concert pitch with it and opens at 415 Hz, sounding exactly as it did. A project written before this setting existed opens at 440 Hz, so nothing anyone has saved changes on the day this ships.

## Questions and answers

**1. Is the reading right — this sets what frequency A4 stands at?** Answered: yes, concert pitch, one number, default 440. The reasoning above about why the other reading collapses into this one is accepted and kept here on the author's instruction.

**2. Does the concert pitch travel with the project, or follow the browser?** Answered: with the project, as the decimals already do. A saved-format step keyed at build time, and a project carried forward takes 440. That also settles the mixed-movement worry raised while clarifying — a project always reopens at the concert pitch it was written at, so the reader never meets a project half-retuned.

**3. What does the field take, and over what span?** Left to the planner. Decided: **a plain number in hertz, from 380 to 500.** Two reasons. A plain number rather than one carrying `Hz`: this is a setting, not a pitch expression. The unit rule `base-note-accepts-any-note-expression` brings to the base note field exists because that field takes a whole language in which a bare number is ambiguous; here one unit is possible, the label says it, and every other number in the Settings window and the search settings is bare. A narrow span rather than a wide one: every concert pitch anyone has used sits inside 380 to 500 — Baroque 392 and 415, classical 430, modern 440 to 446, some orchestras at 448 — while a typo such as `43` or `4400` is turned down and the field puts back what it held. Nothing musical is lost by narrowing, because the base note field still names any frequency directly, and a reader wanting a chord at 43 Hz types `43Hz` there. Decimals are accepted, since 442.5 is a real tuning.

**4. What is the control called, and does the concert pitch show anywhere outside the Settings window?** Left to the planner. Decided: **`A4 (Hz)`, in the Settings window, and nowhere else.** The name follows the project's own way of writing a unit into a label — `Glide (ms)`, `Bend (c)` — rather than the `0 cents =` form, which reads that way because that field takes either a frequency or a name and so can carry no unit. On showing it elsewhere: the header line beside the project title carries word of what became of the last project action and clears once read, so a standing statement there would either fight that word or claim reserved height, and nothing on the page may change height. It is also not needed: the concert pitch travels with the project, so every frequency on the page is already self-consistent, and the one place the effect is visible is the base note field's own reading, which says `246.76 Hz` under `C4` at a concert pitch of 415. If the author later wants it stated outside settings, that header line is where it goes.

**5. When the setting changes while a chord is sounding, does the sound follow?** Answered: it re-sounds at the new pitches at once, unconditionally — not gated on **Follow the chord field while playing**.

**6. Is changing it something Ctrl+Z takes back?** Answered: no. It is a setting, and every setting is left alone by undo.

## Decided without asking

- **A run through the tabs carries on** when the concert pitch changes. The follow-the-field machinery stops a run because the reader edited the chord the run is playing; changing the concert pitch retunes everything without changing what is played, so the run steps on in the new tuning.
- **Playing again is decided in one place.** The concert pitch becomes one more reason the hook that plays a sounding chord again fires, rather than a second hook of its own. Two hooks watching the same frequencies would both call the player on the same render when the setting is on, which is one audible restart too many. The gate is lifted for this one reason only: a change in the concert pitch is followed whether or not the sound follows the chord field.
- **A sounding chord written in hertz is not played again.** Its frequencies did not move, and the hook already holds still when the frequencies it wants are the ones it wanted before.
- **The span is checked twice**, in the field and in the reducer, as the decimals already are, and a saved project holding a concert pitch outside the span is turned down like any other bad field.
- **`A4` stays the name the number attaches to.** The setting says what A4 stands at; it does not choose which name is anchored.
- **The concert pitch is written under its own group in the saved project**, `tuning`, rather than under `results` where the decimals sit. It says nothing about the results table.
- **Stored text is left exactly as written.** A base note stored as `C4` and a chord history entry written `@C4` are records of what the reader wrote, so they read against whatever concert pitch the project now holds. Nothing is rewritten into hertz by this change or by its migration.
- **Tab names and the hover readout's nearest-quarter-tone line keep their present form** and simply read the new anchor.

## For whoever plans `closest-12-and-24-tone-representations`

**Read the concert pitch from the store, not from a constant.** That request's closest 12-tone and 24-tone names hang off the same anchor this one makes settable, so a name worked out against a hard-coded 440 would disagree with every other name on the page the moment a reader sets 432. There is no constant left to read: the pitch-naming library takes the concert pitch as an argument, and the value comes from the store beside the decimals. This request is planned to land before that one.

## The plan

Base commit: `9422548`. This lands **last** — after `fix-note-naming` and after `base-note-accepts-any-note-expression` — for the three reasons the author accepted, restated under "Where this meets the other live requests" below. Every file named here is named in the shape those two leave it in.

### What the app does once this lands

The Settings window holds a second field, **A4 (Hz)**, saying what pitch the note name A4 stands at. It opens at 440 and takes any number from 380 to 500, decimals included, putting back what it held for anything else.

Every note name is read against that pitch in twelve-tone equal temperament, and every name the app writes is worked out against it. So at 432 the base note `C4` reads 256.867827 Hz, the chord `0, 386.3, 702` on that tab sounds 31.77 cents lower than it did, and a frequency of 440 Hz is named `A4+31.77`. A pitch written in hertz is untouched: a pinned `4:5:6@440Hz` sounds the same three frequencies at every concert pitch. The intervals of a chord are untouched too, so the chords that fit, their deviations, their complexity and their limit are the same whatever the setting says — only what the page sounds and the frequencies it reports move.

A chord already sounding is played again at its new pitches the moment the setting is kept, whether or not the sound follows the chord field, and a run through the tabs carries on in the new tuning. Ctrl+Z leaves the setting alone, as it leaves every setting alone.

The concert pitch belongs to the project. A project written at 415 opens at 415 and sounds as it did; a project written before this setting existed opens at 440.

### Which files change and what each change is

**`src/lib/pitchNames.ts`** — the `A4_HZ` constant goes, and the four functions that read it take the concert pitch as an argument instead: `hzToMidi`, `midiToHz`, `noteNameToHz`, `formatPitchName`. `A4_MIDI` stays, since A4 is still the name the number attaches to. `noteNameSemitones` is untouched — semitones above C need no anchor. The docstring on `noteNameToHz` stops naming 440 and says the names are read against the concert pitch it is given.

**`src/lib/noteExpression.ts`** — `readFixedNoteExpression` and `readNoteExpression` each take the concert pitch and pass it down. The two-trial-base-note test that decides fixedness is unaffected: the concert pitch is held still across both trials, so `5/4@440Hz` is still fixed and `5/4@(12(4))` still relative.

**`src/lib/parseChordInput.ts`** — `parseChordInput` takes the concert pitch beside the reference pitch. It reaches the note-name term and the rule that a name with no octave takes the first note of that name above the note before it.

**`src/lib/noteRepresentation.ts`** — takes the concert pitch where it gives a name written without an octave the octave it landed on, and where it writes the nearest quarter tone for the hover readout's second line.

**`src/lib/canonicalChord.ts`** — `sameNote` takes the concert pitch, since it is written on `readNoteExpression`. `sameChord` compares text and is untouched.

**`src/lib/drawnChord.ts`** — `drawnChordOfRepresentation` takes the concert pitch and hands it on to the reader and the naming.

**`src/lib/numberIn.ts` — new.** Reads what was typed into a number field as a decimal written plainly within a span, or null for anything the field cannot keep. `wholeNumberIn` stays as it is for the fields that take whole numbers; the concert pitch is the first field here that takes a decimal within a span.

**`src/store/rememberedState.ts`** — a `concertPitchHz` field beside `decimals`, and a `{ type: 'setConcertPitch'; hz: number }` action.

**`src/store/reducer.ts`** — `LOWEST_CONCERT_PITCH_HZ`, `HIGHEST_CONCERT_PITCH_HZ` and `DEFAULT_CONCERT_PITCH_HZ` beside the decimals constants, the field's opening value, and the case holding a kept value inside the span.

**`src/store/history.ts`** — `'concertPitchHz'` joins the `settings` list of fields undo leaves alone, and `setConcertPitch: 'recordsNothing'`.

**`src/store/projectFile.ts`** — `FORMAT_VERSION` up one, keyed at build time against whatever the other requests in this run have raised it to. A new `tuning` group written and checked, and one migration step adding `tuning: { concertPitchHz: 440 }`.

**`src/hooks/useChordsThatFit.ts`** and **`src/hooks/useTabNames.ts`** — read `concertPitchHz` from the store and hand it to the reader, the naming, and the tab spans.

**`src/hooks/useSoundFollowsTheField.ts`** — holds the concert pitch beside the frequencies it last wanted. When the frequencies moved and the concert pitch is what moved, it plays the sounding chord again whether or not the setting is on, and does not stop the run. Everything else about it stands: nothing is started, nothing is stopped, and a sounding chord whose frequencies did not move is left alone.

**`src/components/SettingsMenu.tsx`** — the `A4 (Hz)` field under **Decimals shown**, reading through `numberIn(380, 500)`, and a sentence in the help aside saying what the setting reaches and what it leaves alone.

**`src/components/CentsPlot.tsx`** — no change of its own. The nearest quarter tone on the hover readout's second line is worked out on the store-reading side and handed down as a prop, as every drawing component is given what to draw.

### Criteria in `ACCEPTANCE.md`

A new section after **Naming pitches between the semitones**:

> ## Note names are read against the concert pitch the reader sets
>
> - The Settings window holds `A4 (Hz)`, the pitch the note name A4 stands at, at 440 Hz until the reader says otherwise. **[test]** **[browser]**
> - Every note name is read against that pitch in twelve-tone equal temperament, so with A4 at 432 Hz the base note `C4` reads 256.867827 Hz and the chord `0, 386.3, 702` written against it sounds 31.77 cents lower than it does at 440 Hz. **[test]**
> - Every name the app writes is worked out against that same pitch, so a name read back gives the pitch it came from at every concert pitch. **[test]**
> - A pitch written in hertz is left where it is: a pinned `4:5:6@440Hz` sounds 440, 550 and 660 Hz at every concert pitch, and its lowest note is named `A4+31.77` where A4 stands at 432 Hz. **[test]**
> - The intervals of a chord are left alone, so the chords that fit, their deviations, their complexity and their limit are the same at every concert pitch. **[test]**
> - A concert pitch from 380 to 500 Hz is kept, decimals included; anything else is turned down and the field puts back what it held. **[test]** **[browser]**
> - A chord already sounding is played again at its new pitches the moment the concert pitch is kept, whether or not the sound follows the chord field, and a run through the tabs carries on. **[test]** **[browser]**
> - A sounding chord written in hertz is not played again, since the pitches it sounds have not moved. **[test]**
> - The concert pitch is kept with the project, so a project written at 415 Hz opens at 415 Hz and sounds as it did. **[test]**
> - A project written before the concert pitch could be set opens at 440 Hz, so nothing saved before this sounds different. **[test]**

Rewritten, under **Setting the reference pitch** — the criterion naming 440:

> - A note name in scientific pitch notation is read as that note's frequency, against the pitch A4 stands at in the Settings window, in twelve-tone equal temperament. **[test]**

`base-note-accepts-any-note-expression` rewrites that same section and restates the same line; whichever wording stands when this is built is the one rewritten, and the rest of its section is left as it wrote it.

Rewritten, under **One press of Ctrl+Z takes back one change, wherever it was made** — the settings list gains the concert pitch:

> - Settings are left alone by taking a change back: the decimals, the concert pitch, the column the chords are ranked by, the output settings, the beats a minute, the play-on-arrival setting, and how much sound the circle plot draws all stay where the reader put them. **[test]** **[browser]**

### Tests

- **`src/lib/pitchNames.test.ts`** — names read and written against a given concert pitch: `C4` is 261.625565 Hz at 440 and 256.867827 Hz at 432; the round trip holds at 415, 432 and 440; 440 Hz is named `A4` at 440 and takes the nearest quarter tone `A𝄲4` at 432, being 31.77 cents above that grid's A.
- **`src/lib/numberIn.test.ts`** — new, beside the new file: a decimal within the span written plainly, `440.50` settling as `440.5`; a number outside the span, text, and an empty field each read as nothing to keep.
- **`src/lib/parseChordInput.test.ts`** — a chord of note names moves with the concert pitch; the same chord against a base note written in hertz does not; the no-octave climbing rule lands on the right octave at 432.
- **`src/lib/noteExpression.test.ts`** — `A4` reads 432 Hz at that concert pitch while `440Hz` reads 440 Hz at every one; fixedness is decided the same way at every concert pitch.
- **`src/lib/noteRepresentation.test.ts`** — a note typed as a name without an octave gains the octave it landed on against the concert pitch in force.
- **`src/lib/drawnChord.test.ts`** — a chord written in hertz names and draws the same notes at every concert pitch.
- **`src/hooks/useChordsThatFit.test.tsx`** — the same chord finds the same ratio chords with the same deviations at 440 and at 432, while the frequencies it reports differ by 31.77 cents.
- **`src/hooks/useTabNames.test.tsx`** — a tab's span name at 432, and a tab holding a hertz-written chord named `A𝄲4` there.
- **`src/hooks/useSoundFollowsTheField.test.tsx`** — the concert pitch moving plays a sounding chord again with the setting off; a sounding chord written in hertz is not played again; nothing sounding stays silent; the run is not stopped.
- **`src/store/reducer.test.ts`** — a kept value is held inside the span, and `setConcertPitch` records nothing.
- **`src/store/history.test.ts`** — Ctrl+Z leaves the concert pitch where the reader put it, and a burst runs on through a change to it.
- **`src/store/projectFile.test.ts`** — the new version joins the walk-forward test; a project of the version before this step opens at 440 Hz; a project holding a concert pitch outside the span is turned down.
- **`src/components/SettingsMenu.test.tsx`** — new: the field opens at 440, keeps 432, and puts back 440 for `43`.

### Confirmed in the running app

- With the chord `0, 386.3, 702` against `C4` sounding, set `A4 (Hz)` to 432 and read the live audio graph: the oscillators move from 261.626 / 327.032 / 392.438 Hz to 256.868 / 321.085 / 385.302 Hz without the sound stopping.
- With a pinned `4:5:6@440Hz` sounding, set 432 and read the graph: 440 / 550 / 660 Hz, unchanged.
- Start a run through the tabs, set the concert pitch mid-run, and confirm the run steps on.
- Type `43` into the field: 440 comes back.
- Set 415, save the project to a file, start a new project, open the file back: the field reads 415 and the chord sounds where it did.
- Read the tab name of a tab holding the pinned `4:5:6@440Hz` at a concert pitch of 432: `A𝄲4`.
- Open a project saved before this change and confirm it opens at 440 and sounds as it did.
- Measure the page height with the Settings window open and closed against the states already listed, since the window grows by one row.

### Other documents

- **`README.md`** — the `0 cents =` bullet stops naming 440 and says note names are read against the pitch A4 stands at, set in the Settings window. A new bullet under **What each control does**, after **Decimals shown**: **A4 (Hz)** — what pitch the note name A4 stands at, from 380 to 500, at 440 until you say otherwise; every note name is read and written against it, while a pitch written in hertz stays where it is and the intervals of a chord never move. The paragraph on what a project holds gains the concert pitch.
- **`FORMAT.md`** — the document gains `"tuning": { "concertPitchHz": 440 }`; the shared-by-every-tab field list gains `tuning.concertPitchHz` — what pitch the note name A4 stands at, which every note name in every tab is read against; the version list gains this step, saying a project carried forward from the version before it stands at 440 Hz, where every name reads as it always did.
- **`ARCHITECTURE.md`** — no change. No code lands in a new place: `numberIn.ts` is a helper of the same kind as `wholeNumberIn.ts`, which that document does not list, and no new hook or component is added.
- **`ACCEPTANCE.md`** — as above.

### Where this meets the other live requests

- **`fix-note-naming`** — this lands after it, and the request is a different and much smaller thing for it. Today every note on the page is named after the quarter tone nearest it, so the concert pitch would reach every name drawn anywhere; after that request, alphabetical names appear only where one was typed, so this reaches typed note names, tab names, the hover readout's nearest-quarter-tone line, and nothing else. Criteria written for the first shape would have been wrong inside the same run. It also deletes `noteName.ts` and creates `noteRepresentation.ts`, so threading the concert pitch through the older shape would be the same work twice.
- **`base-note-accepts-any-note-expression`** — this lands after it. It deletes `parseReferencePitch.ts` and creates `readFixedNoteExpression`, whose signature this widens; widening a file it deletes would be wasted. It also rewrites the **Setting the reference pitch** section and restates "against A4 at 440 Hz", so this request is the one that finally names the setting there.
- **`closest-12-and-24-tone-representations`** — unclaimed, and it leans on this same anchor. The note to whoever plans it stands in its own section above: read the concert pitch from the store, not from a constant.
- **`chord-display-decimal-places`** — shares the Settings window and nothing else. Its decimals field and this concert-pitch field sit side by side; neither reaches the other's behaviour.
- **Every request stepping the saved format** — `fix-note-naming`, `base-note-accepts-any-note-expression`, `chord-offset-slider`, `euler-totient-complexity-metric`, `more-sounds`. This one steps it too, keyed at build time against whatever it reads then.
- **`glide-between-back-to-back-chords`** and **`chord-offset-slider`** — both propose the player gain one call, retune to these frequencies over this long. Where that call exists by the time this is built, the re-sound uses it, so a retuning is heard as a glide rather than a restart; where it does not, the sounding chord is played again as the follow-the-field hook plays it today.

## What was built, and where it differs from the plan

The plan was written against a much earlier `main`, and every file it names had been rewritten by the requests that landed in between. The feature is the one the plan describes; these are the places the shape of the code made it come out differently.

- **The reader stays free of the concert pitch.** The plan had `noteNameToHz` take the concert pitch. Since `the-reader-hands-back-what-it-read` landed, reading is settled about the text alone and where a note lands is settled by sounding the tree. So a note name now reads as `noteNameMidi` — its step of the semitone numbering — and the grammar's note-name node carries that step rather than a frequency. The concert pitch is asked for only where the tree is sounded. That keeps `readChord` and everything printing a chord back out untouched, and it is why `canonicalChordText`, `writeChordExpression` and `displayText`'s reading take no concert pitch.
- **Where the concert pitch is threaded.** `pitchNames` (`hzToMidi`, `midiToHz`, `formatPitchName`), `parseChordInput` and `soundNotes`, `noteExpression`, `chordRepresentation` (everything that resolves a written form to frequencies), `canonicalChord`, `drawnChord`, `chordRow`, `displayText`, `soundedChord`, and the hooks and cards above them. Every one takes it as a required argument, so there is no constant and no default anywhere to fall back on.
- **`numberIn` already existed**, built by `chord-offset-slider` for the bend, and takes a span and a number of decimals. The concert-pitch field reads through `numberIn(380, 500, 2)`, so a hundredth of a hertz is as fine as it is set — finer than any tuning that has been named, and the field steps by that.
- **`CentsPlot` and `CandidateTable` take the concert pitch as a prop**, beside the reference pitch they already take, rather than the nearest quarter tone being worked out above them. Both are drawing components and neither reaches for the store.
- **Three frequencies in the plan's worked examples were slightly out.** C4 where A4 stands at 432 is 256.868737 Hz, not 256.867827, and the triad `0, 386.3, 702` on it sounds 256.868737 / 321.083378 / 385.313120. The move is 31.7667 cents, which the plan's 31.77 rounds to correctly. The tests and the criteria use the computed values.
- **The saved format stepped to 22**, `more-sounds` having taken it to 21.
- **A chord's deviations agree across concert pitches to about the twelfth digit**, not exactly: the search reads against the base note's frequency, which moves, so the fitting rounds differently in the last bits. The criterion says the deviations are the same, and the test holds them to nine decimals.
- **One criterion was split.** The plan wrote the retuning and the run carrying on as one line. The retuning was driven in the running app and is marked **[browser]**; a run through the tabs could not be started in the test browser at all — the run covers the picked-out tabs and would not step even with several picked out and the sound going — so that half stands as its own criterion marked **[test]** alone, and someone should watch a run step on while `A4 (Hz)` is changed mid-run.
