# Chords should have a master volume slider on their input panel.

Area: Main input panel

## What this asks for

The input panel — the card holding the chord field, the pitch it is written against, the beats, and the note volumes — gains one more slider: **Chord volume**, how loud this tab's chord sounds.

Today the per-note sliders are only a balance. They are turned into shares that always add to one, so no combination of them makes a tab louder or quieter overall; the only loudness control on the page is the Sound Bar's **Volume**, which moves every chord on every tab at once. So there is no way to say "this chord is too loud against the one in the next tab". That is what this is for: balancing one tab's chord against the others, above all while the tabs play in turn.

The chord volume belongs to the tab, is saved with the project, and applies to everything that tab sounds — the typed chord, a ratio chord played from the results, a pinned chord played from the plot or the strip, and the chord the tab sounds on arrival.

## How the fader is scaled

The fader stands between silent and full, opening **halfway**, and tracks loudness rather than amplitude — squared, the same shape as the Sound Bar's Volume it sits near. Squaring a fader that opens halfway puts the middle at a quarter of the top, so for the middle to be the point where a chord sounds exactly as it does today, the top must be four times that amplitude:

| Fader | What the chord's amplitude becomes |
| --- | --- |
| bottom | silent |
| a quarter | a quarter of today — 12 dB down |
| **halfway** | **exactly today — the neutral point** |
| three quarters | 2.25 times today |
| top | 4 times today — 12 dB up |

Neutral really is neutral: an existing project opens sounding exactly as it did, and the format migration puts every carried-forward tab at halfway.

### The loud end, and what the control does about it

The note shares add to one and the oscillators start together, so a chord's peak at the output is its chord gain times the Sound Bar volume squared. Boosting can therefore pass full scale and distort audibly:

- Sound Bar at **half or below** — no fader position distorts. The chord at the top of its fader still fits.
- Sound Bar at its usual **0.6** — the chord passes full scale above about **five sixths** of the fader.
- Sound Bar at **full** — any boost at all distorts, so the fader passes full scale immediately above halfway.

The fader is honest about this rather than leaving it to be discovered: it carries a **mark across its track at the position where this chord would pass full scale at the volume the Sound Bar is now set to**, and the track above the mark is drawn in the warning colour. The mark moves as the Sound Bar volume moves, and there is no mark at all while the Sound Bar sits at half or below. The position marked is `1 / (2 × Sound Bar volume)`.

## Worked examples

1. **Three notes, nothing touched.** Shares are 0.333 each and the fader sits halfway, so each note reaches the output at 0.333 — exactly what master does today.
2. **Balancing a progression.** Tab 1 holds `4:5:6:7`, four notes at 0.25 each; tab 2 holds one note at 1.0. Played in turn, tab 2 is much the louder and no note slider can fix it. Pushing tab 1's chord volume to three quarters gives it 2.25 times its amplitude, and at the usual Sound Bar volume its peak is 0.81 of full scale — under the mark, which stands at five sixths. The run evens out by ear.
3. **A chord with one note already emphasised.** Three notes at 1.0, 0.5, 0.5 → shares 0.5, 0.25, 0.25. Chord volume at a quarter → 0.125, 0.0625, 0.0625. The balance between notes is untouched; only the whole chord moves.
4. **The top of the fader at full Sound Bar volume.** Four times amplitude against a Sound Bar already at full: the chord distorts, and the mark has been sitting just above halfway saying so.
5. **The fader at silence.** The tab makes no sound, and nothing else about it changes: it still holds its chord, still searches, is still drawn and still named after its notes, and a run through the tabs still holds it for its beats with the output silent. This is not the same as a rest, which holds no chord at all — nothing searched, nothing of its own drawn, named `rest`, and passed over by a run; nor the same as a tab set to zero beats, which a run skips outright. A chord turned down to silence is a chord that is there and inaudible.
6. **Dragging while a chord sounds.** Heard as it moves, the way a note volume already is.

## Questions asked, and the answers

**1. Does the chord volume belong to the tab, or to the chord?** — **To the tab.** One fader per input panel, applying to whatever that tab sounds, including a results row or a pinned chord played from that tab.

**2. Which way does the fader move from neutral?** — **Both ways, opening at the middle.** Quieter and louder. Taken knowing that a boosted chord distorts audibly when the Sound Bar volume is near full, with room for about 2.7 times at its usual setting. Hence the full-scale mark described above.

