# The reader hands back the chord it read, so nothing has to read the text twice

Area: Global

> Written after `any-chord-expression-is-a-representation` landed, from what writing [GRAMMAR.md](../GRAMMAR.md) turned up. It changes nothing a reader can see; it is about one idea being held in two places that have no way of staying in step.

- Reading a chord hands back **frequencies and nothing else**. Everything the reading worked out on the way — whether the text was one term, whether it named the pitch it counted from, what the terms were apart from that pitch, whether it stands on its own — is thrown away the moment it is known.
- So whatever writes a chord out in full has to work all of that out again, from the text, with its own patterns. It does that today through three separate holes cut in the reader: whether a term would be swallowed by a chord of whole numbers, where the first `@` outside brackets falls, and whether the text holds one term or several.
- **The two sides can drift apart and nothing fails.** The reader decides what a shape means; the writer guesses at the same shape with different patterns. Nothing compares the two, so a widening on one side that is missed on the other shows up as a chord that reads but cannot be pinned, or one that is written in a form that reads back as something else.
- The same want appears a third time: whether a written form stands on its own is settled by reading the text against two pitches far apart and comparing the frequencies. That is the right test — it is by meaning rather than by shape, which is what keeps a pin from drifting when the base note moves — but it means the text is read twice more every time the question is asked, and the answer is still only yes or no. Reading once and handing back what was read would answer it on the way past.
- What is wanted: **the reading hands back the shape it read** — the terms, the pitch they are counted from, the scale they are counted on, and where each note landed — and the writer, the sameness rule and the display text all ask that rather than re-reading the text. Frequencies come off the shape.
- No behaviour changes. Every chord that reads today reads the same way, to the same frequencies, and every message naming why a chord will not read says the same words.

## What this is worth, in the requests already waiting

- **`note-base-syntax`** widens what may stand where a single pitch is expected. Today that is three places in the reader and, separately, whatever the writer believes about the same shapes. Landing this first would make it one change in one place — but it also means that request would be planned against a reader that has not been rebuilt yet, so **this should land after it**, not before.
- **`fix-note-naming`** names each note from the chord as written, in the order the terms were typed. The shape the reading hands back is exactly that list. Without it, that request re-splits the text a fourth time.
- **`chord-display-decimal-places`** drops an anchor that is already the reference pitch from what is drawn. Knowing the anchor apart from the terms is the whole of that job.

## Two things a builder must not lose

- **The messages.** A term that will not read is named back to the reader, and one of those messages names the terms-first spelling for a chord written the old way round. There is one message per way of failing and the parser tests cover them; a rebuild that produces the right frequencies and the wrong message has broken something a reader sees.
- **Standing on its own stays a question about meaning.** The reading may hand back the shape, but whether an expression names the same pitches whatever the base note is must go on being settled by what it means, never by a pattern over the shape. `5/4@(12(4)@C4)` stands on its own and `5/4@(12(4))` does not, and the two differ only in what the anchor turns out to mean.

## Where the three holes are today

Named so the builder can see the size of it rather than go looking: the reader exports one test for a term a chord of whole numbers would swallow whole, one split at the first `@` outside brackets, and one test for whether the text holds a single term. All three exist only because the writer needs them, and all three are patterns over text that the reader has already walked.

---

# The reading that was agreed

Reading a chord ends in a sorted list of cents and nothing else, so every fact the reading established — was this one term, did it name its own pitch, what scale were its steps counted on, which term produced which note — is thrown away at the moment it is known. Whatever writes a chord out in full then rebuilds those facts from the text with patterns of its own: three tests exported from the reader for the purpose, and three more regular expressions the writer keeps privately. **The reading is to hand back a tree mirroring the shapes in [GRAMMAR.md](../GRAMMAR.md)**, frequencies become a fold over that tree, one printer renders a node back to canonical text, and the writer, the sameness rule and the display text ask the tree rather than the text.

**This is not a pure refactor.** Four chords are named wrongly on screen today, and the rebuild removes those faults rather than reproducing them. They are worked below, and `ACCEPTANCE.md` gains a criterion promising what replaces them.

