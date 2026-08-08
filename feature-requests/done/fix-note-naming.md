# Fix note naming

Area: Global

- Background: All Chords are stored using their formatted representation, not simply a list of frequencies. The chord's representation is then transformed into the list of frequencies, reference note, and individual note names.
- Reference note = first note mentioned.
- Note names are derived as they should already be for chords that come from the frequency comparison page.

Note names should be derived from the representation. For example:

(G3 G D E)
- 1. Resolve a canonical note name if possible -> Gdb3 or A1 or 12@103.2hz(2).
- 2. Apply any further offsets in cents -> "Gdb3+123.12"
- 3. If a ratio, notate like "5/4", where 4 is the first note of the ratio.
- If the note's frequency is identical to the base frequency, use the base frequency instead.

All note names must be parsable by the chord view or anywhere else that takes a noteExpr. So it must be inputtable into the base frequency input, and they must make sense on the chord pinning view.

For example:
3:4-10:5+10 4(11-1:10:@3), 12(G3 3@4(5) +6 D +5) @C4

This will yield note names:

C4, 4/3-10, 5/3+10, 4(0@3)-300, 4(10/11@3), G3, 3@(12(4))(5), 3@(12(4))(5)+600, D5, D5+500

Note how the base note modifications have been turned into cent differences, and alphabetical notes are only used if they were present in the string.
Hz values would also be converted into cent differences as well.


Currently "your chord" on the frequency comparison page shows just the closest alphabetical note name, plus an offset. but we want to be able to identify where in the chord syntax the note came from.

## The reading that was agreed

A note is named from the chord as it is written, not from the frequency it lands on. Today the reader throws the text away and hands back a sorted list of cents, and every note is named after the quarter tone nearest it with the cents it misses by. After this change the reader keeps, for each note, the term that produced it and the scale and pitch that term was read against, and writes that term out as a note of its own.

Two forms are told apart throughout, and the difference is the whole shape of this change.

- A **note representation** is the full written form. It carries every pitch the note counts from, so it names one pitch on its own with nothing about the tab consulted. It is what is stored, keyed, and compared. It is a **fixed note expression**, so it goes into the base note field and into the chord pinning section.
- A **note display name** is what is drawn. It drops an anchor that the text around it already counts from, and it reads to the decimals the settings window sets. It is a **note expression**, possibly relative, so it goes anywhere the base note is clear — the chord field among them. It is never stored and never compared.

The ten names the request lists are display names, on a tab whose base note is C4.

Six rules decide the representation:

1. **The term is written out as it stands, in the syntax it was typed in.** A note typed as a note name keeps that name, a cent value keeps its cents, a frequency keeps its hertz, a step of a group keeps its step. No note is named after the quarter tone nearest it; alphabetical names appear only where one was typed.
2. **A name written without an octave gains one** — the octave of the note it actually landed on.
3. **A note of a chord of whole numbers is its fraction of the first whole number, anchored where that chord stands**: the notes of `4:5:6@440Hz` are `440Hz`, `5/4@440Hz`, `6/4@440Hz`. The fraction is left unreduced, so `6/4` rather than `3/2`.
4. **The first whole number of such a chord is named by the pitch the chord stands on.** Where that pitch stands alone as a note it is written as it is (`440Hz`); where it is a pitch the chord counts from rather than one that stands alone it is written as zero counted on it (`0@3`), so the name says the note counts from there rather than being that term.
5. **A term read inside a group is lifted out with its context restored around it.** A term read on a scale of `d` divisions is wrapped `d(…)`; a term read from a pitch other than the one around it is anchored `…@<pitch>`, and that pitch is itself lifted the same way. This is what turns `3(5)@4` inside a twelve-division group into `3(5)@(12(4)@C4)`.
6. **Offsets fold into one offset in cents, hung on the end.** A step offset inside a group becomes the cents it spans, a hertz offset becomes the cents it spans at that pitch, and offsets following one another add up. `C4+40-15` names `C4+25`.

And one rule decides the display name: **an anchor is dropped where the text around it already counts from that same pitch.** At the top level that surrounding text is the tab's base note. So the representation `4/3@C4-10` displays as `4/3-10` on a C4 tab and as `4/3@C4-10` on any other.

A chord's notes stand **in the order its terms are written**, throughout: the names, the volume sliders, the numbering on the plot, and the deviation columns. Two terms landing on one pitch are one note, keeping the place and the name of the earlier one. The ratio search and the fit onto a scale read the notes in pitch order, so typing a chord out of order does not change which chords are found.

