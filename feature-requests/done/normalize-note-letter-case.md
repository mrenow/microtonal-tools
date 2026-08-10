# A note typed in lower case should be written back in capitals

## As it was written

> c4 or b1 should be normalized to C4 and B1 by the formatter.

## Area

How a note is written down, and the display name derived from it.

## Status

Planned 10 August 2026, against `main` at `7ce0045`. Everything below marked as measured was read off the running app at `ec48676`, which is `7ce0045` less two plan files and no code. Nothing was asked of the author: the pipeline is running on its own, so every question below was settled here and is recorded with what was rejected, so anyone reading this file can reverse it.

Re-checked after `drop-unneeded-brackets-in-chord-names` was replanned at `265cb9c` against a rule the author changed — a whole number needs a colon to be a chord of whole numbers, and `400@C4` is 400 cents above C4. That request lands first. **Nothing in this plan's shape changed; the worked examples, one criterion, the document ownership and the assumptions this rests on did.** What was re-checked and what came of it is in question 3, question 7, and the section on where this meets the other requests.

Replanned again after the author set a rule about the chord history, in their words:

> Chord history should log the formatted input representation. Only the input field should allow dirty input (with commas, extra colons, non-capitalized notes, etc)

**This request now owns the chord history's spelling.** The half of question 2 about the two fields is now the author's own rule rather than an inference drawn here; the half about the history is overturned, and a cost this file recorded turns out to have been wrong on the facts. Questions 2, 6, 8 and 9 carry it, and the history is measured rather than reasoned in the section below.

Everything about the names on screen was read off the running app. Everything about the chord history was measured by driving the store directly, which is where CONTRIBUTING.md puts reducer work — there is no layout, audio or paint in it — and which is also what was available: the shared browser stopped answering part-way through this round. The four criteria marked **[browser]** still need the running app before they may be marked.

## What the app does today, measured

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
- **Sameness is by pitch, not by text.** `c4` and `C4` already name one note and one chord wherever the app asks, so nothing that is pinned, keyed, deduplicated or matched moves when the spelling changes. The chord history is the one deliberate exception, set by the author earlier in this run: it compares written text, being a record of what was written rather than of what was heard.

### What the chord history holds today

Measured by driving the store itself rather than the page, the chord history being reducer work with no layout, audio or paint in it. Each line below is one entry, the chord and the pitch it was written against.

- **The history already logs a formatted chord.** An entry does not hold the typed text; it holds the chord read and printed back out. So `4:5:6` and `:4:5:6:` come to **one** entry, and `c4, e4, g4` and `c4 e4 g4` come to **one** entry. Two of the three kinds of dirt the author names — the commas and the extra colons — are already kept out.
- **The case of a note letter is the one kind that leaks through.** `c4 e4 g4` and `C4 E4 G4` are **two** entries today, because the printer writes each leaf's text as it was typed. This is the whole of the gap between what the history does and the rule the author has set.
- **The pitch beside the chord is not formatted at all**, only trimmed. So one chord on one pitch makes **two** entries when the base note is typed `C4` once and `c4` once: `0 400 700 @ C4` and `0 400 700 @ c4`.
- **A chord that never reads never enters the history.** `zzz nope` and `c4 (` each left the record untouched; only a chord that reads joins it.
- **Two chords that sound alike but are written differently stay two entries.** `4:5:6` and `1/1 5/4 3/2` are two. That is the exception working as intended and it is not touched here.
- **A stale entry does not heal itself.** Seeding a history with `:4:5:6:` beside a formatted `4:5:6` and then picking the stale one puts `:4:5:6:` into the chord field, runs the formatter over it, finds the formatted entry already newest, and leaves the stale entry exactly where it is. Typing the chord afresh does the same. The only thing that removes it is forty newer chords pushing it off the end.

## The confirmed reading

Wherever the app writes a note name down — a note representation, a note display name, the pitch a chord is written against, an entry of the chord history — the letter is written as a capital. The accidentals and the octave are left exactly as they were typed, so `a#3` becomes `A#3` and not `A♯3`, and `bb4` becomes `Bb4`. What the reader typed into the chord field and the base note field is left alone: those two fields are the one place dirty input lives, as the author has now set, and they already keep a reader's brackets, colons and commas.