## What the change is worth: the drift has already happened, twice

- **A white screen, found in the browser.** `feature-requests/done/fraction-syntax.md:53` is a whole request about this fault. The app wrote a one-note answer as `1@209.300452Hz`; the writer's own reader "demands at least two whole numbers parted by a colon, so it calls that text no chord at all", and React took the page down. Typing `4/5` into the chord field blanked the app with `TypeError: Cannot read properties of null (reading 'centsPerNote')`, and reloading reproduced it from storage. No test caught it. That file names the origin: `cf36266`, the merge that first gave the writer regular expressions of its own.
- **A widening that touched only one side, live on `main` now.** `note-base-syntax` merged as `c3da27d`, which changes `parseChordInput.ts` and `parseChordInput.test.ts` and does not touch `chordRepresentation.ts`. The reader gained `oneBracketRun`, which turns down a term whose brackets close and reopen; the writer's `BRACKETED_TERMS` is still the same idea with no such guard. No confirmed live fault from that one, but it is the first widening this run allowed to fall out of step.

## Worked examples

### Four chords named wrongly today

Run against `main` at `a4b9ce5`, on a tab whose base note is `C4`. The frequencies are right in every row — they come from reading the text properly. The **name**, which is what the plot row, the strip entry and the results table all show, is wrong in all four.

| Typed | Written form | Name drawn today | Name after this lands |
|---|---|---|---|
| `C4 (0 400)@G3` | `C4 (0 400)@G3` | `C4 (0 400)` | `C4 (0 400)@G3` |
| `(0 400)@G3 C4` | `(0 400)@G3 C4` | `0 400` | `(0 400)@G3 C4` |
| `19(0 6 11)@G3 C4` | `19(0 6 11)@G3 C4` | `0 6 11 19-EDO` | `19(0 6 11)@G3 C4` |
| `C4 5/4@440Hz` | `C4 5/4@440Hz` | `C4 5/4` | `C4 5/4@440Hz` |

One cause behind all four. `readChordRepresentation` calls `splitAtTheAnchor` on the whole chord text, which finds the first `@` outside brackets without caring that the text holds several terms parted by spaces, then hands what stands before it to `BRACKETED_TERMS`. On the third row it announces a scale of nineteen divisions and three steps for a chord of four notes. This is the request's own "written in a form that reads back as something else", drawn on the page right now.

### The pair that tells the two reasons for bracketing apart

Both are correct today and must come out identical afterwards.

- `0 400 700` on a `C4` tab writes as `(0 400 700)@C4`. Bracketed **because it is three terms** — anything but a single term needs brackets before an `@`.
- `400` on a `C4` tab writes as `(400)@C4`. Bracketed **because of the precedence rule**, not the term count: it is one term, but `400@C4` would be read as a chord of the single whole number 400 standing on C4, which is C4 itself rather than 400 cents above it.

### A chord that stands on its own, and one that does not

`(0 400 700)@(12(4)@C4)` is a chord written out in full; `(0 400 700)@(12(4))` is not, since it sits 400 cents above whatever the base note is. Both read. The two differ only in what the anchor turns out to mean, and no pattern over the shape of either — text or tree — tells them apart.

## What the load-bearing rule becomes

[GRAMMAR.md](../GRAMMAR.md) states that a chord of whole numbers is tried before the split at `@`, which is the only reason `400@C4` is C4 rather than 400 cents above it.

**It stays load-bearing, and today it is stated twice — the second statement existing only to undo the first.** The reader states it as the branch order in `readTerm`. The writer states it again as `anchorable`, whose whole job is to notice that a lone whole number would be swallowed and to wrap it. Handing back a tree does not by itself collapse the two: a writer that still assembles text by concatenation must still decide when to bracket. **The printer is what collapses them.** After this lands the rule is stated once, as the reader's branch order, and the printer's bracketing is held to it by round trip rather than by restating it.

## Questions and answers

