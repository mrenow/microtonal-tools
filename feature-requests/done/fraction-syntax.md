# Add fraction syntax

Area: Global

Allow 4/5 to indicate the current base note x 4/5. This would be equivalent to the second note in the chord 4:5.

---

## The author's correction

> Fractional notes appear to crash the app when there are no other notes. That ticket should instead be a fix to the existing functionality — the fractional note is always relative to the base note specified.

## What this request now is

A bug fix, not a syntax addition. Fraction terms already work and already do the right thing: `4/5` is the base note times 4/5. What does not work is a chord field holding one note and nothing else — it blanks the whole page.

The request's second sentence was a slip, confirmed by the author: `4/5` is the note **below** the base note, and the second note of `4:5` is `5/4`. Nothing about what `4/5` means changes.

## Questions and answers

**1. Which pitch does `4/5` name — the base note times 4/5 (below), or times 5/4 (above, the second note of `4:5`)?**
The base note times 4/5, the note below. This is what the app already does, and what `fix-note-naming`'s `4/3` and `5/3` note names assume. Nothing is flipped.

**2. Given that already works, what is wanted?** The author first answered "nothing, close it", then corrected: fractional notes crash the app when there are no other notes. Fix that, and confirm the rule that a fractional note is always relative to the base note specified.

**3. Is `8/10` the same chord as `4/5`?** Left alone. The fix touches neither how a chord typed with fractions is written nor how two chords are compared, so both stay as they are today: a typed chord is still the chord field's own chord, the chord history still keeps the text as it is canonically written, and `4/5` and `8/10` remain two entries there.

**4. What does a chord written with fractions look like as a chord representation?** No new shape. A fraction is a way of typing a note; it is never itself stored. What gets stored is the chord you pin or sound, written the two ways the app already writes chords. For a field holding `4/5` against a base note of C4, those are the realization on the scale, `12@261.625565Hz(-4)`, and the ratio chord `1@209.300452Hz`. The second of those is the shape that has to start reading, since today it is written and then refused.

**5. The refused spellings.** `-5/4`, `4.5/3`, `0/4`, `4/0`, `5/4Hz` all stay refused.

### Decided without asking

- A whole number carrying a pitch after an `@` and no colon — `1@209.300452Hz`, `4@700` — becomes readable in the chord field, since the chord field has to take back what a results row hands it. A whole number with no `@` keeps its present meaning as a step of the scale in force, which is what makes a plain number a cent value. This is the smallest widening that lets a one-note answer read back.
- A one-note chord still gets a ratio-chord row, named `1`. It is a thin answer — a single note has no intervals to fit, so every integer fits it equally and the search reduces to 1 — but it is a real one: it plays the note, it can be pinned, and taking it away would remove behaviour to fix a crash.
- The unchecked cast that turns the fault into a blank page goes, whether or not it can still be reached.

## Worked examples

Base note C4, 261.625565 Hz.

| typed | notes | frequency | what the results say |
|---|---|---|---|
| `4/5` | one, at −386.31 c | 209.300452 Hz | today: **the page goes blank**. After the fix: the realization `12@261.625565Hz(-4)` at 207.652349 Hz, then the ratio chord `1` at 209.300452 Hz. |
| `5/4` | one, at +386.31 c | 327.031956 Hz | same fault today, same fix |
| `0`, `500`, `C4`, `440Hz` | one each | — | same fault today, same fix — the crash is not about fractions |
| `4:5` | two | 261.625565, 327.031956 Hz | works today and is untouched |
| `1/1 5/4 3/2` | three | 261.625565, 327.031956, 392.438348 Hz | works today and is untouched |
| `G4 5/4` | two | 327.031956, 391.995436 Hz | the `5/4` is counted from the base note, not from G4 |

## The fault

A chord field holding exactly one note is the whole of it. The search's only answer for one note is the ratio chord `1`: one whole number, since there are no intervals to fit and every integer fits equally, so each candidate reduces to 1. The app writes that answer out as `1@209.300452Hz`. The reader of chord representations demands at least two whole numbers parted by a colon, so it calls that text no chord at all and hands back nothing. The place that turns a candidate into a chord ready to be drawn asserts the opposite — its own comment says a chord this app has just written out is known to stand for notes — and passes that nothing through as though it were a chord. The results table then reads the notes off it while the page is being drawn, the error escapes the top of the page, and React takes the whole page down: a blank white screen.

Because the chord field's text is saved as the reader types, reloading brings the same tab back and blanks again. The app stays unusable until browser storage is cleared, which is the worst part of it.

Reproduced in the running app: typing `4/5` into the chord field and pressing Enter blanks the page with `TypeError: Cannot read properties of null (reading 'centsPerNote')`, and reloading reproduces it from storage. `5/4`, `0`, `500`, `C4`, `440Hz`, and `19@G3(3)` all do the same; `4:5` does not. So fractions are not the cause — a fraction is simply the natural way to write one note against the base note, which is how the author met it.

It is a regression from `pinned-chords-stay` (merged `cf36266`). Before that merge a drawn chord was built straight from the candidate's own numbers; that merge made every drawn chord be written out as text and read straight back, and the two do not agree about a chord of one whole number.

## The rule confirmed

A fractional note is always relative to the base note specified. It is counted from the tab's base note, or from a bracketed group's own pitch when it sits inside one, and never from the note before it. `G4 5/4` puts its second note a major third above the base note, not above G4. This holds today and must go on holding for a chord of one note. It gains a criterion of its own, since nothing states it now.

