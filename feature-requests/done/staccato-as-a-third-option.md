# Add staccato as a third option

Area: Playback

add stacato, as a third option. to glide out, stop. there should be a stacatto percentage configured globally

> Filed 14 August 2026 from the inbox. Written as given, spelling and all. The three options read as glide out, stop, and staccato, on the control that `replace-glide-in-with-glide-out` is reshaping — that request lands first.

## The reading, after two rounds

The **Ending** picker that `replace-glide-in-with-glide-out` put under each tab's beats gains a third entry, **Staccato**. A tab ending with staccato does not hold its chord for the whole time the tab is held **while the tabs play in turn**: it sounds the chord for part of that time and falls silent for the rest, so the next chord is heard to begin after a gap of silence. How much of the tab's time is sounded is one number for the whole project — a **Staccato** percentage — rather than something each tab says for itself, which is what "configured globally" asks for.

A chord the reader asks to hear on such a tab is played **as a sample** and sounds on until something stops it, exactly as it does today. Round two settled that, and named the distinction the app now carries: playing *in the run* against playing *as a sample*. The paragraphs below are round one's reading, kept, with round two's answers written into the questions.

The only clock the app has today is a run through the tabs: a tab is held for `beats × 60 ÷ bpm` seconds. So the percentage is read against that hold. Everything else about a chord is untouched: the attack, the hundredth-of-a-second fade every chord ends on, the shared `Glide` length, the volumes, and how a chord *arrives* — which the tab before it governs, staccato saying only how this tab's own chord ends.

### What the app holds today, read from the code rather than guessed

- A chord sounds until it is stopped or another chord takes the output. There is no note length anywhere: the fade-out length was retired at format version 30 (`feature-requests/done/retire-the-decay-input.md`) and every chord now fades over a fixed hundredth of a second.
- The only length in the app is the tab's hold in a run: beats × 60 000 ÷ bpm milliseconds. A new tab opens at 1 beat and a new project at 100 beats a minute, so one beat is 600 ms.
- Attack is 15 ms, the fade out is 10 ms, and the `Glide` length runs from none at all to 500 ms.
- A tab held for 0 beats is passed over by a run entirely.

### Worked examples, at a staccato percentage of 50%

**A — a run through three tabs, 100 bpm, every tab 1 beat, tab 2 ending with Staccato.** Tab 1 sounds at 0 ms. At 600 ms tab 2 arrives and strikes its chord. At 900 ms — half of tab 2's 600 ms hold — tab 2's chord is cut, fading to silence over the usual hundredth of a second, so nothing is sounding from 910 ms. From 910 ms to 1200 ms the run holds silence. At 1200 ms tab 3 arrives and strikes fresh.

**B — the hold is the tab's own, not one beat.** Same run with tab 2 held `3/2` beats: its hold is 900 ms, so it sounds 450 ms and rests 450 ms. A tab held `1/2` beat sounds 150 ms and rests 150 ms.

**C — staccato is about ending, not arriving.** Tab 1 ends with Glide out, tab 2 with Staccato, `Glide` at 120 ms. Tab 1's chord still slides into tab 2's chord over 120 ms — that handover belongs to tab 1. Tab 2's own chord is then cut half-way through its hold. Nothing ever slides *out of* a staccato tab: there is silence where the slide would have started, so tab 3 strikes fresh however generous the glide length.

**D — the end of a run.** Two tabs, tab 2 ending with Staccato, 1 beat each at 100 bpm. Tab 2 sounds 300 ms of its 600 ms hold, and the run then holds 290 ms of silence before it stops. The run's own stop at the end finds nothing sounding.

**E — a rest after a staccato tab.** A rest is a chord with no notes, so it stops whatever is sounding. After a staccato tab there is already nothing sounding, so the rest changes nothing: the silence simply runs on. Checked against what actually landed in `5a6965b` rather than against the plan that was read: a rest reached in a run stops the sound and holds its beats in silence, so a staccato tab followed by a rest gives one unbroken silence from the cut to the end of the rest's beats.

**F — pressing a ratio chord on a staccato tab.** Tab held 1 beat at 100 beats a minute, staccato at 50%, no run going: pressing a row of the results table sounds that ratio chord until something stops it, exactly as it does on any other tab. That press is playing as a sample, and staccato reaches only the run. The same is true of the control beside the chord field, a pinned chord in the strip, arriving at the tab with *Play the chord on moving tab* on, and a chord played again because the sound follows the chord field.