**1. How far does the handback go — a flat record, a tree, or a tree with a printer?** *A tree and a printer.* Nodes mirroring `GRAMMAR.md`'s shapes, frequencies as a fold over the tree, and one function rendering a node back to canonical text, owning the bracketing and the colon tidying. The flat record the request asks for literally would have answered the writer, which asks only top-level questions, and left `fix-note-naming` — which needs each term as typed with its context restored around it, including terms nested inside groups — to grow a fourth statement of the same rules.

**2. Are the four naming faults fixed here, or left?** *Fixed here.* So the plan says plainly that this is not a pure refactor: four behaviours change, `ACCEPTANCE.md` gains a criterion that a chord's name carries every part of its written form, and those chords read differently on the plot, the strip and the results table. A reader who sees `19(0 6 11)@G3 C4` where they saw `0 6 11 19-EDO` should find that promised somewhere.

**3. Does this own reading a written form too, or only the chord field?** *One reader.* `ChordRepresentationMeaning` becomes a view over the tree rather than a second set of patterns. This is where all four faults come from, so this is what fixes them.

**4. Order against `fix-note-naming`, which is building now.** *After it,* folding its `noteRepresentation.ts` writing into the printer. One printer rather than two writers.

**5. Is a shape change in `FORMAT.md` in scope?** *No.* Written forms stay text in the saved file. No format step, no migration, no version bump.

### The message count in the request is wrong

The request says 105 parser tests cover the messages, so a miss fails loudly. Checked, and it does not hold. `src/lib/parseChordInput.test.ts` holds **117** tests. **21** assert an error at all. Only **4** pin an exact whole message; the other 17 match a fragment. Grepping the whole test tree for each message by name:

- `divides the octave into nothing` — no test anywhere.
- `is not an interval` — no test anywhere.
- `is not a frequency` — no test anywhere.
- `is now written "…"`, the terms-first message the request's own author flagged as must-not-lose — **no test on the wording**. Two tests assert that the rewritten spelling appears in the message, so a rebuild could hand back `"19@G3(0 6 11)" is not a step, a note, a frequency, or a ratio` and both would still pass.

A rebuild could silently lose four messages, one of them the flagged one. So the guard is built before the thing it guards: **the first commit pins every message with an exact assertion, and touches no source file.**

## Decided without asking

- **A chord that is one anchored term keeps having its anchor dropped from its name.** `(0 400 700)@C4` goes on reading `0 400 700` and `5/4@440Hz` goes on reading `5/4`, because there the anchor is the chord's own pitch and is shown beside the name rather than lost. The four faults above are all chords that are *not* one anchored term, where the anchor belongs to one term among several and dropping it drops part of the chord. The criterion is worded to say exactly this, so it does not contradict itself.
- **A related lossiness is found and deliberately left.** For a chord of the `general` kind, `drawnChord` takes the pitch to draw from as the lowest note it names rather than from the anchor, so `5/4@440Hz` is drawn on 550 Hz and the 440 appears nowhere. That is today's behaviour, it is not one of the four faults, and the pitch a chord is drawn on is being reworked by `fix-note-naming` and `pin-chord-on-a-note`. Left to them, named here so it is not lost.
- **Turning text into the canonical spelling keeps working on text that will not read.** `canonicalChordText` is called on the chord field while it is still being typed, so it becomes read-then-print only when the text reads, and falls back to today's text tidy when it does not. Otherwise a half-typed entry in the chord history would change.
- **Where each message is raised.** Messages about shape come from reading text into a tree; messages about where notes land — needing a reference pitch, landing below any pitch, naming more than one note — come from folding the tree into cents, since each depends on a pitch. `parseChordInput` keeps its present signature and is the two composed, so nothing outside `src/lib` moves.

## The plan

### What the app does once this lands

Every chord is read once, into the shape it was written in. Frequencies, the written form, whether a chord stands on its own, whether two chords are the same chord, and the name a chord is drawn under all come off that one reading. Every chord that reads today reads the same way, to the same frequencies, and every message naming why a chord will not read says the same words.

