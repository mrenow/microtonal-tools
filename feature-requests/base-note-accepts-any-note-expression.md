# Base note is too restrictive

Area: Main input panel

- Base note should match to any note expression.

## The reading that was agreed

Three kinds of written pitch are named and told apart, and the base note field takes one of them.

- A **fixed note expression** names one pitch on its own, needing nothing to count from: `C4`, `261.63Hz`, `C4+7`, `A4-3.5hz`, `19@C4(4)`. This is the only thing the base note field takes.
- A **note expression** names one pitch, and may be counted from something else: every fixed note expression, and also `5/4`, `+700`, and `G`. This is what a note name may be — a note on the chord-fit page, a note the app derives and writes back to you.
- A **chord expression** names more than one pitch: `4:5:6`, `C4 E4`, `19@C4(0 4 9)`. Neither of the above, and not a base note.

**Fixed is a property of what an expression means, not of its shape.** Any note expression may be anchored on any other — `<noteExpr>@<noteExpr>` is a good expression — and the whole is fixed exactly when the chain of anchors ends in something absolute. `5/4@440Hz` is fixed, since 440 Hz stands on its own. `5/4@(12(4))` is a perfectly good expression and is relative, since `(12(4))` counts from the base note, so the pitch it names moves whenever the base note moves. The base note field must turn the second one down while taking the first, and no check on the shape of the text can tell them apart.

The base note field today takes only a bare number, read as hertz, or a note name in scientific pitch notation. After this change it takes any fixed note expression, and a frequency must carry its unit: `261.63` is turned down and `261.63Hz` is what you write. That is a change to what people already type, and to what every saved project holds, so the saved format carries a step that gives a stored bare number its unit.

Nothing changes about how a chord is written against the base note. The base note still comes out as one frequency, and the chord is read against that frequency exactly as now: cent values, ratios, and steps move with it, while a note name with an octave and a frequency stay where they are.

## Worked examples

The chord `0, 386.3, 702` is in the chord field throughout.

- **`C4+7`** — accepted, new. The base note lands 7 cents above C4, at 262.685301 Hz, and the reading beside the label says `262.69 Hz`. The chord sounds 262.685 / 328.353 / 393.994 Hz where under `C4` it sounded 261.626 / 327.031 / 392.438 Hz. The tab is still named `C4-G4`, since tab names snap to the nearest quarter tone.
- **`261.63Hz`** — accepted, new. 261.63 Hz, and the same pitch as writing `261.63` was before. `A4-3.5hz` gives 436.5 Hz, and `A4+40-15` gives 446.44 Hz, 25 cents above A4.
- **`19@C4(4)`** — accepted, new. Four steps of nineteen to the octave above C4: 252.63 cents, 302.73 Hz. The scale named here places this one pitch and nothing else — the divisions of the octave beside the results are untouched, and a plain number in the chord field is still a cent value.
- **`261.63`** — turned down, where today it was 261.63 Hz. The field says the unit it needs: `"261.63" needs its unit: write 261.63Hz`.
- **`5/4`**, **`+700`**, **`G`** — turned down. Each needs a pitch to count from, and the base note is what such a term would be counted from.
- **`4:5:6`** — turned down. It names a chord, not one note.
- **A chord holding an absolute note.** Chord `G3, 400` against `C4` sounds 196.00 and 329.63 Hz. Move the base note to `C4+7` and G3 still sounds 196.00 Hz while the second note moves to 330.96 Hz. Pinned chords do not move at all.
- **The chord history.** Enter `0 386.3 702` against `C4`, then set the base note to `261.625565Hz` and enter the same chord. One entry, not two, since the two base notes name the same pitch; the entry reads `@261.625565Hz`, the way it was last written.

## Questions and answers

**1. What does a bare number mean in the base note field?** Answered: it stops being accepted. A frequency carries its unit — `261.63Hz` — for consistency with the one language. The saved format carries a step that gives a stored bare number its unit, and the field's placeholder becomes `C4 or 261.63Hz`.

