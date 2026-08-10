# A chord's written name should drop brackets it does not need

## As it was written

> chord names should drop unneceessary parentheses: 66:64:81:121@((150)@C4) = 66:64:81:121@150@C4

## Area

The one place a chord is written back to text, the reading order behind it, and the display text derived from it.

## Status

Planned 10 August 2026 against `main` at `7ce0045`; no code has moved since `c9ec432`, only plan files. Replanned once, after the author changed the rule the first plan rested on.

## The rule the author changed, and what it replaced

The first plan was built on the rule that a chord of whole numbers is tried before the split at `@`, so that a lone whole number standing before an `@` is a one-note chord sitting on that pitch. On that rule `400@C4` was C4, the example in the request could not be delivered as written, and the plan said so. The author's reply, in their own words:

> Huh? no. 400@C4 should definitely be equal to C4+400. If there is no colon, then it's not a ratio chord.

and, when the composition question was put back to them: `@` should compose offsets associatively, and today it does not, because the same symbol carries a second operation.

**So the promotion of a lone whole number is retired deliberately, not overlooked.** A chord of whole numbers needs a colon. A whole number with no colon is a step of the scale in force wherever it stands, anchor position included. `400@C4` is 400 cents above C4. The request's example is then deliverable exactly as written.

That `@` composes was measured rather than assumed, using bracketed stand-ins that read today exactly as the bare spellings will read afterwards:

| grouped to the right | grouped to the left | both come to |
| --- | --- | --- |
| `(150)@(100)@C4` | `((150)@100)@C4` | 250 cents above C4 |
| `(150)@(100)@(50)@C4` | `((150)@(100))@(50)@C4` | 300 cents above C4 |
| `5/4@(12(4)@C4)` | `(5/4@12(4))@C4` | 786.3137 cents above C4 |

The reading order keeps one job and loses the other: a term carrying a colon is still tried as a chord of whole numbers before the split at `@`, which is why `4:5:6@C4` keeps its whole numbers rather than being read as three terms counted from C4. Nothing else rests on the order.

## The confirmed reading

A chord written back out carries a bracket pair only where dropping it would change what the text reads back as. With the promotion gone, most of the pairs the app writes today are exactly that kind of nothing.

This changes the **chord representation** and the **chord display text** together, because one printer makes both. It also changes the reading, so it **needs a format step and a migration**: one shape of text already sitting in people's saved projects means something different under the new rule.

### The request's own example, worked

Reproduced in the running app before anything was planned. Chord field `0 150 400 700`, base note `C2`, Anchor note set to the note typed `150`. The base note was the one the page already held, read back off the field rather than set — the planners share one browser and the page carried another session's project — so set all three yourself before reproducing this. The Chord column of **Chords that fit** reads:

```
35:32:40:48@((150)@C2)
48:44:55:66@((150)@C2)
```

After this lands, the same row reads `35:32:40:48@150@C2`, and the request's own example is delivered character for character: `66:64:81:121@((150)@C4)` becomes `66:64:81:121@150@C4`, naming the same four pitches.

Both pairs go, for two separate reasons:

- the inner pair round `150` goes because a lone whole number is now a step, so `150@C4` already is 150 cents above C4;
- the outer pair goes because the printer now settles the pitch side of an `@` by the same round trip it already uses on the terms side, and because a chord of whole numbers now reads what follows its `@` the way every other term does.

### Four worked examples

Each was run through the app's own reader and sounded against two base pitches far apart.

