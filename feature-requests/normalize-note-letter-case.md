# A note typed in lower case should be written back in capitals

## As it was written

> c4 or b1 should be normalized to C4 and B1 by the formatter.

## Area

How a note is written down, and the display name derived from it.

## Status

Planned 10 August 2026, against `main` at `7ce0045`. Everything below marked as measured was read off the running app at `ec48676`, which is `7ce0045` less two plan files and no code. Nothing was asked of the author: the pipeline is running on its own, so every question below was settled here and is recorded with what was rejected, so anyone reading this file can reverse it.

Re-checked after `drop-unneeded-brackets-in-chord-names` was replanned at `265cb9c` against a rule the author changed — a whole number needs a colon to be a chord of whole numbers, and `400@C4` is 400 cents above C4. That request lands first. **Nothing in this plan's shape changed; the worked examples, one criterion, the document ownership and the assumptions this rests on did.** What was re-checked and what came of it is in question 3, question 7, and the section on where this meets the other requests.

## What the app does today, measured in the running app

A lower-case note letter is **already accepted**, in the chord field and in the base note field both. So this is a tidying only, not a widening: no text that is refused today starts reading, and no text that reads today changes what it sounds.

What it does instead is carry the lower case straight through into every name the app writes. Measured on a first-visit tab, base note `C4`:

| typed in the chord field | what the app writes | where it was read |
| --- | --- | --- |
| `c4 e4 g4 bb4` | note names `c4`, `e4`, `g4`, `bb4` | note volume faders, the plot's four sound controls, the strip entry, `Pin c4 e4 g4 bb4 to the plot` |
| `c e g` | note names `c4`, `e4`, `g4`; chord written out as `(c e g)@C4` | the strip's pin control |
| `4:5:6@c4` | written out as `4:5:6@c4`, first note named `c4` | the strip, the note faders |
| `b1` | note name `b1` | the note fader |

And with the base note field holding `c4` (accepted, reading 261.63 Hz) and the chord field holding `0 400 700`:

- the strip says `Pin (0 400 700)@c4 to the plot`
- the Chords that fit rows say `12(0 4 7)@c4` and `4:5:6@c4`
- note 1 is named `c4`

**The inconsistency is visible on one screen.** For the chord `c4 a#3 as3 bb4 cz4` the note faders read `c4`, `a#3`, `bb4`, `cz4` while the Nearest 12-tone column beside them reads `A♯3 C4 C4 A♯4` and the tab is named `C4-A♯4`. Every name the app works out for itself — the tab name, the nearest-name column, the quarter tone under a hovered note — is already spelled with a capital, because there is one spelling table and it holds capitals. The only lower-case note letters anywhere in the app are the ones echoed back from what the reader typed.

Two further things were measured, because they bound the change:

- **Only the letter and the `hz` unit are case-blind.** `Cs4` reads and `CS4` is refused; `Cb4` reads and `CB4` is refused; `C4 CZ4` is refused. `440HZ` reads and is written back as `440HZ`. So GRAMMAR.md's sentence *"Everything is case-blind"* is false as it stands and is corrected by this change.
- **Sameness is by pitch, not by text.** `c4` and `C4` already name one note and one chord wherever the app asks, so nothing that is pinned, keyed, deduplicated or matched moves when the spelling changes.

## The confirmed reading

Wherever the app writes a note name down — a note representation, a note display name, the pitch a chord is written against — the letter is written as a capital. The accidentals and the octave are left exactly as they were typed, so `a#3` becomes `A#3` and not `A♯3`, and `bb4` becomes `Bb4`. What the reader typed into the chord field and the base note field is left alone: those two fields keep their text as it stands, as they already keep a reader's brackets, colons and commas.

This changes the **chord representation** and the **chord display text** together, because one reading feeds both. It needs **no format step**: a representation stored before this lands keeps its lower-case letter, still reads, sounds the same pitches, and is the same chord as the capitalised spelling, sameness being decided by the pitches named rather than by the text. The bracket request landing before this one does carry a format step and a migration, and this request deliberately stays out of it — question 7.

### Five worked examples

Base note `C4` unless said otherwise. Every "today" column below was read off the running app at `ec48676`.