**2. What are relative forms measured from — `5/4`, `+700`, a name with no octave?** Answered: they are turned down, named back as needing a pitch to count from. Only self-anchoring expressions are accepted.

**3. Does the field keep what you typed, or rewrite it?** Answered by 2: it keeps what you typed, since there is nothing left to resolve.

**4. What happens to an expression naming more than one note?** Answered, and answered wider than the question: draw a hard distinction between a fixed note expression, a note expression, and a chord expression, name it in the code and in the documents, and let the base note field take only the first. A chord expression is turned down because it is not a fixed note expression.

**5. When are two base notes the same, for the chord history?** Answered: by the pitch they land on, so `C4` and `261.625565Hz` file one entry.

**6. Is the split right — this request only widens one field?** Answered yes. The chord parser stays the single definition of what a note expression is, and `note-base-syntax`, `fraction-syntax`, and `fuzzy-ratio-syntax` each widen it without touching the base note field. Naming the three kinds is nonetheless a change to the shared language, which this request lands.

## Decided without asking

- The reading beside the label stays hertz only. It already says where the expression landed; putting a note name there is `fix-note-naming`'s work.
- The usable span of frequencies, 0.001 Hz to 1 MHz, is unchanged, and so is the prompt an empty field gives.
- `C-1` stays turned down, but for a new reason: it is the name `C`, carrying no octave, with an offset of one cent hung on it, and so has nothing to count from. The criterion saying so is rewritten to say that.
- A stored base note that is a plain decimal number gains its unit. Anything else stored is carried through unchanged, including text that read as nothing before and reads as nothing now; such a project still opens, and its base note field shows the message it always did.
- Error wording comes from one place. A plain number, a relative expression, and a chord expression each get their own message, and anything else is named back by the chord parser's own words rather than by a second vocabulary.

## The plan

Base commit: `9a58298`.

### What the app does once this lands

The base note field takes any fixed note expression: a note name with an octave, a frequency carrying its unit, either of those with offsets in cents or hertz hung on the end, and a bracketed group standing on such a pitch. It turns down a plain number, naming the unit it needs; an expression that must be counted from something, naming what it is missing; and an expression holding more than one note, saying it names a chord rather than one note. Everything else on the page reads the base note as it always did.

Two chords are the same entry in a tab's chord history when they are written the same and their base notes name the same pitch, so moving from `C4` to `261.625565Hz` and entering the same chord moves the entry rather than adding one.

### Which files change

- **`src/lib/noteExpression.ts` — new.** Names the three kinds and holds two readings. `readNoteExpression(text, referenceHz)` gives the one pitch a note expression names, in cents against the reference, or the reason it names no single note. `readFixedNoteExpression(text)` gives the frequency a fixed note expression names, or the reason it is not one, and keeps the usable-range check. Fixedness is decided by what an expression means, never by its shape: the text is read against two trial base notes far apart and must name the same pitch both times, by the same hertz-writing the app already uses to decide when two notes are one note. This is what makes the reading right under composition — any note expression may be anchored on any other, and the whole is fixed only when the chain of anchors ends in something absolute. `5/4@440Hz` names one pitch wherever the base note stands and is taken; `5/4@(12(4))` is a good expression that moves with the base note and is turned down. No check on the text could tell those two apart, and one that tried would let the second into the field, after which the tab would move whenever its own base note moved. It also means every widening of the chord parser reaches this reading with no work here.
- **`src/lib/parseReferencePitch.ts` — deleted**, with its four callers (`useChordsThatFit`, `useTabNames`, the reducer, `projectFile`) reading a fixed note expression instead. The result shape is unchanged, so the callers change by one line each.
- **`src/lib/canonicalChord.ts`.** `sameNote` is written on `readNoteExpression`, so the middle kind has a real user and one place decides what a single note is. A new `sameFixedNote(one, other)` says when two base notes name the same pitch, needing no reference since both stand on their own.
- **`src/store/reducer.ts`.** The chord history compares two entries' base notes with `sameFixedNote`, falling back to the same trimmed text when neither names a pitch, so a chord entered while the base note reads as nothing is still filed once.
- **`src/components/EnteredChordsMenu.tsx`.** Marks the entry the fields are showing by the same comparison, so the mark and the filing agree.
- **`src/components/ChordInput.tsx`.** The base note placeholder becomes `C4 or 261.63Hz`.
- **`src/store/projectFile.ts`.** `FORMAT_VERSION` rises by one — 13 against master today, keyed at whatever it reads when this is built. One migration step gives a stored base note that is a plain decimal number its unit, in a tab's own base note and in every chord history entry's.