1. **The author's chord.** `35:32:40:48@((150)@C2)` becomes `35:32:40:48@150@C2`. Four notes at 0, 150, 400 and 700 cents above C2 either way.
2. **A note typed as a cent value.** On a C4 tab, the notes of `0 435 702` are written out in full as `C4`, `(435)@C4`, `(702)@C4` today and as `C4`, `435@C4`, `702@C4` after. All at 0, 435 and 702 cents, unchanged.
3. **A note borrowed from another scale.** Chord field `5/4@(12(4))` on a C4 tab. The note's written-out name is `5/4@(12(4)@C4)` today and `5/4@12(4)@C4` after; 786.3137 cents above C4 both ways. A step of a three-division group counted from the fourth step of twelve is `3(5)@12(4)@C4` rather than `3(5)@(12(4)@C4)`, and a step of zero inside a four-division group is `4(0@3)` rather than `4((0)@3)`.
4. **What keeps its brackets.** `(0 400 700)@C4` keeps them, because without them the three terms are three terms rather than one thing counted from C4. `(5/4@(12(4)))@C4` keeps them, because bare it re-nests the other way round. Both measured, both refused by the round trip.

### The one text that changes meaning

Measured, not reasoned. A **chord of one whole number standing on a pitch** is the only written form whose pitches move:

| stored text | today | under the new rule |
| --- | --- | --- |
| `1@(1/2@C4)` | −1200.0000 cents | −1199.0000 cents |
| `1@261.625565Hz` | 0.0000 cents | 1.0000 cents |
| `1+10@C4` | 10.0000 cents | 21.0000 cents |

This is live, not hypothetical: with a base note of `C4` and the chord field holding `1/2`, the results table draws a row whose written form is `1@(1/2@C4)`, and pinning, playing or putting that row back in the field stores exactly that text. **This was read off a browser the planners share, and the page had been left by another planner's session rather than being a first visit** — the base note it carried was spelled `c4` in lower case, which is that planner's own subject and no part of this. Case moves no pitch, so every figure here stands, but reproduce it by setting the base note and the chord field yourself immediately before reading anything off the page. `chord-display-decimal-places` had already recorded the same shape from the other side — it kept a one-number chord's pitch precisely because `1@261.625565Hz` would otherwise read as the step `1`. Under the new rule it does.

Every other written form the landed builds put into saved projects reads to identical pitches before and after, checked one by one: `(435)@C4`, `(702)@C4`, `4((0)@3)` from `fix-note-naming`; `6:4:5@((700)@C4)` from `pin-chord-on-a-note`; `19(0 6 11)@G3`, `4:5:6@440Hz`, `(0 400 700)@C4`, `11+10:16:24+30@300`. **The two builds that learned the hard way that a lone whole number before an `@` must be bracketed wrote the bracketed form, and the bracketed form is safe.** Nothing they wrote drifts.

## Questions, all settled here

The pipeline is running on its own and nothing was put to the author beyond the rule they changed themselves. Everything below was decided here and is recorded so it can be reversed.

**1. What happens to a chord of one whole number?**
There is no longer any way to write one, since the pitch alone says everything it said. A chord of whole numbers must carry at least two numbers. A one-note answer of the search is written as the pitch it stands on — `1/2@C4` rather than `1@(1/2@C4)` — which is shorter and reads back to the same note. Rejected: keeping the one-number form under some other spelling. There is none: `(1)@X` now means one cent above X, and inventing a marker to say "this is a chord" would be a new syntax to serve a form that carries no information.

**2. What happens to text already saved?**
A format step, and a migration rewriting a lone whole number standing on a pitch into that pitch. Rejected: leaving saved text alone, which would move a pin by a cent silently — the worst kind of failure, since the pin still draws and still plays and only sits in the wrong place. Rejected: migrating only pins, since the same text reaches the chord field through the row's own "put in the chord field" control and reaches the chord history from there.

**3. Should a reader's own typed text be migrated too?**
Yes, by the same pass and for the same reason: a tab's chord field can hold text the app wrote. A project carried forward keeps the pitches it had, and the new rule applies to what is typed from then on. Rejected: leaving typed text alone as the reader's own, which would silently move any tab holding a one-number chord.

**4. Should brackets a reader typed be tidied away?**
No. Only brackets the app writes are dropped. Measured counterexample: `C5 (+400)` sounds C5 and 400 cents above the base note, while `C5 +400` sounds C5 and 1600 cents above it, because a step behind a plus leading its list counts from the pitch rather than from the note before it. Brackets a reader types can carry meaning.

