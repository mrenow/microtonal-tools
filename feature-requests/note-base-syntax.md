# Support more detailed syntax for note bases

Area: Global

Allow any sort of input like 19@(<noteExpr>)(...) to indicate a note.

## The reading that was agreed

One rule: **a bracketed expression may stand wherever one pitch may stand.** Three places read one pitch, and all three take it — the pitch a group is anchored to, the pitch a ratio chord sits on, and the pitch an offset is hung on. The bracketed expression is read exactly as it would be read as a term of its own, on the scale and from the pitch around it, and it must name exactly one note.

Nothing else about groups changes here. The divisions still come from the number written against the brackets, and the terms inside a group still start counting from the group's own anchor.

**The parser puts no fixedness condition on an anchor.** Any note expression may anchor any other, and the result is itself a note expression, fixed exactly when the chain of anchors ends in something absolute. So `3(5)@(12(4))` — a relative anchor — is a good expression naming a good pitch, and the parser reads it without complaint; it simply names a pitch that moves with the base note, as `+700` and `5/4` always have. Fixedness is decided later and elsewhere, by what an expression means, only where a fixed expression is required: the base note field, and the pitch a representation is written against. A builder must not make the parser refuse a relative anchor.

### What the chord field took for a note base before this

The pitch after an `@` was allowed to be anything **carrying no brackets**: a cent value, a note name, a frequency, a ratio, a `+` offset, or any of those with offsets hung on the end. `19@G3(0 6 11)` and `4:5:6@C4+40` read; every bracketed pitch was turned down. Confirmed against the parser on master before planning:

- `3@(12(4))(5)` → `"3@(12(4))(5)" is not a step, a note, a frequency, or a ratio`
- `19@(C4)(0 6 11)`, `19@(261.625565Hz)(0 6 11)` → the same message
- `4:5:6@(12(4))` → `"(12(4))" is not a step, a note, a frequency, or a ratio`
- `3@(12(4))(5)+600` → the same message

A bracketed group standing on its own was already a fine term — `(12(4))` read as 400 cents — and a group could already sit inside another group's list of terms. The one thing missing was a bracketed expression standing where a single pitch is expected.

### Written in the terms-first form

While this was being clarified the user turned the group form around: terms first, pitch after, divisions leading the brackets — `19(0 6 11)@G3`, and `(0 400 700)@C4` for a plain list. `any-chord-expression-is-a-representation` owns that turnaround and lands first; every example below is written in the new form.

## Worked examples

Reference pitch C4 = 261.625565 Hz throughout.

1. **`3(5)@(12(4))`** — the anchor is "step 4 of twelve to the octave, from the pitch around it", 400 cents above C4. The group then counts steps of three to the octave, 400 cents each, from there; step 5 is 2000 cents up. One note, 2400 cents above C4: 1046.502260 Hz, C6.
2. **`3(5)@(12(4))+600`** — the same pitch with 600 cents hung on the end of the whole thing: 3000 cents above C4, 1479.977689 Hz, F♯6. The offset is counted in the steps around the term, which are cents, not in the 400-cent steps inside the group. This is `fix-note-naming`'s own example, written in the new form.
3. **`19(0 6 11)@(12(4))`** — a three-note chord on nineteen to the octave standing on that same 400-cent pitch: 400, 778.947368, 1094.736842 cents above C4 — 329.627557, 410.284977, 492.384117 Hz.
4. **`4:5:6@(12(4))`** — a ratio chord whose lowest note is that 400-cent pitch: 400, 786.313714, 1101.955001 cents — 329.627557, 412.034446, 494.441335 Hz.
5. **`(0 6 11)@(C4)`** — brackets around an anchor that needed none; reads the same as `(0 6 11)@C4`.
6. **`3(5)@(12(4)@C4)`** — the anchor is fixed, since `12(4)@C4` names 400 cents above C4 whatever the tab's base note is. One note at 1046.502260 Hz. This one is accepted in the base note field once `base-note-accepts-any-note-expression` lands; example 1 is not, because its anchor moves with the base note.
7. **`(0 400)@C4` used as an anchor**, as in `19(0 6)@((0 400)@C4)` — turned down: the anchor names two notes, and a pitch is one note.

## Questions and answers

**1. How wide is "wherever a pitch is expected"?** Answered: all three places — a group's anchor, a ratio chord's anchor, and the pitch an offset is hung on. So examples 2 and 4 read, not just example 1.

**2. `19@(12(4))` — an anchor with no list of terms. What does it mean?** Answered: turned down. An anchor and a list of terms stay two separate things, and a group needs both. In the terms-first form the question barely arises: the terms are the bracketed part, so text with nothing bracketed before the `@` is not a group at all.