**G — a run stopped part-way through a staccato tab.** The run reaches a staccato tab at 0 ms and its chord is set to be cut at 300 ms. At 200 ms the reader presses a pinned chord: the run stops and the pinned chord sounds as a sample. The cut belonged to the chord it was set for, which is no longer sounding, so it takes nothing away and the pinned chord sounds on.

## Questions and answers

**1. What is the staccato percentage a percentage of?** — **The tab's own hold**, `beats × 60 ÷ bpm`. A 2-beat staccato tab sounds twice as long as a 1-beat one, and the gap keeps its shape at any tempo. Worked examples A and B above stand as written.

**2. Does staccato cut a chord started outside a run through the tabs?** — **Only in a run.** This question was answered twice, and the second answer stands. It was first answered *yes, everywhere*, and the cost of that was written down here: comparing two tunings by ear on a staccato tab would have meant pressing repeatedly. Question 5 then asked what a tab held for no beats would be cut at, since a run passes such a tab over but a hand press does not, and the user answered by changing this one: *"for sake of consistency, lets just say stacatto only applies to the play run — this means that we will need to architect the idea of a play mode — whether we are playing in the run, or playing as a sample."*

So a chord is played one of two ways, and the app says which: **in the run**, where a run through the tabs sounds each tab as it reaches it, or **as a sample**, where the reader asks to hear a chord — a results row, a pinned chord, the control beside the chord field, the strip's first entry, arriving at a tab with *Play the chord on moving tab* on, the shortcut that sounds the tab in front, and a chord played again because the sound follows the chord field. **Staccato cuts a chord played in the run and never one played as a sample.** A sample sounds until something stops it, exactly as it does today, whatever the tab's ending says. The earlier cost falls away with the earlier answer: flipping between your chord and a ratio chord is sampling, and is untouched.

The two ways of playing become something a chord start carries and can be read off, rather than staccato guessing from which part of the page called. Nothing else is built on them: no setting, no control, and nothing saved.

**3. Where does the one staccato percentage stand?** — **A slider in the Sound Bar beside `Glide`**, saved with the project as `Glide` is, so it is one number for the whole project. What it costs the bar is measured below, in *What the layout probe measured*.

**4. What span does the percentage take, and where does it open?** — **5% to 95%, in steps of 5, opening at 50%.** No setting that is silent, and none that is indistinguishable from Stop, so turning a tab to staccato does something audible straight away.

**5. What happens on a tab held for no beats, where the fraction gives no length?** — **The question falls away with the new answer to question 2.** A run through the tabs passes over a tab held for no beats entirely, and nothing outside a run is cut, so no chord is ever cut at a length that has to be invented. `src/lib/beats.ts` is left exactly as it is.

**6. How does a staccato chord end?** — **Over the hundredth of a second every chord ends on.** This is settled from the other side too: `replace-glide-in-with-glide-out` has answered that an ending governs the join between two chords and nothing else, and that nothing in it makes any fade longer or shorter. So a staccato cut is an ordinary ending, and there is no case where a note spends most of its life fading.

## Decided without asking

- **The cut is set where the chord starts.** Every chord start already goes through one hook, and that hook already knows which tab each sounding chord was started on. It is also where the way of playing arrives, so it is where staccato is read.
- **A cut silences only the chord it was set for.** Each chord started is counted, and a cut that comes after another chord has started, or after the sound has already stopped, does nothing. That is what keeps a cut from reaching across the transport's stop control, a rest, a chord pressed by hand, or a run stopped part-way (worked example G), none of which the hook is told about.
- **A run interrupted while a staccato chord sounds still lets the cut come.** The cut belongs to the chord, which was played in the run; interrupting the run — taking a change back, say — does not make a chord already sounding into a sample.
- **The two ways of playing are named as the user named them**: playing *in the run* and playing *as a sample*. They are a word carried by a chord start, read by staccato and by nothing else. No setting, no control, nothing saved, and no other behaviour hangs on them.
- **A staccato note is never shorter than its own attack and fade together**, 25 ms. At 400 beats a minute a 5% staccato on half a beat asks for 3.75 ms, which would cut the chord before it had reached the level it was struck at. The floor is a rounding of the ask, not a setting: nothing on the page shows it.
- **Moving the percentage, the tempo or the beats does not re-cut a chord already sounding.** The cut was set when the chord started, as its length was; the next chord started takes the new numbers.
- **A staccato tab never slides out.** After the cut there is silence, so the chord after it attacks. Where a chord is started by hand before the cut has come, the ending read is still the staccato tab's — staccato is not glide out — so that chord strikes fresh, exactly as `Stop` does.
- **A tab deleted while its chord is sounding keeps its cut**, which was set when the chord started; the chord after it is struck fresh, as that request already says of a deleted tab.
- **The percentage is a setting**, so Ctrl+Z leaves it where the reader put it, exactly as the glide length is left. How a tab ends stays part of the tab's work, so Ctrl+Z reaches a tab turned to staccato.
- **A saved project holding a percentage outside 5 to 95 is turned down**, as one holding a glide length outside its span is. A percentage inside the span that is not a multiple of five is kept and shown; the slider moves in fives from wherever it stands. This follows the glide length, whose span is checked and whose step is not.
- **A run through the tabs is unchanged in every other way.** The tab is still held for its own beats: staccato spends part of that hold in silence rather than shortening the hold, so the progression keeps its time.