**5. Is the shorter spelling always easier to read?**
Not always, and the cost is taken knowingly. A chain such as `5/4@12(4)@C4` is flatter but denser than `5/4@(12(4)@C4)`. One rule, applied everywhere, checked by round trip, was preferred to dropping brackets only in the shapes that look better, which would be a second rule with nothing to test it against.

**6. Does anything stop reading that reads today?**
Only the shape in question 1, and only in the sense that it now means something else. Twenty-one anchor texts were read both by the pitch-only reading a chord of whole numbers uses today and by the full term reading it will use, and every one that reads today reads to the identical shape. Two refusals become better messages: an anchor of `2:3` is named back as naming more than one note rather than as no term at all, and `19@G3(0 6)` is named back with the terms-first spelling.

## The plan

### What the app does once this lands

A whole number with no colon is a step of the scale in force wherever it stands, so `400@C4` is 400 cents above C4 and `C4+400` names the same pitch. A chord of whole numbers needs a colon. Anchors compose: `150@100@C4` is 250 cents above C4, and grouping it either way comes to the same pitch.

Wherever a chord or one of its notes is written down or drawn — Chords that fit, the pinned strip, the plot, the chord history, a pin in a saved project, a note's name, a note's volume slider — the brackets that are there only to hold a lone whole number, or to hold a pitch that counts from another pitch, are gone. The author's chord is named `35:32:40:48@150@C2`. Brackets holding several terms together stay. Every name still reads back as what it names, and still goes into the chord field or the base note field and sounds what it says.

A project saved before this opens on the pitches it always had.

### Which files change, and what each change is

- **`src/lib/readChordExpression.ts`** — a chord of whole numbers is taken only where the numbers carry a colon; a whole number standing alone falls through to the split at `@` and then to the pitch reading, as any other term does. A chord of whole numbers reads what follows its `@` as the term it is, the way every other `@` already does.
- **`src/lib/chordGrammar.ts`** — a chord of whole numbers holds two numbers or more, and may stand on any term rather than only on a pitch.
- **`src/lib/parseChordInput.ts`** — the pitch a chord of whole numbers stands on is sounded as the one pitch it must name, which is what already gives *names more than one note* for every other anchor.
- **`src/lib/writeChordExpression.ts`** — the pitch side of an `@` gains the round trip the terms side already has: the pitch is settled first, with the terms held in brackets so nothing before the `@` can steal the split at the first `@`, and then the terms are settled against the pitch as chosen. A written form handed in from outside the reading is compared by reading its own text, and one that does not read keeps the brackets it gets today. `sameShape` and `withoutIdleBrackets` are reused unchanged. The terms side needs no new rule: with the promotion gone, `400@C4` reads back as what it was printed from and the brackets fall off on their own.
- **`src/lib/noteRepresentation.ts`** — the two helpers deciding brackets ahead of the printer go, and the pitch is handed to the printer as the shape it is. `pitchStandingOn` reads the text it is given rather than deciding brackets over it, carrying it whole only where it does not read. This makes the file's own docstring true.
- **`src/lib/chordRepresentation.ts`** — a chord of one whole number is written as the pitch it stands on. A chord fitted onto a scale is built as the shape it is and handed to the printer rather than joined together as text. The three places already guarding the one-number case can drop those guards, there being no such chord.
- **`src/lib/drawnChord.ts`** — a one-note answer of the search is drawn and pinned as its pitch. What the strip and the plot then call such a pin must be looked at in the running app: it is written as a general chord rather than as a chord of whole numbers, and today it reads `1@(1/2@C4)`.
- **`src/store/projectFile.ts`** — a format step, taking the next free version at build time (24 if this lands before the other two requests carrying a step). The migration rewrites, in every stored text a chord or a pitch is read from, each term that is a lone whole number standing on a pitch into that pitch carrying whatever offsets the number carried: `1@(1/2@C4)` becomes `(1/2@C4)`, `1@261.625565Hz` becomes `261.625565Hz`, `1+10@C4` becomes `C4+10`. All three were measured to name the pitch the old text named. It runs at every depth, so `4:5:6@(1@440Hz)` becomes `4:5:6@440Hz`, and leaves any term carrying a colon alone. The fields are each tab's chord text and base note, its pinned chords, its sounding chord, and every chord and base note in its chord history. The version-10 step, which writes a chord of whole numbers of its own, writes the pitch where it has one number.
- **`GRAMMAR.md`** — the shapes say a chord of whole numbers carries two numbers or more; "Everything is case-blind…" says a whole number with no colon is a step wherever it stands; the reading order keeps rule 1 for colon-bearing numbers and loses the `400@C4` consequence, keeping the `4:5:6@C4` one; the writer's section states one reason for bracketing the terms and the pitch-side round trip beside it; the pitch production says a pitch counting from another pitch may stand bare after an `@`; "What each note is called" loses the sentence bracketing a term a chord of whole numbers would swallow, and its `3(5)@(12(4)@C4)` becomes `3(5)@12(4)@C4`; `0, 435, 702` names `C4`, `435@C4`, `702@C4`; the bent names become `C4+7`, `400@C4+7`; and `6:4:5@((700)@C4)` becomes `6:4:5@700@C4`.
- **`README.md`** — the chord-field prose says a whole number needs a colon to be a chord of whole numbers and is a step otherwise, that `400@C4` and `C4+400` are the same pitch, and that anchors compose. The bracketed spellings stay as things a reader may type.
- **`FORMAT.md`** — the version and the new step, with what it rewrites and why.
- **`ARCHITECTURE.md`** — no change; no code lands anywhere new.