One thing a reader sees changes. **A chord's name now carries every part of its written form**, so a chord built from several terms where one of them names its own pitch is drawn under all of it. `C4 (0 400)@G3` reads `C4 (0 400)@G3` on the plot, in the strip and in the results table, where it read `C4 (0 400)` before; `19(0 6 11)@G3 C4` reads as it is written rather than as `0 6 11 19-EDO`, which claimed a scale for a chord standing on none. A chord that is one term anchored to a pitch goes on being drawn under its terms with its pitch beside them, as `(0 400 700)@C4` is drawn `0 400 700`.

### Which files change and what each change is

**`src/lib/chordGrammar.ts`** — new, and the lowest of the three, since the reader and the printer both read it. The node shapes, one per shape in `GRAMMAR.md`: a chord of terms; a term that is a chord of whole numbers, an anchored expression, a group, or a pitch; and a pitch that is a step, a step from the note before it, a ratio, a frequency in hertz, a note name, a pitch carrying an offset, or a bracketed expression standing where one pitch stands. Types only, so no test file beside it.

**`src/lib/parseChordInput.ts`** — split in two along the seam that is already there. `readChord(text)` turns text into a tree or into the message naming why it will not, **keeping the branch order in `readTerm` exactly as it stands** — that order is the one statement of the precedence rule. `soundNotes(tree, referenceHz)` folds a tree into notes or into the message naming where a note will not land. `parseChordInput(text, referenceHz)` keeps its present signature and its present `ChordInputParse` result, and is the two composed. The three holes cut for the writer — `readsAsOneWholeNumber`, `splitAtTheAnchor`, `isOneTerm` — are removed; grep confirms `chordRepresentation.ts` is their only caller. `withoutExtraColons` moves to the printer, which is where tidying a spelling belongs.

**`src/lib/writeChordExpression.ts`** — new. The printer: one node to its canonical text, parting terms by single spaces and carrying only the colons that part two whole numbers. It owns the bracketing, and **decides it by round trip rather than by restating the rule**: to put a term before an `@`, print the term bare, read that text back in the anchored position, and take brackets exactly when what comes back is not the term that went in. So `400` is bracketed because `400@C4` reads back as a chord of one whole number, and a chord of several terms is bracketed because it is not one term at all — two reasons, one mechanism, and the reader remains the only place the precedence rule is written down.

**`src/lib/chordRepresentation.ts`** — its three private regular expressions (`RATIO_CHORD`, `SCALE_CHORD`, `BRACKETED_TERMS`) are deleted. `readChordRepresentation` reads the text to a tree once and classifies the tree: a single anchored chord of whole numbers on a pitch that stands alone is `ratio`; a single anchored group of whole-number steps on divisions other than 1200 is `scale`; anything else that stands on its own is `general`, whose terms are the group's inside when the whole chord is one anchored term and the whole printed chord otherwise — which is what fixes the four faults. `chordRepresentationOf` builds an anchored node and prints it instead of joining strings. `canonicalChordText` becomes read-then-print, falling back to today's text tidy for text that will not read. `fixedFrequenciesOf` parses once and folds the tree at each of the two trial pitches, **and carries a comment saying why it is not a walk over the tree**: `GRAMMAR.md`'s sentence about a chain of anchors ending in something absolute is a consequence of the rule, not the rule, and settling it by shape is how a pin drifts when the base note moves. `fixedPitchOf`, `keyOfChordRepresentation` and `withTheAnchorAsAPitch` work over nodes.

**`src/lib/drawnChord.ts`** — `generalChordDrawn` is given the terms by the rule above; the scale it names comes from the tree's own divisions, so a chord that stands on no scale names none. Nothing else moves.

**`src/lib/noteRepresentation.ts`** — the file `fix-note-naming` is building. Its writing side — anchoring, bracketing a pitch that stands after an `@`, folding offsets into cents, lifting a term out of its own context — becomes building a node and handing it to the printer. `noteDisplayName` stays where it is, since `chord-display-decimal-places` is landing in it.

### Criteria in ACCEPTANCE.md

Added under **Any chord that reads is a chord written out in full**:

- A chord is named by every part of the form it is written in, so a chord built from several terms where one of them names its own pitch is drawn under all of it: `19(0 6 11)@G3 C4` reads as it is written, on the plot, in the strip, and in the results table. **[test]** **[browser]**
- A chord written as one term anchored to a pitch is named by its terms, that pitch being the chord's own and shown beside them, so `(0 400 700)@C4` reads `0 400 700`. **[test]**
- A chord names a scale only where it stands on one, so a chord holding a group of nineteen divisions beside a term standing outside it names no scale. **[test]**

Rewritten, the criterion at `ACCEPTANCE.md:193`, which today states the composition rule in a form that reads as a test over shape:

- A chord stands on its own exactly when it names the same frequencies whatever the base note is, which is settled by reading it against two pitches far apart rather than by its shape: `(0 400 700)@(12(4)@C4)` is a chord written out in full and `(0 400 700)@(12(4))` is not, and the two differ only in what the anchor turns out to mean. **[test]**

No criterion is removed. Every criterion under **A chord is read as any mixture of cents, names, frequencies, and whole numbers** stands unchanged and must go on passing.

### Tests

Following `CONTRIBUTING.md`: chord maths and parsing live in `src/lib`, each file carrying a `.test.ts` beside it.

- **`src/lib/parseChordInput.test.ts`, first commit, alone.** Every message pinned by an exact assertion rather than a fragment: the twelve ways a chord fails to read, including the four with no test anywhere today — a group of no divisions, a term that is not an interval, a frequency at or below zero, and the terms-first spelling with its full wording, `"19@G3(0 6 11)" is now written "19(0 6 11)@G3"`. This commit touches no source file, so it is the guard standing before the thing it guards.
- **`src/lib/parseChordInput.test.ts`, afterwards.** All 117 existing tests pass untouched. That is the proof that no chord changed how it reads.
- **`src/lib/writeChordExpression.test.ts`** — new, beside the printer. A round trip over the whole grammar: every shape `GRAMMAR.md` names, read to a tree and printed back, coming out as the text that went in. The bracketing pair as its own test — `0 400 700` writing as `(0 400 700)@C4` for the term count and `400` writing as `(400)@C4` for the precedence rule — since they are what tells the two reasons for bracketing apart.
- **`src/lib/chordRepresentation.test.ts`** — the four faults become assertions, each naming what the chord reads as. `readChordRepresentation` over a chord of several terms one of which carries its own `@`, which must come back `general` with the whole form as its terms and no scale.
- **`src/lib/drawnChord.test.ts`** — the four names as they are drawn.
- **`src/lib/chordRow.test.ts`** — the existing round-trip guard, that every answer of the search from one note to six is written out and read back as the same chord, stays and must pass. It is the test that would have caught the white screen.

### Confirmed in the running app

- Type each of the four chords into the chord field of a `C4` tab and read the name off the plot row, the strip entry, and the results table. Each names the chord as written.
- Type `(0 400 700)@C4` and confirm it still reads `0 400 700`, and `0 400 700` and confirm it is written out as `(0 400 700)@C4`.
- Type `19@G3(0 6 11)` and read the message back word for word: it names the terms-first spelling.
- Pin `19(0 6 11)@G3 C4`, change the base note, and confirm the pin does not move and its name does not change.

### Which other documents move

- **`GRAMMAR.md`** — a short section saying the reading hands back a tree of these shapes and one printer writes a node back, and that the precedence rule is stated once as the reader's branch order with the printer's bracketing held to it by round trip. The shapes and the reading order themselves are unchanged, since the syntax is unchanged.
- **`ARCHITECTURE.md`** — the list of files carrying the vocabulary in `src/lib` gains the node shapes and the printer, and the line on `chordRepresentation.ts` says the reading is shared with the chord field rather than being its own.
- **`README.md`** — the sentence on how a chord reads on the plot and in the table gains that a chord is named by every part of the form it is written in.
- **`FORMAT.md`** — unchanged. Nothing stored changes shape, so no version step and no migration.

### Where this meets the other live requests

