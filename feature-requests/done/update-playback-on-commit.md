# Create a setting to immediately update playback of the currently playing chord whenever the input gets committed

Area: Playback

## The reading, after round one

A checkbox on the Sound Bar, off until it is turned on: **Follow the chord field while playing**. While it is on and a chord is already sounding, anything that changes the frequencies that chord should sound at re-makes the sound at once, at the new frequencies. The sound is never started by this setting — with nothing sounding, committing a chord stays silent — and with the setting off nothing changes from today, including the square control turning grey once the sound is no longer the chord the field holds.

"Anything that changes the frequencies" is the widest reading: committing the chord field, committing the base note field, changing the divisions of the octave while a chord that stands on the scale is sounding, taking a change back with Ctrl+Z, putting one forward with Ctrl+Shift+Z, and picking a chord out of the chord history. The sound follows what the field holds however that came to hold it. Typing on the way to an entry moves nothing, since a field keeps what is typed only on Enter or on leaving it; pressing Enter without having changed the text is not a commit, so it does not strike the sound again.

The sound is re-made by starting it again: the old chord fades over the decay time under a fresh attack, exactly as starting another chord does today, and the circle plot begins again at the top. Sliding the notes already sounding to their new pitches is deliberately left out — that belongs to `glide-between-back-to-back-chords`, which decides it for every place one chord replaces another. Nothing here is built as half of that: this request plays a chord, and whatever gliding becomes, it applies here because it applies to every play.

Which chord is sounding never changes. A chord that carries its own frequencies goes on sounding them; only the chord that points at the chord field moves when the field moves. Where the sound cannot be worked out at all against what the field now holds, it falls back to the chord in the field, exactly as arriving at a tab already does.

## Worked examples

Base note C4 = 261.6256 Hz throughout, the setting on, a chord already sounding.

**1. Retuning your chord.** Field `0, 400, 700`, your own chord sounding at 261.63 / 329.63 / 392.00 Hz. Commit `0, 386, 702`: the sound is re-made at 261.63 / 326.98 / 392.45 Hz. The square control stays the sounding colour rather than turning grey.

**2. Moving the base note.** Field `0, 400, 700`, your own chord sounding. Commit `A4` in the base note field: the sound is re-made at 440.00 / 554.37 / 659.26 Hz.

**3. A chord that carries its own pitch is untouched.** Field `0, 400, 700`, the `4:5:6` row sounding. Commit `0, 386, 702`. Once `pinned-chords-stay` has landed, that chord is held written out in full with the pitch it sounds on, so it goes on sounding its own three frequencies and the field's new notes do not move it; the `4:5:6` row of the table now fits at another pitch and is a different chord. Before `pinned-chords-stay` lands, the same chord is still slid onto your notes, so it is re-made at its new fitted frequencies. Either way it stays the chord that is sounding: the sound never swaps to your typed chord while the sounding chord can still be worked out.

**4. The sounding chord cannot be worked out.** Field `0, 400, 700` with `4:5:6` sounding, and `pinned-chords-stay` not yet landed: commit `0, 400, 700, 1200` and `4:5:6` has no fit on four notes. The sound falls back to the chord in the field, four notes, and the tab remembers that as what it sounds — the same fallback arriving at a tab already makes.

**5. A commit the app cannot read.** Field `0, 400, 700`, your own chord sounding. Commit `0, 40x, 700`: the old sound holds and the usual error notice appears. There is no chord to move to, so nothing is re-made and nothing is stopped.

**6. Taking a change back.** Field `0, 386, 702` after example 1, still sounding those pitches. Ctrl+Z puts `0, 400, 700` back in the field: the sound is re-made at 261.63 / 329.63 / 392.00 Hz. Taking a change back still neither starts nor stops the sound — with nothing sounding, Ctrl+Z is silent.

## Questions and answers

