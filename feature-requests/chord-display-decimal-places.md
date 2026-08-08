# Chords should have a display that is slightly different to it's representation

Area: Global

- Respects the decimal place restriction, even if the chord itself might have more decimal places. so the display might only show two decimal places, while putting it into the input field might reveal the rest.

This should declutter the ui.

## The four names this rests on

The user has fixed four terms. They are used below, and in the code, the comments, the documents, and anything the reader sees.

- **Note representation** — a note written in full, exactly as it is kept. `A♯3-4.5031`, `261.6255653Hz`, `5/4@440Hz`.
- **Note display name** — that representation shortened for drawing. `A♯3-4.5`, `261.63Hz`, `5/4`.
- **Chord representation** — a chord written in full, exactly as it is kept, keyed, and compared. `0 435.126 702.9999 1137`, `34:35:43:64@277.182631Hz`, `19@261.6256Hz(0 6 11)`.
- **Chord display text** — that representation shortened for drawing. `0 435.13 703 1137`, `34:35:43:64@277.18Hz`, `19@261.63Hz(0 6 11)`.

Storage, keying, and equality are done on the representation. Only the display name and the display text are shortened, and neither is ever kept, keyed, compared, or put into a field.

**Shortening does two things, not one.** It cuts every number to the decimals shown, and it drops an `@anchor` that is already the reference pitch. Both are drawing alone: the representation always carries its anchor, so equality stays exact and two notes at one pitch always compare equal.

## The confirmed reading

The page already has one setting, **Decimals shown** — 0 to 6, two until the reader says otherwise — and every loose number on the page reads to it. A chord or a note written out as text does not: it is drawn exactly as it is kept, so a chord typed `0, 435.1234, 702.9999` reads back at full length in the chord history, and a ratio chord handed to the strip reads `34:35:43:64@277.182631Hz`. This request brings chords and notes written out as text under the same setting: what is drawn is the display text or the display name, while what is kept, compared, and handed to a field stays the representation. Reading a chord off the screen becomes tidy; hovering it, or pressing ↦, or picking it out of the chord history, reveals the rest.

## Where each of the two kinds lives

**Places a representation is entered or handed over — never shortened.**

- The chord field, holding the reader's own text as they wrote it.
- The **0 cents =** base-note field, the beats field, and the tab name field.
- The grey placeholder in the chord field, which is an example written in the code rather than a chord the page holds.
- Everything that hands text *into* those fields: the ↦ control at the end of a results row and beside each strip entry, and picking an entry out of the chord history. Each hands over the representation, though the thing that was pressed drew a display text. That is the point of the request.

**Places a chord or a note is drawn — shortened to the decimals shown.**

1. The chord history — each entry's chord display text, and the note display name of the pitch beside it.
2. The strip beside the plot, where the chord a tab sounds on arrival is written out in full notation: your own typed chord, or a pin's `34:35:43:64@277.182631Hz`.
3. The strip's name for your own chord, which is its notes named one after another.
4. The plot's lane labels, both your own row and each chord's.
5. The name given for a note of the chord under the note-volume sliders, where the number under a slider gives the note's name on hover.
6. The spoken and hover labels on the play, ↦ and × controls, which quote the chord.
7. The results table's Chord column, and tab names — nothing to shorten there today, since a ratio chord is `4:5:6`, a scale row is `0 6 11 19-EDO`, and a tab is named `C4-G4` from pitch names carrying no cents. Both go through the display writer anyway, so that cents reaching either of them later are shortened without anybody having to remember.

**One place that draws the representation on purpose.** The plot's hover readout leads with the note's representation, not its display name, so hovering a shortened note is what reveals the rest. Its own numbers — the frequency, your note, the deviation — are loose numbers and keep reading as loose numbers do.

## How the shortening is written

**Cutting the numbers.** Every number inside a representation is written to **at most** the decimals shown, with no trailing zeros and no trailing point. Whole numbers are left exactly as they are. A number that rounds away to nothing keeps the sign it was written with.

This is deliberately not how a loose number is written. A loose number pads — `7` reads `7.00` at two decimals — because it is read as a quantity. A display text does not pad, because it has to go on reading as a chord: `4:5:6` must not become `4.00:5.00:6.00`, and `0 435 702 1137` must not become `0.00 435.00 702.00 1137.00`.