**3. Does the fader track loudness or amplitude?** — **Loudness**, squared, as the Sound Bar Volume beside it already is.

**4. Does it show a number?** — **No number**, like the Sound Bar Volume and the note volumes.

**5. Where on the panel?** — **At the left of the note-volume row**, a taller fader parted from the per-note ones.

**6. Should this be where the `chord-volume-normalization` fix lands?** — **Keep them apart.** That request's √n compensation is automatic and lands on its own; this fader is a hand control on top of it. Chord volumes set before that fix will need re-balancing after it, which was accepted.

## The plan

Base commit: `fdb0c3f`.

### What the app does once this lands

The input panel carries a **Chord volume** fader at the left of the note-volume row, taller than the per-note faders and parted from them by a rule. It opens halfway, where the chord sounds exactly as it did before the fader existed, reaches silence at the bottom and four times that amplitude at the top, and tracks loudness rather than amplitude. It moves how loud the whole chord sounds without touching the balance between its notes. It applies to everything the tab sounds. Dragging it is heard as it moves. Above halfway a chord can pass full scale and distort, and the fader carries a mark at the position where that begins at the Sound Bar volume now set, with no mark while the Sound Bar sits at half or below. The value is the tab's own, kept with the project, carried by a copied tab, opening halfway on a new tab and on a new project. Ctrl+Z reaches it: one drag is one change.

### Files that change

- **`src/lib/chordPlayer.ts`** — one shape for how loud a chord sounds, `{ notes, chord }`, replacing the bare volumes array on `play` and `soundAtVolumes`; the fader position a chord opens at; the squared gain the fader position stands for; and the fader position past which a chord passes full scale at a given output volume, or none at half output or below. The chord gain is applied at the chord's own gain node, which the attack already ramps to, so one node carries the whole chord and the per-note shares stay untouched; `soundAtVolumes` retargets that node alongside the shares, so a drag is heard.
- **`src/lib/usePlayer.ts`** — `play`, `toggle`, and `soundAtVolumes` take the new shape.
- **`src/store/rememberedState.ts`** — a tab holds `chordVolume`; a `setChordVolume` action.
- **`src/store/reducer.ts`** — a new tab opens at halfway; `setChordVolume` keeps it, and records nothing when the tab already holds that value.
- **`src/store/history.ts`** — `setChordVolume` is recorded, and joins a run keyed by the tab, so one drag is one change, apart from a note's drag and from another tab's.
- **`src/store/projectFile.ts`** — the tab is written with its chord volume and read back only when it is a number between silent and full; the format version rises by one and a migration step gives every carried-forward tab the halfway point.
- **`src/components/ChordVolume.tsx`** *(new)* — a card, reading the tab's chord volume and the Sound Bar volume from the store, dispatching the change and handing the new loudness to the player so the sound follows the drag. Named by its label and by an aria label reading `Chord volume`.
- **`src/components/NoteVolumes.tsx`** — hands the player the new shape, carrying the tab's chord volume along with the note it moved.
- **`src/hooks/useSoundTabInFront.ts`** — sounds a tab at its own chord volume.
- **`src/App.tsx`** — draws `ChordVolume` beside `NoteVolumes` in one volumes row, and plays every chord at the tab's chord volume.
- **`src/styles/note-volumes.css`** — the taller fader, the rule parting it from the note faders, and the full-scale mark.

### The card's fixed height

Nothing here adds height. The note-volume row already measures `--note-volume-height` (130px) plus the 4px gap plus the line the note's number sits on; the chord fader's track is exactly that whole height, which is what makes it taller than a note fader without the row growing. Its label sits on the same line as the `Note volumes` label, so both blocks measure the same from top to bottom.

So the card must measure: the chord field row, the pitch and beats row, and the volumes row at `--note-volume-height` + 4px + the number's line. `chord-offset-slider` adds one more field row for `Bend (c)` under the chord field, and that row is the only thing about this card's height that changes in this run.

### Acceptance criteria

Added under **Hearing a chord**:

> - The chord in the tab has a volume of its own, a taller fader standing at the left of the note volumes, which moves how loud the whole chord sounds without touching the balance between its notes. **[test]** **[browser]**
> - The chord volume opens halfway, where the chord sounds exactly as loud as its note shares alone would make it, and reaches silence at the bottom and four times that amplitude at the top. **[test]**
> - The chord volume tracks loudness rather than amplitude, so it is squared the way the output volume is. **[test]**
> - A tab's chord volume applies to everything that tab sounds: the typed chord, a ratio chord from the results, a pinned chord, and the chord the tab sounds on arrival. **[test]** **[browser]**
> - A chord volume moved while a chord is sounding is heard as it moves. **[browser]**
> - A chord volume at silence leaves the tab sounding nothing while it goes on holding its chord, searching, being drawn, and being named after its notes; a run through the tabs holds it for its beats with the output silent. **[test]**
> - Above halfway a chord can pass full scale and distort. The fader carries a mark at the position where that begins at the volume the Sound Bar is set to, and carries none while the Sound Bar sits at half or below. **[test]** **[browser]**

Rewritten, since the note shares no longer settle on their own how loud a chord is — the existing line reads "The volumes are shares of the chord, so the chord is at full scale whatever they are and moving one note never makes the chord clip. **[browser]**":

> - The note volumes are shares of the chord, so the balance between notes never changes how loud the chord is and moving one note never makes the chord clip. **[browser]**

Rewritten under **One press of Ctrl+Z takes back one change** — the existing line reads "Dragging a note's volume is one change however far the slider travels, a pause of about half a second parting one drag from the next. One note's drag is apart from another's, and one tab's from another's. **[test]** **[browser]**":

> - Dragging a note's volume, or a tab's chord volume, is one change however far the fader travels, a pause of about half a second parting one drag from the next. One note's drag is apart from another's, a chord volume's is apart from any note's, and one tab's is apart from another's. **[test]** **[browser]**

Rewritten under the tab criteria — the existing line reads "A new tab opens on an empty chord field and comes to the front, carrying over how to search — integer limit, tolerance, reference pitch, sort order — with an empty record of its own. **[test]** **[browser]**":

> - A new tab opens on an empty chord field and comes to the front, carrying over how to search — integer limit, tolerance, reference pitch, sort order — with an empty record of its own and its chord volume halfway. **[test]** **[browser]**

### Tests

- `src/lib/chordPlayer.test.ts` — the halfway fader leaves a chord exactly as loud as its shares; the top is four times that amplitude and the bottom silent; the shape is squared; the fader position past which a chord passes full scale is five sixths at the usual output volume, just above halfway at full output, and none at half output or below.
- `src/store/reducer.test.ts` — a new tab opens halfway; setting a chord volume keeps it; asking for the value the tab already holds records nothing; a copied tab carries it.
- `src/store/history.test.ts` — a drag is one change; a chord volume drag is apart from a note volume drag and from another tab's chord volume drag.
- `src/store/projectFile.test.ts` — the round trip carries a chord volume; the walk-forward test reads a project of the version before this step and finds every tab halfway; a project holding a chord volume outside silent-to-full, or none at all, is turned down.
- `src/components/ChordVolume.test.tsx` *(new)* — the fader shows the tab's chord volume; moving it keeps the value on the tab; the full-scale mark stands at five sixths with the Sound Bar at its usual volume and is absent with the Sound Bar at half.
- `src/hooks/useArrivalSound.test.tsx` and `src/hooks/useAutoplay.test.tsx` take the new shape wherever they stand in for the player.

### Criteria needing the running app

Web Audio does not exist in the test environment, so these are read off the live audio graph or measured in the page:

- **Neutral is neutral** — with the fader untouched, each oscillator's gain equals its note's share and the chord's own gain node sits at one, exactly as on master. Play `0, 435, 702, 1137` and read the graph.
- **The fader moves the whole chord** — drag it to the top and read four times the gain on the chord's node with the per-note shares unchanged.
- **A drag is heard while it moves** — play a chord, drag the fader, hear it swell and fade without a click, and read the ramp on the chord's node.
- **Every chord the tab sounds carries it** — with the fader low, play a results row, a pinned chord, and the chord on arriving at the tab, and read the same chord gain each time.
- **The mark** — with the Sound Bar at its usual volume the mark stands five sixths up the fader; dragging the Sound Bar to full brings it down to just above halfway; dragging the Sound Bar to half takes it away.
- **Distortion at the loud end** — Sound Bar at full and the chord fader at the top, by ear, confirming the mark is telling the truth.
- **Card height** — measure the input card against master across an empty field, a chord of one note, and a chord of six; unchanged.

### Other documents