### Criteria added and rewritten in `ACCEPTANCE.md`

The terms paragraph gains the three kinds, appended to the existing list:

> a **fixed note expression** names one pitch on its own, as `C4`, `261.63Hz`, `C4+7`, or `19@C4(4)` do, and is the only thing a base note may be; a **note expression** names one pitch and may be counted from another, so it is every fixed note expression and also `5/4`, `+700`, and `G`, and is what a note name may be; a **chord expression** names more than one pitch, as `4:5:6` does, and is neither of those

The section **Setting the reference pitch** is rewritten. Removed: `A plain number is read as a frequency in hertz.` The section becomes:

> - The base note takes any fixed note expression — one naming a pitch on its own, needing nothing to count from. **[test]**
> - A note name in scientific pitch notation names its pitch, against A4 at 440 Hz in twelve-tone equal temperament. **[test]**
> - A frequency carries its unit: `261.63Hz` names a frequency, and a plain `261.63` is turned down, naming the unit it needs. **[test]** **[browser]**
> - Offsets may be hung on a pitch, in cents or in hertz, so `C4+7`, `A4-3.5hz`, and `C4+40-15` each place the base note. **[test]**
> - A group places the base note on a step of a scale: `19@C4(4)` is four steps of nineteen to the octave above C4, and the divisions beside the results are left alone by it. **[test]**
> - An expression needing a pitch to count from is turned down and says so, since the base note is what such a term would be counted from: a ratio such as `5/4`, an offset with nothing before it such as `+700`, and a name carrying no octave such as `G`. **[test]**
> - A pitch anchored on another is fixed only when the chain of anchors ends in a pitch standing on its own, so `5/4@440Hz` places the base note while `5/4@(12(4))` is turned down for moving with the base note it would be counted from. **[test]**
> - An octave is read only where it is written against the note name, so `C-1` is the name `C` with an offset of one cent and is turned down for having nothing to count from. **[test]**
> - An expression naming more than one note is turned down as naming a chord rather than one note, so `4:5:6` and `C4 E4` are not base notes. **[test]**
> - Sharps and flats are accepted, including several on one note and both spellings of one pitch. **[test]**
> - A lower-case letter and `s` for a sharp are accepted. **[test]**
> - The field shows the frequency the entry reads as. **[browser]**
> - An unreadable entry is named back to you and stops the search. **[test]** **[browser]**
> - A frequency at or below zero, or one landing outside any usable frequency, is turned down. **[test]**

The chord history section gains:

> - Two chords are the same entry when they are written the same and their base notes name the same pitch, so a chord entered against `C4` and again against `261.625565Hz` is one entry, reading as it was last written. **[test]**

The saved-project section gains:

> - A project written before a base note had to carry its unit opens with each base note reading the pitch it always did, in the tab and in every chord history entry. **[test]**

### Tests