**Dropping an anchor that says nothing.** An `@anchor` is dropped when the anchor is already the reference pitch, since a chord or a note written with no anchor counts from the reference pitch anyway. `4:5:6@261.625565Hz` against C4 draws `4:5:6`; `19@261.625565Hz(0 6 11)` draws `19(0 6 11)`; a note representation `5/4@440Hz` against A4 draws `5/4`. Against any other reference pitch the anchor stays, because there it says something.

"Already the reference pitch" is sameness of **pitch**, not of text, and is asked of `sameNote` in the canonical-chord library, which reads both as hertz. So `C4` and `261.625565Hz` are one reference pitch spelled two ways and either one drops the anchor. Deciding it by text would leave the anchor on `4:5:6@261.625565Hz` whenever the reader had typed `C4` in the base-note field, which is the case the rule most wants to catch.

A display text with its anchor dropped still reads as the same chord if it is typed back in — `4:5:6` and `19(0 6 11)` both parse, and both stand on the reference pitch. That is a happy consequence rather than a promise: what is guaranteed to read back is the representation, which is what ↦ hands over.

## Worked examples

Reference pitch C4 = 261.6256 Hz, decimals = 2 unless said otherwise.

**1. A long chord in the chord history.** Type `0, 435.126, 702.9999, 1137` and press Enter. The chord representation kept is `0 435.126 702.9999 1137`; the entry in the chord history draws `0 435.13 703 1137 @C4`. Hovering the entry gives the representation. Picking it fills the chord field with `0 435.126 702.9999 1137`. Today the entry draws the representation in full.

**2. A ratio chord in the strip.** Pin `34:35:43:64`, which fits at 277.182631 Hz, and make it the chord this tab sounds. The strip draws `34:35:43:64@277.18Hz`; its hover gives `34:35:43:64@277.182631Hz`; ↦ hands `34:35:43:64@277.182631Hz` to the chord field. The whole numbers are untouched at every setting.

**3. A chord on a scale.** The representation `19@261.6256Hz(0 6 11)` draws as `19@261.63Hz(0 6 11)` — the divisions, the steps, and the brackets are whole numbers and are left alone, and only the pitch is cut. At 0 decimals it draws `19@262Hz(0 6 11)`; at 6 it draws in full.

**4. A note of your own chord.** Your third note lands 4.5031 cents below A♯3. Its representation becomes `A♯3-4.5031` — today the offset is rounded to two decimals before it is ever kept, which this request stops. Its display name draws `A♯3-4.5` at two decimals, `A♯3-5` at none, `A♯3-4.5031` at four. Hovering it gives `A♯3-4.5031` whatever is set.

**5. Nothing left over is padded, and nothing rounding away is dropped.** `0 702.9999` draws `0 703` rather than `0 703.00`. `C4+0.004` draws `C4+0` rather than `C4` — the note is not C4 and does not claim to be.

**6. An anchor that says nothing is dropped.** Reference pitch C4. Pin a chord that fits exactly on it: the representation is `4:5:6@261.625565Hz` and the strip draws `4:5:6`. Type `C4` or `261.625565Hz` into the base-note field — either way the anchor goes, since the two are one pitch. Now change the base note to A4: the pin holds its own pitch, its representation is unchanged, and the strip draws `4:5:6@261.63Hz`, because the anchor now says where the chord stands against a reference it no longer sits on. ↦ hands over `4:5:6@261.625565Hz` throughout.

**7. A note that counts from the reference pitch.** Once `fix-note-naming` lands, the notes of `4:5:6@440Hz` have the representations `440Hz`, `5/4@440Hz`, `6/4@440Hz`. Against a reference pitch of A4 the plot and the strip draw `440Hz`, `5/4`, `6/4`. Against C4 they draw `440Hz`, `5/4@440Hz`, `6/4@440Hz`. Hovering any of them gives the representation, anchor and all.

## Questions and answers

**Round one.**

*Is the shortening "at most this many decimals", never padded?* Yes. `4:5:6` stays `4:5:6` at every setting, and `C4+0.004` reads `C4+0` rather than being dropped to `C4`.

*Do note names' cents offsets follow the setting too?* Yes. A note display name is cut to the decimals shown; the note representation is not. At 0 decimals a note reads `A♯3-5`, at 4 it reads `A♯3-4.5031`. The promise that every name reads back into the chord field is rewritten to say what is now true: the ↦ control hands back the representation, and what is drawn is the display name.

*Where does this sit against `fix-note-naming`?* Above it. That request decides what the note representation is; this one decides the display name taken from it.

*When two chords read alike after shortening, what happens?* Accept it, and every shortened chord or note gives its representation on hover — the representation itself, not a longer display text.