## What the layout probe measured

Taken on a page whose state I set myself, immediately before reading, on a dev server I started for this reading alone on port 5241 and stopped afterwards: with no app running on the page, I overwrote the working-copy storage entry with text that is no project, then loaded the app, which therefore opened on its own opening state — one tab, the example chord, base note `C4`, glide at none, 100 beats a minute. Every reading below was taken with the page's own address read back in the same call, since the browser is shared and another agent moved the tab twice while I was measuring; readings that came back from another port were thrown away and taken again.

The **before** figures are `main` at `5a6965b`. The **after** figures come from standing a real fourth slider in the Sound Bar's group of output controls, a copy of the `Glide` slider labelled `Staccato 50 %`, in that same live page. It is a probe of the shape, not of built code, so the builder measures again once the slider is real.

| window (CSS px) | bar height, before → after | page height, before → after |
| --- | --- | --- |
| 1075 px | 80.9 px → 80.9 px (one row either way) | 1755 px → 1755 px |
| 1061 px | 80.9 px → 138.4 px (**one row → two**) | 1751 px → 1809 px |
| 940 px | 80.9 px → 138.4 px (**one row → two**) | 1963 px → 2021 px |
| 930 px | 138.4 px → 138.4 px (two rows either way) | 2018 px |

The readings were taken on `5a6965b`, before the **Ending** picker landed. That change reached the chord card and not the Sound Bar, and its builder measured the page no taller for it, so these figures stand for `4a189db` too; the builder confirms the bar again against the built slider.

The slider measures 110.0 px, and 132.0 px with the group's 22 px gap. The bar's row needs 841.6 px today and 973.6 px with the slider in, against 1011.0 px of room at any window wide enough to reach the page's own 1040 px width.

**So the bar takes a second row at a 132 px wider window than it does today: about 1068 px, against about 936 px on `main`.** That is exactly the width retiring the decay slider gave back, so this puts the bar back where it stood before that change. **The cost is real and it is taken as it falls: nothing else in the bar gives up width, nothing is un-stacked, and the bar goes on wrapping rather than spilling.** A second row costs 57.5 px of bar height and 58 px of page height at the windows where it happens.

## The plan

Base commit: **`4a189db`** (`main`; this checkout has no `master`), which is `replace-glide-in-with-glide-out` merged. Checked against what actually landed rather than against what that request planned: the **Ending** picker stands under the beats beside the bend, opening on **Glide out**, drawing one entry per word in the list of endings a tab may take, with the words shown from a small table of names; a tab holds `ending`, `setEnding` changes it, Ctrl+Z reaches it, and the format writes the word in each tab's `playback.ending` at **version 31**. The builder re-measured on the real picker: the chord field gives up no width at either window width, the card is no taller and the page is no taller. So the third entry costs what the plan said it would.

### What the app does once this lands

Each tab's **Ending** picker offers three endings: **Glide out**, **Stop**, and **Staccato**. A tab ending with staccato is heard short **while the tabs play in turn**: the run holds the tab for its own beats, and the chord sounds for the staccato share of them and then falls silent for the rest, fading over the hundredth of a second every chord fades over. So the progression keeps its time, the chord is heard with air after it, and the chord after it is struck fresh, there being silence for it to start from.

A chord the reader asks to hear — a results row, a pinned chord, the control beside the chord field, the strip's first entry, arriving at a tab, the shortcut that sounds the tab in front, or a chord played again because the sound follows the chord field — is played as a sample and sounds until something stops it, whatever the tab's ending says. That is how the app behaves today and it is unchanged.