The chord history logs the formatted representation of both halves of an entry — the chord and the pitch it was written against. Two spellings of one chord written on one pitch are one entry. Two chords that are genuinely written differently stay two entries even where they sound alike, the history being a record of what was written.

This changes the **chord representation** and the **chord display text** together, because one reading feeds both. **Stored pins need no migration:** a representation stored before this lands keeps its lower-case letter, still reads, sounds the same pitches, and is the same chord as the capitalised spelling, sameness being decided by the pitches named rather than by the text. **The chord history does need one**, because it is the one place sameness is decided by the text, so a stale entry sits beside its formatted twin until forty newer chords push it off — question 9. So this carries **one format step, reaching the chord history alone**, taking the next free version after the bracket request's own step, which it must run behind — question 7 and the overlap section.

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
Answer: **no**, and this is now the author's own rule rather than a choice made here — *"Only the input field should allow dirty input (with commas, extra colons, non-capitalized notes, etc)"*. It agrees with the rule the app already states for the same class of question — *"The colons and commas a reader types are theirs to type; what is recorded and read back to them carries only the ones that part something"* — and with the sibling bracket request's answer for brackets a reader types. Still rejected, and now rejected by the author too: giving the two fields a reading of what was typed, the way the beats field turns `1 / 3` into `1/3`. The chord field must pass text it cannot read through untouched so the reader is told what is wrong with it.

**An earlier draft of this file recorded a cost here that was wrong on the facts.** It said the chord history compares typed text, so `c4 e4 g4` and `C4 E4 G4` would stay two entries. They are two entries today — measured — but not for that reason: the history logs the chord read and printed back out, so commas and stray colons already collapse. Case leaks through only because the printer writes each leaf as it was typed. Settling the case at reading closes it with **no change to the history's own code**, and the author's rule is then met for the chord half of an entry as a consequence of the rule this request already had.

**3. Where is the letter settled — when a name is read, or when one is printed?**
Answer taken: **when it is read.** The note-name node carries the capitalised spelling, so the text a name is printed as and the text it reads back as are the same string. Rejected: capitalising in the printer. It reads as the closer match to the author's word "formatter", and it was rejected because the printer decides its brackets by round trip — it prints a term bare, reads that text back, and compares the shapes, and that comparison ends at comparing one leaf's text against another's. A leaf holding `c4` printed as `C4` reads back as a leaf holding `C4`, the two compare unequal, and the printer concludes the text did not survive and puts brackets on.

**Re-checked against the replanned bracket request, and it holds harder than when it was first written.** That request extends the round trip to the pitch side of an `@`, and a note name is what most often stands there: a base note typed `c4` is read into a leaf holding `c4` and is the pitch of every chord written against it. So under print-time capitalising, the very first example anyone would try — base note `c4`, chord field `0 400 700` — would come out `(0 400 700)@(C4)`, gaining a bracket pair from a request whose whole purpose is to remove them. Settling the spelling at reading keeps one string on both sides of every round trip, and the two requests then have nothing to say to each other.

**4. Does the `hz` unit get the same treatment — is `440HZ` written back as `440Hz`?**
Answer taken: **no**, left exactly as it is. The request names note letters, and the app's criterion for the unit says only that either case is *read*. Rejected: folding the unit in, which would be a second rule riding on one request and would put `440hz` and the app's own `261.625565Hz` under one spelling for the first time. **The reversal path:** the same treatment applied where a hertz node is read, beside the note-name one.

**5. Should an upper-case accidental start reading, since `CB4` and `CZ4` are refused today?**
Answer taken: **no.** This request widens nothing. Rejected: making the accidentals case-blind so that GRAMMAR.md's "Everything is case-blind" comes true. That would be a widening of the syntax with no request behind it. The sentence in GRAMMAR.md is corrected instead, to say what is actually case-blind.

**6. Do stored pins need a migration?**
Answer taken: **no.** A pin stored as `4:5:6@c4` and one newly written as `4:5:6@C4` are one chord, one pin, one row, sameness being decided by the pitches named. An old pin is also *drawn* with a capital, because a chord's display text is read back and reprinted on its way to the screen. **One cost taken knowingly:** the control that puts a chord back into the chord field hands over the stored text as it stands, so an old pin may still hand back `c4` until something writes it afresh; once it is committed, everything written from it carries the capital. Rejected: rewriting every stored representation, which would buy only tidier storage and risk moving a pin. The chord history is a different matter and is question 9.