- `src/lib/noteExpression.test.ts` — the three kinds. Fixed and accepted: names with octaves and accidentals, `261.63Hz` in either case of the unit, offsets in cents and in hertz, offsets following one another, a group on a scale, a group whose pitch itself carries an offset. Turned down: a plain number, and by the message naming the unit; `5/4`, `+700`, `G`, `C-1`, each by the message naming what it must be counted from; `4:5:6`, `C4 E4`, and `19@C4(0 4 9)`, each as a chord rather than a note; text naming nothing; an empty field; a pitch outside the usable span.
- The same file covers composition, with a pitch anchored on another: taken when the chain ends in something absolute, turned down when it ends in the base note. Written against whatever anchoring the chord parser accepts on the day it is built — `19@C4(4)` against `19@(4)` today, and `5/4@440Hz` against `5/4@(12(4))` once `note-base-syntax` has landed. The case is a case about meaning, so it holds either way and grows rather than changes.
- `src/lib/canonicalChord.test.ts` — `sameFixedNote` on `C4` against `261.625565Hz`, on `C4` against `C4+7`, and on text naming no single pitch.
- `src/store/reducer.test.ts` — the same chord entered against `C4` and then against `261.625565Hz` leaves one history entry, holding the newer text.
- `src/store/projectFile.test.ts` — the new version joins the walk-forward test, and a version-12 project holding `261.63` as a tab's base note and in a history entry reads back as `261.63Hz`, naming the same pitch.
- `src/lib/parseReferencePitch.test.ts` is retired into the new file, its bare-number cases flipping from accepted to turned down.

### Confirmed in the running app

- Type `261.63` into the base note field: the message names the unit and the results stop. Type `261.63Hz`: the reading says `261.63 Hz` and the results come back.
- Type `C4+7`: the reading says `262.69 Hz`, the chord's frequencies move by 7 cents, and the tab keeps its name.
- Type `4:5:6`: turned down as a chord rather than a note.
- Enter a chord against `C4`, set the base note to `261.625565Hz`, enter the same chord, open the chord history: one entry, and it is the one marked.
- Open a project saved before this change and confirm its base note reads the pitch it always did.

### Other documents

- **`README.md`** — the `0 cents =` bullet under "What each control does" is rewritten to say the field takes any pitch that stands on its own, with the unit needed on a frequency. The chord section's mention of the reference pitch is unchanged.
- **`FORMAT.md`** — the new version added to the walk-forward paragraph and the six steps followed; `chord.referencePitch` described as a pitch standing on its own, with a frequency carrying its unit.
- **`ARCHITECTURE.md`** — `noteExpression.ts` joins the files carrying the vocabulary the rest of the app speaks in, as the place the three kinds of written pitch are told apart.

### Where this meets the other live requests

- **`note-base-syntax`** widens what a pitch may be anchored on, to `19@(<noteExpr>)(...)`, and reached the compositional rule independently. It lands after `any-chord-expression-is-a-representation`. The base note field inherits its widening with no change here: an anchored pitch arrives, and the two-trial reading takes it or turns it down by where its chain of anchors ends.
- **`fraction-syntax`** — a fraction is always relative to the base note, so it is a note expression and never a fixed one, and stays out of the base note field by the rule rather than by a special case. Its crash fix is in the chord parser, which this request does not touch.
- **`fuzzy-ratio-syntax`** adds offsets inside ratios, which make chord expressions. They stay out of the base note field for naming more than one note.
- **`fix-note-naming`** waits on this. One line of that request is superseded by the answer here: it says every note name it derives must be inputtable into the base note field, but the agreed rule is that a note name may be any note expression, and only a fixed one goes in the base note field. Its derived names `4/3-10` and `3@(12(4))(5)+600` are note expressions, not fixed ones. That request should be reworded before it is planned; this one does not settle it.
- **`chord-offset-slider`** is untouched: the base note moves relative notes only, the bend moves every note, and that split is unchanged.
- **`update-playback-on-commit`** has merged, so keeping the base note field re-makes the sound. A base note the migration cannot give a unit to reads as nothing, and the sound falls back exactly as it does for any unreadable base note today.
