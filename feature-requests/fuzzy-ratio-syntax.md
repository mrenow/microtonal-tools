# Allow fuzzy ratio syntax

Area: Global

Expand ratios to allow the offset syntax:
11+10:16:24+30@300

where the offsets are from where the note would have been in the chord if they were not there.


Also, allow ratios to allow leading/trailing ":", where the removal of extraenous ":" is a formatting concern
:11+10:16:24+30:@300

---

## The reading that was agreed

Each whole number of a ratio chord may carry offsets on its end, exactly as any other pitch may. An offset moves only its own note, from where that note would have stood in the ratio if the offset were not there, so the chord as a whole stays where its `@` puts it. Separately, colons at the edges of a ratio chord are read and then tidied away, the same tidying that already turns a reader's commas into single spaces.

A ratio chord carrying offsets is a chord representation in its own right — the third shape alongside a plain ratio chord and a chord on a scale — so it can be pinned, stored, keyed, and compared like any other chord.

### What it is as a chord representation

`11+10:16:24+30@311.126984Hz`

- One whole number per note, each followed by zero or more offsets in cents carrying their own sign. An offset typed in hertz is folded into cents when the chord is written out, so a representation holds cents only.
- Then `@` and the anchor pitch in hertz, written the one way hertz is written.
- The anchor is where the **first whole number stands before any offset on it**, not where the first note sounds. This is what makes "the offset is from where that note would have been" true of the first note as well as the rest.
- Frequencies come out as anchor × (whole number ÷ first whole number) × 2^(offset ÷ 1200), with nothing about the tab consulted.
- Sameness is textual on the canonical form, as for every other chord. So `11+10:16` and `11:16` are different chords, while `:11+10:16:` is the same chord as `11+10:16`.

### Worked examples, against a base note of C4 (261.625565 Hz)

1. `11+10:16:24+30@300` — the anchor is 300 cents, 311.126984 Hz. Without the offsets the notes would stand at 300, 948.6821, 1650.6371 cents. With them the chord sounds at **310, 948.6821, 1680.6371 cents = 312.929324, 452.548340, 690.688118 Hz**. Written out in full: `11+10:16:24+30@311.126984Hz`.
2. `4:5+13.686:6` — a just major triad with its third dragged up to twelve-tone equal temperament: 0, 400.0000, 701.9550 cents = 261.625565, 329.627502, 392.438348 Hz. Today this is an error.
3. `4:5-2hz:6` — the same triad with its third pulled two hertz down: 261.625565, **325.031957**, 392.438348 Hz, the third landing at 375.6937 cents. A hertz offset on a whole number works as it does on any other pitch.
4. `:11+10:16:24+30:@300` — reads exactly as example 1. The chord field keeps the reader's own text; the chord history entry and every written-out form carry no stray colons.
5. `0, 4:5:6@+700, +50` — unchanged in meaning, and the rule it rests on is stated afresh: `@+700` still moves the whole chord, and a term after a ratio chord is still measured from its last note as that note sounds, offsets included.

## Questions asked, and the answers

1. **What does an offset on a ratio member count in, inside a bracketed group?** — Answered: the steps of the group it sits in, consistent with every other offset. So in a group dividing the octave into twelve, `4:5:6+1` puts the top note a semitone up.
2. **Are hertz offsets and chained offsets allowed on a whole number?** — Answered: yes, both, exactly as on any other pitch. `4:5-2hz:6` and `11+10-3:16` both read.
3. **Is the representation `11+10:16:24+30@311.126984Hz` — un-offset anchor, offsets in cents, hertz offsets folded in, equality textual — the one wanted?** — Answered: yes, as written.
4. **How far does the colon tidying reach?** — Answered: a colon leading the chord, closing it, standing immediately before the `@`, and doubled colons inside it are all tidied away. A term of a colon alone holds no chord and is turned down. `11:` tidies to the plain cent value 11, not a one-note ratio chord.
5. **What is an offset note of a ratio chord called?** — Answered: left to `fix-note-naming`. Nothing about note naming changes here; that request works from the representation this one defines, where each note's whole number and its offset in cents are both there to be read.
6. **Does `@300` stay a cent value inside a chord, given that the base note field stops taking bare numbers?** — Answered: yes. The rule that a bare number is refused and hertz must carry its unit is the base note field's alone. `@300` is a noteExpr, counted from the pitch around it, not a fixedNoteExpr.

## Decided without asking