*Does the `@pitch` beside a chord history entry get shortened?* Yes, under the same rule, as a note display name.

*Do the results table's chord column and the tab names need work?* Not today — both carry whole numbers or bare pitch names. The writer is built so either takes it the moment cents reach them.

*What names does this use?* The four fixed above: note representation, note display name, chord representation, chord display text. `pinned-chords-stay` has the same names and lands the representation half.

**Round two.**

*What happens to an `@anchor` that is already the reference pitch?* It is dropped from what is drawn. "This is possibly a display name concern — if the @base-note is already equal to the reference pitch, then we drop the suffix." So a display name and a display text do two things: cut the numbers, and drop an anchor that says nothing. The representation always carries its anchor.

*What does "already equal" mean?* Equal in pitch, asked of `sameNote`, not equal as text — `C4` and `261.625565Hz` are one reference pitch spelled two ways.

*Whose rule is it — this request's or `fix-note-naming`'s?* This request's. That one decides what the representation is, anchors and all; this one decides what is drawn.

**Decided here, without asking:**

- The strip already drops a redundant pitch in one narrower place: a pinned chord carries its pitch only when another pin would otherwise read alike **and** its own base note differs from the tab's. That rule is kept exactly as it is, and the new one is its general form applied to every display text and display name. Where a chord's own written-out notation is drawn, the anchor rule alone decides.
- A display text that has lost its anchor is not promised to read back. It happens to — `4:5:6` and `19(0 6 11)` both parse, and both stand on the reference pitch — but what is promised to read back is the representation.

## The plan

Made against `master` at **4764181**, with `pinned-chords-stay` merged, the chord representation and `sameChord`/`sameNote` landed, and the saved format at version 12.

### What the app does once this lands

Every chord and every note the page draws is drawn shortened: its numbers written to at most the decimals shown, and any `@anchor` that is already the reference pitch dropped. Whole numbers are untouched, so a chord of whole numbers reads `4:5:6` at every setting, and nothing is padded out, so a chord of round cent values reads exactly as it was typed. What the page keeps, keys, compares, and hands to a field is the representation, in full, anchor and all, whatever was drawn.

The chord history draws each entry shortened, with the pitch beside it shortened the same way; picking one puts the representations back in the fields. The strip draws the chord a tab sounds on arrival shortened, and ↦ hands over the representation. Your own chord's notes, every lane label on the plot, and the name given for a note under the volume sliders are drawn as display names. Hovering any of them gives the representation, so nothing shortened is out of reach.

A note's representation now carries its cents offset in full rather than rounded to two decimals before it is kept, so raising the setting to four shows four of them where before there was nothing to show.

### Which files change

**`src/lib/displayText.ts`** (new) — `displayText(representation, decimals, referenceHz)`: the one writer that turns a chord representation into a chord display text and a note representation into a note display name. It does the two jobs in this order, since the second needs numbers at full precision to compare pitches by:

1. Drops an `@anchor` — the run after an `@` up to a `(`, a space, or the end — when `sameNote` says that anchor and the reference pitch are one note. `sameNote` answers false for text naming anything but a single note, so an `@` standing for something else is left alone.
2. Writes every number to at most the decimals shown, with no trailing zeros and no trailing point, leaving whole numbers as they are, and keeping the sign on a number that rounds away.

It reads and writes text alone, so it holds for every way a chord or a note can be written — a list of cent values, a chord of whole numbers with its pitch, a chord on a scale, a bracketed group, a ratio anchored to a pitch, offsets hung on a name.

**`src/hooks/useDisplayText.ts`** (new) — hands the page a writer bound to the decimals now set, taking the reference pitch each call, as `useShowNumber` does for loose numbers. The pitch is per tab and is already worked out and passed down, so binding it into the hook would tie the hook to one tab.

**`src/lib/noteName.ts` → `src/lib/noteRepresentation.ts`** — `noteName` becomes `noteRepresentation`, and the cents hung on a pitch name are written in full — at most six decimals, no trailing zeros — rather than rounded to two. This is the change that gives a display name something to cut. The type `NoteToName` keeps its name: it stands for the note and what it stands on, not for what comes out.

**`src/lib/chordRepresentation.ts`** — the existing `noteRepresentation(hz)`, which writes a pitch out as hertz, becomes `pitchRepresentation(hz)`, so the general note writer above can take the name it deserves and the two never read as the same thing.

**`src/components/EnteredChordsMenu.tsx`** — each entry draws the chord display text and the note display name of the pitch it was written against, both against that entry's own pitch rather than the tab's, and carries both representations as its hover title. What is dispatched on picking is untouched: the index alone, and the reducer puts the representations back.