The Sound Bar carries **Staccato** beside **Glide**, from 5% to 95% in steps of five, opening at 50%. It belongs to the whole project, so every staccato tab is heard in the same proportion, and a project saved before it existed opens at 50%.

Everything else is as it was: how a chord arrives is the tab before it saying so, the shared glide length is untouched, and the attack, the volumes, the sounds, the bend and the circle plot are untouched.

### Files that change

**`src/hooks/useStartChord.ts`** — the one place every chord start goes through gains the two ways of playing and the cut.

- The two ways of playing are stated here, as the reader's own words: playing **in the run**, and playing **as a sample**. `start` takes which of the two it is alongside the chord, so a chord start carries it rather than the hook guessing from who called.
- Starting a chord **in the run** on a tab that ends with staccato sets that chord's cut, at the staccato share of the tab's hold and never shorter than the attack and the fade together. Starting a chord as a sample sets no cut, and neither does a tab ending Glide out or Stop.
- Each chord started is counted, and the cut silences the sound only while the chord it was set for is still the chord that was started last. A cut that comes after another chord has started, or after the sound has stopped, does nothing. This is what keeps a cut from reaching a chord the reader started by hand, and it needs the hook to know nothing about the transport, a rest, or a run being stopped.
- `toggle` is a press, so it plays as a sample and stops the sound on the key already sounding, exactly as today.

**`src/hooks/useSoundTabInFront.ts`** — the call that sounds the tab in front takes the way of playing and hands it on, since the same call sounds a tab both in a run and on arriving at one by hand.

**`src/hooks/useAutoplay.ts`** — the run sounds each tab it reaches **in the run**, and reads how long a tab is held from the one reckoning in `src/lib/beats.ts` rather than working it out inline, so a run and a cut can never disagree about the length of a hold.

**`src/App.tsx`** — arriving at a tab and the shortcut that sounds the tab in front each sound it **as a sample**; the control beside the chord field and every chord control on the page already go through `toggle` and `start`, which say the same.

**`src/hooks/useSoundFollowsTheField.ts`** — a chord played again because the field moved is played **as a sample**, which is what it already is: it stops a run and leaves the chord it played sounding.

**`src/lib/beats.ts`** — one statement of how long a tab is held: the beats it carries at the page's speed, in milliseconds. `useAutoplay` works this out inline today; the run and the cut both read it from here.

**`src/lib/chordPlayer.ts`** — `PlayerSettings` gains `staccatoPercent`, the share of a staccato tab's hold its chord is heard for, with `SHORTEST_STACCATO_PERCENT` (5), `LONGEST_STACCATO_PERCENT` (95) and `STACCATO_PERCENT_STEP` (5) beside the glide length's own bounds, and `DEFAULT_PLAYER_SETTINGS` opening at 50. `SHORTEST_STACCATO_SECONDS`, the attack and the fade together, stands here beside them, this being the file that knows what an attack and a fade cost. The player itself is untouched: it already stops a chord and already fades it over the hundredth of a second.

**`src/store/rememberedState.ts`** — `TabEnding` gains `'staccato'` and the list of endings gains it as its third word, so the picker offers it in that order. The doc says what the third ending does to the tab's own chord and that it is heard in a run. No new action: `setEnding` already carries a word.

**`src/components/TabFields.tsx`** — the table of names gains `staccato: 'Staccato'`. Nothing else: the picker draws one entry per ending. The picker's width is set by its longest entry, `Glide out`, so the card's row is expected not to move; the builder confirms that against the built picker.

**`src/components/PlayerControls.tsx`** — a fourth control, `Staccato {percent} %`, a slider from 5 to 95 in steps of 5, beside `Glide`.

**`src/store/projectFile.ts`** — `FORMAT_VERSION` goes to 32. `writeProject` writes `playback.staccatoPercent`; reading back turns down a project holding anything but a number from 5 to 95 there. `"staccato"` is accepted as a tab's ending by the check that already reads the list of endings, so that check needs no change. A step keyed at 31 gives the shared playback settings `staccatoPercent: 50`, every tab keeping the ending it holds, so a project carried forward sounds exactly as it did — no tab ends with staccato until the reader says so.

**`src/store/reducer.ts`** — nothing beyond the wider type. A tab still opens on `'glide out'`, a twin still carries its source's ending, and the percentage arrives with the rest of the output settings through `setPlayerSettings`.