- **No saved-format step.** Nothing in this release writes a representation carrying offsets — the search only ever produces exact ratio chords — so no file this release writes holds a shape an earlier release could not read. The shape is defined and readable now so that the requests which do write it have something to write. Whichever request first writes one carries the format step.
- **A term after a ratio chord is measured from its last note as it sounds**, offsets included, rather than from where that note would have stood. This follows the existing rule that the note an offset lands on is what the term after it is read against.
- **A whole number carrying an offset does not change what makes two ratio chords the same.** `22+10:32` and `11+5:16` sound alike and are different chords, exactly as `8:10:12` and `4:5:6` already are.
- **Error wording is reused, not invented.** A member of zero still reads "needs whole numbers above zero"; a colon alone reads back as the term it is, "is not a step, a note, a frequency, or a ratio".

## Plan

Base commit: `f79dd5e` (master's head).

### What the app does once this lands

Every whole number of a ratio chord may carry offsets on its end, in cents or in hertz of that note, one after another, counted in the steps of the group it sits in. An offset moves only its own note, from where that note would have stood in the ratio, so the pitch after the `@` still says where the chord's first whole number stands before any offset on it. Colons at the edges of a ratio chord — leading it, closing it, standing before the `@`, or doubled inside it — are read and tidied away, so a chord half typed reads and the written form carries none of them. A ratio chord carrying offsets is written out in full as `11+10:16:24+30@311.126984Hz`, and a chord written that way sounds where it says it does whatever the tab's fields hold.

### Which files change

- **`src/lib/parseChordInput.ts`** — the ratio chord pattern widens so each colon-parted member is a whole number followed by zero or more offsets, each an optionally-signed number with an optional `hz`. Reading a member gives the anchor plus the ratio of that whole number to the first, then each offset applied in turn through the existing offset step, which already counts in the group's steps, already reads hertz against the pitch it moves from, and already turns down an offset landing below any pitch. The note a following term is measured from stays the last member as it sounds. A new exported `withoutExtraColons` tidies one term, and every term passes through it before it is read; a term that tidies to nothing is named back to the reader as the term it was.
- **`src/lib/canonicalChord.ts`** — `canonicalChordText` applies `withoutExtraColons` to each term after the spaces are settled, leaving a term that tidies to nothing as it was typed. The import direction holds: this file already reads `parseChordInput`.
- **`src/lib/chordRepresentation.ts`** — the ratio chord pattern accepts cent offsets on each whole number; the ratio meaning gains one offset in cents per note, zero where none is written; `ratioChordRepresentation` takes those offsets and writes them after their whole numbers, each carrying its sign, trimmed the way hertz is trimmed; the frequencies of a representation move each note by its own offset. Hertz offsets never appear here, having been folded into cents by the time a chord is written out.
- **`src/lib/drawnChord.ts`** — a ratio chord's name and steps read as its whole numbers with their offsets, `11+10:16:24+30`. What each note stands on is left as the whole number it is, note naming being `fix-note-naming`'s to settle.

No store, hook, or component file changes. No new field on a tab, and no saved-format step.

### Criteria added to `ACCEPTANCE.md`

Under **A chord is read as any mixture of cents, names, frequencies, and whole numbers**:

- "Each whole number of a ratio chord may carry offsets on its end, in cents or in hertz of that note, so `4:5+13.686:6` is a just triad whose third is dragged up to twelve-tone equal temperament. An offset moves only its own note, from where that note would have stood in the ratio. **[test]**"
- "Offsets on a ratio chord's whole numbers follow one another and are counted in the steps of the group they sit in, as every other offset is. **[test]**"
- "A colon leading a ratio chord, closing it, standing before its `@`, or doubled inside it is read and tidied away, so `:11+10:16:24+30:@300` is the chord `11+10:16:24+30@300`. **[test]** **[browser]**"
- "A term of a colon alone holds no chord and is named back to you, and `11:` is the plain cent value 11. **[test]**"
- "A term after a ratio chord is measured from its last note as that note sounds, offsets included. **[test]**"

Under **Two chords are the same chord when they are written the same**:

- "A ratio chord and the same ratio chord carrying an offset are two chords; colons tidied away are no difference at all. **[test]**"

Under the pinned-chord criteria that state what a written-out chord sounds at:

- "A chord written out in full may carry an offset in cents on any of its whole numbers, and sounds at its anchor pitch times each whole number over the first, each note moved by its own offset. **[test]**"

### Criteria rewritten

- Line 5, the terms used throughout, adds the third shape: "…a **chord representation** is a chord written out in full with the pitch it sounds on, as `4:5:6@262.21718Hz`, `11+10:16:24+30@311.126984Hz`, or `19@261.625565Hz(0 6 11)`…" — the scale shape as it reads at the time this lands.
- "A ratio chord sits on the pitch named after an `@` — a cent value, a note name, or a frequency — keeping its intervals wherever it sits. That pitch is where its first whole number stands before any offset on that number. **[test]**"
- "A whole chord of whole numbers, such as `4:5:6`, places one note per number, its lowest note at 0 cents unless a number carries an offset. Any length is accepted, and doubled numbers give the same notes as the simplest form. **[test]**"

### Tests

Following `CONTRIBUTING.md`, all beside the code they cover in `src/lib`:

- `parseChordInput.test.ts` — offsets on a member, on the first member, on several; the anchor staying un-offset; a hertz offset on a member; chained offsets; an offset counted in a group's steps; an offset landing below any pitch turned down; a member of zero still refused; the term after a ratio chord measured from its last note as it sounds; two members colliding counting as one note; every colon-tidying form; a colon alone named back; `11:` reading as 11 cents.
- `canonicalChord.test.ts` — stray colons gone from the written form; two chords the same across stray colons; a chord with an offset and one without being two chords.
- `chordRepresentation.test.ts` — writing and reading back an offset representation; its frequencies; a representation with no offsets reading exactly as before; text that is not a representation still standing for no chord.
- `drawnChord.test.ts` — an offset representation drawn on its own notes, named `11+10:16:24+30`.

### Criteria needing the running app

One, the colon-tidying criterion marked **[browser]**: with `pnpm dev`, type `:11+10:16:24+30:@300` in the chord field, press Enter, and confirm the plot holds a three-note chord, then open the chord history and confirm the entry reads `11+10:16:24+30@300` with no stray colons while the field keeps what was typed. Everything else is arithmetic and is covered by tests.

### Other documents

- **`README.md`** — the ratio bullet under "A chord is any mixture…" gains the offsets and the colons: a whole chord of whole numbers may hang an offset on any of its numbers, moving that note alone from where the ratio would have put it, and colons at the edges are tidied away. The paragraph on offsets says that a ratio chord's whole numbers take them like any other pitch.
- **`FORMAT.md`** — the sentence describing `plot.pinnedChords` gains the third shape, `11+10:16:24+30@311.126984Hz`, and says the pitch is where the first whole number stands before any offset on it.
- **`ARCHITECTURE.md`** — no change; no code lands anywhere new.
- No version step, for the reason recorded above.

### Where this meets the other live requests

- **`any-chord-expression-is-a-representation`** turns the group form around to terms-first, `(0 400 700)@C4` and `19(0 6 11)@G3`, replaces the old form, and migrates stored representations. The shape here is already terms-first — `11+10:16:24+30@311.126984Hz` reads with that grain rather than against it, since a ratio chord has always been written terms-then-pitch. Neither request needs the other. **Landing this one first is the cheaper order**: it is parser-local, and the turnaround then carries offsets through with nothing extra to decide, since the offset form is already in the shape it wants. Landing it second costs one thing: that request's writer has to be taught to keep a ratio chord's offsets rather than flattening the chord to cent values, which would lose which ratio each note came from. Whichever way round, the two touch the same ratio chord pattern in `chordRepresentation.ts` and the same term reading in `parseChordInput.ts`, so the second to land rebases on the first.
- **`base-note-accepts-any-note-expression`** — settled by question 6: a bare number after an `@` inside a chord is a cent value still; the base note field's new strictness stops at the field. A ratio chord with offsets is a chordExpression whose `@` takes a noteExpr.
- **`fraction-syntax`**, now the one-note-chord crash fix, is building in the same parser file, so this rebases on it. It touches the fraction term and the empty-chord path; the ratio chord term is untouched by it.
- **`note-base-syntax`** widens what may follow an `@`. The `@` here reads whatever that request makes readable, with no work of its own; it has had the same terms-first turnaround.
- **`fix-note-naming`** is what this feeds. Question 5 is its question, not this one's. What it gets to work from is a representation in which each note's whole number and its offset in cents are both written down, so a note of `11+10:16` can be named as the eleventh partial ten cents up rather than as a bare frequency.