- **`README.md`** — the "What each control does" list gains **Chord volume** — how loud this tab's chord sounds against the other tabs', silent to four times, opening halfway where it sounds as the note shares alone make it, and marked where it would pass full scale at the volume now set. The note-volumes entry is reworded so the shares read as a balance rather than as what settles the loudness. The paragraph on what a project holds names the chord volume among what a tab keeps.
- **`FORMAT.md`** — the shape gains `chordVolume` on a tab, the field list describes it, and the version paragraph gains a sentence for this step, saying a tab carried forward from the version before stands halfway, where it sounds as it did.
- **`ARCHITECTURE.md`** — nothing moves. `ChordVolume` is a card among cards, and the chord maths stays in `lib`.
- No entry in the drafted-field list: the fader carries no typed field, so nothing here is half-typed.

### The format step

Raise `FORMAT_VERSION` by one from **whatever it reads at the moment of building** — it reads 10 on this base, but `pinned-chords-stay` and `update-playback-on-commit` also step it in this run, so key the migration at the version standing then rather than at a fixed number. The step gives every tab of the older document the halfway chord volume, which is the value that loses nothing.

### Where this meets the other live requests

- **`chord-offset-slider`** — the same card, the same styles file, the same tab shape, and the same format step. Its `Bend (c)` sits under the chord field; this fader sits in the volumes row, so neither takes the other's place and the row order between them is free. Whichever builds second re-keys its migration at the version standing then. Its control retunes a sounding chord as it drags and this one re-balances one, and both reach the player through the tab in front — the two paths do not cross, since one changes frequencies and the other gains.
- **`chord-volume-normalization`** — kept apart, by the user's decision. That fix makes every chord louder by about √n and will leave chord volumes set before it needing a re-balance; whoever builds it should expect that and say so. It changes how the shares are worked out; this changes the node above them, so the two multiply cleanly.
- **`per-note-instrument-override`** — wants a control under each per-note fader, which would grow the note-volume row. This fader's track is the full height of that row, so it grows with the row if that request wants it to, or leaves the new line empty; that is that request's choice and it should say which.
- **`update-playback-on-commit`** — shares the player path and the format step, nothing else. A commit that re-makes the sound re-makes it at the tab's chord volume like any other play.
- **`empty-input-is-a-rest`** — a separate feature, by the user's decision, and nothing here reads on it. A chord turned down to silence is a chord that is there and inaudible: it searches, it draws, it is named after its notes, and a run holds it for its beats. A rest holds no chord at all and a run passes over it. A tab set to zero beats is skipped by a run, which is a third thing again. Neither request needs to know the other's rule.
- **`new-project-button`** (merged) — a new project opens its tab at the halfway chord volume, like any new tab.
- **Chord representation and chord display text** — neither term reaches this plan. The fader shows no number, keys nothing, and compares nothing; it holds one value on the tab, and the decimal-place truncation that the display text carries never touches it.

## What the build corrected

`chord-volume-normalization` landed between this plan and this build, and three things above were written against how the app sounded before it. They were corrected while building; every decision in the plan stands.

- **"Halfway is where the chord sounds exactly as its note shares alone make it."** The decision holds, but there are no shares any more: a chord is levelled to the loudness of three notes at halfway, whatever count of notes it holds. The criteria now read "as loud as its notes alone make it". Worked example 1 above reads a three-note chord's notes as 0.333 each; that is still what the app does, but for a three-note chord alone — a one-note chord sounds about 5 dB quieter than the old rule gave it and a six-note chord about 3 dB louder, which is that request's change, not this one's.
- **The position of the full-scale mark.** The plan put it at `1 / (2 × Sound Bar volume)`. How far a chord reaches past the output volume now depends on its count of notes, so the mark stands at `1 / (2 × Sound Bar volume × √P)`, `P` being the peak factor that request exports. The mark is therefore this tab's chord's own, not every chord's.
- **"No mark while the Sound Bar sits at half or below", and "five sixths at its usual 0.6".** Both were worked at `P = 1` and an output volume of 0.6. A new project now opens at 0.45, and `P` rises with the count of notes: a chord of three has no mark below an output volume of 0.5, a chord of four none below about 0.47, a chord of twelve one from 0.36 up. The rule is now stated for what it is — no mark while the whole fader fits under full scale — and five sixths survives as the worked case of a three-note chord at an output volume of 0.6.

Two further things were absorbed rather than corrected. `new-tab-duplicates-current-tab` had already replaced the criterion about a new tab opening empty, so the chord volume was added to the list a twin carries instead of the line the plan quoted. The format step is keyed at 13, the version standing at the build.
