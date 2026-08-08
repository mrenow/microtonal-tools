# On the frequency comparison screen, add a new play button next to the primary chord

Area: Frequency Comparison

## The reading that was agreed

On the **Frequency comparison** card, the strip above the plot lists your typed chord as its first entry — a thin vertical key followed by the chord's own notes named, `C4 E4 G4`. Every other entry in that strip begins with a square play control: each pinned chord, and the chord the tab sounds on arrival when no pin holds it. The first entry begins with nothing. This request adds that missing play control, so the chord in the field plays from the strip the way every other chord in the strip already does.

The first entry carries no pin control and no put-in-field control either — only the key and the chord's notes. Pinning it belongs to `any-chord-expression-is-a-representation`; putting it in the field would be pointless, the entry being the field. So this request is the play control alone.

What plays the typed chord today: only the square control beside the chord field. That control is the transport for the whole sound rather than a play control for your chord — it shows a stop while anything at all is sounding, and while the sound is something other than what the field now holds it turns grey and silences instead of starting your chord. So today, hearing your chord against a sounding pinned chord costs two presses: one to stop, one to play. The new control makes it one press, and the just-against-tempered flip the app is for becomes one press each way.

The transport keeps its behaviour. The grey state stays.

## Worked examples

Base note C4 = 261.625565 Hz, field holds `0, 400, 700`.

1. **Nothing sounding.** The strip's first entry reads `C4 E4 G4`. A square play control now sits at its left, named after those notes. Press it: 261.625565, 329.627557, 392.437589 Hz sound, the control shows a stop, the plot's top row draws heavier, a run through the tabs stops, and the tab remembers your chord as what it sounds on arrival. Press it again: silence.
2. **A pinned chord is sounding.** `4:5:6@261.625565Hz` is pinned and playing 261.625565, 327.031956, 392.438348 Hz. The field's control is grey. One press of the new strip control swaps straight to 261.625565, 329.627557, 392.437589, the pin's own control goes back to showing a play, and the new control shows a stop.
3. **Your chord sounding, then edited, with Follow the chord field while playing off.** `0, 400, 700` is sounding. You retype `0, 386, 702` and press Enter. The same three oscillators go on sounding the same pitches, untouched. What is sounding stops being called your chord and becomes **a chord of its own**, belonging to no field and no pin: the field's control is grey, no row of the plot is drawn heavier, and the new strip control shows a play. One press of it sounds 261.625565, 327.098107, 392.581586 — the chord the field now holds. A chord of its own is listed nowhere and drawn nowhere on the day this lands, exactly as today, the only sign of it being the grey control; `pin-the-playing-chord-from-the-plot` gives it an entry in the strip, and it is drawn only once pinned from there.
4. **The edit taken back.** Ctrl+Z puts `0, 400, 700` back. The field's chord is again what is sounding, so the sound is called your chord once more: the field's control loses its grey, the top row draws heavier, and the new strip control shows a stop. Nothing was started, stopped or retuned — the same oscillators have been sounding throughout.
5. **Field emptied.** The strip's first entry is not drawn at all, so the new control goes with it. Pinned chords keep their entries and their controls. A sound already playing is left exactly as it was, and goes on being called your chord, there being no other chord for the field to hold.

## Questions and the answers they got

**1. While another chord is sounding, what does the new control do?** — Swaps straight to your chord, exactly as a pinned entry's control does. The field control keeps being the transport, and the grey state stays.

**2. Your chord sounding at pitches the field has since moved off — one press does what?** — Answered with a rule rather than one of the options offered. In the user's words: *"In this case, what was playing in the your-chord slot is now in the currently playing slot, not linked to any pin slot. Then, the your-chord chord is now a different chord, and operates like option 1."* So the moment the field moves off what is sounding, what is sounding leaves the your-chord slot and becomes a chord of its own, and the new control swaps straight to the field's chord as in question 1.

**3. What does the new control say when read aloud or hovered?** — The notes it will sound, `Play C4 E4 G4`, matching the pinned entries, which name their chord.

**4. Does pressing it count as choosing a chord by hand** — stopping a run through the tabs and becoming what the tab sounds on arrival? — Yes, through the same path as every other strip control.

## What the answer to question 2 buys, and where the slot lives