**3. An anchor naming more than one pitch, as in example 7?** Answered: turned down and named back as naming more than one note, which follows from the rule that an expression naming more than one pitch is a chord expression and not a note expression.

**4. Can a bracketed pitch appear in a chord representation, or only in what a person types?** Reopened by the turnaround and answered as follows.

The user settled the general rule while this was being planned: any note expression may anchor any other, and the result is itself a note expression — fixed exactly when the chain of anchors ends in something absolute. The parser therefore accepts every anchor and judges none.

A representation must read back to the same frequencies with nothing about the tab consulted, so the pitch it is written against must be a **fixed** note expression. Under this widening a bracketed pitch qualifies exactly when it names one note and names it fixedly: `(12(4)@C4)` and `(261.625565Hz)` qualify; `(12(4))` does not, since it sits 400 cents above whatever the base note is. Fixedness has to be settled by what the expression means, not by its shape — the two-trial reading `base-note-accepts-any-note-expression` introduces — because a shape check would wave `(12(4))` through and a pin would then drift when the base note moved, which is the one thing pinning promises never happens.

So: a bracketed pitch **may** appear in a representation when it is fixed, and a person may type one. Nothing the app itself writes carries one — the writer keeps anchoring what it writes to a plain hertz pitch — so every representation the app produces stays in one normal form and equality by written text keeps working as it does today.

Where two spellings of one sound differ, they are two chords. A hand-written `(0 6 11)@(12(4)@C4)` and the app-written `(0 6 11)@329.627557Hz` sound the same and are not the same chord. That is not new and not this request's doing: under `any-chord-expression-is-a-representation` a typed chord becomes its own representation, so `(0 400 700)@C4` and `(0 400 700)@261.625565Hz` already part company. It follows from the rule the user fixed — two chords are the same when their full written representation is the same. This widening adds more spellings to a set that is already many-to-one; it changes nothing about how equality is decided.

**5. Does `fix-note-naming` already own this syntax?** Answered: no. This request owns **reading** the syntax; `fix-note-naming` owns **writing** note names in it. Its worked examples `3@(12(4))(5)` and `3@(12(4))(5)+600` — `3(5)@(12(4))` and `3(5)@(12(4))+600` in the new form — cannot be read at all until this lands, and it never says how they parse.

## Decided without asking

- **Brackets around an ordinary pitch are accepted** — example 5. It falls out of the rule rather than being a case of its own.
- **Two terms of an anchor landing on one pitch count as one note there too**, so `19(0 6)@(12(4 4))` reads. The app already says two terms landing on the same pitch count as one note; that is applied before the anchor is required to name exactly one.
- **A term that is two bracket runs with no `@` between them**, such as `(0 400)(3)`, stays turned down. Today it gives the misleading `A bracket closes before one opens`; it will be named back with the ordinary message instead.
- **Error wording.** An anchor naming several notes is named back as naming more than one note; anything else inside brackets is named back by the words the parser already has for it, rather than a second vocabulary.

## The plan

Base commit: `f79dd5e`.

### Order against `any-chord-expression-is-a-representation`

**That request owns the turnaround; this one stays what it was found to be.** Its work is a new group shape, a writer that turns any typed chord into a representation, retiring the `your chord` pointer, and migrating stored representations — a saved-format step. This request's work is one rule about where a pitch may be read from, no stored field, no format step.

**It lands first and this lands on top.** Two reasons. Its second form, `(<relativeNoteExpr>)@(<fixedNoteExpr>)`, needs a bracketed pitch to read at all, so if this landed first that form would already work when its builder arrived; and if this landed first, every example here would be written in a syntax being replaced in the same run.

One instruction for whoever builds that request: **split the terms from the pitch at the top-level `@` and hand the pitch to the ordinary pitch reading.** Do not write a pattern that names what an anchor may hold, the way the group pattern does today with `[^()]+`. Do that and its bracketed-anchor form comes free, and this request's work reduces to the two remaining places — a ratio chord's anchor and a hung offset — plus the tests and the documents. If it instead hand-rolls brackets for its own form, this request removes that special case when it lands.

### What the app does once this lands

Anywhere the chord field reads a single pitch, brackets may be put around it and anything the field understands may be written inside. A group may be anchored to a pitch that itself lives on another scale — `3(5)@(12(4))` — a ratio chord may sit on one, and an offset may be hung on one. What is inside the brackets is read as it would be read anywhere else: on the scale around it, counting from the pitch around it, and free to hold groups of its own to any depth.

An anchor that names more than one note is turned down and named back as naming more than one note, since a pitch is one note.

### Which files change