## Worked examples

### The request's own long example

Written in the terms-first form that `any-chord-expression-is-a-representation` settles, the chord representation is:

```
(3:4-10:5+10 4(11-1:10@3) 12(G3 3(5)@4 +6 D +5))@C4
```

| # | term | cents against C4 | note representation | note display name on a C4 tab |
|---|---|---|---|---|
| 1 | `3` of `3:4-10:5+10` | 0 | `C4` | `C4` |
| 2 | `4-10` | 488.045 | `4/3@C4-10` | `4/3-10` |
| 3 | `5+10` | 894.359 | `5/3@C4+10` | `5/3+10` |
| 4 | `11-1` inside `4(…)` | 600 | `4(0@3)@C4-300` | `4(0@3)-300` |
| 5 | `10` inside `4(…)` | 734.996 | `4(10/11@3)@C4` | `4(10/11@3)` |
| 6 | `G3` | −500 | `G3` | `G3` |
| 7 | `3(5)@4` inside `12(…)` | 2400 | `3(5)@(12(4)@C4)` | `3(5)@(12(4))` |
| 8 | `+6` | 3000 | `3(5)@(12(4)@C4)+600` | `3(5)@(12(4))+600` |
| 9 | `D` | 3800 | `D7` | `D7` |
| 10 | `+5` | 4300 | `D7+500` | `D7+500` |

Worth reading off this table:

- **Names 9 and 10 are corrected.** The request lists `D5` and `D5+500`. A name written without an octave takes the first note of that name **above the note before it**, and the note before it is name 8 at 3000 cents, which is F♯6. The first D above F♯6 is D7. `D5` would only follow if name 7 sat at or below 800 cents, but `3(5)@4` inside a twelve-division group is 4 steps of twelve (400 cents) plus 5 steps of three (2000 cents), which is 2400. Names 7 and 9 cannot both stand; names 7 and 8 are the ones the request was written around, being exactly the bracketed-pitch shape `note-base-syntax` reads, so 9 and 10 give way.
- **Name 4 shows offsets folded to cents.** One step inside `4(…)` is 300 cents, so the `-1` hung on the whole number `11` is −300 cents, and the name writes `-300`.
- **Name 6 shows the order.** `G3` is the lowest note in the chord and stands sixth, because it is the sixth term typed. Sorted by pitch the ten would run 6, 1, 2, 4, 5, 3, 7, 8, 9, 10.
- **Name 7 shows the lifting.** The `4` was read as four steps of twelve, so standing alone it has to say so: `12(4)@C4`, bracketed because it stands where a pitch stands.

### A pinned chord of whole numbers

Chord representation `4:5:6@440Hz`. Note representations `440Hz`, `5/4@440Hz`, `6/4@440Hz` — the same three whatever tab they are drawn on, which is why a pinned chord's names never move.

- On a tab whose base note is `440Hz`: display names `440Hz`, `5/4`, `6/4`.
- On a tab whose base note is `C4`: display names `440Hz`, `5/4@440Hz`, `6/4@440Hz`. Nothing is dropped, because dropping it would name other pitches.

### The chord a first visit opens with

Chord `0, 435, 702, 1137` against C4, so the representation `(0 435 702 1137)@C4`. Note representations `C4`, `435@C4`, `702@C4`, `1137@C4`; display names `C4`, `435`, `702`, `1137`. Note 1 lands on the pitch the whole chord is written against, so it is named by that pitch. The other three are named by what was typed, and are not turned into `E4+35`, `G4+2`, `A♯4-63`.

### A chord on a scale

Chord representation `19(0 6 11)@G3`, pinned on a tab whose base note is C4. Note representations `19(0)@G3`, `19(6)@G3`, `19(11)@G3`, which are also the display names, since C4 is not G3.

### Offsets of every kind

Chord `C4+40-15, 0+34.23Hz, Fb4-3.0hz` against C4. Note representations `C4+25`, `C4+212.87…`, `Fb4-15.83…` — the chained offsets added up, and each hertz offset turned into the cents it spans at its own pitch: 34.23 Hz above C4 is 212.87 cents, and 3 Hz below F♭4 is 15.83 cents. The cents are written in full rather than to the two decimals shown here; the decimals are the display name's business.

## Questions and answers

