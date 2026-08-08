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
3. **Your chord sounding, then edited, with Follow the chord field while playing off.** `0, 400, 700` is sounding. You retype `0, 386, 702` and press Enter. The same three oscillators go on sounding the same pitches, untouched. What is sounding stops being called your chord and becomes **a chord of its own**, belonging to no field and no pin: the field's control is grey, no row of the plot is drawn heavier, and the new strip control shows a play. One press of it sounds 261.625565, 327.098107, 392.581586 — the chord the field now holds.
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

That separation is not a dodge but a hard limit: a chord of its own **cannot** be written into the arrival slot today, because a typed chord of cent values has no written form — a representation is only a ratio chord, a chord on a scale, or the pointer `your chord`. Writing an arbitrary typed chord out in full is exactly what `any-chord-expression-is-a-representation` delivers. Once it lands, a chord of its own could be written out, given its own entry in the strip with its own play control, and remembered as what the tab sounds; that is theirs to do, and this request leaves the room for it.

**What shows a stop while a chord of its own is sounding:** the field's control, grey, as it does today for a sounding pinned chord. Nothing else — the new strip control shows a play, each pinned chord's control shows a play, and no row of the plot is drawn heavier, since what is sounding is not drawn.

**Decided without asking:** the sound goes back to being called your chord when the field comes back to the pitches that are sounding, as in example 4. The slot is decided by whether the field holds that chord, moment to moment, not by a one-time event. Taken this way no behaviour is lost: the grey state and the heavy row are today defined by exactly that comparison, and a one-way move would leave the control grey for good after an undo.

**Also decided without asking:** the first entry gains a play control only, no put-in-field control and no ×. Moving to another tab whose field holds a different chord makes the sound a chord of its own, and moving back calls it your chord again — which is what the field control already does today. A field holding no chord that reads leaves the sound as it was, called what it was called. And one criterion is already untrue on master and is corrected here: `Every chord in the strip above the plot carries the same control`, said of the put-in-field control, has never held for the first entry.

## The plan

Base commit: `d45295b` (master's head).

### What the app does once this lands

The strip above the frequency comparison plot carries a play control on its first entry, the chord in the field, named after the notes it will sound. Pressing it plays that chord straight away whatever else is sounding, stops a run through the tabs, and becomes what the tab sounds on arrival — the same as every other entry in the strip. It shows a stop only while the sound really is the chord the field holds.

Underneath, what is sounding is called your chord exactly while the chord field in front of the reader holds it, and a chord of its own once it does not, with no sound started, stopped or retuned as it changes hands. The field's control goes on being the transport, grey for a sound that is not the field's chord, and the plot draws the sounding row heavier only when that row is what is sounding.

### Files that change

- **`src/lib/chordRepresentation.ts`** — a second name beside `YOUR_CHORD`: the chord now sounding when neither the chord field nor any pin holds it. Never written into a project, so it reads as text naming no chord this app writes, as any other unwritable text does.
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

Rewritten — the heavy row:

> - The row of the chord making sound is drawn heavier than the rest, and no row is heavier while a chord of its own is sounding, what is sounding then not being drawn. **[browser]**

Rewritten — the put-in-field control, which never held for the first entry:

> - Every pinned chord in the strip above the plot carries the same control, as does the chord the tab sounds. The strip's first entry is the chord field itself, so it carries none. **[browser]**

Added, on the new control:

> - The strip's first entry is the chord in the field, and carries a play control at its left, named after the notes it will sound. The entry and its control appear together whenever the field holds a chord that reads. **[test]** **[browser]**
> - That control plays the field's chord straight away whatever else is sounding, as every other entry in the strip does, so a pinned chord and your own chord are flipped between in one press each way. **[test]** **[browser]**
> - It shows a stop only while what is sounding is the chord the field holds, and pressing it then silences the sound. **[test]** **[browser]**
> - Pressing it is reaching for the output by hand: it stops a run through the tabs, and the tab remembers your chord as what it sounds on arrival. **[test]** **[browser]**

Added, on which chord the sound is:

> - The sound is called your chord exactly while the chord field in front of the reader holds what is sounding. Once that field holds a different chord — edited, its base note moved, a change taken back, or another tab come to — what is sounding is a chord of its own, belonging to no field and no pin. **[test]** **[browser]**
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

- **`any-chord-expression-is-a-representation`** adds a pin control to this same strip entry, a few lines from mine. Settled with its planner and accepted: **this lands first**, touching no store field, no format step and no parser; theirs adds the pin beside the play control. It is also the request that could later write a chord of its own out in full and give it an entry of its own — this request deliberately leaves that room and takes none of it.
- **`chord-display-decimal-places`** rewrites the label inside that entry. Different lines, no clash.
- **`glide-between-back-to-back-chords`** decides what happens when one chord replaces another that is already sounding, which is what the new control does whenever a pinned chord is playing. Nothing here to build; their criteria should read as any play control rather than naming the ones that exist today.
- **`empty-input-is-a-rest`** (building) covers a field holding no chord. The strip's first entry is already absent then, and the new control goes with it, so nothing of theirs is contradicted. Their point that a tab still sounds a pin it last sounded is untouched: this request never writes what a tab sounds on arrival.
- **`chord-master-volume-slider`** (merged): the new control sounds through the tab's own volume, sharing the one play path.