### Criteria in ACCEPTANCE.md

Rewritten. Under the reading rules, in place of *"A whole number carrying a pitch after an `@` places one note at that pitch…"*:

> - A whole number is a chord of whole numbers only where a colon parts it from another; on its own it is a step of the scale in force wherever it stands, so `400@C4` is 400 cents above C4 and names the same pitch as `C4+400`. **[test]** **[browser]**

> - A ratio chord sits on the pitch named after an `@` — a cent value, a note name, a frequency, or any expression naming one pitch, bracketed or not — keeping its intervals wherever it sits. That pitch is where its first whole number stands before any offset on that number. **[test]**

Under "Naming one note of a chord":

> - A note typed as a cent value, a frequency, or a step of a group keeps that form: `0, 435, 702` against C4 names `C4`, `435@C4`, `702@C4`, and a note of `19(0 6 11)@G3` names `19(6)@G3`. **[test]**

> - A term read inside a group is named with its context restored around it, so a step of a three-division group counted from the fourth step of a twelve-division group is named `3(5)@12(4)@C4`. **[test]**

Under the anchor-note section:

> - The pitch such a chord is written against is the note representation of the note of yours that produced it, bracketed only where it would otherwise read back as something else, so `4:5:6@C4` and `6:4:5@700@C4` are both written out in full. **[test]** **[browser]**

Removed: *"A term a chord of whole numbers would swallow whole is bracketed before its anchor, since `400@C4` names C4 rather than 400 cents above it"* — the behaviour it describes is gone, and a criterion for something that no longer exists is worse than no criterion.

Added:

> - Anchors compose, so `150@100@C4` is 250 cents above C4 and comes to the same pitch however it is grouped. **[test]**
> - A pitch that itself counts from another pitch may stand after an `@` without brackets round it, so `5/4@12(4)@C4` and `35:32:40:48@150@C2` read, and read as the same chords as the bracketed spellings. **[test]**
> - A chord of whole numbers reads what follows its `@` by the same rules as every other term, so an anchor naming more than one note is named back as naming more than one note rather than as no term at all. **[test]**
> - A written-out chord or note carries a bracket pair only where dropping it would change what the text reads back as, so `35:32:40:48@150@C2` is written rather than `35:32:40:48@((150)@C2)`, while `(0 400 700)@C4` keeps the brackets that hold its terms together. **[test]** **[browser]**
> - A one-note answer of the search is written as the pitch it stands on, there being no chord of one whole number to write. **[test]** **[browser]**
> - A project saved before this rule opens on the pitches it always had: a chord of one whole number standing on a pitch is carried forward as that pitch, so a pin drawn at −1200 cents is still drawn at −1200 cents. **[test]**

