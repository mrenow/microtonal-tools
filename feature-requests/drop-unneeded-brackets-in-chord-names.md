# A chord's written name should drop brackets it does not need

## As it was written

> chord names should drop unneceessary parentheses: 66:64:81:121@((150)@C4) = 66:64:81:121@150@C4

## Area

The one place a chord is written back to text, and the display text derived from it.

## Status

Planned 10 August 2026, against `main` at `c9ec432`. Nothing was asked of the author: the pipeline is running on its own, so every question below was settled here and is recorded with what was rejected, so anyone reading this file can reverse it.

## The confirmed reading

A chord written back out should carry a bracket pair only where dropping it would change what the text reads back as. Today the app writes two nested pairs round a pitch that itself counts from another pitch — `35:32:40:48@((150)@C2)` — where one pair is enough. **The inner pair is not one of the two that can go**, and the equality in the request as written is false; the two texts are different chords. What can be delivered is one pair off every such name, everywhere a chord or a note is written down or drawn.

This changes the **chord representation** and the **chord display text** together, because one printer makes both. It needs no format step: a representation stored before this lands keeps its brackets, still reads, and is the same chord as the shorter spelling, sameness being decided by the pitches named rather than by the text.

### The request's own example, worked

Reproduced in the running app, not reasoned from the code. Chord field `0 150 400 700`, base note `C2`, Anchor note set to the note typed `150`. The Chord column of **Chords that fit** draws, and the row's full written form is:

```
35:32:40:48@((150)@C2)
48:44:55:66@((150)@C2)
```

So the shape the author complained about is on screen, not merely in storage. Three shorter spellings were measured against the reader:

| text | reads? | what it means |
| --- | --- | --- |
| `66:64:81:121@((150)@C4)` | yes | the chord on 150 cents above C4 — what the app writes today |
| `66:64:81:121@(150)@C4` | **no** today, **yes** after this change | the chord on 150 cents above C4 — the same chord |
| `66:64:81:121@150@C4` | no today; yes after this change | the chord on **C4** — a different chord |
| `66:64:81:121@(150@C4)` | yes | the chord on **C4** — a different chord |

**The request's equality does not hold.** `150@C4` is a chord of one whole number standing on C4, which is C4 itself; that is the rule GRAMMAR.md calls load-bearing, and it is the only reason `400@C4` is C4 rather than 400 cents above it. So the lone whole number keeps its brackets and the name comes out `66:64:81:121@(150)@C4` — one pair shorter, not two. That is the honest ceiling of this request.

### Four worked examples of what changes

Every one of these was run through the app's own reader and printer, and the frequencies checked against two base pitches far apart.

1. **The author's chord.** Chord field `0 150 400 700` on a C2 tab, Anchor note `150`. Today the table, the strip, the plot and a pin all read `35:32:40:48@((150)@C2)`. After: `35:32:40:48@(150)@C2`. Same four frequencies (0, 150, 400, 700 cents above C2), same chord, two characters and one nesting level fewer.
2. **A note of a chord borrowed from another scale.** Chord field `5/4@(12(4))` on a C4 tab. The note's written-out name is `5/4@(12(4)@C4)` today and `5/4@12(4)@C4` after; both sound 786.3137 cents above C4, and both read back into the base note field as that pitch.
3. **A note of a scale chord standing on a note of yours.** The written-out name of the second note of `19(0 6 11)` held on `150` is `19(6)@((150)@C2)` today and `19(6)@(150)@C2` after — 528.9474 cents above C2 either way.
4. **What does not change.** `(150)@C2`, `(400)@C4`, `(0 400 700)@C4` and `((0)@300)@C4+10` all keep every bracket they have. Dropping `(400)@C4` to `400@C4` moves the note from 400 cents above C4 onto C4; dropping `(0 400 700)@C4` to `0 400 700@C4` loses a note. Both were measured, both are refused by the round trip that decides this.

### The rule, in one sentence