**1. Must a derived note representation be a fixed note expression?** Answered. In the author's words: *"anywhere can take a noteExpr, as long as the base note is clear. If ever there is an input where the base note does not exist (e.g. the base note input, or the chord pinning section) then a fixedNoteExpr is required."* So the request's line — that every name must be inputtable into the base note field — is replaced by that rule. It lands as the split above: the representation is fixed and goes anywhere; the display name may be relative and goes anywhere the base note is clear.

**2. Are the names `D5` and `D5+500` right?** Answered: no, the example carries an arithmetic slip. They become `D7` and `D7+500`; names 7 and 8 stand. The original text is left as written and the correction is recorded here.

**3. Does the chord's note order become the written order?** Answered: written order everywhere — the names, the volume sliders, the plot's numbering, the deviation columns, and the saved volumes. That last one is a field given a new meaning, so the saved format takes a step, keyed at build time.

**4. What is a note typed as a plain cent value called?** Answered: the cent value itself. `C4, 435, 702, 1137`. There is no fallback to a pitch name for a term with no better provenance, and the same holds for a note typed as hertz and for a step of a group. So "alphabetical names only if they were in the string" is the rule, and step 1 of the request's recipe does not mean naming after the nearest quarter tone.

**5. Does this change how a ratio chord's and a scale chord's notes are named?** Answered, in the author's words: *"the notes of `4:5:6@440Hz` should be `440Hz`, `5/4@440Hz`, `6/4@440Hz`. If the base note's representation is equal to 440Hz, then we can drop the @440Hz."* One rule for everything; `:5` goes.

**5a. Where does the dropping happen?** Answered by a refinement, in the author's words: *"This is possibly a display name concern — if the @base-note is already equal to the reference pitch, then we drop the suffix."* So the representation always carries the anchor and the display name drops it. This is the split the whole plan is built on, and the builder must not collapse the two: equality is decided on representations, and a representation that dropped its anchor would mean different pitches on different tabs.

**6. Does the nearest-alphabetical name survive anywhere?** Answered: yes, in the hover readout only. Hovering a note leads with its display name and carries the nearest quarter tone beneath it, beside the frequency.

**7. How is a relative expression anchored at a pitch written — with brackets or without?** Answered by the answer to 5: without. The author writes `5/4@440Hz`, not `(5/4)@440Hz`, so a single relative note expression may stand before an `@` with no brackets of its own. Names 4 and 5 are then exactly as the request writes them.

**Follow-on, on `4(0@3)-300` against `4(3)-300`.** Answered: keep the longer form, since the anchor should be visible where the note counts from something other than the base note.

## Decided without asking

- **When a note counts as landing on the pitch the chord is written against**, sameness is decided by the pitch landed on at the precision a pitch is written to — the test `sameNote` already uses — rather than by matching text.
- **The pitch the chord is written against is named by its own written form.** A note on the base note reads `C4` where the base note field holds `C4`, and `261.625565Hz` where it holds that.
- **The fraction of a ratio member is left unreduced**, so a note of `4:5:6` is `6/4` and not `3/2`, which keeps the first whole number visible in every member.
- **A representation is written in the plain ASCII spelling** — `A#3`, not `A♯3` — since it is read back by the parser and compared as text. The display name uses whichever accidental glyphs the page supports, as it does today.
- **Cents in a representation are written in full**, not rounded to two decimals as `noteName` rounds them today. The decimals belong to the display name.
- **A term this reader cannot attribute to anything** — there is none today, but the reader gains shapes every release — falls back to the pitch it landed on, written as hertz. It is a fixed note expression, so it always reads back.
- **The saved volumes are carried through unchanged by the format step**, rather than being re-ordered. Re-ordering them would mean running the chord parser inside a migration, which freezes a parser that three other requests are changing this run; a migration must keep working after the parser moves again. The cost is named plainly: a project whose chord was typed out of pitch order has its volumes land on other notes once this ships. A chord typed lowest note first — every chord the app itself writes, and the great majority typed by hand — is unaffected, since written order and pitch order agree.
- **Tab names keep the nearest-quarter-tone form.** A tab spans `C4-G4`, not `C4-4(10/11@3)`. Tab naming describes a span of pitch, not a note of a chord, and `formatPitchName` stays for it and for the hover readout's second line.

## The plan

Base commit: `8845671`.

### What the app does once this lands