1. **The author's own case.** Chord field `b1`. Today the note fader reads `Volume of note 1, b1` and the strip reads `Pin b1 to the plot`. After: `B1` and `Pin B1 to the plot`. The pitch is unchanged at 61.735 Hz, and the field still holds `b1`.
2. **A chord of names, accidentals and all.** Chord field `c4 a#3 bb4 cz4`. Today the four faders read `c4`, `a#3`, `bb4`, `cz4`. After: `C4`, `A#3`, `Bb4`, `Cz4` — the letter rises, the `#`, the `b` and the `z` do not change character. The Nearest 12-tone column is read off frequency and is unchanged by this; measured today on `c4 a#3 as3 bb4 cz4` it reads `A♯3 C4 C4 A♯4`, in capitals, while the faders beside it read small letters. After this, the faders agree with it on the letters.
3. **A name with no octave.** Chord field `c e g`. Today the faders read `c4`, `e4`, `g4` and the chord is written out as `(c e g)@C4`. After: `C4`, `E4`, `G4` and `(C E G)@C4` — the octave a nameless letter gains is written against a capital, because the letter is settled before the octave is hung on it.
4. **A lower-case base note.** Base note field `c4`, chord field `0 400 700`. Today the strip reads `Pin (0 400 700)@c4`, the scale row reads `12(0 4 7)@c4`, the ratio row reads `4:5:6@c4`, and the three notes are named `c4`, `(400)@c4`, `(700)@c4`. After the bracket request and this one together: `(0 400 700)@C4`, `12(0 4 7)@C4`, `4:5:6@C4`, and the notes `C4`, `400@C4`, `700@C4` — that request takes the brackets off, this one raises the letter. The base note field still shows `c4`, and 0 cents still reads 261.63 Hz.
5. **A one-note answer, which is the bracket request's own new spelling.** Chord field `1/2` on a base note typed `c4`. Measured today: the results row is written `1@(1/2@c4)` while the strip already says `Pin 1/2@c4 to the plot`. After the bracket request there is no chord of one whole number at all and the row is written as the pitch it stands on, `1/2@c4`; after this one it is `1/2@C4`. So that request's new spelling carries a note letter, and this request is what makes it a capital.

### Why the letter is treated differently from the accidental

`fix-note-naming` deliberately kept the accidental as typed — `A#3`, not `A♯3` — and this request asks for the opposite answer about the letter. The two are not the same question:

- `#`, `s` and `♯` are **three different characters standing for one accidental**, and which of them a reader gets is a real choice the app already makes elsewhere: names fall back to the letters you would type where the font cannot draw the quarter-tone symbols. Rewriting a reader's `#` to `♯` would hand back a character they may not be able to type or see.
- `c` and `C` are **one letter in two cases**. There is no second character, no font question, no setting, and nothing a reader can express by choosing one over the other. Anyone can retype a capital.

The measured evidence points the same way: the app has exactly one spelling for a note letter of its own — a capital — in the tab name, the nearest-name column and the hover readout, and a reader typing lower case is the only way a small letter reaches the screen. Keeping the accidental preserves a choice; keeping the case preserves nothing.

## Questions, all settled here

**1. Is a lower-case letter accepted today, and in which fields?**
Accepted in both, and echoed back into every written name. So this request is a tidying, not a widening. Recorded above with the measurements.

**2. Does the chord field or the base note field get rewritten — does typing `c4` and pressing Enter leave `C4` in the field?**
Answer taken: **no.** Both fields keep what the reader typed; only what the app writes changes. This follows the rule the app already states for exactly this class of question — *"The colons and commas a reader types are theirs to type; what is recorded and read back to them carries only the ones that part something"* — and the sibling bracket request settled the same way for brackets a reader types. Rejected: giving the chord field and the base note field a reading of what was typed, the way the beats field turns `1 / 3` into `1/3`. It would have delivered the most literal reading of "the formatter" and would also have collapsed two chord-history entries into one, since that history compares written text exactly, so `c4 e4 g4` and `C4 E4 G4` are two entries today and stay two. It was rejected because it rewrites the reader's own text in front of them mid-work, because the chord field must pass text it cannot read through untouched so that the reader is told what is wrong with it, and because it is the larger and less reversible of the two. **The reversal path is one line each:** give `chord` and `referencePitch` a reading of what was typed in the field-entry table.

**3. Where is the letter settled — when a name is read, or when one is printed?**
Answer taken: **when it is read.** The note-name node carries the capitalised spelling, so the text a name is printed as and the text it reads back as are the same string. Rejected: capitalising in the printer. It reads as the closer match to the author's word "formatter", and it was rejected because the printer decides its brackets by round trip — it prints a term bare, reads that text back, and compares the shapes, and that comparison ends at comparing one leaf's text against another's. A leaf holding `c4` printed as `C4` reads back as a leaf holding `C4`, the two compare unequal, and the printer concludes the text did not survive and puts brackets on.

