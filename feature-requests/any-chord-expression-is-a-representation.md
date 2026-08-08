# A pinned chord should be any parseable chord expression

Area: Global

- A chord representation today is one of three things: a ratio chord (`4:5:6@262.21718Hz`), a chord on a scale (`19@261.625565Hz(0 6 11)`), or the literal `your chord`, which points at the chord field rather than writing anything down.
- So a chord you type that is neither a ratio nor a scale — `5/4`, `C4, 400`, `1/1 5/4 3/2` — has no written form, and cannot be pinned, keyed, or compared as a chord standing on its own pitch.
- Any parseable chord expression should be a representation, written against a fixed pitch.
- **The syntax is `(<relativeNoteExpr>)@<fixedNoteExpr>`, and `(<relativeNoteExpr>)@(<fixedNoteExpr>)` where the pitch itself needs brackets.** So `0, 400, 700` against C4 is `(0 400 700)@C4`. Terms first, pitch after — the same shape a ratio chord already reads, `4:5:6@C4`, rather than a second convention.
- The existing group form `<divisions>@<pitch>(<terms>)` says the same thing the other way round — the parser already treats a plain list of cent values as `1200@<reference>(…)`, and the scale chord representation `19@261.625565Hz(0 6 11)` is that form with a fixed pitch. It is cumbersome to read and poor on screen, which is why the terms-first form is wanted instead.
- The divisions lead the brackets: `19(0 6 11)@G3`. The old form is migrated to this, not kept beside it — `19@G3(0 6 11)` stops being accepted, and stored representations are rewritten.
- Nothing parses as brackets-then-`@` today — the group pattern requires the text to end with `)` — so the syntax is free to take.
- The pitch anchors the relative terms only; an absolute term such as `G3` stays where it is, so a mixed chord writes faithfully.
- What is missing is the writer: nothing turns a typed chord into that form, so it falls back to the `your chord` pointer. `your chord` should stop being a special case once every chord can be written down.
- The pitch a representation is written against must be a fixed note expression, so the written form reads back to the same frequencies with nothing about the tab consulted.

---

## The reading that was agreed

Every chord that reads in the chord field gains a written form of its own — a chord representation anchored to a pitch that stands on its own — so any typed chord can be pinned, stored, keyed and compared exactly as a ratio chord already can. And the bracketed group form is turned around: terms first, pitch after, divisions leading the brackets. `19@G3(0 6 11)` becomes `19(0 6 11)@G3`, the old spelling stops being accepted, and everything saved in it is rewritten.

**This is one piece of work, not two.** The writer has to write in some form, and the form it would write in is the one being turned around; building it on the old shape and migrating twice would be wasted work. Both halves rewrite the same pattern in the chord parser and the same reader in the chord-representation library, and both need one saved-format step — the turnaround rewrites what is stored, and the writer gives a pinned chord and the chord a tab sounds a shape no earlier release could read.

### The claims in the request, checked against the code on master

- A representation today really is only those three things: the reader matches a ratio chord or a chord on a scale and calls everything else text naming no chord, which stands for no notes at all.
- Nothing parses as brackets-then-`@` today. The group pattern requires a term to end with `)`, and once that fails nothing in the pitch reading can match a leading bracket. `(0 400 700)@C4`, `19(0 6 11)@G3` and `3(5)@(12(4))` all give *"is not a step, a note, a frequency, or a ratio"*. The syntax is free to take.
- The pitch anchoring only the relative terms is already how a group's pitch works, so a mixed chord does write faithfully.
- One thing the request does not say, found while reading: **there is no way at all to pin the chord in the field today.** The strip's entry for it carries no controls, and only a results row or an already-pinned chord can be pinned. So the headline needs a control that does not exist yet — see question 2.

## Worked examples

Base note C4 = 261.625565 Hz unless another is named.

1. **`0, 400, 700` in the field.** Written form `(0 400 700)@C4`, sounding 261.625565 / 329.627557 / 391.995436 Hz. Pin it, retune the field, retype the base note: it stays where it was. Written against a base note of `261.625565Hz` instead, the same typed chord comes out `(0 400 700)@261.625565Hz`.
2. **`C4, 400` against a base note of G3.** Written form `(C4 400)@G3` — 246.941651 and 261.625565 Hz. C4 stays C4; only the 400 hangs off the anchor. Move the base note to A4 and the pin does not move at all.
3. **The turnaround.** `19@G3(0 6 11)` becomes `19(0 6 11)@G3`, the same chord: 0, 378.947368 and 694.736842 cents above G3 — 195.997718 / 243.956907 / 292.773348 Hz. Typing the old spelling is turned down and named back with the new one.
4. **A typed ratio chord against its own results row.** `4:5:6` against C4 is written `4:5:6@C4` — 261.625565 / 327.031956 / 392.438347 Hz. The exact results row for it is written `4:5:6@261.625565Hz`, because the search computed that fundamental as a frequency. Two representations, kept as they are — and one chord for matching, since they name the same three pitches, so the row reads as pinned and the chord card's pin control shows a minus.
5. **A chord that already stands on its own.** `C4 E4 G4` is written `C4 E4 G4`, with no anchor added, because it needs none.
6. **Two spellings of one sound.** Pin `4:5:6`, then type `1/1 5/4 3/2`. The two are **two representations** — each kept as written, each naming its notes its own way — and **one chord for matching**, since they name the same three pitches. So the card's pin control shows a minus, the plot holds one row, and the strip goes on reading `4:5:6`, which is what was pinned. Nothing is drawn twice, because there would be nothing to see: the two rows would fall on top of each other.
7. **A single relative note anchored, unbracketed.** `5/4@440Hz` reads as a just third above 440 Hz, 550 Hz. This form does not read today. It is the shape `fix-note-naming` will write note names in, and this request carries the widening that makes it read.