**7. The bracket request now carries a migration that rewrites stored chord text. Should it capitalise while it is in there?**
Answer taken: **no.** Their step and this request's own step, in question 9, stay separate. That migration is a repair: a chord of one whole number standing on a pitch means something else under the new rule, so text that is not rewritten puts a pin a cent away from where it was drawn. This request has no such text — a lower-case spelling names exactly the pitches it always named. Folding a tidy into a repair means that when the repair is wrong, nobody can tell which of the two rewrote a chord, and it ties a spelling preference to a format step that could be reverted for reasons of its own. Rejected: adding the capital to that pass, which would have cost nothing to write and would have settled the one cost recorded in question 6, the old pin that hands `c4` back to the chord field. **The reversal path:** a later format step capitalises every note name in every stored chord text and base note, using the same rule this request puts in the spelling file. Nothing has to be decided now for that to remain possible, since the rule is one function and the migration would read it.

**8. The pitch beside a chord in the history is not formatted at all — only trimmed. Does it get formatted too?**
Answer taken: **yes.** An entry is a chord and the pitch it was written against, and both are input, so the author's rule covers both. Measured: one chord on one pitch makes two entries today when the base note is typed `C4` once and `c4` once. Leaving the pitch raw would put a formatted chord beside an unformatted pitch on one row of one menu. The same formatter does both halves, since it reads a pitch as a chord of one term and prints it back. **One paired change this forces:** the menu marks which entry the fields are showing by comparing the entry against the fields, and that comparison must format the base note the same way, or the mark goes missing the moment a reader types a lower-case base note. Rejected: formatting the chord and leaving the pitch, which is smaller but leaves the rule half true on the same row.

**9. Entries already in a saved history hold the old spelling. Does that settle itself, or does it need a format step?**
Answer taken: **a format step of this request's own**, running the formatter over the chord and the pitch of every stored history entry and collapsing entries that come to the same thing, the collapsed one keeping the newest position. **It does not settle itself, and that was measured rather than assumed:** a history seeded with an unformatted entry beside its formatted twin keeps both. Picking the stale one puts its text in the chord field, runs the formatter, finds the formatted entry already newest, and leaves the stale entry untouched; typing the chord afresh does the same. Only forty newer chords push it off the end. So without a step, a reader opening an old project sees the same chord twice in the history, in two spellings, for as long as they keep working in that tab. Rejected: leaving it, for that reason. Rejected: making the reducer drop a stale twin when it notices one, which spreads the rule into a second place and only fires when the reader happens to enter that chord again.

**What this step is not:** it rewrites spelling, not meaning. It reads each entry and prints it back, so the pitches an entry names are the same before and after by construction. The one stored shape whose meaning moves is the bracket request's, and its step has already rewritten that before this one runs.

## The plan

### What the app does once this lands

Every note name the app writes carries a capital letter. A note typed `c4` is named `C4` on its volume fader, on the plot, in the strip, in a chord written out in full, and in the pitch a chord is written against; a note typed `b1` is named `B1`. The accidentals and the octave are written exactly as they were typed, so `a#3` stays `A#3` and `bb4` stays `Bb4`. A base note typed `c4` still reads 261.63 Hz and still shows `c4` in its field, while every chord written against it says `@C4`. The chord field and the base note field keep what was typed, and they are the only place dirty input lives.

The tab's chord history logs the formatted representation of both halves of an entry. Typing `c4 e4 g4` and later `C4 E4 G4` on one base note leaves **one** entry, as typing `4:5:6` and `:4:5:6:` already does; typing a chord once on a base note of `c4` and once on `C4` leaves one entry rather than two. A chord that never reads still never joins the record, and two chords that are written differently but sound alike are still two entries. A history saved before this opens already formatted, with any twin spellings collapsed onto one.