Naive wiring of the new control gets example 3 wrong. The player decides "already playing" by comparing the **key** alone, and the typed chord's key is the fixed string `your chord`, which carries no pitch — unlike a pinned chord's key, which carries its own. So with the field edited off a sounding typed chord, one press would have looked like a second press on the same chord and silenced it. Two other places paper over the same softness today: the field control's grey state and the plot's heavy row both recompute "is the sound really the field's chord?" by comparing frequencies, because the key cannot be trusted.

The answer removes the softness rather than working around it. The key becomes the truth: the sound is called `your chord` exactly while the chord field in front of the reader holds what is sounding, and **a chord of its own** once it does not. Then the comparison the player makes is honest, the grey test is a key comparison, and the heavy row is a key comparison.

**Is that a new slot, or a value the slot from `pinned-chords-stay` can hold?** Neither, and the reason matters. `pinned-chords-stay` gave each tab a stored slot for the chord it sounds on arrival, holding either a chord written out in full or the pointer `your chord`. What the user is describing is not that slot: it is which chord is **sounding**, which is not stored at all and is a separate thing from what the tab will sound on arrival. So no field is added, no saved-format step is needed, and the tab's arrival slot goes on pointing at the chord field, so arriving at the tab still plays whatever the field now holds.

That separation is not a dodge but a hard limit: a chord of its own **cannot** be written into the arrival slot today, because a typed chord of cent values has no written form — a representation is only a ratio chord, a chord on a scale, or the pointer `your chord`. Writing an arbitrary typed chord out in full is exactly what `any-chord-expression-is-a-representation` delivers. Once it lands, a chord of its own could be written out and given its own entry in the strip with its own play control; that is `pin-the-playing-chord-from-the-plot`'s to do, and this request leaves the room for it and takes none of it.

### What names a chord of its own, and for how long

On the day this lands a chord of its own is named by a **marker** — a name kept apart from every chord written out, as `your chord` already is. It has to be: what is sounding is the field's previous typed chord, and on this base no typed chord has a written form at all, so there is nothing else to call it. The marker is never stored, never parsed, and never drawn.

`pin-the-playing-chord-from-the-plot` replaces the marker with **the written form of the chord being sounded**, taken at the moment the sound stops being your chord, so that the chord can be pinned by pressing its written-out text in the strip — a marker is not a chord and cannot be pinned. That change lands in this request's own hook, after `any-chord-expression-is-a-representation` has given typed chords a written form, and it keeps the marker as the fallback for a chord whose written form cannot be worked out. Everything designed here holds either way: the sound is called your chord exactly while the field holds what is sounding and something else once it does not, the move is reversible, and the key comparison is honest. Only what that something else is changes.

**A fault the marker leaves standing**, named here so it is not mistaken for one this request introduces: while a chord of its own is sounding, a pinned chord that names those same pitches shows a play rather than a stop, its own written form not being what the sound is called. That is exactly the state on `main` today, where the same sound is still called your chord and the same pin shows a play; this request neither creates it nor cures it. The written form cures it, in the request that brings it.

**What shows a stop while a chord of its own is sounding:** the field's control, grey, as it does today for a sounding pinned chord. Nothing else — the new strip control shows a play, each pinned chord's control shows a play, and no row of the plot is drawn heavier, since what is sounding is not drawn.

**Decided without asking:** the sound goes back to being called your chord when the field comes back to the pitches that are sounding, as in example 4. The slot is decided by whether the field holds that chord, moment to moment, not by a one-time event. Taken this way no behaviour is lost: the grey state and the heavy row are today defined by exactly that comparison, and a one-way move would leave the control grey for good after an undo.

**Also decided without asking:** the first entry gains a play control only, no put-in-field control and no ×. Moving to another tab whose field holds a different chord makes the sound a chord of its own, and moving back calls it your chord again — which is what the field control already does today. A field holding no chord that reads leaves the sound as it was, called what it was called. And one criterion is already untrue on master and is corrected here: `Every chord in the strip above the plot carries the same control`, said of the put-in-field control, has never held for the first entry.

## The plan

Base commit: `9264bae` (`main`'s head; the branch is `main`, `master` no longer resolves, and `fuzzy-ratio-syntax`'s merge `d45295b` is in).

### What the app does once this lands

The strip above the frequency comparison plot carries a play control on its first entry, the chord in the field, named after the notes it will sound. Pressing it plays that chord straight away whatever else is sounding, stops a run through the tabs, and becomes what the tab sounds on arrival — the same as every other entry in the strip. It shows a stop only while the sound really is the chord the field holds.