**`src/components/CentsPlot.tsx`** — the strip's written-out notation, your chord's name, and every lane label are drawn through the display writer; the strip entries carry their chord representation as a hover title. The hover readout keeps leading with the note representation, so hovering a note is what reveals the rest. The `Naming` bundle the plot passes around gains the display writer beside the note writer and the number writer. `carriesItsPitch` is left exactly as it is — a pin carries its pitch only when another pin would otherwise read alike and its own base note differs from the tab's — since that rule is about telling two pins apart, not about what a representation says.

**`src/components/NoteVolumes.tsx`** — the name given on hover for the note a slider belongs to is drawn as a display name.

**`src/components/CandidateTable.tsx`** — the chord column draws through the display writer. Nothing reads differently today, since a chord of whole numbers and a chord on a scale both list whole numbers there; it means the column can never drift back to drawing a representation. Its number columns are loose numbers and are left alone.

**`src/components/PutInFieldButton.tsx`** — its label quotes the display text; what it hands over stays the representation.

**`src/lib/drawnChord.ts`, `src/lib/scaleFit.ts`** — comments and field docs take the four names where they still say "name" for something that is a representation. No behaviour moves.

Nothing in `src/store` changes. What a project holds is unchanged, so the format stays at version 12 with no step.

### Which criteria change in `ACCEPTANCE.md`

Rewritten, under **Every number is shown to the same decimals**, whose heading becomes **Every number, chord, and note is shown to the same decimals**:

- "A chord or a note handed back to the chord field is handed as its representation, in full, whatever was drawn. **[test]**"

Added, in that same section:

- "A chord is kept, keyed, and compared as its representation, and drawn as its display text: that representation with every number written to at most the decimals shown and any anchor already standing on the reference pitch dropped. A note is kept as its representation and drawn as its display name, the same way. **[test]**"
- "A display text pads nothing: a number already carrying fewer decimals is left as it is, so `4:5:6` reads `4:5:6` at every setting, and a rounding that ends in zeros drops them, so `0 702.9999` reads `0 703`. **[test]**"
- "A number that rounds away to nothing keeps the sign it was written with, so `C4+0.004` reads `C4+0`. **[test]**"
- "An anchor that is already the reference pitch is dropped from what is drawn, since a chord written with no anchor stands on the reference pitch anyway: against C4, `4:5:6@261.625565Hz` is drawn `4:5:6` and `19@261.625565Hz(0 6 11)` is drawn `19(0 6 11)`. **[test]**"
- "An anchor is dropped by the pitch it stands for rather than by how it is written, so a base note typed `C4` and one typed `261.625565Hz` drop the same anchors. **[test]**"
- "An anchor standing anywhere but on the reference pitch is drawn, so a chord holding its own pitch while the base note moves says where it stands. **[test]** **[browser]**"
- "Nothing shortened is ever kept, keyed, or compared. Two chords whose display texts read alike are two chords, and the page tells them apart by their representations. **[test]**"
- "Hovering a chord or a note that has been shortened gives its representation. **[browser]**"
- "The chord history draws each entry as its display text, with the pitch beside it as a display name, and picking one puts both representations back in the fields. **[test]** **[browser]**"
- "The chord a tab sounds on arrival is written out in the strip as its display text. **[browser]**"

Rewritten, under **Naming one note of a chord**:

- "A note at a pitch is named after the quarter tone nearest it, as `A♯3`, carrying in full the cents it misses that name by when it misses, as `A♯3-4.5031`. **[test]**"
- "A note is drawn as its display name — that representation to the decimals shown — so the same note reads `A♯3-4.5` at two decimals and `A♯3-5` at none. **[test]**"
- "Every note representation reads back into the chord field as the pitch it was written for. What is drawn is the display name, and the ↦ control hands back the representation. **[test]**"

Rewritten, under **A chord reads the same on the plot, in the strip, and in the table**:

- "Hovering or focusing any note leads with where it stands in the chord and its representation, as `1: G♭3`, so hovering gives back whatever the display name shortened, and gives beneath that the frequency it lands on, your own note's frequency and cents, and the deviation. Which chord it belongs to is the row it is drawn on and is left unsaid. **[browser]**"

The criterion that a pinned chord carries its pitch in the strip only where another pin would otherwise read alike and its own base note differs from the tab's keeps its wording. That rule tells two pins apart; this one says what a representation is drawn as.