## What all this comes to once every typed chord is written down

A written form and a match are two different things, and both are needed.

- **The written form is kept exactly.** What is stored is never converted, so a pin holds the base note the reader wrote, reads back to the same frequencies with nothing consulted, and is what its note names and its anchor name are derived from.
- **Matching compares pitches.** Two written forms naming the same pitches are one chord for pinning, for a row reading as pinned, for the chord the tab sounds, and for every other place the app asks whether two chords are drawn or heard alike. The one exception is a tab's chord history, which matches on what was written — see question 8.
- **A chord at other pitches is another chord.** Pin `0 400 700` against C4, then move the base note to G3: the field's chord now writes as `(0 400 700)@G3` and names other pitches, so the old pin reads as unpinned and pinning again puts a second chord on the plot. That is what the app already does when a results row refits at another pitch.

## Questions and answers

**1. How far does `your chord` go?** Answered: it stops being a chord representation but stays a slot state. Pins, keying, storage and comparison never meet it again; the chord a tab sounds keeps a plain marker meaning "the chord field itself", because pointing at a field is genuinely not a chord. Nothing a reader can see changes, so `empty-input-is-a-rest` and the `pinned-chords-stay` criteria about a tab replaying whatever its field now holds are undisturbed.

**2. How is the chord in the field pinned?** Answered, in the user's words: *"pin control in strip and also in the chord card, and the button should be disabled if there is already an equal matching chord."*

**Since answered again, and the strip half is withdrawn.** The user settled that in the strip, **pressing what a chord is written as** is what pins it, in every entry alike rather than by a control. `pin-the-playing-chord-from-the-plot` owns the strip and works its whole entry list out in one place; **this request owns the chord card alone.** So the strip control is dropped from this plan, and the card keeps its control, since the card has no written-out chord to press — it has an editable field, which must not pin when it is pressed.

**9. What does the card's control read once the strip's is gone?** Accepted from `pin-the-playing-chord-from-the-plot`: it shows a **minus** while a pin names the field chord's pitches, rather than merely going unavailable. Their reasoning is right, and I checked it against the code: unpinning a pinned chord that the tab sounds leaves it drawn behind a dashed key on its own row, under a label promising to take it off the plot — so the minus is the honest name for what the × already does, not a new idea. Their rule is that an unpin control says what a press would **leave behind**, and the field's chord is always drawn, so the card is a leave-behind case.

**3. What does the writer write?** Answered: faithfully and anchored. Keep the terms as they were settled; leave a chord alone when it already names its pitches on its own; fill the anchor when a chord takes one and has none; otherwise wrap the terms in brackets and anchor them. Ratios stay ratios and note names stay names, so `fuzzy-ratio-syntax`'s offsets survive with no work.

**4. Is the anchor always written as hertz?** First answered yes; **that answer was wrong and has been withdrawn.** It came from the merged `pinned-chords-stay` code, which stores `4:5:6@262.21718Hz`, not from the user. The user's rule:

> *"the anchor is not written in hertz, I may have made a mistake there? Once again, we never do frequency comparisons, we always compare against the representation. We always store fixedNoteExpr representation, and never convert to hz until we are playing the note or for some other display concern."*

So **an anchor keeps the written form it was given, and nothing converts it.** A chord typed against a base note of `C4` is written `(0 400 700)@C4`, not `(0 400 700)@261.625565Hz`. Hertz appears when a note is played or drawn, and where a pitch was worked out as a frequency and has no other written form — a ratio chord found by the search stands on a fundamental the search computed, so it is still written `4:5:6@262.21718Hz`. This correction is folded into this request rather than made separately, since the writer and the saved-format step are already being changed here.

The user's earlier remark still stands and is separate: *"This is possibly a display name concern — if the @base-note is already equal to the reference pitch, then we drop the suffix."* **The representation always carries its anchor; the display text may drop an anchor that is already the reference pitch.** The dropping belongs to `chord-display-decimal-places`.

**7. Is a chord's identity its written form, or the pitches it lands on?** Answered: **both, for two different jobs, and they are not in competition.** The user's words:

> *"we want to make sure that the most fundamental representation of a chord is the uncollapsed syntax. However, two representations can be considered the same for matching/deduplication purposes with a different idea — that is that their pitches are the same. The representation however needs to keep its fidelity as this is how the user is conceiving how this chord came to be, and from it needs to be derived note and anchor names."*

So: the written form is kept faithfully and is never normalised, collapsed or converted — it is what the reader wrote, how they conceive the chord, and what note names and anchor names are derived from. **Matching and deduplication compare pitches.**

**8. Does the chord history match by pitches too?** Answered: no. Put the consequence of matching by pitch to the user — that `4:5:6` and `1/1 5/4 3/2` would become one entry — and they replied *"Eeek. Alright — for this one place, in chord history, comparing by representation rather than pitch makes sense."* Told that comparing representations means the base note is compared as text too, reversing their earlier answer that a chord entered against `C4` and against `261.625565Hz` is one entry, they chose **representation throughout**.

**The line to apply at any new place two chords are compared:** the chord history is a record of what the reader wrote, so its identity is what they wrote; everything else is about what is drawn and heard, so its identity is what it sounds. Anyone adding a comparison can settle which rule they need by asking which of those two their site is.

**5. How far does the migration reach?** Answered: all four places the old group form can be stored — a tab's pinned chords, the chord it sounds, its chord field text, and every chord history entry — rewritten wherever the old form sits, nested at any depth. A saved project that opens with a broken chord field is the worst outcome available.