- **`src/lib/parseChordInput.ts`.** `readPitch` gains a first branch: a term shaped as a bracketed expression is read as the term it is, its notes are gathered as one note where they land together, and it stands as that pitch when exactly one is left; naming more than one note is turned down there with its own message. Since a ratio chord already hands everything after its `@` to `readPitch`, that form is covered by this branch alone. The file's own docstrings gain the rule, and the group pattern's anchor stops excluding brackets — or, if `any-chord-expression-is-a-representation` has already landed its top-level `@` split, that part is already done and this is the one branch.
- Nothing else in `src/lib`, `src/store`, `src/hooks`, or `src/components`. No stored field changes, so `FORMAT.md` and `src/store/projectFile.ts` are untouched and the saved format does not step. No code lands anywhere new, so `ARCHITECTURE.md` is unchanged.

### Criteria in `ACCEPTANCE.md`

Rewritten, in **A chord is read as any mixture of cents, names, frequencies, and whole numbers** — the existing line

> - A ratio chord sits on the pitch named after an `@` — a cent value, a note name, or a frequency — keeping its intervals wherever it sits. **[test]**

becomes

> - A ratio chord sits on the pitch named after an `@` — a cent value, a note name, a frequency, or a bracketed expression naming one pitch — keeping its intervals wherever it sits. **[test]**

Added, beside the other criteria about groups:

> - A bracketed expression may stand wherever one pitch may stand: the pitch a group is anchored to, the pitch a ratio chord sits on, and the pitch an offset is hung on. **[test]** **[browser]**
> - A bracketed expression standing as a pitch is read as it would be read as a term of its own — on the scale around it, counting from the pitch around it — so a group may be anchored to a pitch that lives on another scale, to any depth. **[test]**
> - An offset hung on such a pitch is counted in the steps around it rather than the steps inside it. **[test]**
> - A pitch may be anchored to a pitch that is itself counted from something else, and the result names one pitch that moves with what it is counted from. **[test]**
> - A bracketed expression standing where one pitch is expected is turned down when it names more than one note, and named back as naming more than one note. **[test]**
> - Two terms of such an expression landing on the same pitch count as one note there as anywhere else, so it still names one pitch. **[test]**
> - A term made of two bracket runs with nothing between them names no pitch and is named back as none of the things a term may be. **[test]**

### Tests

All in `src/lib/parseChordInput.test.ts`, beside the group tests already there:

- Each of worked examples 1 to 5 reads to the cent values given.
- Example 7 is turned down, with the message naming more than one note.
- `19(0 6)@(12(4 4))` reads, one anchor from two terms landing together.
- A relative anchor is read, not refused: `3(5)@(12(4))` reads against two different base notes and names a pitch that moves with them, while `3(5)@(12(4)@C4)` names the same pitch both times.
- A bracketed anchor nested three deep reads, to fix that depth is not capped.
- An unreadable term inside a bracketed anchor is named back by its own words, not by the anchor's.
- `(0 400)(3)` is turned down by the ordinary message.

### Confirmed in the running app

One criterion is marked **[browser]**: typing `19(0 6 11)@(12(4))` into the chord field with the base note at `C4` draws three notes at 400, 778.95 and 1094.74 cents and searches from them, and typing `3(5)@(12(4))+600` gives a single note at 3000 cents, 1479.98 Hz. Drive it by opening the app, setting the base note to `C4`, typing each into the chord field, pressing Enter, and reading the plot and the strip.

### Which documents move

- **`README.md`** — the paragraph on bracketed groups gains a sentence: a group may be anchored to a bracketed pitch, which may itself be a group, so a chord can stand on a pitch borrowed from another scale. The paragraph on hanging offsets gains `3(5)@(12(4))+600` as its example of an offset on a bracketed pitch.
- **`ACCEPTANCE.md`** — as above.
- **`FORMAT.md`** — untouched, and no version step.
- **`ARCHITECTURE.md`** — untouched.

### Where this meets the other live requests

- **`any-chord-expression-is-a-representation`** — heavy overlap, settled above: it owns the turnaround and lands first, this lands on top and is small if its `@` split is written as asked.
- **`fix-note-naming`** — depends on this. It writes note names of exactly this shape; nothing can read them until this lands.
- **`base-note-accepts-any-note-expression`** — composes with no work in either direction. It settles fixedness by meaning, so a bracketed pitch reaching the base note field is judged by where it lands: `3(5)@(12(4)@C4)` is accepted, `3(5)@(12(4))` turned down as needing something to count from.
- **`fuzzy-ratio-syntax`** — same file, same ratio chord reading, neighbouring lines: it widens the whole numbers before the `@`, this widens the pitch after it. `11+10:16:24+30@(12(4))` reads once both have landed.
- **`fraction-syntax`** — the one-note-chord crash fix, in this same parser file. Expect to rebase on it.