## What the app does once this lands

A chord field holding one note behaves like any other chord: the table lists that note's realization on the scale and the ratio chord `1`, both play, both can be pinned and drawn, and the page goes on drawing. A one-note answer put back into the chord field reads as the note it was written for. Nothing else changes — no term means anything new, no chord that read before reads differently, and nothing saved is rewritten.

## Files that change

- `src/lib/chordRepresentation.ts` — a ratio chord representation may carry one whole number, so `1@209.300452Hz` reads as the ratio chord `1` standing on 209.300452 Hz. The colon between whole numbers becomes optional where today at least one is required.
- `src/lib/parseChordInput.ts` — the chord field takes that text back. A whole number carrying a pitch after an `@` reads as a one-note ratio chord. A whole number with no `@` is untouched and stays a step of the scale in force, which is the one thing this change must not disturb.
- `src/lib/drawnChord.ts` — the unchecked cast goes. The two places that turn an answer into a chord ready to be drawn build it from the numbers they already hold instead of writing text out and reading it back, so a representation this app writes can no longer disagree with the reader behind a cast. Reading a chord from a representation it was handed — which is how a pinned chord is redrawn — still hands back nothing for text it cannot read, and its callers already expect that.

No saved-format step. Nothing about the shape of a tab changes, and a project written under version 12 reads unchanged. A stored chord of the form `1@…Hz` was refused when a project was read back and is now accepted, which is a widening rather than a break; no such project can exist, since the crash stopped any one-note answer from being pinned in the first place.

## Acceptance criteria

Added, under **A chord is read as any mixture of cents, names, frequencies, and whole numbers**:

- A fraction is counted from the base note, or from the pitch its group counts from, never from the note before it, so `G4, 5/4` puts its second note a major third above the base note rather than above G4. **[test]**
- A whole number carrying a pitch after an `@` places one note at that pitch, so a one-note answer reads back into the chord field. A whole number with no pitch after it stays a step of the scale in force. **[test]**

Added, under **Finding ratio chords**:

- A chord field holding one note lists that note's realization on the scale and the ratio chord `1`, and the page goes on drawing. **[test]** **[browser]**
- A chord this app writes out reads back as the chord it wrote, whatever count of notes it holds. **[test]**

Rewritten, under **A chord is read as any mixture of cents, names, frequencies, and whole numbers**. Present wording:

> - An interval written as a ratio of whole numbers, such as `5/4`, places one note. **[test]**

New wording:

> - An interval written as a ratio of whole numbers, such as `5/4`, places one note at the base note times that fraction. A fraction below one, such as `4/5`, places it below the base note. **[test]**

Rewritten, under **Finding ratio chords**. Present wording:

> - Every returned ratio chord holds one integer per note, ascending, sharing no common factor. **[test]**

New wording:

> - Every returned ratio chord holds one integer per note, ascending, sharing no common factor. A chord of one note is answered by the single whole number 1. **[test]**

## Tests

Beside the code they cover, as `CONTRIBUTING.md` asks:

- `src/lib/parseChordInput.test.ts` — a fraction is counted from the base note and not from the note before it (`G4, 5/4`); a fraction inside a group is counted from the group's pitch; a whole number carrying a pitch after an `@` places one note there; a bare whole number is still a step of the scale in force, in and out of a group.
- `src/lib/chordRepresentation.test.ts` — `1@209.300452Hz` reads as a ratio chord of the single whole number 1 on that pitch, and gives that one frequency.
- `src/lib/drawnChord.test.ts` — a candidate of one whole number becomes a chord ready to be drawn, on one note, rather than nothing.
- `src/lib/findChordRatios.test.ts` — a search over one note answers with the single whole number 1.
- `src/lib/chordRow.test.ts` — the round-trip guard: for chords of one note up to six, every answer the search gives is written out and read back as the same chord. This is the test that would have caught the fault, and it is the one that keeps a new representation shape from blanking the page again.

## Criteria needing the running app

- **A chord field holding one note lists that note's realization on the scale and the ratio chord `1`, and the page goes on drawing.** Open the app, type `4/5` into the chord field, press Enter. The page must stay drawn: the strip shows the note, the plot draws it, the table lists `12-EDO` and `1`. Reload and confirm it comes back drawn rather than blank. Repeat with `0` alone and with `C4` alone. Then press the control at the end of the `1` row to put it in the chord field and confirm it reads with no error, and pin the row and confirm it draws.

## Where this meets the other live requests

- `fuzzy-ratio-syntax` lands on the same regular expression for a chord of whole numbers, widening it for offsets and for leading and trailing colons; this widens the same one for a single whole number. Whichever lands second reconciles them — they do not conflict in meaning, only in text.
- `note-base-syntax` and `base-note-accepts-any-note-expression` both touch how a pitch after an `@` is read. This request does not change that reading; it only lets a chord of one whole number carry such a pitch.
- `fix-note-naming` writes note names as fractions and depends on `4/5` meaning the base note times 4/5, which this request confirms rather than changes.
- `empty-input-is-a-rest` covers a field holding no notes; this covers a field holding one. They meet in what the table says when there is little to search, but neither rewrites the other's criteria.
- `pinned-chords-stay` is where the fault came from, and this leaves its design intact — a chord is still held as its full written form, and sameness is still decided in the one place.

## Base commit

`9a58298`