- **`fix-note-naming`** (building) — the largest overlap. It already rewrites `parseChordInput.ts` so each note carries the written form of the term that produced it, and adds `noteRepresentation.ts` as "the one place that writes a note down: … anchoring, bracketing a pitch that stands after an `@`". That bracketing would be a **fourth** statement of the precedence rule. This request lands after it and folds that writing into the printer, so there is one printer rather than two writers. Its per-note handback survives as a fold over the tree.
- **`chord-display-decimal-places`** — it wants the anchor apart from the terms, which the tree gives outright. It owns `noteDisplayName`; nothing here pushes a decimal rule into a representation.
- **`base-note-accepts-any-note-expression`** — it draws the line between an expression naming one pitch on its own, one naming one pitch possibly relative, and one naming more than one. Those three are questions about a node once this lands, asked in one place. It has its own migration; nothing here touches the saved format.
- **`pin-chord-on-a-note`** — it writes an answer anchored to a chosen note, which is a node handed to the printer rather than a spelling of its own.
- **`euler-totient-complexity-metric`**, **`faster-chord-search-scheme`**, **`glide-between-back-to-back-chords`**, **`chord-offset-slider`**, **`more-sounds`** — no overlap. None reads or writes chord text.

### Base commit

Planned against `a4b9ce5`, the head of `main`. It builds on top of whatever `fix-note-naming` merges as, and rebases onto that.

---

# What was built, and what the builder absorbed

Built on `57259cc`, the head of `main` after `fix-note-naming` merged, rather than on the planned `a4b9ce5`. Nothing in the plan stopped holding; the drift was absorbed as follows.

- **`noteRepresentation.ts` was folded into the printer as planned.** Its writing side now builds nodes — a term anchored to a pitch, a term wrapped in the divisions of its group, a whole number written as its fraction — and hands them to the one printer. `beforeAnAnchor`, which bracketed a lone whole number before an `@`, is gone: the printer's round trip does it. `noteDisplayName` was never in that file, so nothing was taken from `chord-display-decimal-places`.
- **A lone whole number before an `@` still gets its brackets**, `(435)@C4` rather than `435@C4`, and by the round trip rather than by a rule. It is asserted in the printer's own tests.
- **The reading lives in `readChordExpression.ts` rather than inside `parseChordInput.ts`.** The printer settles its bracketing by reading text back, and the fold needs the printer to name each note, so reading and printing cannot both sit in the file that folds without the two importing each other. `parseChordInput.ts` holds the fold, composes the two, and keeps its signature; `readChord` is reached through it as the plan says.
- **`withoutExtraColons` stayed with the reader.** A chord half typed has to read, so the reader tidies colons as it reads; the printer never emits a stray colon, since it prints from whole numbers. `canonicalChordText` gets the tidying by read-then-print and falls back to the text tidy only for text that will not read, as agreed.
- **The round trip compares shapes, not text.** `4:5:6@C4` reads back as a chord of whole numbers carrying its pitch rather than as terms anchored to it — the second thing the reading order decides — so the two spellings of an anchor count as the one shape, and brackets that hold one term and name no scale count as that term. Without that, `4:5:6` would have gained brackets it does not have today.
- **A term with both faults is named back by its shape.** Messages about shape now all come from the reading and messages about where a note lands from the fold, so text carrying one of each is told about the shape. No test moved on this; it is stated in `GRAMMAR.md`.
- **The parser has 120 tests, not the 117 counted at planning time**; `fix-note-naming` added three. The message count the plan corrected still held: four messages had no test anywhere. All twelve are now pinned whole, in the first commit, which touches no source file.
- **The criterion names the plot and the strip, not the results table.** The results table lists the chords that fit — the realizations on the tab's scale and the answers of the ratio search — so a chord like `19(0 6 11)@G3 C4` never has a row there to be named wrongly in. The plan and the worked examples above say three places; two of them are where the fault was visible, and the criterion says those two.
- **`drawnChord.ts` needed no change.** The terms and the divisions it draws a general chord under now come out of the tree, so the rule the plan wanted written into it is stated once, where a written form is read.