*Which commits update the sound — the chord field alone, the chord field and the base note, everything that changes the sounding chord's frequencies, or that plus undo, redo, and picking a chord out of the chord history?* The widest of them: the chord field, the base note, the divisions of the octave while a chord on the scale is sounding, Ctrl+Z, Ctrl+Shift+Z, and a chord history pick. The sound follows every change to the field however it arrives.

*A chord with its own whole numbers is sounding and your notes change — is it re-fitted, does the sound swap to your typed chord, or is it left alone?* It stays the chord that is sounding and is worked out again against what the field now holds. Once pins carry their own pitch, working it out again gives the frequencies it already had, so it is heard to stand still.

*And when it can no longer be worked out at all?* The sound falls back to the chord in the field, as arriving at a tab does.

*A commit the app cannot read as a chord, or an emptied field?* The old sound holds, with the usual error notice.

*Restart or glide?* Restart. Gliding is wanted wherever one chord replaces another, not only here, so it is its own request — `glide-between-back-to-back-chords`. No switch for it is built here and no seam is left half-made.

*Where does the control live, what does it say, and does it start on?* A checkbox on the Sound Bar beside **Play the chord on moving tab**, off by default. Wording: **Follow the chord field while playing**.

*Is it saved with the project?* Yes, beside the other sound settings, which means a step of the saved format. `pinned-chords-stay` is also stepping it; how the two sequence is written into the plan below so that either order lands correctly.

*Does a commit that re-makes the sound stop a run through the tabs?* Yes. Editing is reaching for the sound by hand, so the run stops and the chord just re-made is left sounding, exactly as pressing a play or stop control does. (I first chose the other way, on the grounds that the next beat would overwrite the edit anyway; the user chose this way.)

Moving to another tab is not the field changing, so it re-makes nothing and stops nothing — a run through the tabs steps from tab to tab untouched, and only an edit made during one stops it.

## The plan

Made against `master` at **0f161b9**.

### What the app does once this lands

The Sound Bar carries a second checkbox beside **Play the chord on moving tab**, reading **Follow the chord field while playing**, off until it is turned on. It belongs to the page rather than to a tab, like everything else about the output, and it is kept with the project.

While it is on, a chord that is already sounding is re-made at once whenever what it should sound at changes: a chord committed, a base note committed, the divisions of the octave changed while a chord standing on the scale is sounding, a change taken back or put forward, a chord picked out of the chord history. The chord that is sounding stays the chord that is sounding. Where it cannot be worked out against what the field now holds, the chord in the field sounds instead and the tab remembers that as what it sounds. Where the field reads as no chord at all, the sound holds as it was.

The setting never starts a sound and never stops one: with nothing sounding, every one of those changes is silent.

A change the sound follows stops a run through the tabs, leaving the chord just re-made sounding — editing is reaching for the sound by hand, so it gives way as pressing a play or stop control does. Moving to another tab is not the field changing: it re-makes nothing and stops nothing, so a run steps from tab to tab as it always has and only an edit made during one ends it.

With the setting off, everything is as it is today: the sound holds the pitches it started on, and the square control beside the chord field turns grey and stops the sound rather than starting one.

### Which files change

**`src/hooks/useSoundFollowsTheField.ts`** (new) — watches what the chord now sounding should sound at, and plays it again when that has moved. It reads the tab's chord, its base note, its divisions, the chord the tab sounds, the setting, the player, and the one call that stops a run through the tabs. It does nothing while the setting is off or while nothing is sounding. It works the wanted frequencies out through `frequenciesOfChord`, keeps only the audible ones, and compares them with what it last saw wanted for this same tab. Moved, and it stops the run and plays them under the chord that is already sounding. Null, and it stops the run, plays the chord in the field, and records it as what the tab sounds, as `useSoundTabInFront` does. Unreadable field, and it does nothing.

Two things it holds on to, both needed for it to fire on an edit and on nothing else:

- **Which tab it is watching.** Moving to another tab changes every one of these readings without the reader having edited anything. On arriving at another tab the hook takes what that tab wants as where it now stands and does nothing — which is what keeps a run through the tabs from stopping itself on its own first step.
- **What was last wanted, rather than what is sounding.** Comparing against the player alone would fire whenever the sound was something other than what the field describes — a chord started before the setting was turned on, for one. The hook moves the sound only when what this tab wants has itself moved.

Watching the frequencies rather than watching for a commit is what gives the widest reading for free: a tab's chord text and base note change only on a commit, on a change taken back or put forward, or on a chord picked out of the record, so every one of those is caught and nothing typed on the way to an entry is.

**`src/App.tsx`** — calls the new hook after `useAutoplay`, handing it the player, `autoplay.interrupt`, the parsed notes, the base note in hertz, and the tab.

**`src/components/SoundBar.tsx`** — the second checkbox, `data-testid="sound-follows-the-field"`.

**`src/store/rememberedState.ts`** — `soundFollowsTheField: boolean` on `AppState`, noted as "Re-makes the chord now sounding whenever what it sounds at changes", and `{ type: 'setSoundFollowsTheField'; soundFollowsTheField: boolean }` on `Action`.

**`src/store/reducer.ts`** — the field starts false, and the action sets it.

**`src/store/history.ts`** — the field is named among `settings` in `WHAT_UNDO_DOES_TO_EACH_FIELD`, so Ctrl+Z leaves it where the reader put it, as it leaves the other sound settings.

**`src/store/projectFile.ts`** — the field is written into and read out of `playback`, as `playOnTabChange` is, and a version step. **The version step is written against whatever `FORMAT_VERSION` reads at the moment of building, not against a number written here.** Raise `FORMAT_VERSION` by one; add one migration step keyed at the version it was before, returning the document at the new version with `playback.soundFollowsTheField: false`; add the new version to the walk-forward test. `pinned-chords-stay` is READY and takes the format to 11. If it has landed, this is the step from 11 to 12; if it has not, this is the step from 10 to 11 and `pinned-chords-stay` rebases onto 12. The reader turns down a project whose `playback.soundFollowsTheField` is not a boolean, as it does for `playOnTabChange`.

**`src/store/statesUnderTest.ts`** — one of the pages the tests start from turns the setting on.

### Which criteria change in `ACCEPTANCE.md`

Rewritten, under **Hearing a chord** — the criterion that today reads "That control shows a stop while anything is sounding. It is grey rather than the sounding colour once the sound is no longer the chord the field holds — a chord edited since it started, or a ratio chord — and pressing it then silences the sound.":

- "That control shows a stop while anything is sounding. It is grey rather than the sounding colour once the sound is no longer the chord the field holds — a chord edited since it started, or a ratio chord — and pressing it then silences the sound. A chord edited since it started does not leave it grey while the sound is set to follow the chord field, the sound having moved with the edit. **[browser]**"

Added, under **Hearing a chord**:

- "The Sound Bar carries a setting for the sound to follow the chord field while playing, off until it is turned on. **[test]** **[browser]**"
- "While it is on, a chord already sounding is played again at once whenever what it sounds at changes: a chord kept, a base note kept, the divisions of the octave changed under a chord standing on the scale, a change taken back or put forward, or a chord picked out of the chord history. **[test]** **[browser]**"
- "The chord that is sounding stays the chord that is sounding: one carrying its own pitch goes on sounding it, and the sound never swaps to the chord in the field while the sounding chord can still be worked out. **[test]**"
- "A sounding chord that cannot be worked out against what the field now holds gives way to the chord in the field, which the tab then remembers as what it sounds. **[test]**"
- "A chord the app cannot read leaves the sound exactly as it was, with the usual notice. **[test]**"
- "The setting neither starts a sound nor stops one: with nothing sounding, every one of those changes is silent. **[test]**"
- "A change the sound follows stops a run through the tabs and leaves the chord just re-made sounding, as reaching for a play control does. **[test]** **[browser]**"
- "Moving to another tab is not the field changing, so it re-makes no sound and stops no run. **[test]** **[browser]**"
- "With the setting off, a chord goes on sounding the pitches it started on however the field is edited. **[test]**"