**6. What does a general chord read as on screen?** Answered: by its own written terms — `0 400 700` — with the scale named beside it where the divisions are not the usual 1200, and each note named by the pitch it lands on. This is a display-text question rather than a representation one, and `fix-note-naming` is being planned against it: a note's representation is relative by default and anchored where there is no base note to count from, so the notes of `4:5:6@440Hz` are `440Hz`, `5/4@440Hz`, `6/4@440Hz`. This plan does not decide naming; it leaves each note of a general chord standing at the pitch it lands on, which is what `fix-note-naming` replaces.

**A clarification that arrived after the answers, in the user's words:** *"we are able to have `<relativeNoteExpr>@<relativeNoteExpr>` — it's just that the resulting expression is itself a relativeNoteExpr."*

So the syntax never restricts what may follow an `@`. Any note expression may anchor any other, and **standing on its own propagates**: an expression stands on its own exactly when its chain of anchors ends in something absolute. `5/4@440Hz` stands on its own; `5/4@(12(4))` is a perfectly good expression and does not, because `(12(4))` counts from the base note.

Two things follow, and both are already how this plan is written:

- **The parser refuses no anchor.** It reads whatever it is given, and whether the result stands on its own is worked out afterwards from what it means, never checked at the `@`. This is the same thing `note-base-syntax` asked for — split at the top-level `@` and hand the pitch to the ordinary pitch reading, rather than writing a pattern that says what an anchor may hold.
- **The rule for a representation is unchanged, and its test is compositional.** A chord representation must stand on its own, so its chain of anchors must end in something absolute. `(0 400 700)@261.625565Hz` qualifies; `(0 400 700)@(12(4))` does not, and stored text of that shape stands for no chord. The two-trial reading below decides it by meaning and gets this right at any depth for free. **A builder must not write a shape check here** — no pattern over the text can tell `@(12(4)@C4)` from `@(12(4))`.

## Matching: every place two chords are compared, and what the rule does to it

The written form is kept faithfully; matching compares pitches — except in the chord history, which is a record of what the reader wrote and so matches on what they wrote. Here is every place the app decides that two chords, or two notes, are the same.

| Where | What it decides |
| --- | --- |
| A results row reading as pinned | whether the row shows a pin colour and key |
| Pinning and unpinning | an equal pin is taken **off**; otherwise a free colour is filled |
| The chord a tab sounds already being on the plot | whether an extra row is drawn beneath the pins |
| The strip marking which entry the tab sounds | which entry is drawn as selected |
| A play control showing a stop | in the strip, in the results table, and the heavier lane on the plot — all three compare the representation with a plain `===` today |
| Playing a chord being a change worth recording | whether Ctrl+Z gets a step |
| The sound following the chord field | whether the chord sounding is still the same chord |
| The chord history holding each chord once | whether an entry moves to the top or a second is added — **the one site matching on what was written**, chord text and base note text alike |
| Two pinned chords reading alike in the strip | whether one of them carries its pitch after its name — **already compares by resolved pitch** |
| **New:** the chord card's pin control | whether it reads as a plus or as a minus |

### The rule, stated exactly

**Two chords match when they name the same pitches.** A chord's pitches are read once — a representation reads on its own, and a chord history entry reads its typed text against the base note it was written against — and are turned into a key: each pitch written as hertz to six decimals, the way a note is already written, joined in the order the parser gives them, which is ascending with no repeats. Two chords match when their keys are the same text.

This is exact and it is a real equivalence relation, because it is equality of one function's output. There is no tolerance anywhere in it, so "each chord once" stays true and never depends on the order things are compared in.

Three consequences follow from the parser rather than from any new decision:

- **Notes landing together are already one note.** The parser collapses two terms at one pitch and sorts what is left, and there is already a criterion saying so. So `C4 C4 E4` and `C4 E4` name the same two pitches and match, and no separate rule about doubled notes is needed.
- **Different counts of notes are different chords.** `4:5:6` and `4:5:6:8` have different keys.
- **Text naming no chord matches nothing, itself included** — the same way `sameNote` already treats text naming no single note. Two chord history entries neither of which names pitches fall back to their settled text and base note text, so an entry is still filed once.

### Whether the sharp failure is real: it is not

I raised one failure against pitch matching — pinning a chord equal to one already pinned takes the existing pin **off**, so two spellings of one sound cannot be held on the plot together. Worked through, that costs the reader nothing:

- The plot draws each chord's notes at their pitches on one absolute axis. Two representations naming the same pitches draw **the same notes in the same places**, so a second row shows nothing the first does not. There is no comparison to make.
- What does differ between the two is naming — `4:5:6` against `0 386.313714 701.955001`, and `:5` against a pitch name on a hover. That is two names for one sound, not two sounds, and reading it does not need both pinned at once.
- Nothing is taken off the plot by surprise. The chord card's control says which of the two things it does: a plus while the chord can be pinned, a minus while a pin already names its pitches, so taking that pin away is a press the reader asked for by its own name.
- A results row still toggles, and that reads correctly: a row naming the same pitches as a pin already shows as pinned, in the pin's colour, so pressing it reads as unpinning what is on the plot, which is what it does.

One honest consequence to record: the entry that goes is labelled by **its own** representation, which may be spelled differently from the row pressed — press the row `4:5:6` and the strip entry that disappears may read `1/1 5/4 3/2`. The strip shows what is stored, so which spelling is held is always visible.

### Findings that led here, kept for the record

**The app itself now writes two anchors for one pitch.** A chord written from the field stands on the base note as the reader wrote it, `4:5:6@C4`. A ratio chord found by the search stands on a fundamental the search computed, which has no written form but hertz: `4:5:6@261.625565Hz`. Type `4:5:6` against `C4` and the exact row for it sits at that same pitch. This is the ordinary case, not a hand-typed curiosity — and it was impossible before, because the old writer resolved everything to hertz.

**The chord history has already been settled the other way.** `base-note-accepts-any-note-expression` asked and was answered: a chord entered against `C4` and again against `261.625565Hz` is **one** entry, because the two base notes name one pitch.