Underneath, what is sounding is called your chord exactly while the chord field in front of the reader holds it, and a chord of its own once it does not, with no sound started, stopped or retuned as it changes hands. The field's control goes on being the transport, grey for a sound that is not the field's chord, and the plot draws the sounding row heavier only when that row is what is sounding.

### Files that change

- **`src/lib/chordRepresentation.ts`** — a second name beside `YOUR_CHORD`: the marker for the chord now sounding when neither the chord field nor any pin holds it. Never written into a project, so it reads as text naming no chord this app writes, as any other unwritable text does. It is the fallback name once `pin-the-playing-chord-from-the-plot` gives such a chord a written form, so it is written as the name for a chord that cannot be written down rather than as the name for this state.
- **`src/lib/usePlayer.ts`** — one call added to the player: call the sound now playing by another name, leaving what is heard untouched. It reaches no part of the audio graph, so nothing restarts and no phase resets — which the circle plot depends on, its angles being measured from the moment the chord began.
- **`src/hooks/useSoundKeepsItsChord.ts`** — new. Calls the sound your chord while the chord field in front of the reader holds what is sounding, and a chord of its own once it does not. It works whether or not the sound is set to follow the field, and it starts and stops nothing. Kept apart from `useSoundFollowsTheField`, whose guards — a tab arrived at, a chord given way to — are about replaying and would wrongly hold this back.
- **`src/App.tsx`** — calls the new hook. The grey test becomes a comparison of the sound's name rather than of its frequencies, so the frequency comparison written there goes.
- **`src/components/CentsPlot.tsx`** — the strip's first entry gains a play control at its left, named after the notes it will sound, showing a stop while the sound is called your chord, and handing the field's chord and its frequencies to the play handler the component already takes. No new prop: the component already works out those frequencies for the plot.
- **`src/styles/plot.css`** — no rule expected. The strip is a plain flex row and the play control holds its own size, so the first entry takes the same height the pinned entries already take. Confirmed against the reserved strip height in the browser.

No store field, no saved-format step, no parser change, so `FORMAT.md` does not move.

### Criteria in `ACCEPTANCE.md`

Rewritten — `Your typed chord plays from the square control beside the chord field, which is the only place the typed chord is played from.` becomes:

> - Your typed chord plays from two controls: the square control beside the chord field, and one at the left of the strip's first entry, which is the chord in the field. **[browser]**

Rewritten — the grey rule:

> - That control shows a stop while anything is sounding. It is grey rather than the sounding colour while what is sounding is a pinned chord or a chord of its own rather than the chord the field holds, and pressing it then silences the sound. A chord edited since it started does not leave it grey while the sound is set to follow the chord field, the sound having moved with the edit and stayed the field's chord. **[browser]**

Rewritten — the heavy row. Worded by its reason rather than as an absolute, so it goes on holding once `pin-the-playing-chord-from-the-plot` lets a chord of its own be pinned and drawn:

> - The row of the chord making sound is drawn heavier than the rest. No row is heavier while nothing drawn is what is sounding, which is where a chord of its own stands until something on the plot names its pitches. **[browser]**

Rewritten — the put-in-field control, which never held for the first entry:

> - Every pinned chord in the strip above the plot carries the same control, as does the chord the tab sounds. The strip's first entry is the chord field itself, so it carries none. **[browser]**

Added, on the new control:

> - The strip's first entry is the chord in the field, and carries a play control at its left, named after the notes it will sound. The entry and its control appear together whenever the field holds a chord that reads. **[test]** **[browser]**
> - That control plays the field's chord straight away whatever else is sounding, as every other entry in the strip does, so a pinned chord and your own chord are flipped between in one press each way. **[test]** **[browser]**
> - It shows a stop only while what is sounding is the chord the field holds, and pressing it then silences the sound. **[test]** **[browser]**
> - Pressing it is reaching for the output by hand: it stops a run through the tabs, and the tab remembers your chord as what it sounds on arrival. **[test]** **[browser]**

Added, on which chord the sound is:

> - The sound is called your chord exactly while the chord field in front of the reader holds what is sounding. Once that field holds a different chord — edited, its base note moved, a change taken back, or another tab come to — what is sounding is a chord of its own, belonging to no field and no pin. **[test]** **[browser]**
> - A chord of its own is called by a name kept apart from every chord written out, no typed chord having a written form to be called by. **[test]**