**`src/styles/sound-bar.css`** — the comment over the group of output controls names what it now holds. No rule changes: the group is a flex row holding one control more, and the bar already wraps.

**`src/store/statesUnderTest.ts`** — the pages the tests start from carry the percentage.

### Acceptance criteria

In *Sliding from one chord into the next*, rewritten — the criterion that landed with the picker:

- "Each tab says how its own chord ends, from a picker beside its beats: it glides out into whatever starts after it, it stops and lets the next chord strike fresh, or it is staccato and is heard short while the tabs play in turn. A tab opens gliding out. **[test]** **[browser]**"

Added there:

- "A tab ending with staccato is followed by a chord struck fresh however generous the glide length, there being silence for that chord to start from. **[test]** **[browser]**"

Added, in *Playing the tabs in turn*:

- "A run holds a staccato tab for its own beats: the chord sounds for the staccato share of them and the rest of the hold is silence, so the progression keeps its time and the chord is heard with air after it. **[test]** **[browser]**"
- "A chord cut short by staccato fades out over the same hundredth of a second any chord ends on, and leaves nothing sounding: the play controls show a play mark again and no row on the plot is drawn heavier. **[browser]**"
- "A staccato tab is heard short only in a run through the tabs. A chord the reader asks to hear on such a tab — a results row, a pinned chord, the control beside the chord field, the strip's first entry, arriving at the tab, the shortcut that sounds the tab in front, or a chord played again because the sound follows the chord field — sounds until something stops it, as it does on any other tab. **[test]** **[browser]**"
- "A staccato note is never shorter than its own attack and fade together, so a short beat at a fast tempo is still heard at the level it was struck at. **[test]**"
- "A run stopped part-way through a staccato tab takes nothing away from the chord that follows: a cut reaches only the chord it was set for. **[test]** **[browser]**"
- "A run through the tabs passes over a tab held for zero beats whatever its ending says, so a staccato tab held for no beats is never sounded and never cut. **[test]**"

Added, in *Hearing a chord*:

- "The Sound Bar says what share of a staccato tab's hold is heard, from 5% to 95% in steps of five, opening at 50%, and it is shared by every tab. **[test]** **[browser]**"
- "The staccato share moved, the tempo changed, or the beats retyped while a chord is sounding leaves that chord's own cut where it was set; the next chord the run plays takes the new numbers. **[test]**"
- "The staccato share is a setting, so Ctrl+Z leaves it where the reader put it; a tab turned to staccato is that tab's work, so Ctrl+Z reaches it. **[test]**"

Added, in *Everything on the page comes back on the next visit*:

- "A project written before a staccato share could be set opens at 50%, with every tab keeping the ending it holds, so it sounds exactly as it did. **[test]**"

### Tests

Following `CONTRIBUTING.md`: the store and the format beside them in `src/store`, hooks and components beside them, the maths in `src/lib`.

- `src/lib/beats.test.ts` — how long a tab is held: one beat at 100 beats a minute is 600 ms, `3/2` beats 900 ms, half a beat at 400 beats a minute 75 ms, no beats no time at all.
- `src/hooks/useStartChord.test.tsx` — against the stub player already there, with vitest's own fake clock, so nothing waits on a real one and no test watches a wall clock: a chord started in the run on a staccato tab is silenced after the share of the hold; the same chord started as a sample is never silenced; a chord started in the run on a Glide out or Stop tab is never silenced; a 2-beat tab is heard for twice as long as a 1-beat tab; a share moved after the chord started does not move the cut; a cut that comes after another chord has started leaves that chord sounding; a cut that comes after the sound has stopped starts nothing and stops nothing; a short hold is floored at the attack and the fade together; a chord starting while a staccato chord still sounds is struck rather than slid into, however long the glide length.
- `src/hooks/useAutoplay.test.tsx` — a run holds a staccato tab for its whole beats, the cut taking none of that time away, and each tab of a run is sounded in the run rather than as a sample.
- `src/hooks/useSoundFollowsTheField.test.tsx` — a chord played again because the field moved is played as a sample, so a staccato tab does not cut it.
- `src/components/TabFields.test.tsx` — the picker offers three endings, in the order glide out, stop, staccato; picking Staccato keeps it; a change from elsewhere shows in it.
- `src/components/SoundBar.test.tsx` — the bar offers a staccato share, opening at 50, spanning 5 to 95 in fives, beside the glide length.
- `src/store/projectFile.test.ts` — the shared settings written today hold the share; a version-31 project reads back equal to the same project written today with 50%; a project holding 0, 100 or text there is turned down; a tab ending `"staccato"` round-trips; the walk-forward test gains version 32.
- `src/store/reducer.test.ts`, `src/store/history.test.ts` — a tab may end with staccato and Ctrl+Z reaches that change; the share arrives with the output settings and Ctrl+Z leaves it.