### Tests

Beside the code they cover, following CONTRIBUTING.md.

- **`parseChordInput.test.ts`** — `400@C4`, `C4+400` and `(400)@C4` all name 400 cents above C4; `4:5:6` still reads as a chord of whole numbers and `4:5:6@C4` still keeps them; `66:64:81:121@150@C4` names the chord 150 cents above C4; anchors compose, grouped either way, three deep; a chord of one whole number standing on a pitch is that pitch plus one step, with the three measured figures; an anchor naming more than one note after a chord of whole numbers is named back as naming more than one note; every anchor that reads today reads to the same pitch afterwards.
- **`writeChordExpression.test.ts`** — `435@C4`, `4(0@3)`, `5/4@12(4)@C4`, `35:32:40:48@150@C2`, `6:4:5@700@C4` are what comes out; `(0 400 700)@C4` and `(5/4@(12(4)))@C4` keep their brackets; a written form handed in that does not read keeps the brackets it has today.
- **`noteRepresentation.test.ts`** — the names in worked examples 2 and 3, each read back to the pitch it names.
- **`chordRepresentation.test.ts`** — a one-note chord is written as its pitch; a chord fitted onto a scale on an anchored base note gets the brackets the rule gives it.
- **`displayText.test.ts`** — the drawn text of the author's chord is `35:32:40:48@150@C2`, and the anchor is still dropped where it stands on the reference pitch.
- **`src/store/projectFile.test.ts`** — a document at the version before this one, holding `1@(1/2@C4)` as a pin, `1@261.625565Hz` as the sounding chord, `1+10@C4` in the chord field and one of each in the chord history, comes forward naming the same pitches; a colon-bearing chord and a bracketed whole number are carried through untouched; the version is stepped and a document at the new version is left alone.

### Criteria needing the running app

- **The author's chord, end to end.** Chord field `0 150 400 700`, base note `C2`, Anchor note `150`. Chords that fit must read `35:32:40:48@150@C2` where it reads `35:32:40:48@((150)@C2)` on `c9ec432`. Pin the row, confirm the strip and the plot say the same, put it back in the chord field with the row's own control, and confirm the same four notes sound, read off the live audio graph.
- **`400@C4` sounds 400 cents above C4.** Type it in the chord field and read the oscillator frequency off the live audio graph; on `c9ec432` it sounds C4.
- **A one-note answer.** Chord field `1/2` on a C4 tab: the row must read `1/2@C4` where it reads `1@(1/2@C4)` today, and pinning it must draw one note at −1200 cents.
- **A project carried forward.** Save a project on `c9ec432` with the `1@(1/2@C4)` row pinned, sounding, and put back in the chord field; open it after the change and confirm the pin is drawn at −1200 cents, the chord field sounds −1200 cents, and there is one pin rather than two.

### Where this meets the other live requests

- **`normalize-note-letter-case`** shares `src/lib/noteRepresentation.ts` and the printer. The board has them planned apart and built one after the other; this one should land first, since it moves the bracket decision out of that file. Its own examples will need the new spellings.
- **`migrate-the-lowest-number-limit`** and **`a-box-for-the-filter-limit`** both carry a format step. Whichever lands second takes the next free version; none of the three touches the other's fields.
- **`app-crashes-on-extreme-frequencies`** names reading a chord and working out its pitches as its area, so it may touch `src/lib/parseChordInput.ts`. No overlap in what each changes; whichever lands second re-reads that file.
- **`more-colours-up-to-sixteen`** touches nothing this touches.
- In ACCEPTANCE.md this rewrites lines in the chord-reading, anchor-note and note-naming sections only.

### Base commit

Planned against `main` at `7ce0045`. The code is unchanged from `c9ec432`, which every measurement above was taken on.

## Built