Nothing that reads today stops reading, no chord moves in pitch, and nothing that is pinned or matched changes what it is the same as.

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
- **`src/store/reducer.ts`** — the pitch an entry is recorded against is formatted the way the chord already is, rather than only trimmed. The chord half needs no change at all: it already goes through the formatter, and settling the case at reading is what makes that formatter capitalise.
- **`src/components/EnteredChordsMenu.tsx`** — the comparison deciding which entry the fields are showing formats the base note the same way, so the mark still lands when a reader has typed a lower-case base note. The entry's own hover text follows what the entry now holds.
- **`src/store/rememberedState.ts`** — the pitch of an entry is no longer *"as it was typed"*; both halves of an entry are the formatted form. Docstring only.
- **`src/store/projectFile.ts`** — a format step, taking the next free version at build time, after the bracket request's. It runs the formatter over the chord and the pitch of every entry of every tab's chord history, then drops entries that have come to the same chord-and-pitch, the survivor keeping the newest position of the ones that collapsed. Nothing outside the chord history is touched: pins, the sounding chord, the chord field and the base note are all left as they stand, for the reason in question 6.
- **`FORMAT.md`** — the version and the new step, with what it rewrites and why, and the note that it changes spelling only and never which pitches an entry names.
- **`ARCHITECTURE.md`** — no change; no code lands anywhere new.

### Criteria in ACCEPTANCE.md

One is rewritten. Under "Setting the reference pitch", the line reading *"A lower-case letter and `s` for a sharp are accepted."* becomes:

> - A lower-case letter and `s` for a sharp are accepted, and the field keeps what was typed while every name written against that base note carries a capital letter, so a base note typed `c4` reads 261.63 Hz, stays `c4` in its field, and anchors a chord written `(0 400 700)@C4`. **[test]** **[browser]**

Three are added. Under "Naming one note of a chord", beside the line about a note typed as a note name keeping that name:

> - A note name is written back with its letter as a capital whatever case it was typed in, so `c4` names `C4` and `b1` names `B1`. **[test]** **[browser]**
> - The accidentals and the octave are written exactly as they were typed, so `a#3` names `A#3` rather than `A♯3`, and `bb4` names `Bb4`. **[test]**
> - A name typed without an octave takes its capital before the octave it landed in is written against it, so `c, e, g` names `C4`, `E4`, `G4`. **[test]**

Under "Two chords are the same chord when they name the same pitches":

> - Two spellings of one name are one chord, so a chord pinned as `4:5:6@c4` and the same chord written afresh as `4:5:6@C4` are one pin, drawn once, and each keeps the text it was stored as. **[test]** **[browser]**

Under "Each tab keeps a chord history", two more are rewritten. In place of *"A chord joins the chord history in one written form whatever way it was typed: terms parted by single spaces, the commas a reader types being theirs alone…"*:

> - A chord joins the chord history in one written form whatever way it was typed, and so does the pitch beside it: terms parted by single spaces, the colons that part no two whole numbers gone, and every note name carrying a capital letter, so `c4, e4, g4` and `C4 E4 G4` join as one entry. The commas, the stray colons and the small letters a reader types are theirs alone, and what the fields hold while they work is left as they wrote it. **[test]** **[browser]**

In place of *"The chord history is a record of what was written, so two entries are the same entry when the chord and the base note are written the same…"*:

> - The chord history is a record of what was written, so two entries are the same entry when the chord and the base note come to the same written form. Chords that sound alike but are written differently are entries of their own, so `4:5:6` and `1/1 5/4 3/2` are two entries, and `4:5:6` against `C4` and against `261.625565Hz` are two entries, while two spellings of one written chord — `c4 e4 g4` and `C4 E4 G4`, or a base note typed `c4` and one typed `C4` — are one. **[test]** **[browser]**

One is added there:

> - A chord history saved before this rule opens formatted, with entries that have come to the same chord-and-pitch collapsed onto one, keeping the newest of their places, and every entry still naming the pitches it always named. **[test]**

And one gains a **[test]** it did not have: *"An entry that cannot be read as cent values never joins the chord history"* is now asserted by a test as well as in the running app, having been measured here — `zzz nope` and `c4 (` each leave the record untouched.

A fourth criterion is added under "Naming one note of a chord", for the spelling the bracket request introduces:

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
- **`src/store/reducer.test.ts`** — entering `c4 e4 g4` and then `C4 E4 G4` leaves one entry, written `C4 E4 G4`; entering one chord on a base note typed `c4` and again on one typed `C4` leaves one entry; `4:5:6` and `1/1 5/4 3/2` are still two; a chord that never reads still joins nothing, pinning the two measured cases; and the entry the fields are showing is still found when the base note in the field is typed in lower case.
- **`src/store/projectFile.test.ts`** — a document at the version before this one, whose chord history holds `c4 e4 g4` and `C4 E4 G4` as separate entries and one entry on a base note typed `c4`, comes forward with the twins collapsed onto one in the newer of their two places, every entry naming the pitches it named before; a history already formatted is left alone; the version is stepped and a document at the new version is untouched.