Every note of every chord on the page is named after the term of the chord that produced it. A note typed `G3` reads `G3`; a note typed as a step of a nineteen-division group reads `19(6)@G3`; a note of `4:5:6@440Hz` reads `5/4`, or `5/4@440Hz` on a tab standing elsewhere; a note typed as a cent value reads that cent value. No note is named after the quarter tone nearest it any more, except in the hover readout, which leads with the note's own name and carries the nearest quarter tone and the frequency beneath it.

A chord's notes stand in the order its terms were typed. The volume sliders run in that order, the plot numbers its notes in that order, and the deviation columns line up with it. The ratio search and the fit onto a scale are unaffected, reading the notes in pitch order as they always did.

Every name written down carries every pitch it counts from, so it can be typed into the base note field or handed to the chord pinning section unchanged; every name drawn drops the part the base note already says.

### Which files change and what each change is

**`src/lib/parseChordInput.ts`** — the reader stops discarding the text. `ChordInputParse` carries `notes: ParsedNote[]` where a `ParsedNote` is the cents it lands on and the note representation it is written as. `readPitch` and `readTerm` return the written form beside the cents; `readGroup` lifts each note it read out of its own context, wrapping the divisions and anchoring the pitch as rule 5 says. The final list is in written order, deduped by pitch keeping the earlier term. `parseChordInput` no longer sorts.

**`src/lib/noteRepresentation.ts`** — new. The one place that writes a note down: lifting a piece from one context to another, folding offsets into cents, anchoring, bracketing a pitch that stands after an `@`, and naming a ratio member. Also holds `noteDisplayName`, which takes a representation and the tab's reference pitch and drops an anchor the surrounding text already counts from. `chord-display-decimal-places` adds the decimals inside that same function — one seam, not two.

**`src/lib/noteName.ts`** — removed. `NoteToName` and its three shapes go with it; nothing is named from a bare frequency any more.

**`src/lib/drawnChord.ts`** — `namedNotes: NoteToName[]` becomes `noteRepresentations: string[]`, derived by reading the chord's own representation through the reader rather than by rebuilding what the chord was made of. Both kinds of chord get their names the same way, which is what lets `pin-chord-on-a-note` write a chord standing on any note.

**`src/lib/chordRepresentation.ts`** — `noteRepresentation(hz)` moves out to the new file and becomes the fallback named above rather than the only way a note is written.

**`src/hooks/useChordsThatFit.ts`** — hands the search and the scale fit a pitch-ordered copy of the notes, and hands everything else the written order. The frequencies it gives the volume panel follow the written order.

**`src/lib/chordRow.ts`** — the deviation a row reports per note of yours lines up with the written order.

**`src/components/NoteVolumes.tsx`** — takes note display names beside the frequencies instead of naming pitches itself, and its sliders follow the written order it is given.

**`src/components/CentsPlot.tsx`** — the hover readout leads with `1: 4/3-10` and carries the nearest quarter tone and the frequency beneath. The `Naming` prop takes display names rather than a naming function over `NoteToName`.

**`src/store/projectFile.ts`** — `FORMAT_VERSION` to 13, keyed at build time against whatever the other requests in this run have raised it to. One migration step from 12, carrying `volumes` through unchanged.

**`src/store/rememberedState.ts`** — the comment on `noteVolumes` says the order is the order the chord's terms are written.

### Criteria in ACCEPTANCE.md

The whole **Naming one note of a chord** section is replaced. Its four criteria go — `:5`, the nearest quarter tone, `12@103.2Hz(2)`, and "every name reads back into the chord field" — and these stand in their place:

