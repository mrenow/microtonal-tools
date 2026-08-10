# Take the decay input away and retire the feature

## As it was written

> Remove the decay input and deprecate that feature.

## Area

The Sound Bar's decay control, how a note is made in the player, and the saved format.

## Status

Filed 10 August 2026 from the inbox. Planned 10 August 2026 against `394d142`, with every open question decided by the planner rather than asked, the pipeline being run autonomously. Every decision below is written down with what it rejected, so anyone reading only this file can reverse it.

## What decay is today, measured rather than read

Measured in the running app at `http://localhost:5177`, reading the live audio graph — the gain ramps and oscillator stop times as they are scheduled, and the output through the app's own analyser.

- Decay is **only a fade-out length**. It is the time the chord's gain takes to ramp to zero. It shapes nothing while a note sounds: there is no envelope, no die-away, no attack shaping. The slider runs 0 to 2 seconds in steps of 0.05 and the player floors whatever it holds at 0.010 s.
- It applies in exactly two places: **stopping** a chord, and **a chord replacing one that is sounding** where there is no slide (glide at nothing, or a tab that does not glide in). Where a chord does slide in, the old notes are carried onto the new pitches and nothing fades at all, so decay never enters.
- **It does not touch how loud anything sounds.** `0 400 700` on C4, triangle, output volume 0.45: sustained output RMS came to a mean of 0.07476 (min 0.06454, max 0.08295) with decay at 0.35 s and to the same 0.07476 (min 0.06454, max 0.08295) with decay at 2 s. The nine sounds are levelled on the output's own gain from each sound's measured loudness, and the fade length never enters that gain. **So taking decay away moves nothing that `more-sounds` levelled.**
- **What it does do is smear two chords together.** Flipping from `0 400 700` to the first ratio chord in the table, with glide at nothing, was measured by counting live oscillators: at decay 0.35 s the three old oscillators stop 0.3500 s after the three new ones start, so **six oscillators in two different tunings sound together for 350 ms**; at 2 s, for 2.0000 s; at the slider's bottom, for 0.0100 s. Judging a mistuning by flipping between your chord and a ratio chord is the app's own headline use, and the default decay puts both chords in the ear for a third of a second each time.

## The confirmed reading

**Both clauses are built: the control goes, and decay stops happening.** "Remove the decay input" already says the control goes; "and deprecate that feature" has to add something, and what it adds is the feature behind the control. So the Sound Bar loses its `Decay` slider, the saved project loses its decay field, and a chord fades out over one fixed hundredth of a second — which is exactly what the app does today with the slider pushed to its bottom, so no sound is invented that nobody has heard.

Nothing else about playing changes: the attack, the single-note ring from the plot, the slide, the volumes and the sounds are all untouched.

## Worked examples