### Criteria needing the running app

- **The author's own case, end to end.** Chord field `b1` on a first-visit tab. The note fader must read `Volume of note 1, B1` and the strip `Pin B1 to the plot`, where both read `b1` at `ec48676`. The field still holds `b1`.
- **A chord of names on a lower-case base note.** Base note field `c4`, chord field `0 400 700`. The strip must read `Pin (0 400 700)@C4`, the scale row `12(0 4 7)@C4` and the ratio row `4:5:6@C4`, all of which read `@c4` at `ec48676`. The base note field still shows `c4` and the reading still says 261.63 Hz.
- **The faders agree with the nearest-names column on the letters.** Chord field `c4 a#3 bb4 cz4`. The four note faders must read `C4`, `A#3`, `Bb4`, `Cz4`, where they read `c4`, `a#3`, `bb4`, `cz4` at `ec48676`, with the `#`, the `b` and the `z` still the characters typed. The Nearest 12-tone column beside them is read off frequency and must be the same before and after.
- **A one-note answer.** Chord field `1/2` on a tab whose base note was typed `c4`. The row must read `1/2@C4`, where it reads `1@(1/2@c4)` at `ec48676` and will read `1/2@c4` with only the bracket request landed.
- **The chord history holds one entry for two spellings.** On one tab, enter `c4 e4 g4`, then `0 400 700`, then `C4 E4 G4`. Open the chord history: it must show one entry for that chord, reading `C4 E4 G4`, where at `ec48676` it shows two. Pick it and confirm the fields come back to it and the mark lands on it.
- **An old pin is one pin.** Save a project at `ec48676` with a chord pinned on a lower-case base note, open it after the change, and confirm one pin, drawn once with a capital in the strip, and that pinning the same chord again toggles that pin off rather than adding a second.

### Where this meets the other live requests

- **`drop-unneeded-brackets-in-chord-names`**, as replanned at `265cb9c`, shares the chord-reading and note-writing code and **must land first**, as the board already has it. Both requests edit `src/lib/readChordExpression.ts`, in different parts of it: that one changes which shape a term is tried as, this one changes the spelling a note name is kept in once it has been recognised as one. Both edit the case paragraph of GRAMMAR.md, different sentences of it, settled above. Both edit "Naming one note of a chord" in ACCEPTANCE.md, so this one re-reads that section after theirs lands and quotes their spellings, not the bracketed ones. **Both requests now carry a format step, and both steps reach the chord history.** They are kept apart by what each rewrites and by the order they run in:

- **Theirs rewrites meaning, and runs first.** It turns a chord of one whole number standing on a pitch into that pitch, in every stored text including every chord and base note of every chord history, because that text names different pitches under the new rule.
- **Mine rewrites spelling, and runs second**, taking the next free version. It reformats chord-history entries only, and collapses twins. It never changes which pitches an entry names.
- **The order is not optional.** Reformatting reads a stored entry and prints it back, so running mine first would read `1@261.625565Hz` under the new rule as one cent above that pitch and print that back, baking in the drift their step exists to prevent. Their lower version number is what guarantees the order, and the test for my step includes an entry of that shape carried through both.
- Neither step touches the other's fields: theirs reaches pins, the sounding chord and the two fields as well as the history; mine reaches the chord history alone.
- **`app-crashes-on-extreme-frequencies`** may touch the same chord-reading file. No overlap in what each changes — that one is about a frequency running away, this one about how a name is spelled — but whichever lands second re-reads that file.
- **`migrate-the-lowest-number-limit`**, **`a-box-for-the-filter-limit`**, **`more-colours-up-to-sixteen`**, **`retire-the-decay-input`** and **`checkboxes-for-the-nearest-semitone-and-quarter-tone-chords`** touch nothing this touches. The last of those does write letter names, but it writes them from frequency through the spelling table, which already gives capitals and is not changed here.
- **ACCEPTANCE.md**: this rewrites one line in "Setting the reference pitch" and adds lines in "Naming one note of a chord" and "Two chords are the same chord when they name the same pitches". The bracket request rewrites other lines in "Naming one note of a chord" and in the chord-reading section, so whichever lands second re-reads that section.