### Which tests are written, and where

- `src/lib/displayText.test.ts` — a chord of whole numbers keeps them at every setting while its pitch is cut; a chord on a scale keeps its divisions, steps, and brackets; a long list of cent values is cut; a rounding ending in zeros drops them; a number rounding away keeps its sign; a representation already shorter than the setting comes back unchanged; at six decimals a pitch in hertz is unchanged; a bracketed group is cut inside its brackets too; an anchor on the reference pitch is dropped from a chord of whole numbers, from a chord on a scale, and from a note written as a ratio; the same anchor against another reference pitch is kept and cut; an anchor written in hertz is dropped against a base note typed as a name, and the other way about; the anchor is dropped before the numbers are cut, so an anchor that would only match after rounding is kept.
- `src/lib/noteRepresentation.test.ts` (from `noteName.test.ts`) — a note's representation carries its offset in full rather than to two decimals, and still reads back into the chord field as the pitch it was written for; its display name at 0, 2, and 4 decimals.
- `src/components/EnteredChordsMenu.test.tsx` (new) — a tab whose chord history holds a long chord draws it shortened, carries the representation as its title, and puts the representation in the fields when picked; the pitch beside it is shortened the same way; changing the decimals changes what is drawn and not what is kept.

### Which criteria need the running app

Start it with `pnpm dev`. Enter `0, 435.126, 702.9999, 1137`, open the chord history, and read the entry at 2, 0, and 6 decimals; hover it, then pick it and read the chord field. Pin a chord that fits exactly on the reference pitch and make it the chord the tab sounds: the strip drops its anchor; retype the base note as hertz and the anchor stays dropped; change the base note to A4 and the anchor comes back, cut to the decimals shown. Pin `34:35:43:64` against a chord it only fits loosely: read the strip at 2 and at 6, hover it, and press ↦. Read the lane labels and your own chord's name at 0, 2, and 4 decimals, and hover a note of your chord to see its representation come back. Hover a number under the volume sliders at 0 and at 4 decimals. Check that the chord field, the base-note field, and the grey placeholder are untouched at every setting. Measure the page height across 0, 2, and 6 decimals, since the strip and the lane labels change width.

### Which other documents move

- **`README.md`** — the **Decimals shown** bullet is rewritten to say that every number, chord, and note the page draws reads to this many decimals, that whole numbers and short numbers are left as they are, that an anchor already standing on the reference pitch is dropped, and that a chord is kept in full and handed to the field in full; the paragraph on the plot and the strip gains that hovering a shortened chord or note gives it back in full; the chord history paragraph gains that entries are drawn shortened and picked in full.
- **`ARCHITECTURE.md`** — `displayText.ts` is named in `src/lib` as where a representation becomes what is drawn, beside `chordRepresentation.ts` as where one is written and read, and `useDisplayText` beside `useShowNumber`.
- **`FORMAT.md`** — no change, and no version step. Nothing about what a project holds moves.

### Where this meets the other live requests

- **`pinned-chords-stay`** (merged) — it landed the representation half of these names: a pin is stored as its chord representation and keyed by it, and `sameChord` and `sameNote` live in the canonical-chord library. This request never touches storage, keying, or equality; it turns a representation into what is drawn, at the moment of drawing, and asks `sameNote` for the anchor rule rather than defining sameness of its own.
- **`fix-note-naming`** (planning) — it decides what a note representation is, and will write an anchor onto a note that counts from something other than the base note: the notes of `4:5:6@440Hz` become `440Hz`, `5/4@440Hz`, `6/4@440Hz`. This request sits above it and draws those as `440Hz`, `5/4`, `6/4` when the reference pitch is A4. It wants the offset written in full, which this request already does. Neither needs the other to land first: with `fix-note-naming` unbuilt the anchor rule simply has fewer representations to bite on.
- **The search rewrite** — it takes the RMS column out of the results table and adds a `Cycle (oct)` column, both loose numbers already written to the decimals shown. This request touches only the chord column of that table, so the two meet as neighbouring lines in one file.
- **`chord-offset-slider`** — `Bend (c)` never rewrites a chord's text, so it writes no representation and meets nothing here.
- **`base-note-accepts-any-note-expression`** (unclaimed) — the base-note field itself is untouched, but the pitch drawn beside a chord history entry is a note display name, so a richer base note expression is shortened by the same writer with no further work, and the anchor rule keeps working, since it asks `sameNote` rather than comparing text.
- **`empty-input-is-a-rest`** — a rest has no chord text to shorten.