Built against `main` at `202af90`, which is `7ce0045` plus the crash guard. Nothing in the plan moved under it: the guard bounds where a note may land and how wide a search may be, and neither touches how a chord is written. The format step is **24 → 25**, the guard having taken no step and the limit migration having taken 24.

**The drift the crash guard's builder flagged did bite one measurement, and it is corrected here.** A new tab opens at a lowest number limit of 24, so the plan's own headline row cannot appear at the settings it was measured at: `35:32:40:48` has 32 under its lowest note. Reproduced instead at a lowest number limit of 35 with the tolerance at its usual 25, chord field `0 150 400 700`, base note `C2`, anchor note `150` — every field set on a page whose storage was cleared first — the row reads **`35:32:40:48@150@C2`**, and `48:44:55:66@150@C2` appears at a limit of 44. Only the settings needed to see the row changed; the spelling is the plan's, character for character.

### Four decisions the builder made, all reversible

1. **A bracket pair holding a pitch alone comes off wherever a pitch stands, whoever wrote it.** The plan gave the pitch side of an `@` a round trip; a round trip alone would still have printed `35:32:40:48@((150)@C2)` back as itself, since those brackets are in the shape that was read. So the printer takes idle brackets — a pair holding one term and naming no scale — off both sides of an `@` before trying the bare text, and puts one pair back only where the bare text reads as something else. This is what makes an old pin read out in the new spelling rather than only a freshly found one. It stops short of the plan's decision 4: a bracket pair holding *several* terms, or naming a scale, is never touched, so `C5 (+400)` still means what it means.
2. **The pitch a chord of whole numbers stands on is now lifted like every other anchor**, which shortens two names. `4(11:10@3)` on a C4 tab named its notes `4((0)@3)@C4` and `4(10/11@3)@C4`; it now names them `4(3)@C4` and `10/11@4(3)@C4`. Same pitches — held by the read-back test that covers every name — and the second says plainly that it is 10/11 above the third step of four. This follows from reading the anchor as the term it is rather than as a bare pitch, which is what the plan asked for.
3. **A pitch handed in from outside that does not read as one term is bracketed** where it was left bare before. A base note field holding `C4 E4` gave the name `435@C4 E4`, which is two terms; it now gives `435@(C4 E4)`, which is one term and is turned down as naming more than one note. Strictly better, and unreachable except from text a reader typed.
4. **The migration strips a bracket pair it no longer needs.** The plan's table says `1@(1/2@C4)` becomes `(1/2@C4)`; it is written `1/2@C4`, which is the same pitch and the same spelling the app now writes for that chord itself.

### Confirmed in the running app

Storage cleared first, every field set before anything was read, frequencies read off the live oscillators.

- **The author's chord, end to end.** Chords that fit reads `35:32:40:48@150@C2`. Pinned, the strip and the plot say the same, and the plot names its notes `150@C2`, `32/35@150@C2`, `40/35@150@C2`, `48/35@150@C2`. Played from the strip: 71.3262, 65.2125, 81.5156, 97.8188 Hz. Put back in the chord field with the row's own control, the field holds `35:32:40:48@150@C2` and sounds those same four frequencies.
- **`400@C4` sounds 400 cents above C4** — one oscillator at 329.6276 Hz, where `c9ec432` sounded 261.6256.
- **A one-note answer.** Chord field `1/2` on a C4 tab with the anchor note on that note: the row is written `1/2@C4` and drawn `1/2`, where it read `1@(1/2@C4)`. Pinned, it draws and sounds one note at −1200.000 cents.
- **A project carried forward.** A version 24 document holding `1@(1/2@C4)` as its chord field, its one pin, its sounding chord and its one history entry — written to storage from a page of the same origin with no app running, since the app rewrites storage as it closes — opens at version 25 with every one of those four reading `1/2@C4`, one pin rather than two, the tab named `C3`, and the pin and the field each sounding −1200.000 cents.
- **Brackets that hold terms together stay:** the same page's own chord pins as `(0 150 400 700)@C2`.

### What the gates say

`pnpm test` 1323 passing, `pnpm build` clean, `pnpm exec oxlint` silent, all on the first attempt.