**Re-checked against the replanned bracket request, and it holds harder than when it was first written.** That request extends the round trip to the pitch side of an `@`, and a note name is what most often stands there: a base note typed `c4` is read into a leaf holding `c4` and is the pitch of every chord written against it. So under print-time capitalising, the very first example anyone would try — base note `c4`, chord field `0 400 700` — would come out `(0 400 700)@(C4)`, gaining a bracket pair from a request whose whole purpose is to remove them. Settling the spelling at reading keeps one string on both sides of every round trip, and the two requests then have nothing to say to each other.

**4. Does the `hz` unit get the same treatment — is `440HZ` written back as `440Hz`?**
Answer taken: **no**, left exactly as it is. The request names note letters, and the app's criterion for the unit says only that either case is *read*. Rejected: folding the unit in, which would be a second rule riding on one request and would put `440hz` and the app's own `261.625565Hz` under one spelling for the first time. **The reversal path:** the same treatment applied where a hertz node is read, beside the note-name one.

**5. Should an upper-case accidental start reading, since `CB4` and `CZ4` are refused today?**
Answer taken: **no.** This request widens nothing. Rejected: making the accidentals case-blind so that GRAMMAR.md's "Everything is case-blind" comes true. That would be a widening of the syntax with no request behind it. The sentence in GRAMMAR.md is corrected instead, to say what is actually case-blind.

**6. Do stored projects need a migration?**
Answer taken: **no**, and no format step. A pin stored as `4:5:6@c4` and one newly written as `4:5:6@C4` are one chord, one pin, one row, sameness being decided by the pitches named. An old pin is also *drawn* with a capital, because a chord's display text is read back and reprinted on its way to the screen. **One cost taken knowingly:** the control that puts a chord back into the chord field hands over the stored text as it stands, so an old pin may still hand back `c4` until something writes it afresh; once it is committed, everything written from it carries the capital. Rejected: a migration rewriting every stored representation, which would buy only tidier storage and risk moving a pin.

**7. The bracket request now carries a migration that rewrites stored chord text. Should it capitalise while it is in there?**
Answer taken: **no.** That migration is a repair: a chord of one whole number standing on a pitch means something else under the new rule, so text that is not rewritten puts a pin a cent away from where it was drawn. This request has no such text — a lower-case spelling names exactly the pitches it always named. Folding a tidy into a repair means that when the repair is wrong, nobody can tell which of the two rewrote a chord, and it ties a spelling preference to a format step that could be reverted for reasons of its own. Rejected: adding the capital to that pass, which would have cost nothing to write and would have settled the one cost recorded in question 6, the old pin that hands `c4` back to the chord field. **The reversal path:** a later format step capitalises every note name in every stored chord text and base note, using the same rule this request puts in the spelling file. Nothing has to be decided now for that to remain possible, since the rule is one function and the migration would read it.

## The plan

### What the app does once this lands

Every note name the app writes carries a capital letter. A note typed `c4` is named `C4` on its volume fader, on the plot, in the strip, in a chord written out in full, and in the pitch a chord is written against; a note typed `b1` is named `B1`. The accidentals and the octave are written exactly as they were typed, so `a#3` stays `A#3` and `bb4` stays `Bb4`. A base note typed `c4` still reads 261.63 Hz and still shows `c4` in its field, while every chord written against it says `@C4`. The chord field keeps what was typed. Nothing that reads today stops reading, no chord moves in pitch, and nothing that is pinned or matched changes what it is the same as.

### Which files change, and what each change is

This is planned against the world `drop-unneeded-brackets-in-chord-names` leaves behind, as replanned at `265cb9c`. **What it assumes that request has landed:**

- A chord fitted onto a scale is built as the shape it is and handed to the printer rather than joined together as text, and the place that carries a written form into a pitch position reads the text it is given instead of carrying it whole. These are what carry the capital into `12(0 4 7)@C4`. Where they have not landed, everything below still holds except that one route, which then needs the same rule applied where the base note text is joined in.
- A whole number needs a colon to be a chord of whole numbers, so brackets come off a pitch after an `@` and note names are written `435@C4`, `4(0@3)`, `3(5)@12(4)@C4`. This request adds no bracket and removes none; it only decides which case the letters in those names are written in.
- There is no chord of one whole number, so a one-note answer is written as the pitch it stands on. That spelling carries a note letter and is covered by this request with no extra work, since it is written by the same printer from the same read shape.