**Note identity already resolves.** `sameNote` parses both texts and compares them written as hertz to six decimals. So today a pitch is compared by where it lands and a chord by what it says. That is the non-uniformity the user wants gone; it does not have to be created afresh.

### What matching by pitch changes, site by site

- **The field chord against its own results row.** Type `4:5:6` against `C4` and pin it: the exact row for it now reads as pinned, in the pin's colour, and the card's pin control shows a minus. The collision the anchor correction created resolves by itself.
- **`4/5` and `8/10`.** Two representations, one chord for matching. Pin `4/5@C4`, then type `8/10`: the card's pin control shows a minus. The strip goes on reading `4/5`, the plot draws one note at 0.8 times the base note, and that note is named the way `4/5@C4` names it — the held representation keeps its fidelity, and nothing about the second spelling is drawn, because it is the same sound. Ratio chords behave the same way: `4:5:6` and `8:10:12` are one chord for matching and two representations.
- **The chord history keeps matching on what was written, and nothing about it changes.** `4:5:6` and `1/1 5/4 3/2` are two entries; `4:5:6` against `C4` and `4:5:6` against `261.625565Hz` are two entries. An entry is the chord text as it was settled and the base note text as it was trimmed, and two entries are the same when both halves are the same text. That is what the reducer and the chord history menu already do — the only change is that the reducer stops borrowing the comparison that is moving to pitches, and compares the settled text itself.
- **Which text, and why not the written form.** Comparing the pair — settled chord text, trimmed base note text — is the same thing as comparing the written form, since the writer builds the written form out of exactly those two, with one exception worth having: a chord that already stands on its own, such as `4:5:6@440Hz`, has the same written form against any base note, and the reader who typed it against `C4` and again against `G3` wrote two different things and picking either one back restores a different base note. The pair keeps them apart, which is what the standing criterion about a chord written against another pitch asks for.
- **Playing a chord that sounds like the one the tab already sounds records nothing**, so Ctrl+Z gains no step and the tab keeps the representation it held. Nothing audible differs, and it agrees with the standing criterion that a page asked for what it already shows records no change.
- **`sameNote` is unchanged** — it already compares a note by the pitch it names, written as hertz to six decimals. It becomes the one-note case of the same rule rather than a second rule, which is the uniformity the user asked for.

## Decided without asking