A pitch written after an `@` is printed bare and read back where it stands; brackets go on exactly when what comes back is not the pitch that went in. That is the same mechanism already deciding the terms before the `@`, applied to the other side of it — printing bare, reading back, and bracketing on a mismatch — so the reading order stays stated in one place.

### The second half: a chord of whole numbers reads its pitch like every other term

The printer alone does not reach the author's example. A pitch after a general `@` is read as the term it is, so `5/4@12(4)@C4` reads; a pitch after a **chord of whole numbers**' `@` is read by the pitch-only reading, which cannot read a pitch that counts from another pitch, so `66:64:81:121@(150)@C4` is refused today with *"(150)@C4" is not a step, a note, a frequency, or a ratio*. ACCEPTANCE.md already claims "a bracketed expression may stand wherever one pitch may stand" and GRAMMAR.md already claims "every place that takes a pitch takes the same things"; this is the place where that is not true.

So a chord of whole numbers reads its pitch by the same rules as any other term. Measured against twenty-one anchor texts, this changes **nothing that reads today** — every anchor the pitch-only reading accepts is read to the identical shape by the term reading. It only turns four refusals into readings:

| anchor after a chord of whole numbers | today | after |
| --- | --- | --- |
| `(150)@C4` | refused | 150 cents above C4 — the win |
| `150@C4` | refused | C4, a chord of one whole number standing there |
| `1@440Hz` | refused | 440 Hz, likewise |
| `2:3` | *"is not a step, a note, a frequency, or a ratio"* | *"2:3" names more than one note* |
| `19@G3(0 6)` | *"is not a step…"* | *"19@G3(0 6)" is now written "19(0 6)@G3"* |

## Questions, all settled here

**1. Can the request's example be delivered as written — `66:64:81:121@150@C4`?**
No. Answer taken: deliver `66:64:81:121@(150)@C4`, one pair shorter. Rejected: making a lone whole number before an `@` read as a step when it stands in a pitch position. That would give the author the exact text they asked for, and it was rejected because it makes brackets change meaning rather than only group — `4:5:6@1@440Hz` would be 1 cent above 440 Hz while `4:5:6@(1@440Hz)` stayed 440 Hz — and because it would contradict the rule the whole reading order rests on.

**2. Should `66:64:81:121@150@C4` be left unreadable, so nobody types it expecting 150 cents?**
Answer taken: let it read, meaning the chord on C4. Rejected: a rule refusing a chord of whole numbers as somebody else's anchor, purely to protect against that misreading. It would be a second statement of the reading order, and the same trap already exists for every other kind of term — `5/4@150@C4` reads as 5/4 above C4 today. Consistency was preferred to a guard that only one shape gets.

**3. Should brackets a reader typed be tidied away too, as stray colons already are?**
Answer taken: no. Text a reader types keeps its brackets. Measured counterexample: `C5 (+400)` sounds C5 and 400 cents above the base note, while `C5 +400` sounds C5 and 1600 cents above it, because a step behind a plus that leads its list counts from the pitch rather than from the note before it. Brackets a reader types can carry meaning; the colons rule has no such case. This request is about what the app writes.

**4. Does this need a saved-format step?**
Answer taken: no. Sameness is decided by the pitches named, not by the text, so a pin stored as `35:32:40:48@((150)@C2)` and one newly written as `35:32:40:48@(150)@C2` are one chord, one pin, one row. Old text keeps its brackets until something rewrites it. Rejected: a migration rewriting every stored representation, which would buy only tidier storage and risk moving a pin.

**5. Is the shorter spelling always easier to read?**
Not always, and the cost is taken knowingly. A results row reading `1@(1/2@C2)` today — seen live in the running app — becomes `1@1/2@C2`. That is flatter but denser. Answer taken: one rule, applied everywhere, checked by round trip. Rejected: dropping brackets only in the shapes that look better, which would be a second rule with nothing to test it against.

## The plan

### What the app does once this lands