- A note is named from the chord as it is written rather than from the frequency it lands on, so the name says which term of the chord the note came from. **[test]**
- A note representation carries every pitch the note counts from, so it names one pitch on its own and reads back with nothing about the tab consulted. **[test]**
- A note typed as a note name keeps that name, gaining the octave of the note it landed on where it was written without one, so `C4, E, G` names `C4`, `E4`, `G4`. **[test]**
- A note typed as a cent value, a frequency, or a step of a group keeps that form: `0, 435, 702` against C4 names `C4`, `435`, `702`, and a note of `19(0 6 11)@G3` names `19(6)@G3`. **[test]**
- Alphabetical note names appear only where one was typed. A note that was not typed as a note name is never named after the quarter tone nearest it. **[test]**
- A note of a chord of whole numbers is named as its fraction of the first whole number, left unreduced, anchored where that chord stands: the notes of `4:5:6@440Hz` are `440Hz`, `5/4@440Hz`, `6/4@440Hz`. **[test]**
- The first whole number of such a chord is named by the pitch the chord stands on, written as zero counted on that pitch where the pitch is one the chord counts from rather than one that stands alone. **[test]**
- A note landing on the pitch the whole chord is written against is named by that pitch, in the written form that pitch carries. **[test]**
- A term read inside a group is named with its context restored around it, so a step of a three-division group counted from the fourth step of a twelve-division group is named `3(5)@(12(4)@C4)`. **[test]**
- Offsets fold into one offset in cents hung on the end of the name, whether they were typed in cents, in steps of a group, or in hertz, so `C4+40-15` names `C4+25`. **[test]**
- A note display name drops an anchor the text around it already counts from, so the note representation `4/3@C4-10` reads as `4/3-10` on a tab whose base note is C4 and reads in full on any other. **[test]**
- Every note representation reads back as the pitch it was written for, in the chord field and in the base note field alike. **[test]**

Added under **A chord is any mixture of cents, note names, frequencies, and whole numbers**:

- A chord's notes stand in the order its terms are written, so note 1 is the first term typed even where a later term sounds lower. **[test]**
- Two terms landing on one pitch are one note, keeping the place and the name of the earlier term. **[test]**
- The ratio search and the fit onto a scale read a chord's notes in pitch order, so the order the terms are typed in does not change which chords are found. **[test]**

The criterion "Two terms landing on the same pitch count as one note, and the order they are typed in does not matter" is rewritten as the second and third of those, since the order now matters to everything but the search.

Rewritten, the plot's hover criterion:

- Hovering or focusing any note leads with where it stands in the chord and that note's display name, as `1: 4/3-10`, and gives beneath that the quarter tone nearest it and the frequency it lands on. Your own note's frequency and cents and the deviation come with it only where that chord carries one note per note of yours. Which chord it belongs to is the row it is drawn on and is left unsaid. **[browser]**

Rewritten, the two under **Hearing a chord**:

- Each note of the chord has a volume of its own, moved by a slider standing under the number of its place in the chord, the places running in the order the chord's terms are written. **[test]** **[browser]**
- Hovering a note's number gives that note's display name. **[browser]**

### Tests

- **`src/lib/noteRepresentation.test.ts`** — new, beside the new file. The ten names of the long example, representation and display name both. The `4:5:6@440Hz` notes on a `440Hz` tab and on a `C4` tab. The first-visit chord. The scale chord. Every kind of offset, including the hertz and step foldings. A property over a spread of chords: every representation, parsed back against the same base note, gives one note at the same frequency; and every display name, parsed back against the tab's base note, gives the same.
- **`src/lib/parseChordInput.test.ts`** — written order kept, dedupe keeping the earlier term's place and name, and the representation each term produces.
- **`src/lib/drawnChord.test.ts`** — both kinds of chord name their notes from their own representation, and a pinned chord's names do not move when the tab's base note does.
- **`src/lib/chordRow.test.ts`** — deviations line up with the written order.
- **`src/hooks/useChordsThatFit.test.tsx`** — a chord typed out of pitch order finds the same ratio chords as the same chord typed in order, while its names and frequencies come back in written order.
- **`src/components/NoteVolumes.test.tsx`** — sliders in written order, each labelled with its note's display name.
- **`src/store/projectFile.test.ts`** — the walk-forward test gains version 13.

### Confirmed in the running app

- Type `3:4-10:5+10 4(11-1:10@3) 12(G3 3(5)@4 +6 D +5)` against base note `C4` and read the ten names off the volume panel and the plot, in that order, `G3` sixth.
- Hover a note on the plot and read the three lines: the display name, the nearest quarter tone, the frequency.
- Hover each volume slider's number and read the display name.
- Pin `4:5:6` from a results row, then change the base note to `440Hz` and back, and watch the pinned chord's names go from `5/4@440Hz` to `5/4` and back while the chord itself does not move.
- Take a display name off the panel, paste it into the chord field, and confirm it sounds the note it named; take the representation and paste it into the base note field.

### Other documents