**None of these is load-bearing for the decision in question 3.** They change which examples are quoted, not where the capital is settled.

- **`src/lib/pitchNames.ts`** — gains the one statement of the rule: a note name with its letter written as a capital, the accidentals and the octave left as they stand. This is the file that already settles which letters a name is spelled with, and it already spells every name it works out itself with a capital, so the rule for a name a reader typed belongs beside it. It raises the first letter of the name and touches nothing else, so an accidental spelled `b`, `s`, `z` or `d` is untouched.
- **`src/lib/readChordExpression.ts`** — the two places a note name becomes part of the shape a chord was written in carry the capitalised spelling: the name with an octave, and the name without one. Everything downstream is fed from these, so the chord written out in full, the note representation, the note display name and the pitch a chord is written against all follow with no further change.
- **`src/lib/parseChordInput.ts`** — no change expected: a name that gains the octave it landed in is built from the name node's own text, which is already capitalised by the time it gets there. The builder confirms this rather than assuming it.
- **`GRAMMAR.md`** — *"Everything is case-blind"* is false and is replaced: a note's letter may be written in either case and the `hz` unit in any case, while an accidental is written in lower case or as its own symbol, so `Cs4` reads and `CS4` does not. The pitch production gains that a note name is written back with its letter as a capital, keeping the accidentals and the octave as typed. **Who writes which sentence:** the bracket request rewrites the rest of that same paragraph — the sentence about a whole number needing a colon — and lands first. It leaves the case sentence standing, and this request replaces it on top of whatever that request leaves. Neither should touch the other's sentence, and this is the only place in that document the two requests meet.
- **`ACCEPTANCE.md`** — one criterion rewritten and three added, quoted below.
- **`README.md`** — the note-names bullet says that a name is written back with a capital letter whatever case it was typed in, and the paragraph on how a note is named says the same, so the sentence *"A note typed `G3` reads `G3`"* is not read as promising the case back.
- **`ARCHITECTURE.md`** — no change; no code lands anywhere new.
- **`FORMAT.md`** — no change and no version step, for the reason in question 6.

### Criteria in ACCEPTANCE.md

One is rewritten. Under "Setting the reference pitch", the line reading *"A lower-case letter and `s` for a sharp are accepted."* becomes:

> - A lower-case letter and `s` for a sharp are accepted, and the field keeps what was typed while every name written against that base note carries a capital letter, so a base note typed `c4` reads 261.63 Hz, stays `c4` in its field, and anchors a chord written `(0 400 700)@C4`. **[test]** **[browser]**

Three are added. Under "Naming one note of a chord", beside the line about a note typed as a note name keeping that name:

> - A note name is written back with its letter as a capital whatever case it was typed in, so `c4` names `C4` and `b1` names `B1`. **[test]** **[browser]**
> - The accidentals and the octave are written exactly as they were typed, so `a#3` names `A#3` rather than `A♯3`, and `bb4` names `Bb4`. **[test]**
> - A name typed without an octave takes its capital before the octave it landed in is written against it, so `c, e, g` names `C4`, `E4`, `G4`. **[test]**

Under "Two chords are the same chord when they name the same pitches":

> - Two spellings of one name are one chord, so a chord pinned as `4:5:6@c4` and the same chord written afresh as `4:5:6@C4` are one pin, drawn once, and each keeps the text it was stored as. **[test]** **[browser]**

A fourth is added, for the spelling the bracket request introduces:

> - A one-note answer written as the pitch it stands on carries a capital letter, so `1/2@C4` on a tab whose base note was typed `c4`. **[test]** **[browser]**

*Alphabetical note names appear only where one was typed* stands unchanged. The line about a term a chord of whole numbers would swallow whole is **removed by the bracket request**, not by this one — an earlier draft of this plan said it stood unchanged, which was true of that request's first plan and is not true of its second.

### Tests

Following CONTRIBUTING.md, beside the code they cover.