`pin-the-playing-chord-from-the-plot` rewrites that second criterion into the written form once one exists, and rewrites the first to say what a chord of its own is called. The rest of these stand under both.
> - A sound becoming a chord of its own, or becoming your chord again, is silent: the same pitches go on sounding from the moment they started, so the drawing of the sound does not jump. **[test]** **[browser]**
> - A field coming back to the pitches that are sounding calls the sound your chord again, so taking an edit back puts the sound back in the field's hands. **[test]** **[browser]**
> - A field holding no chord that reads leaves the sound called what it was called, there being no other chord for the field to hold. **[test]**
> - A chord of its own is never remembered as what a tab sounds on arrival, that slot going on pointing at the chord field, so arriving at the tab plays whatever the field then holds. **[test]**

### Tests

- **`src/components/CentsPlot.test.tsx`** — new, beside the component, as `CONTRIBUTING.md` asks for components. The strip's first entry carries a play control named after its notes; it hands the field's chord and its frequencies to the play handler; it shows a stop while the sound is called your chord and a play while a pinned chord or a chord of its own is sounding; it is absent with no chord in the field.
- **`src/hooks/useSoundKeepsItsChord.test.tsx`** — new, beside the hook, over the stand-in player and the pages in `src/store/statesUnderTest.ts` that `useSoundFollowsTheField.test.tsx` already uses. A chord kept that moves the pitches renames the sound and sounds nothing; the pitches coming back rename it your chord again; a field that cannot be read leaves the name alone; nothing sounding is left alone; and moving to a tab holding another chord renames it.
- **`src/lib/usePlayer.ts`** has no test file of its own on master, the audio graph being confirmed in the browser; the new call is covered through the hook's stand-in player and in the running app.

### Confirmed in the running app

- Type `0, 400, 700` on C4, press the strip's first play control, and read the audio graph: three oscillators at 261.625565, 329.627557, 392.437589 Hz, the control showing a stop, the top row of the plot drawn heavier.
- Pin `4:5:6`, play it from its own control, then press the strip's first control once: the graph swaps to the field's three pitches in one press, and the pin's control shows a play again.
- With Follow the chord field while playing off, play your chord, then keep `0, 386, 702`: the graph is untouched — same oscillator nodes, same frequencies, no restart — while the field control turns grey, no row is heavier, and the strip's first control shows a play. Ctrl+Z: the graph is still untouched and the field control loses its grey.
- Measure the page height and the strip's own height against master with the field holding a chord and with six chords pinned, the new control being the first thing to sit in that entry.

### Where this meets the other live requests

**Three requests work on the strip, and the order is settled: this one, then `any-chord-expression-is-a-representation`, then `pin-the-playing-chord-from-the-plot`.** This one is first because it depends on neither of them: one control on one entry, no store field, no format step, no parser change. The other two each need what the one before it lands.

- **`any-chord-expression-is-a-representation`** is second. It gives a typed chord a written form, which is what a chord of its own must have before it can be named by one or pinned. Its own planned pin control on the strip's first entry is dropped by the third request, which has the user's answer that a chord is pinned by pressing its written-out text; nothing of mine turns on which of those two ways wins.
- **`pin-the-playing-chord-from-the-plot`** is third, and it is the one that changes my work. It replaces the three hand-written strip entries in the plot component with one entry component fed by an entry list worked out beside the plot's lanes — so my play control moves into that component unchanged, and my `CentsPlot.test.tsx` becomes theirs to point at the entry list. It also replaces my marker with the written form of what is sounding, in my own hook, which fixes the fault named above. **What each of us does about the other:** I build the control and the honest name on today's code and leave a chord of its own listed nowhere and drawn nowhere, as it is today; they take the entry over, give a chord of its own an entry behind a dashed key, and keep it off the plot until it is pinned. Neither of us has to wait on the other's wording: their rewrites of my two criteria are written out in their file and I have matched my wording to them.
- **`chord-display-decimal-places`** rewrites the label inside that entry. Different lines, no clash.
- **`glide-between-back-to-back-chords`** decides what happens when one chord replaces another that is already sounding, which is what the new control does whenever a pinned chord is playing. Nothing here to build; their criteria should read as any play control rather than naming the ones that exist today.
- **`empty-input-is-a-rest`** (building) covers a field holding no chord. The strip's first entry is already absent then, and the new control goes with it, so nothing of theirs is contradicted. Their point that a tab still sounds a pin it last sounded is untouched: this request never writes what a tab sounds on arrival.
- **`chord-master-volume-slider`** (merged): the new control sounds through the tab's own volume, sharing the one play path.