**A — the Sound Bar on opening.** Today, at a 1440 px window: the two transport controls, `bpm`, `Volume`, `Sound`, `Decay 0.35 s`, `Glide 0 ms`, and the two playback settings stacked at the right; bar 1040 × 81.8 px. After: the same without `Decay`; bar 1040 × 81.8 px, page 1724 px — both unchanged to the tenth of a pixel. The 132.0 px the decay field took (110.0 px of field plus the group's 22 px gap) goes back to the bar as slack.

**B — stopping a chord.** `0 400 700` on C4 is playing; press stop. Today: the chord's gain ramps from where it stands to zero over 0.3500 s and the three oscillators stop at that instant (measured: old stop 5.2247 s against a ramp begun at 4.8747 s). After: the ramp is 0.0100 s and the oscillators stop then. The chord ends when you say so, and never clicks, because the gain still reaches zero on a ramp rather than in a step.

**C — flipping to a ratio chord, glide at nothing.** Today at the default: six oscillators sound together for 0.3500 s — your tempered chord and the just one, at once. After: 0.0100 s, so the two tunings are never heard together. This is the case the request improves rather than costs.

**D — a tab that glides in, glide at 200 ms.** Nothing whatever changes. That path slides the notes already sounding onto the new pitches and fades nothing, so it never asked the decay how long anything took.

**E — a project saved holding `"decaySeconds": 2`.** It opens. The step that carries it forward drops the field, everything else in the project is untouched, and its chords fade out over 0.0100 s like any chord made today. Nothing is lost that the reader can see, since decay was never part of a chord, a tuning or a tab.

## Questions, and the answers taken

Nothing was put to the user: this run is autonomous, and each of these is recorded with what it rejected so it can be reversed.

**1. Does the control go while decay still shapes a note behind it, or does decay stop happening?** — *Decided: decay stops happening.* Taken because the second clause must add something to the first; because a stored setting nobody can reach, still shaping every note and still needing to be validated and migrated forever, is exactly the dead state this project's own contributing rules argue against; because handing one chord over to the next is already the reader's to set, in `Glide`, from none at all to half a second, so the decay cross-fade was a second and worse way of doing one thing — it smears two tunings rather than sliding between them; and because the measurement above shows the default fade putting both chords in the ear for 350 ms during the very comparison the app exists for. **Rejected:** hiding the control and leaving 0.35 s in the saved project (that is removing the input alone, and leaves a field no one can set); hiding the control and hard-coding 0.35 s in the player (same, with the state moved rather than retired).

**2. How long is the fade that remains?** — *Decided: 0.010 s, one named constant in the player.* It is not a decay setting under another name: it is the shortest fade that keeps the gain from stepping, and a step in gain is a click. It is also exactly the floor the player already applies, so it is the sound the app makes today at the slider's bottom — heard, not invented. **Rejected:** 0.35 s (keeps the feature); a fresh middle value such as 0.05 s (a number nobody chose, and it keeps a tail whose only remaining job was the cross-fade that Glide now owns); zero (the gain would step to silence and click).

**3. What does a saved project holding a decay value do?** — *Decided: it opens, and the value is dropped by one new format step.* The written document stops carrying `decaySeconds`, the reader stops requiring it, and the step keyed at the version before this one removes it from `playback`. **Rejected:** leaving the field written but ignored (a project would then hold a number nothing reads, and the format's own rule is that a field removed is a version step); refusing a project that still holds it (it would throw away everyone's work for a setting that no longer matters).

**4. The Sound Bar has 132 px back — should the two playback settings stop being stacked?** — *Decided: they stay stacked, and nothing else in the bar changes size.* Measured: side by side the pair is 433.2 px against 225.3 px stacked, which is 207.9 px more than the 132.0 px decay gives back, and it puts the bar onto two rows at a 1440 px window — 111.5 px tall against 81.8, with the page 1754 px against 1724. So un-stacking costs 30 px of height at every window width and gives nothing. **Rejected:** un-stacking the pair; widening the Volume or Glide sliders to take up the slack (nobody asked, and the whole win of the freed width is that the bar wraps later).

**5. What is the freed width actually worth?** — *Measured, by bisection on the window width at which the bar stops being one row:* today the bar goes to two rows at a **1051 px** window and below; after, at **919 px** and below — 132 px more window before anything wraps. Three rows: today at 800 px (bar 207.0 px, page 1950); after, 800 px still holds two rows (139.3 px, page 1883) and three rows arrive between 711 px and 620 px. At a 1000 px window the page comes down from 1755 px to 1698 px, since the bar loses a row there.

**6. `CONTRIBUTING.md` lists "whether the decay length feels right" among the things only a person can judge.** — *Decided: that clause goes,* there being no length to judge. The rest of that sentence stands.

## The plan

Base commit: **`394d142`** (`main`).

### What the app does once this lands

The Sound Bar carries the two transport controls, `bpm`, `Volume`, `Sound`, `Glide`, and the two playback settings stacked at its right. There is no fade length to set anywhere on the page. A chord sounds until it is stopped or until another chord takes the output, and then fades out over a hundredth of a second — long enough that the sound never clicks, short enough that two chords are never heard at once. Where a chord slides into the next, nothing fades and nothing is struck, exactly as before. A project saved when a fade length could be set opens with that setting dropped and everything else exactly as it was.

### Files that change

- **`src/lib/chordPlayer.ts`** — `PlayerSettings` loses `decaySeconds` and `DEFAULT_PLAYER_SETTINGS` loses its 0.35. The release of the sounding voices takes a new module constant instead of the setting: `const FADE_OUT_SECONDS = 0.01;`, documented as the seconds a chord takes to fade to silence when it is stopped or another chord takes over, short enough to end at once and long enough that the gain never steps. The class docstring's "fading the old one out over the decay time" becomes "fading the old one out as the new one attacks, so the two are never heard together".
- **`src/components/PlayerControls.tsx`** — the `Decay` field goes. The component's docstring drops "how long it takes to fade".
- **`src/styles/sound-bar.css`** — the comment over `.player-controls` names what is actually in the group (how loud, with what sound, and how long a chord takes to slide into the next). No rule changes: the group is a flex row and simply holds one control fewer.
- **`src/store/projectFile.ts`** — `FORMAT_VERSION` goes up one; `writeProject` stops writing `playback.decaySeconds`; `readState` drops the check that turned a project down for a decay that is not a number; a new step keyed at the version before this one returns the document without `playback.decaySeconds`. The version 1 step (`fromFlatProject`) is left exactly as it is — it builds a version 2 document, and the new step strips the field later, which is the same treatment `migrate-the-lowest-number-limit` gave the landed step it found.
- **`src/store/statesUnderTest.ts`**, **`src/store/reducer.test.ts`**, **`src/components/ChordVolume.test.tsx`** — the `decaySeconds` in each player-settings literal goes.
- **`src/store/projectFile.test.ts`** — the written-document expectation loses the field; the refusal case "a decay that is not a number" goes with the check it named; a walk-forward case for the new version is added.
- **`src/components/SoundBar.test.tsx`** — a test that the bar offers no fade length.
- **`ACCEPTANCE.md`**, **`README.md`**, **`FORMAT.md`**, **`CONTRIBUTING.md`** — below.
- **`ARCHITECTURE.md`** — untouched. No code lands anywhere new; a control and a field leave.

### Acceptance criteria

Rewritten, in *Working in tabs*:

- `- Volume, sound, and how long a slide takes are shared by every tab. **[test]**` (was "Volume, sound, decay, and how long a slide takes are shared by every tab.")

Rewritten, in *Hearing a chord*:

- `- Volume, sound, and how long a slide takes stand with the speed the tabs play at, one output being what they all describe. **[browser]**` (was "Volume, sound, decay, and how long a slide takes stand with…")
- `- Chords sound until stopped, then fade out over a hundredth of a second — short enough to be heard as an ending, long enough that the sound never clicks. There is no fade length to set. **[browser]**` (was "Chords sound until stopped, then fade over the decay time.")
- `- Volume and sound take effect on the chord already sounding. **[browser]**` (was "Volume and sound take effect on the chord already sounding; decay applies at the next stop.")

Rewritten, in *Sliding from one chord into the next*:

- `- With the glide length at nothing, or on a tab that does not glide in, a chord starting replaces whatever was sounding: the old chord fades out over that same hundredth of a second while the new chord attacks, so two chords are never heard together. **[browser]**` (was "…the old chord fading over the decay time under the new chord's attack.")

Added, in *Everything on the page comes back on the next visit*:

- `- A project written while a fade length could be set opens with that setting dropped, its chords fading out over the same hundredth of a second as a chord made today, and everything else it holds untouched. **[test]**`

Untouched but re-confirmed in the running app, since the bar changes shape: the two under *Nothing on the page changes height, and nothing is drawn outside its panel* about the Sound Bar's height and about everything in the bar being drawn inside it.

### Tests, and where they sit

Following `CONTRIBUTING.md`: the store and the format are tested beside them in `src/store`, components beside them in `src/components`, and anything needing real audio or real layout is confirmed in the running app instead. The player's fade cannot be unit tested — Web Audio does not exist in the test environment — so it is a browser criterion.

- `src/store/projectFile.test.ts` — the shared settings written today hold volume, sound, glide, the two settings and the tempo, and no fade length; a project of the version before this one, holding `decaySeconds`, reads back equal to the same project written today. The refusal case for a bad decay goes.
- `src/store/reducer.test.ts`, `src/store/statesUnderTest.ts`, `src/components/ChordVolume.test.tsx` — carried through the loss of the field.
- `src/components/SoundBar.test.tsx` — the bar carries no fade length: it offers Volume, Sound and Glide and nothing named for a fade or a decay.

### What needs the running app

- Stopping a chord fades it out over a hundredth of a second, read off the gain ramp and the oscillator stop times on the live audio graph: play `0 400 700` on C4, press stop, and check the ramp reaches zero 0.010 s after it begins.
- Flipping from `0 400 700` to the first ratio chord in the table, with Glide at nothing, leaves the old three oscillators sounding no more than 0.010 s past the new three starting — against the 0.350 s measured on `main`.
- A tab that glides in, with Glide at 200 ms, still slides: the notes sounding travel to the new pitches and nothing is struck.
- The Sound Bar holds everything in one row at 1440 px, bar 1040 × 81.8 px and page 1724 px, unchanged from `main`; the two playback settings still stand one above the other at its right, inside the border. The bar first takes a second row at a window of about 919 px rather than about 1051 px.
- The nine sounds are still levelled against each other: sustained output RMS for one chord is unchanged from `main` on at least sine, triangle, sawtooth and square.

### Other documents

- **`README.md`** — the overview paragraph's "Volume, sound, decay, and how long a chord takes to slide into the next are adjustable" becomes "Volume, sound, and how long a chord takes to slide into the next are adjustable". The **Glide** entry's "in the Sound Bar beside Decay" becomes "in the Sound Bar beside Sound", and its "the chord before it fading under the new attack" becomes "the chord before it fading out as the new one attacks". There is no **Decay** entry in "What each control does" to remove.
- **`FORMAT.md`** — a version step, following its own six steps: the version number in the example document, `decaySeconds` out of the example `playback` line, the `playback` field paragraph rewritten without decay, and one sentence added to the carry-forward walk saying the new version keeps no fade length, a project carried forward from the version before it having its fade length dropped, since every chord now fades out over the same hundredth of a second.
- **`CONTRIBUTING.md`** — "Whether the sound is pleasant, whether the decay length feels right, and whether a mistuning is audible…" loses its middle clause.
- **`ARCHITECTURE.md`** — nothing.

### Where this meets the other live requests

- **`migrate-the-lowest-number-limit`** (building) takes the 23 → 24 step. This request's step is therefore **keyed at build time**: 24 → 25 if that one lands first, 23 → 24 if it does not. Nothing else is shared — that request touches the search settings line and a tab's field, this one touches the shared playback settings.
- **`a-box-for-the-filter-limit`** also carries a format step and is told to take the one after the limit migration. Whichever of the three lands last simply takes the next number; none of them reads or writes another's field.
- **`the-two-playback-checkboxes-overflow`** (merged `26452f5`) is the work this sits on top of. Its stacking stays, and its two criteria about the Sound Bar's height and about nothing being drawn outside the bar are re-confirmed here rather than rewritten. Its own finding that below about a 620 px window the Volume–Sound–Decay–Glide group is wider than the bar is eased by this: that group loses 132 px.
- **`more-sounds`** (merged `d87cb96`) levelled the nine sounds by measured loudness. Measured above: decay never enters that levelling, and the sustained output is identical across the whole decay range. Nothing about the levelling moves, and the browser check above says so explicitly.
- No overlap with any other live request in code, in `ACCEPTANCE.md` sections, or in the app's syntax.