Added, under the field and undo section, beside the criterion that settings are left alone:

- "Whether the sound follows the chord field is a setting, so Ctrl+Z leaves it where the reader put it. **[test]**"

### Which tests are written, and where

- `src/hooks/useSoundFollowsTheField.test.tsx` — beside the hook, as the other hooks are tested. A stand-in player records what it was asked to play. With the setting off, a chord committed while a chord sounds asks for nothing. With it on and nothing sounding, likewise. With it on and the chord in the field sounding: a chord committed plays the new frequencies; a base note committed plays the new frequencies; a chord that does not read plays nothing; committing text that comes to the same notes plays nothing, the frequencies not having moved. With a chord carrying its own frequencies sounding, a chord committed plays nothing. With a chord that can no longer be worked out, the chord in the field is played and recorded as what the tab sounds. A chord committed while a run through the tabs is on stops the run; moving to another tab plays nothing and stops no run.
- `src/store/reducer.test.ts` — the setting starts off, and the action turns it on.
- `src/store/history.test.ts` — Ctrl+Z leaves the setting alone, both ways.
- `src/store/projectFile.test.ts` — the walk-forward test gains the new version; a project written under the version before it opens with the setting off; a project whose `playback.soundFollowsTheField` is not a boolean is turned down.

### Which criteria need the running app

Start it with `pnpm dev`. Turn the setting on. Play your own chord `0, 400, 700` from the square control, commit `0, 386, 702`, and hear the sound move; read the live audio graph for 261.63 / 326.98 / 392.45 Hz and see that the square control has not gone grey. Commit `A4` in the base note field and read the graph again. Press Ctrl+Z and hear it go back. Play a chord from the results table, commit an edit to your chord, and confirm the sounding chord is still that chord. Turn the setting off and repeat the first edit: the sound holds and the control goes grey. Start a run through the tabs and let it step through two or three tabs untouched, confirming it is not stopped by arriving anywhere; then commit an edit while it runs and confirm the run stops with the edited chord left sounding. Stop the sound, commit an edit, and confirm nothing starts.

### Which other documents move

- **`README.md`** — the playback paragraph gains the setting: while the sound is set to follow the chord field, a chord kept moves the sound with it rather than leaving the control grey. The sentence saying that playing or stopping a chord by hand stops the walk gains that an edit the sound follows stops it the same way. The list under **What each control does** gains **Follow the chord field while playing**.
- **`FORMAT.md`** — the shape block gains `soundFollowsTheField` in `playback`, the `playback` field note names it among what that group holds, and the version list gains the new step, saying a project carried forward from the version before it does not follow the field.
- **`ARCHITECTURE.md`** — the list of hooks in `src/hooks` gains `useSoundFollowsTheField` — plays the chord now sounding again when what it sounds at moves.

### Where this meets the other live requests

- **`pinned-chords-stay`** (READY) — the two meet in two places. The chord a tab sounds is their slot, and the value that points at the chord field is what this request falls back to; this plan names the fallback as "the chord in the field" and reaches it through `frequenciesOfChord` and the same recording `useSoundTabInFront` already makes, so it is correct against their slot as it is against today's. And once a pin carries its own pitch, a sounding chord other than the field's own stands still under an edit, which is example 3 above. The saved format is stepped by both: whichever builds second keys its migration at the version the first one left behind, following the rule written above.
- **`play-from-the-beginning`** and **`chord-master-volume-slider`** — the Sound Bar row and `src/styles/sound-bar.css`. This request adds one checkbox to the row; whichever builds second rebases.
- **`recently-selected-chords-to-top`** — picking a chord out of the chord history is one of the changes the sound follows, but that request changes the order of the history rather than what picking one does, so they do not touch the same code.
- **`glide-between-back-to-back-chords`** — that request decides how one chord gives way to another everywhere, this one included. Nothing here is built to be replaced by it: this request plays a chord, and gliding changes what playing a chord does.