- **README.md** — the note volumes line gains the order; the paragraph on the frequency comparison gains a sentence on what a note is named; the chord section gains the sentence that a chord's notes stand in the order they are typed.
- **FORMAT.md** — `volumes` reads "in the order the chord's terms are written" instead of "lowest note first"; the version list gains version 13, saying a project carried forward from version 12 keeps its volumes as they stand.
- **ARCHITECTURE.md** — `src/lib`'s list of vocabulary files gains `noteRepresentation.ts` and loses the mention of naming pitches from frequencies.
- **ACCEPTANCE.md** — as above.

### Where this meets the other live requests

- **`note-base-syntax`** — the reading and writing split is confirmed: it reads a bracketed expression standing where a pitch stands, this request writes one. Names 7 and 8 do not parse at all until it lands. Its own rule — that a bracketed pitch may appear in a representation exactly when it names one note fixedly, `(12(4)@C4)` qualifying and `(12(4))` not — is the same line this plan draws between the representation and the display name, and the two agree.
- **`any-chord-expression-is-a-representation`** — every example above is written in its terms-first form, and this request cannot land before it, since a typed chord has no representation to derive names from until it does. **It must also carry the widening the answer to question 7 settled**: a single relative note expression standing before an `@` with no brackets of its own, `5/4@440Hz` and `10/11@3`. That belongs to it rather than to `note-base-syntax`, because it owns the `<terms>@<pitch>` shape and this is the one-term case of it. If it lands without that widening, this request carries it, with the reader test, and says so in its own commit.
- **`fuzzy-ratio-syntax`** — its question 5, what an offset ratio note is called, is answered here: `4/3@C4-10`, the fraction anchored and the offset folded into cents. It must land first, since the long example's first and fourth terms are fuzzy ratio chords.
- **`chord-display-decimal-places`** — it owns the display name; this request owns the representation. The anchor-dropping and the decimals live in one function, `noteDisplayName`. Whichever lands first writes that function; the second adds its half. Neither may push its rule into the representation, and the two-decimal rounding in today's naming disappears with the file that holds it.
- **`base-note-accepts-any-note-expression`** — it names the three kinds of expression, which this plan leans on throughout, and its decision that the reading beside the base note label stays hertz only holds; nothing here puts a name there.
- **`pin-chord-on-a-note`** — the dropdown lists the note representations this request derives, which are fixed note expressions, so it can drop one straight into the base note field. Its rule "if the base frequency is symbolically equal to the current base note, omit the `@noteExpr`" is the display rule written here.
- **`note-volume-panel-order-and-tooltip`** — its first half lands here outright: the sliders follow the order the names come out of the string. What is left for it is the second half, the name appearing on hover at once rather than after the browser's own tooltip delay, which is a control change and not a naming one.
- **`chord-volume-normalization`, `chord-master-volume-slider`, `chord-offset-slider`** — all three read note volumes, and all three keep working, since the volumes stay one number per note; only which note a place stands for changes.

## What the build settled

Three things the plan could not have known, settled while building and recorded here because they change the names the plan writes out.

- **A lone whole number standing before an `@` is bracketed.** The plan writes `435@C4` and `4(0@3)@C4-300`. Neither reads back: `435@C4` is a chord of one whole number sitting on C4, so it names C4 rather than 435 cents above it, and `0@3` is turned down for needing whole numbers above zero. The rule the reader already carries — that anything writing a chord out in full wraps a lone whole number, `(400)@C4` — is applied to note names too, so those two become `(435)@C4` and `4((0)@3)@C4-300`. Every other name of the request's long example, and of all four worked examples, comes out exactly as the plan writes it. Without this the plan's own criterion, that every note representation reads back as the pitch it was written for, would fail.
- **A display name keeps the spelling that was typed.** The plan has the display name using whichever accidental glyphs the page supports, so `A#3` would be drawn `A♯3`. That would mean handing the reader's font support down into the reader, which nothing else there consults, for a difference that changes no pitch and no criterion. A name typed `A#3` is drawn `A#3`. The quarter tone beneath it in the hover readout still carries the page's own glyphs.
- **The saved format steps to 15.** It read 14 when this was built.
- **A representation cannot be dropped into the base note field yet.** The base note field takes a note name or a bare number read as hertz, and turns down `440Hz` along with everything else — that widening belongs to `base-note-accepts-any-note-expression`, which has not landed. The representations this writes are fixed note expressions and will go in unchanged the day it does; until then the criterion says only that every representation reads back as the pitch it was written for wherever a chord may be typed, which was confirmed in the running app by taking names off the panel, typing them into the chord field, and reading the frequencies off the live audio graph.