### What needs the running app

Web Audio and real layout do not exist in the test environment. Each reading is taken on a page whose state the builder sets in full immediately before reading — the working-copy entry overwritten while no app is on the page, then the app loaded — and the page's own address read back in the same call, the browser being shared with other agents.

- Two tabs, tab 1 ending with **Staccato**, 1 beat each at 100 beats a minute, the share at 50%: play the tabs in turn and read the live audio graph — tab 1's oscillators stop about 300 ms after they start, the graph carries no oscillator from then until 600 ms, and tab 2's chord starts there with a fresh set.
- The same at 25% and at 95%, so the gap follows the setting, and with tab 1 held `2` beats, so the sounded stretch doubles while the hold does not.
- On that same staccato tab with no run going: press a results row, a pinned chord and the control beside the chord field, and arrive at the tab with *Play the chord on moving tab* on. Each sounds on until it is stopped — no cut anywhere.
- A run started and then interrupted at about 200 ms of a staccato tab by pressing a pinned chord: the pinned chord goes on sounding past the moment the cut was set for.
- Tab 1 ending Staccato and tab 2 ending Glide out with the glide length at 500 ms: tab 2's chord is struck, nothing slides out of the staccato tab.
- The Sound Bar at the windows in the table above: one row at 1075 px, two rows at 1061 px and at 940 px, everything drawn inside the bar's border at each, and the page height as measured.
- The chord card with the picker offering three entries: the picker's width, the card's height, the chord field's width and the page height against `4a189db`, at the usual window width and at a narrowed one.
- A project saved by an earlier release opened back: the staccato share reads 50% and every tab keeps its ending.

### Other documents

- **`FORMAT.md`** — the example document goes to version 32 and its shared `playback` line gains `"staccatoPercent": 50`; the `playback` field paragraph says what the share is and that a project holding anything but a number from 5 to 95 is turned down; the `playback.ending` paragraph gains `"staccato"` as a third word, saying that such a tab is heard for that share of its hold while the tabs play in turn; the carry-forward walk gains a sentence for version 32, saying that a project carried forward from 31 sounds exactly as it did, no tab ending with staccato until the reader says so.
- **`README.md`** — the **Ending** entry in *What each control does* gains staccato as its third choice, said to be heard short while the tabs play in turn; a **Staccato** entry is added beside **Glide**, saying it is the share of a staccato tab's hold that is sounded, 5% to 95%, shared by the whole project; the paragraph on playing the tabs in turn gains one sentence saying a tab may be heard short with air after it, and that a chord you ask to hear yourself sounds on as it always did.
- **`ARCHITECTURE.md`** — the `useStartChord` line says that the hook is also where a chord start says which way it is being played — in the run, or as a sample — and where a chord played in the run on a staccato tab is cut short.
- **`CONTRIBUTING.md`**, **`GRAMMAR.md`** — untouched; no syntax and no gate changes.

### Where this meets the other live requests

- **`replace-glide-in-with-glide-out`** — merged at `4a189db`, and everything this stands on: the **Ending** picker, `TabEnding`, the list of endings the picker draws from, `setEnding`, Ctrl+Z reaching the ending, and format version 31. Nothing of it is re-planned or changed here. This request widens the list by one word, adds one name to the picker's table of names, and takes the next format version. Its answer that an ending governs the join between two chords and nothing else, every ending fading over the same hundredth of a second, is what settles how a staccato cut ends.
- **`empty-play-targets-are-playable-rests`** — merged at `5a6965b`. A rest is a chord with no notes and stops whatever is sounding; a rest reached in a run after a staccato tab finds silence already and holds its beats in silence, so the two run together as one silence. A rest starts no sound, so a staccato tab whose play target is the rest sets no cut.
- **`tab-name-follows-the-play-target`** — no overlap: nothing here touches what a tab is named or what it plays.
- The Sound Bar is shared with anything else adding an output control. This request takes 132.0 px of its width, measured above, and the bar wraps at a 132 px wider window because of it.
- The two ways of playing — in the run, as a sample — are a word carried by a chord start and read by staccato alone. Anything later that wants to tell the two apart reads that word rather than adding a second way of telling.