- **`src/lib/pitchNames.test.ts`** — the rule itself: `c4` to `C4`, `b1` to `B1`, `a#3` to `A#3`, `bb4` to `Bb4`, `cz4` to `Cz4`, `Gdb3` unchanged; and that every name so written still reads back to the pitch it came from.
- **`src/lib/noteRepresentation.test.ts`** — the note names of the worked examples, in both forms: the representation and the display name. `c e g` on a C4 tab names `C4`, `E4`, `G4`; `0 400 700` on a base note typed `c4` names `C4`, `400@C4`, `700@C4`.
- **`src/lib/parseChordInput.test.ts`** — a lower-case name sounds exactly the frequencies its capitalised spelling sounds, against two base pitches far apart; `b1` sounds 61.735 Hz; a name whose accidental is upper case is still refused, `CS4`, `CB4` and `CZ4` each named back as no term.
- **`src/lib/chordRepresentation.test.ts`** — a chord written out in full against a base note typed `c4` is anchored `@C4`; a chord fitted onto a scale on that base note comes out `12(0 4 7)@C4`; a one-note answer on that base note comes out `1/2@C4`.
- **`src/lib/canonicalChord.test.ts`** — `c4` and `C4` are one note, and `4:5:6@c4` and `4:5:6@C4` are one chord.
- **`src/lib/writeChordExpression.test.ts`** — the round trip is unmoved by the change: nothing gains a bracket it does not need, and a name standing as the pitch after an `@` is printed bare where it was printed bare before.
- **`src/lib/displayText.test.ts`** — a chord stored as `4:5:6@c4` is drawn `4:5:6` on a C4 tab and `4:5:6@C4` elsewhere, so a stored lower-case spelling reaches the screen in capitals.

### Criteria needing the running app

- **The author's own case, end to end.** Chord field `b1` on a first-visit tab. The note fader must read `Volume of note 1, B1` and the strip `Pin B1 to the plot`, where both read `b1` at `ec48676`. The field still holds `b1`.
- **A chord of names on a lower-case base note.** Base note field `c4`, chord field `0 400 700`. The strip must read `Pin (0 400 700)@C4`, the scale row `12(0 4 7)@C4` and the ratio row `4:5:6@C4`, all of which read `@c4` at `ec48676`. The base note field still shows `c4` and the reading still says 261.63 Hz.
- **The faders agree with the nearest-names column on the letters.** Chord field `c4 a#3 bb4 cz4`. The four note faders must read `C4`, `A#3`, `Bb4`, `Cz4`, where they read `c4`, `a#3`, `bb4`, `cz4` at `ec48676`, with the `#`, the `b` and the `z` still the characters typed. The Nearest 12-tone column beside them is read off frequency and must be the same before and after.
- **A one-note answer.** Chord field `1/2` on a tab whose base note was typed `c4`. The row must read `1/2@C4`, where it reads `1@(1/2@c4)` at `ec48676` and will read `1/2@c4` with only the bracket request landed.
- **An old pin is one pin.** Save a project at `ec48676` with a chord pinned on a lower-case base note, open it after the change, and confirm one pin, drawn once with a capital in the strip, and that pinning the same chord again toggles that pin off rather than adding a second.

### Where this meets the other live requests

- **`drop-unneeded-brackets-in-chord-names`**, as replanned at `265cb9c`, shares the chord-reading and note-writing code and **must land first**, as the board already has it. Both requests edit `src/lib/readChordExpression.ts`, in different parts of it: that one changes which shape a term is tried as, this one changes the spelling a note name is kept in once it has been recognised as one. Both edit the case paragraph of GRAMMAR.md, different sentences of it, settled above. Both edit "Naming one note of a chord" in ACCEPTANCE.md, so this one re-reads that section after theirs lands and quotes their spellings, not the bracketed ones. That request carries a format step and a migration; this one carries neither, and deliberately does not ride on theirs — question 7.
- **`app-crashes-on-extreme-frequencies`** may touch the same chord-reading file. No overlap in what each changes — that one is about a frequency running away, this one about how a name is spelled — but whichever lands second re-reads that file.
- **`migrate-the-lowest-number-limit`**, **`a-box-for-the-filter-limit`**, **`more-colours-up-to-sixteen`**, **`retire-the-decay-input`** and **`checkboxes-for-the-nearest-semitone-and-quarter-tone-chords`** touch nothing this touches. The last of those does write letter names, but it writes them from frequency through the spelling table, which already gives capitals and is not changed here.
- **ACCEPTANCE.md**: this rewrites one line in "Setting the reference pitch" and adds lines in "Naming one note of a chord" and "Two chords are the same chord when they name the same pitches". The bracket request rewrites other lines in "Naming one note of a chord" and in the chord-reading section, so whichever lands second re-reads that section.

### Base commit

Planned against `main` at `7ce0045`.