Wherever a chord or one of its notes is written down or drawn — the Chords that fit table, the pinned strip, the plot, the chord history, a pin in a saved project, a note's name, a note's volume slider — a pitch that itself counts from another pitch is written without brackets round it. The author's chord is named `35:32:40:48@(150)@C2` rather than `35:32:40:48@((150)@C2)`. Every name still reads back as the chord it names, and every name still goes into the chord field or the base note field and sounds what it says. Brackets that hold a lone whole number, or hold several terms together, stay exactly where they are. A chord of whole numbers now accepts anything after its `@` that any other term accepts.

### Which files change, and what each change is

- **`src/lib/writeChordExpression.ts`** — the pitch side of an `@` gains the round trip the terms side already has. The pitch is settled first, with the terms held in brackets so nothing before the `@` can steal the split at the first `@`; then the terms are settled against the pitch as chosen. A written form handed in from outside the reading is compared by reading its own text, and one that does not read keeps the brackets it gets today. `sameShape` and `withoutIdleBrackets` are reused unchanged — they already treat brackets holding one term and naming no scale as the term they hold, which is what makes the comparison come out right.
- **`src/lib/noteRepresentation.ts`** — the two helpers that decide brackets ahead of the printer go, and the pitch is handed to the printer as the shape it is. `pitchStandingOn` reads the text it is given instead of deciding brackets over it, falling back to carrying it whole only where it does not read. This makes the file's own docstring true: brackets before an `@` are the printer's to decide and are not settled a second time here.
- **`src/lib/readChordExpression.ts`** — a chord of whole numbers reads what follows its `@` as the term it is, the way every other `@` already does.
- **`src/lib/chordGrammar.ts`** — a chord of whole numbers may stand on any term, not only on a pitch.
- **`src/lib/parseChordInput.ts`** — the pitch a chord of whole numbers stands on is sounded as the one pitch it must name, which is what already gives *names more than one note* for every other anchor.
- **`src/lib/chordRepresentation.ts`** — a chord fitted onto a scale is built as the shape it is and handed to the printer, rather than joined together as text, so the one rule decides its brackets too. The places that read a written form's own pitch back out are checked against a pitch that may now be anchored.
- **`GRAMMAR.md`** — the pitch production says that a pitch counting from another pitch may stand bare after an `@` as well as bracketed; "The reading hands back the shape it read, and one writer prints it" gains the pitch side of the round trip; "A chord of whole numbers need not ascend" has its `6:4:5@((700)@C4)` corrected to `6:4:5@(700)@C4`; "What each note is called" has `3(5)@(12(4)@C4)` corrected to `3(5)@12(4)@C4`.
- **`README.md`** — the sentence about a bracketed expression standing where a pitch stands says that the app writes such a pitch without brackets where it can, and gives `5/4@12(4)@C4`. The bracketed spellings stay as things a reader may type.
- **`ARCHITECTURE.md`** — no change; no code lands anywhere new.
- **`FORMAT.md`** — no change and no version step, for the reason in question 4.

### Criteria in ACCEPTANCE.md

Three are rewritten. Under "Naming one note of a chord":

> - A term read inside a group is named with its context restored around it, so a step of a three-division group counted from the fourth step of a twelve-division group is named `3(5)@12(4)@C4`. **[test]**

Under the anchor-note section:

> - The pitch such a chord is written against is the note representation of the note of yours that produced it, bracketed only where it would otherwise read back as something else, so `4:5:6@C4` and `6:4:5@(700)@C4` are both written out in full. **[test]** **[browser]**

Under the reading rules:

> - A ratio chord sits on the pitch named after an `@` — a cent value, a note name, a frequency, or any expression naming one pitch, bracketed or not — keeping its intervals wherever it sits. That pitch is where its first whole number stands before any offset on that number. **[test]**

Four are added. Under the reading rules, beside the bracketed-pitch criteria:

> - A pitch that itself counts from another pitch may stand after an `@` without brackets round it, so `5/4@12(4)@C4` and `35:32:40:48@(150)@C2` read, and read as the same chords as the bracketed spellings. **[test]**
> - A chord of whole numbers reads what follows its `@` by the same rules as every other term, so an anchor naming more than one note is named back as naming more than one note rather than as no term at all. **[test]**

Under "Naming one note of a chord":

> - A written-out chord or note carries a bracket pair only where dropping it would change what the text reads back as, so `35:32:40:48@(150)@C2` is written rather than `35:32:40:48@((150)@C2)`, while `(150)@C2` and `(0 400 700)@C4` keep the brackets that hold them together. **[test]** **[browser]**
> - A chord written down before this rule keeps its brackets and is the same chord as the shorter spelling of it, sameness being decided by the pitches named, so a pin saved either way is one pin. **[test]**

Line 268 — *A term a chord of whole numbers would swallow whole is bracketed before its anchor, since `400@C4` names C4 rather than 400 cents above it* — stands unchanged and is what stops this going one pair further.

### Tests

Following CONTRIBUTING.md, all beside the code they cover in `src/lib`:

- **`writeChordExpression.test.ts`** — a pitch that counts from another pitch is written bare (`5/4@12(4)@C4`, `35:32:40:48@(150)@C2`, `19(6)@(150)@C2`); a lone whole number and several terms keep their brackets (`(400)@C4`, `(0 400 700)@C4`); a chained pitch that would re-nest keeps them (`(5/4@(12(4)))@C4`); a written form handed in that does not read keeps the brackets it has today.
- **`parseChordInput.test.ts`** — the shorter spelling of each name above sounds the same frequencies as the longer one, against two base pitches far apart; `66:64:81:121@(150)@C4` sounds the chord on 150 cents above C4 and `66:64:81:121@150@C4` sounds it on C4; an anchor naming more than one note after a chord of whole numbers is named back as naming more than one note; every anchor that reads today reads to the same pitch after the change; a reader's own brackets are untouched, `C5 (+400)` and `C5 +400` still parting company.
- **`noteRepresentation.test.ts`** — the note names of examples 2 and 3 above, and that each reads back to the pitch it names.
- **`chordRepresentation.test.ts`** — a chord fitted onto a scale on an anchored base note comes out with the brackets the rule gives it; a stored representation carrying the old brackets and a newly written one are the same chord.
- **`displayText.test.ts`** — the drawn text of the author's chord is `35:32:40:48@(150)@C2`, and the anchor is still dropped where it stands on the reference pitch.

### Criteria needing the running app

- **The author's chord, end to end.** Chord field `0 150 400 700`, base note `C2`, Anchor note `150`. The Chords that fit table must read `35:32:40:48@(150)@C2` where it reads `35:32:40:48@((150)@C2)` on `c9ec432`. Pin that row and confirm the strip and the plot say the same, put it back in the chord field with the row's own control and confirm the same four notes sound, read off the live audio graph.
- **A pin saved with the old brackets stays one pin.** Save a project on `c9ec432` with that row pinned, open it after the change, and confirm one pin, drawn once, and that pinning the same row again toggles that pin off rather than adding a second.

### Where this meets the other live requests

- **`normalize-note-letter-case`** shares `src/lib/noteRepresentation.ts` and the printer with this request. The board already has them planned apart and built one after the other; this one should land first, since it moves the bracket decision out of that file and the case rule then has one fewer thing to work around.
- **`app-crashes-on-extreme-frequencies`** names reading a chord and working out its pitches as its area, so it may touch `parseChordInput.ts`. No overlap in what each changes — that one is about a frequency running away, this one about where the pitch after an `@` is read — but whichever lands second re-reads that file.
- **`migrate-the-lowest-number-limit`**, **`a-box-for-the-filter-limit`** and **`more-colours-up-to-sixteen`** touch nothing this touches.
- No overlap in ACCEPTANCE.md with any of the four: this rewrites lines in the chord-reading and note-naming sections only.

### Base commit

Planned against `main` at `c9ec432`.