### Base commit

Planned against `main` at `7ce0045`.

## Built

Built against `main` at `41fde10`, which is `7ce0045` plus the crash guard and the bracket request. **The plan stood; four things in it were re-measured or absorbed.**

- **The format step is 25 → 26**, the bracket request having taken 25.
- **The order the two steps run in was confirmed, not assumed.** A version 25 project whose chord history holds `1@261.625565Hz` beside a base note typed `c4` opens with that entry reading `261.625565Hz` against `C4` — the pitch it always named rather than a cent above it — so the bracket step ran first and this one only raised the letter. The test for the step carries that entry through both.
- **A results row no longer shows its anchor on its own tab, so the plan's `12(0 4 7)@c4` row spelling cannot be read off the table.** With a base note typed `c4` the Chords that fit rows draw `12(0 4 7)` and `4:5:6`, the anchor standing on the reference pitch being dropped from what is drawn — a display rule the bracket request sharpened. The written-out forms were read instead, off the plot and the strip, and they are `12(0 4 7)@C4`, `4:5:6@C4`, `(0 400 700)@C4`, with the notes named `C4`, `400@C4`, `700@C4`.
- **`as3` collapses onto `a#3`**, both naming one pitch, so the five-term chord of worked example 2 shows four faders. Nothing to do with case; it is the app collapsing two terms at one pitch.

### One decision the builder made, reversible

**What the fields come to as a history entry is worked out in one place, and both the recording and the mark ask it.** The plan named two changes — the reducer formatting the pitch, and the menu formatting the base note before comparing — which are the same rule stated twice. They are one function now, so the mark cannot drift from what was recorded. Rejected: writing the rule out in each place, which is what the plan literally described and would let a later change to one of them go unnoticed by the other.

### Confirmed in the running app

Storage cleared from a page of the same origin with no app running, since the app rewrites storage as it closes, and every field set before anything was read.

- **The author's own case.** Chord field `b1` on a first-visit tab: the note fader reads `Volume of note 1, B1` and the strip `Pin B1 to the plot`, where both read `b1` before. The field still holds `b1` and the tab is named `B1`.
- **A chord on a lower-case base note.** Base note `c4`, chord field `0 400 700`: the strip reads `Pin (0 400 700)@C4`, the plot names the fitted rows `12(0 4 7)@C4` and `4:5:6@C4`, and the notes `C4`, `400@C4`, `700@C4`. The base note field still shows `c4` and the reading still says 261.63 Hz.
- **The faders agree with the nearest-names column.** Chord field `c4 a#3 as3 bb4 cz4` on C4: the faders read `C4`, `A#3`, `Bb4`, `Cz4` beside a Nearest 12-tone column of `A♯3 C4 C4 A♯4`, with the `#`, the `b` and the `z` still the characters typed, and the field holding what was typed.
- **A one-note answer.** Chord field `1/2` on a tab whose base note was typed `c4`: pinned, the strip and the plot write it `1/2@C4`.
- **The chord history holds one entry for two spellings.** Entering `c4 e4 g4`, then `0 400 700`, then `C4 E4 G4` leaves one entry for that chord, reading `C4 E4 G4`. With the fields then holding `c4, e4, g4` on a base note typed `c4`, that entry is still the one marked, and no entry is added. Picking it puts `C4 E4 G4` and `C4` back in the fields.
- **An old project.** A version 25 project holding a pin `4:5:6@c4`, a history of `c4 e4 g4` beside `C4 E4 G4`, and an entry written against a base note typed `c4`, opens at version 26 with two history entries where there were three — the twins collapsed onto the newer place — and both halves of every entry written the one way. The pin keeps its stored text `4:5:6@c4`, is drawn `4:5:6@C4` on an A4 tab, and is one pin: typing `4:5:6` afresh on a base note typed `c4` shows the field's control as a minus, and pressing it takes that pin off rather than adding a second.

### What the gates say

`pnpm test` 1357 passing, `pnpm build` clean, `pnpm exec oxlint` silent, all on the first attempt.