- **Where the split at `@` happens, and what it means.** Any term may carry `@<pitch>` on its end: everything before the `@` is read as it would be read on its own, but counting from that pitch rather than from the pitch around it. That one rule gives the turnaround, keeps a ratio chord's anchor working, and makes example 7 read. Anything a term can be elsewhere it can be before an `@`.
- **This request carries the unbracketed single relative expression before an `@`** — `5/4@440Hz`, `+700@C4`, `G@C4` — because it falls out of that split at no extra cost. `note-base-syntax` owns what may stand **after** the `@`; this owns what may stand **before** it.
- **A whole number before an `@` stays a chord of whole numbers.** `1@209.300452Hz` is a one-note ratio chord and `4@C4` is C4, as the just-merged one-note-chord fix made them. The ratio-chord reading is tried before the general split, so that meaning is untouched — which is why the writer never writes a bare number before an `@` (see the writer's rule below).
- **The old spelling is named back helpfully.** `19@G3(0 6 11)` gets a message giving the terms-first spelling, rather than the general "is not a step, a note, a frequency, or a ratio". A form that changed under the reader deserves to be told what it changed to.
- **An offset after the anchor hangs on the anchor.** `(0 400)@C4+40` moves the relative terms and leaves an absolute term where it is, which is what a group's pitch has always meant. It is not the same thing as `Bend (c)`.
- **A written form that names its pitches only against a base note is no representation at all**, so nothing stored can drift when the base note moves. Whether a written form stands on its own is settled by what it means, not by its shape: it is read against two trial pitches far apart and must give the same frequencies both times.
- **What a chord history entry holds is left alone.** It goes on holding the typed text and the base note it was written against, unconverted. Only how two entries are compared changes, and that changes because the matching rule is uniform.
- **What the card's control does in each state.** It reads as a plus while the field's chord can be pinned, and pressing it puts the chord on the plot on the first free colour. It reads as a **minus** while a pin names the field chord's pitches, and pressing it takes that pin away — the colour goes back to the free ones, the other pins do not repaint, and the chord goes on being drawn, because the field still holds it. It is unavailable, saying why when hovered, while the field holds no chord that reads, while the base note does not stand on its own so the chord has no written form, and while six chords are already pinned.
- **A full plot refuses before the press**, in the card as in the strip. I had earlier decided the card would behave as a results row does, where a press with six pinned quietly does nothing; `pin-the-playing-chord-from-the-plot` settled that the strip says why instead, and one page should not answer the same question two ways.

## The plan

Base commit: `5b9f331` (master's head, with the one-note-chord fix, the placeholder fix and the chord master volume slider merged).

### What the app does once this lands

Any chord that reads in the chord field has a written form of its own, anchored to a pitch standing on its own, so it can be pinned, stored, keyed and compared like any other chord. A control in the chord card puts it on the plot: a plus while it can be pinned, a minus while a pin already names its pitches, and unavailable saying why while the chord has no written form or six chords are already pinned. Pressing the minus takes the pin away and leaves the chord drawn, the field still holding it.

A group is written terms first: `(0 400 700)@C4`, `19(0 6 11)@G3`, with the divisions leading the brackets and the pitch after the terms. More widely, any term may name the pitch it counts from after an `@` — `5/4@440Hz` is a just third above 440 Hz — and what follows the `@` anchors the relative terms only, so an absolute term such as `G3` stays where it is. The old spelling `19@G3(0 6 11)` is turned down and named back with the terms-first one, and every chord saved in the old spelling is rewritten when the project opens.

A chord is held exactly as it was written, and that written form is what its notes and its pitch are named from. Wherever a chord is drawn, pinned or sounded, two chords are matched by the pitches they name rather than by how they are written — so a chord pinned from the field and the same chord in the results table are one chord however differently the two are spelled, and the chord card's pin control shows a minus while a chord naming those pitches is already on the plot. A tab's chord history is the exception, and for a reason that can be applied anywhere: it is a record of what the reader wrote, so two entries are the same entry only when the chord and the base note are written the same.

`your chord` is no longer a chord. It stays as the marker the chord a tab sounds carries when the chord field itself is what sounded, so a tab still plays whatever its field now holds on arrival, and an empty field still falls silent for a tab that sounded its own typed chord.

### The writer's rule, in full

Given the chord field's text and **the base note as the reader wrote it**:

1. Settle the text the one way a chord is written — the tidying the chord history already does.
2. If that text already names its pitches on its own, it is the written form. (`C4 E4 G4`, `4:5:6@440Hz`.)
3. Otherwise, if it is a single term carrying no `@` of its own and is not a plain number, the written form is that term, an `@`, and the base note as written. (`4:5:6`, `19(0 6 11)`, `(0 400 700)`, `5/4`, `+700`, `G`.)
4. Otherwise the written form is the text in brackets, an `@`, and the base note as written. (`0 400 700`, `C4 400`, `400`, `4:5:6@+700`.)

So `0, 400, 700` against a base note of `C4` is written `(0 400 700)@C4`, and against a base note of `261.625565Hz` it is written `(0 400 700)@261.625565Hz`. **Nothing is converted to hertz.** A base note that does not itself stand on its own leaves the field's chord with no written form, so it cannot be pinned — the same state as a chord that does not read.

A plain number is held back from rule 3 because `400@C4` would read as a chord of one whole number sitting on C4 rather than as 400 cents above it. It is wrapped instead, as `(400)@C4`.

**Where hertz still appears, and why.** A ratio chord found by the search stands on a fundamental the search computed. That pitch has no written form but hertz, so such a chord is still written `4:5:6@262.21718Hz`. A chord fitted onto the scale stands on the tab's base note, so it takes the base note as written: `19(0 6 11)@C4`. So the app writes two anchor spellings for one pitch on the ordinary path, and matching by pitch is what makes that harmless: the two are one chord without either being rewritten.

Every form the writer produces reads back to the frequencies it was written from with nothing about the tab consulted. That is a property to assert over a spread of typed chords, not just to reason about.

### Which files change

**`src/lib/parseChordInput.ts`**

- The group pattern drops its anchor and keeps the divisions: a group is a leading number, optional, then brackets.
- A term is read in this order: a chord of whole numbers, as today, which keeps `4:5:6@C4`, `1@209.300452Hz` and `4@C4` meaning what they mean now; then a split at the first `@` outside brackets, where the pitch after it is read by the ordinary pitch reading in the surrounding context and everything before it is read as a term of its own, counting from that pitch and from no note before it; then a group; then a pitch.
- Splitting at `@` and handing the pitch to the ordinary pitch reading is what `note-base-syntax` asked for, so its bracketed anchor for a group comes free and its own work drops to a ratio chord's anchor and a hung offset. Nothing here asks whether the pitch stands on its own: a relative pitch may anchor anything, and the result is then relative in its turn.
- A term shaped as the old form — a leading number, an `@`, a pitch carrying no brackets, then brackets — is named back with its terms-first spelling.
- The file's docstrings state the new form and the `@` rule.

**`src/lib/chordRepresentation.ts`** — the heart of the change.

- The literal `your chord` and its kind leave this file. What a chord representation is made of gains a **general** kind, carrying the whole written text, the terms as written, and the divisions where a number leads the brackets.
- The chord-on-a-scale pattern turns around, and the writer for one writes `19(0 6 11)@261.625565Hz`.
- A new exported writer turns a chord field's text and its base note **as written** into a written form by the four-step rule above.
- It gains what a chord's pitches come to as a key: each pitch written as hertz to six decimals and joined, for a written form standing on its own or for a typed chord read against a base note. Nothing here normalises or rewrites a representation; the key is worked out for comparing and thrown away.
- **The tidying that settles a typed chord moves into this file**, keeping its name, because the writer needs it and sameness now needs to read a representation. Without the move the two files would import each other. `canonicalChord.ts` then reads this file and nothing here reads it back; the handful of callers of the tidying change one import line each.
- What a written form sounds at is worked out for the general kind by reading it against two trial pitches far apart: the same frequencies both times makes it a chord representation, and it stands for those frequencies; different frequencies mean it names a chord only against a base note, so it is no representation and stands for no chord.

**`src/lib/drawnChord.ts`** — a general chord drawn on its own notes: its terms as written are what it is called and what its steps read as, the scale is named where the divisions are not the usual 1200, its pitch is the anchor, and each note stands at the pitch it lands on. `fix-note-naming` replaces that last part. A chord fitted onto the scale is now written against the base note as the reader wrote it, so this file and the hook below are handed the base note's text alongside the frequency it lands on, where today they take the frequency alone.

**`src/lib/canonicalChord.ts`** — sameness is decided here still, now by pitches rather than by text: two chords are the same when the pitches they name are the same, and `sameNote` becomes the one-note case of that one rule. It reads the representation library and is read by everything that asks whether two chords sound the same. Its docstring says which sites it is for and which it is not: what is drawn and heard asks here; the chord history, being a record of what was written, does not.

**`src/store/reducer.ts`** — two chord history entries go on being the same when their settled chord text and their trimmed base note text are both the same text. It stops borrowing the comparison that is moving to pitches and compares the settled text itself, so the history keeps the meaning it has today while everything else changes around it. The chord history menu, which marks the entry the fields are showing, already compares both halves as text and needs no change.

**`src/components/CentsPlot.tsx`, `src/components/CandidateTable.tsx`** — the three places that compare a representation with a plain `===` today (the play control in the strip, the play control in the results table, and the heavier lane on the plot) ask the one comparison instead, or they will disagree with every other site.

**`src/lib/soundedChord.ts`** — asks the store's marker whether the chord field itself is what sounds, rather than asking the representation reader. `sameFrequencies` is left alone: it asks whether what is reaching the output is what a chord would sound, which is a different question and rightly carries a tolerance.

**`src/lib/noteName.ts`** — a note named as a step of a scale comes out terms-first, `12(2)@103.2Hz`, which follows from the scale writer alone.

**`src/store/rememberedState.ts`** — the marker the chord a tab sounds carries when it points at the chord field is declared here, keeping its stored text `your chord` so nothing saved has to change for it.

**`src/hooks/useChordsThatFit.ts`** — gives the page the written form of the chord in the field, or nothing while it does not read, and the pin slot holding a chord equal to it.

**`src/components/ChordInput.tsx`** — the chord card's pin control, in its three states.

**`src/App.tsx`, `src/components/CentsPlot.tsx`** — the marker imported from the store rather than from the representation library, and the written form of the field's chord handed down. `src/hooks/useSoundFollowsTheField.ts` and `src/hooks/useSoundTabInFront.ts` follow the same import move. Nothing is added to the strip here: `pin-the-playing-chord-from-the-plot` replaces the strip's three hand-written arrangements with one entry list and one entry component, so this request leaves that code as it finds it beyond the import move and the one comparison.

**`src/styles/chord-field.css`** — the card's pin control, drawn as the controls beside the chord field are drawn, its minus in the page's own ink rather than the colour that warns, and unavailable in the way the page already draws an unavailable control.

**`src/store/projectFile.ts`** — the saved format steps by one (14 against master today, the chord master volume slider having taken it to 13; key it at whatever it reads when this is built, since several planned requests each step it). One migration rewrites the old group spelling into the terms-first one wherever it sits, at any depth, in each tab's pinned chords, the chord it sounds, its chord field text, and every chord history entry. The rewrite works on the text structurally — find a run of brackets, look at what stands before it, move the pitch behind — so a group inside a group is carried too.

**No anchor is rewritten.** Every chord saved so far is anchored in hertz, and it stays that way: a stored `4:5:6@261.625565Hz` names the same pitches as a newly written `4:5:6@C4`, so the two match without either being touched. The step turns the group spelling around and does nothing else.

### Criteria in `ACCEPTANCE.md`

**Rewritten.** The terms paragraph, line 5, where it defines a chord representation:

> a **chord representation** is a chord written out in full, anchored to a pitch that stands on its own, as `4:5:6@262.21718Hz`, `19(0 6 11)@C4`, or `(0 400 700)@C4`, kept exactly as it was written and never converted, which is how a chord is stored and what its notes and its pitch are named from, while two chords are matched by the pitches they name rather than by how they are written; a **chord display text** is that same chord as it is drawn on screen, to the decimals set

Under **A chord is read as any mixture of cents, names, frequencies, and whole numbers**:

> - A bracketed group reads its terms on a scale and from a pitch of its own, the terms first and the pitch after: `19(0, 4, 9)@G3` counts steps of nineteen to the octave from G3. **[test]** **[browser]**
> - A plain list of cent values is that same thing with nothing changed, so `1200(100, 150)@C4` and `100, 150` agree when the reference pitch is C4. **[test]**

**Added**, beside them:

> - Any term may name the pitch it counts from after an `@`, so `5/4@440Hz` is a just third above 440 Hz and `(0 400 700)@C4` is a chord counted from C4. Whatever stands before the `@` is read as it would be read on its own. **[test]**
> - The pitch after an `@` anchors the relative terms only, so an absolute term such as `G3` stays where it is and a mixed chord keeps its shape. **[test]**
> - The divisions lead the brackets, and the pitch follows them: `19(0 6 11)@G3`. **[test]**
> - The pitch after an `@` may itself be counted from something, so `5/4@(12(4))` reads and is a chord counted from the base note in its turn. **[test]**
> - The spelling that put the pitch before the terms, `19@G3(0 6 11)`, is turned down and named back with the terms-first spelling. **[test]** **[browser]**

**Added**, as a section of its own, **Any chord that reads is a chord written out in full**:

> - Any chord that reads in the chord field has a written form of its own, anchored to a pitch standing on its own, so it can be pinned, stored, and compared like any other chord. **[test]**
> - A written form keeps the terms as they were typed and settled: a chord of whole numbers stays whole numbers, a note name stays a name, a ratio stays a ratio. **[test]**
> - A chord already naming its pitches on its own is its own written form, so a typed `4:5:6@440Hz` is kept exactly as it was typed. **[test]**
> - The pitch a chord is anchored to keeps the written form it was given, so a chord typed against a base note of `C4` is anchored to `C4` and nothing is converted to hertz. **[test]**
> - A ratio chord found by the search is anchored to the fundamental the search worked out, in hertz, that pitch having no other written form. **[test]**
> - A chord written against a base note that does not stand on its own has no written form and cannot be pinned. **[test]**
> - Text naming a chord only against a base note is no chord written out in full and stands for no chord, so nothing stored moves when the base note moves. **[test]**
> - A chord stands on its own exactly when its chain of anchors ends in something absolute, however deep that chain runs: `(0 400 700)@(12(4)@C4)` is a chord written out in full and `(0 400 700)@(12(4))` is not. **[test]**
> - A written form sounds at the frequencies it was written from, whatever the tab's fields hold afterwards. **[test]**
> - A control in the chord card puts the chord in the field on the plot, on the first free colour. **[test]** **[browser]**
> - That control shows a minus while a pinned chord already names the field chord's pitches, and pressing it takes that pin away and leaves the chord drawn, the field still holding it. **[test]** **[browser]**
> - It is unavailable, saying why, while the field holds no chord that reads, while the chord has no written form, and while six chords are already pinned. **[test]** **[browser]**

**The section Two chords are the same chord when they are written the same is renamed and rewritten** as **Two chords are the same chord when they name the same pitches**. Its first criterion,

> - Two chords are the same chord when they are written the same, once written the one way a chord is written. A row of the chords that fit reads as pinned when what it is written as matches a pinned chord. **[test]**

becomes

> - Two chords are the same chord when the pitches they name are the same, each pitch read as hertz to six decimals, so how a chord was written decides nothing about whether it matches another. A row of the chords that fit reads as pinned when a pinned chord names its pitches. This is what is asked wherever a chord is drawn, pinned, or sounded; a tab's chord history asks its own question, being a record of what was written. **[test]**
> - How a chord is written is kept exactly as it was written, and is what its notes and its pitch are named from. Two chords may match and still read differently, as `4:5:6` and `1/1 5/4 3/2` do. **[test]** **[browser]**
> - A chord is matched whatever way it is written, so `4/5` and `8/10` are one chord, `4:5:6` and `8:10:12` are one chord, and a chord typed against `C4` and the same chord typed against `261.625565Hz` are one chord. **[test]**
> - Two terms landing on one pitch are already one note, so a chord naming a pitch twice matches the same chord naming it once. **[test]**
> - Chords naming different counts of notes are different chords. **[test]**

Its second criterion, about a row that fits at another pitch reading as unpinned, stands as written — other pitches are another chord.

Under **Each tab keeps a chord history**, whose criteria keep the meaning they have today, one is added to say which rule the history takes now that the two differ:

> - The chord history is a record of what was written, so two entries are the same entry when the chord and the base note are written the same. Chords that sound alike but were written differently are entries of their own, so `4:5:6` and `1/1 5/4 3/2` are two entries, and `4:5:6` against `C4` and against `261.625565Hz` are two entries. **[test]** **[browser]**

Under **Naming one note of a chord**, rewritten:

> - A note of a chord played on a scale is named as the pitch it sounds at, and as the step it stands on, as `12(2)@103.2Hz`, when no pitch name reaches it. **[test]**

Under **Everything on the page comes back on the next visit**:

> - A project written before the terms-first spelling opens with every chord in it rewritten to it: the chords pinned, the chord each tab sounds, each tab's chord field, and every chord history entry. **[test]**

### Tests

Following `CONTRIBUTING.md`, each beside the code it covers.

- **`src/lib/parseChordInput.test.ts`** — every worked example above reads to the frequencies given; `19(0 6 11)@G3` and `19@G3(0 6 11)` no longer agree, the second being turned down with the terms-first spelling in the message; the divisions lead the brackets; a group inside a group, each carrying its own anchor; a term after a group still measured from the group's last note; `5/4@440Hz`, `+700@C4` and `G@C4`; `4:5:6@C4`, `1@209.300452Hz` and `4@C4` unchanged by the split; `(0 400)@C4+40` hanging the offset on the anchor; `()@C4` turned down as holding no notes; an anchor naming more than one note turned down; a relative anchor read rather than refused, `5/4@(12(4))` moving with the base note while `5/4@(12(4)@C4)` does not.
- **`src/lib/chordRepresentation.test.ts`** — each of the writer's four rules on a worked example; the written form of a typed chord reading back to the frequencies it was written from, over a spread of typed chords and against a base note it was not written against; a written form naming its pitches only against a base note standing for no chord; a chain of anchors ending in something absolute standing for a chord at any depth, and the same chain ending in a relative pitch standing for none; the scale writer producing the terms-first spelling.
- **`src/lib/canonicalChord.test.ts`** — `4:5:6@C4`, `4:5:6@261.625565Hz` and `(1/1 5/4 3/2)@C4` all matching each other while keeping their own text; `4/5` matching `8/10`; a chord naming a pitch twice matching the same chord naming it once; chords of different note counts and chords at other pitches not matching; text naming no chord matching nothing, itself included; and the comparison being reflexive, symmetric and transitive over a set of chords written several ways.
- **`src/lib/drawnChord.test.ts`** — a general chord drawn on its own notes, called by its terms, naming its scale where the divisions are not 1200 and naming none where they are.
- **`src/lib/soundedChord.test.ts`** — the marker for the chord field still sounding what the field holds, and nothing when it holds no chord that reads.
- **`src/hooks/useChordsThatFit.test.tsx`** — the field's written form offered while the chord reads and withheld while it does not; the pin slot found for a chord naming its pitches.
- **`src/components/ChordInput.test.tsx`** — the card's pin control in each state: a plus that pins, a minus while a pin names the field chord's pitches whose press takes that pin away, and unavailable with its reason for each of a chord that does not read, a base note that does not stand on its own, and six chords already pinned.
- **`src/store/projectFile.test.ts`** — the new version joins the walk-forward test; a project of the version before it, holding the old spelling in all four places and nested inside a larger chord, reads back with every one rewritten and sounding the same frequencies.
- **`src/store/reducer.test.ts`** — pinning the field's written form, and pinning a chord naming the same pitches finding the pin already there; the chord history filing `4:5:6` and then `1/1 5/4 3/2` as **two** entries, and `4:5:6` against `C4` and against `261.625565Hz` as **two** entries, while the same chord typed with commas and then with spaces stays one entry.

### Criteria needing the running app, and how to drive them

With `pnpm dev`:

- **The card's pin control.** Base note `C4`, chord field `0, 400, 700`, Enter. Press the plus in the chord card: the chord takes the first free colour and a coloured row appears on the plot, and the strip's first entry becomes that pin's own rather than a second entry appearing — count the entries. The control now shows a minus. Press it: the pin goes, the colour returns to the free ones, and the chord goes on being drawn as the field's chord.
- **The old spelling named back.** Type `19@G3(0 6 11)`: the message gives `19(0 6 11)@G3`. Type that: three notes are drawn at 195.997718, 243.956907 and 292.773348 Hz and the search runs from them.
- **A project carried forward.** Save a project on the released build with a pinned scale chord and a chord field holding `19@G3(0 6 11)`, open it on this build, and confirm the field reads and the pin sounds the same frequencies.
- **The field chord against its own results row.** Base note `C4`, chord field `4:5:6`, Enter. Pin from the chord card: the exact row for `4:5:6` reads as pinned and carries the pin's colour, although the pin is written `4:5:6@C4` and the row `4:5:6@261.625565Hz`.
- **Two spellings, one chord.** With `4:5:6` pinned, type `1/1 5/4 3/2` and Enter: the card's control shows a minus rather than a plus, the plot holds one row, and the strip goes on reading `4:5:6`.

### Which other documents move

- **`README.md`** — the paragraph on bracketed groups is rewritten terms-first, with `19(0, 4, 9, +13, G3, +-30hz, 20)@G3` as its example and the two things a group changes said the same way; the sentence about a plain list of cent values becomes `1200(100, 150)@C4`. A sentence is added saying any term may name the pitch it counts from after an `@`. The paragraph on pinned chords gains the chord card's control, which puts the chord in the field on the plot and shows a minus while a pin already names its pitches, and says a chord is held as it was written while two chords naming the same pitches are one chord. The chord history paragraph keeps its meaning and gains a sentence saying the history is a record of what was written, so two chords that sound alike but were written differently are entries of their own.
- **`FORMAT.md`** — the new version joins the walk-forward paragraph and the six steps are followed; the description of a tab's pinned chords gains the general shape and the terms-first scale shape; the description of the chord a tab sounds says `your chord` is a marker pointing at the chord field rather than a chord written out.
- **`ARCHITECTURE.md`** — the notes on the two vocabulary files are rewritten. `chordRepresentation.ts` is where any chord is written out in full and read back, and where the one way a chord's text is settled now lives, rather than where two fixed shapes are told apart. `canonicalChord.ts` is where sameness is decided, now by the pitches two chords name rather than by their text, and it reads the representation library.
- **`ACCEPTANCE.md`** — as above.

### Where this meets the other live requests

- **`pin-the-playing-chord-from-the-plot`** — lands after this one, and the ownership is settled: **the strip is theirs, the chord card is mine.** My planned pin control on the strip's first entry is dropped, the user having settled that pressing what a chord is written as is what pins in the strip. Their correction to my worked example is taken: pinning the field's chord adds no second strip entry, the first entry becoming the pin's own. Their recommendation is accepted — the card's control shows a minus while a pin names the field chord's pitches, so the two places say the same thing, and the criteria above are written that way. Their finding behind it holds against the code today: unpinning a chord the tab sounds leaves it drawn behind a dashed key on its own row, under a label promising to take it off the plot, so the minus is the honest name for what the × already does. They rewrite my two criteria on pinning the field's chord to add the strip's half.
- **`note-base-syntax`** — settled both ways. This request owns the turnaround and lands first; that one lands on top. Its instruction is followed exactly — the split happens at the top-level `@` and the pitch goes to the ordinary pitch reading — so its bracketed anchor for a group comes free and its own work is a ratio chord's anchor and a hung offset. Its transcription of its own example is right: `3@(12(4))(5)` becomes `3(5)@(12(4))`.
- **`fuzzy-ratio-syntax`** — the order does not matter, and the cost it named will not arise. Its worry was that this writer would flatten a ratio chord to cent values; under the writer's rule nothing is flattened, so `11+10:16:24+30` keeps its offsets whichever request lands first. Whoever is second rebases on the same two files.
- **`base-note-accepts-any-note-expression`** — question 8 reverses one of its answers, and **removes work rather than adding it**. It planned a new comparison of two chord history entries' base notes by the pitch they name, so that a chord entered against `C4` and against `261.625565Hz` filed one entry. Under question 8 they are two entries, and base notes in the chord history are compared as text — which is what the code already does. So that comparison has no site left: its only two callers were the chord history in the reducer and the chord history menu, and both compare text. It should be dropped from that plan, along with its criterion and its tests, rather than restored anywhere. Nothing else in that request is touched.
  Otherwise no conflict, and one shared idea: both settle whether an expression stands on its own by reading it against two trial pitches rather than by its shape. That request puts the reading for a single note in a new `noteExpression.ts`, this one puts the reading for a whole chord in `chordRepresentation.ts`; whichever lands second should have the two share their trial pitches.
- **`chord-display-decimal-places`** — carries the display rule the user drew here: a chord display text may drop an anchor that is already the reference pitch. **The representation never drops it.** A builder who collapses the two would make two chords at one pitch stop comparing equal and would break pinning, keying and the chord history at once.
- **`fix-note-naming`** — this carries the widening its written names need. `5/4@440Hz` and `6/4@440Hz` read once this lands, unbracketed, because any term may take an `@`. What a note is called is left entirely to that request; a general chord's notes stand at the pitches they land on until it changes them.
- **`empty-input-is-a-rest`** and **`pinned-chords-stay`** — untouched, because `your chord` keeps pointing at the chord field. That was question 1's answer and the reason it was asked.
- **`fraction-syntax`** — merged as `2708c40`, and its fix is the reason a whole number before an `@` is read as a chord of whole numbers before the general split is tried. This plan is written against it.
- **`chord-offset-slider`** — untouched. `Bend (c)` moves every note after its pitch is worked out and never rewrites the chord text, so it never meets the written form.
