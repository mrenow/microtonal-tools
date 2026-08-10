# How a chord is written

What the chord field takes, stated once so the reader, the writer and the saved format all mean the same thing by it. [README.md](README.md) says the same in prose, with worked examples; this file is the exact shape. What each rule comes to in frequencies is stated beside it, since a shape that reads is not the same as a shape that means what you expect.

The chord field and a chord written out in full read by these same rules. A **chord written out in full** is any of them that names its pitches on its own — see "Standing on its own" below.

## The shapes

```
chord      = term (separator term)*
separator  = "," | whitespace

term       = ratioChord
           | anchored
           | group
           | pitch

ratioChord = wholeNumber (":" wholeNumber)+ [ "@" term ]
wholeNumber = digits offset*

anchored   = terms "@" term           -- split at the first "@" outside brackets
terms      = term                     -- read as it would be read on its own

group      = [ divisions ] "(" chord ")"
divisions  = digits [ "." digits ]

pitch      = step | fromPrevious | ratio | hertz | noteName | tweaked | bracketed
bracketed  = group | "(" anchored ")"  -- read as the term it is, and it must name one note
step       = any plain number, which may be negative and carry decimals
fromPrevious = "+" [ "+" | "-" ] digits [ "." digits ] [ "hz" ]
ratio      = digits "/" digits
hertz      = digits [ "." digits ] "hz"
noteName   = letter accidental* [ octave ]
tweaked    = pitch offset
offset     = ( "+" | "-" ) digits [ "." digits ] [ "hz" ]

letter     = "A".."G", either case
accidental = "#" "♯" "s" "b" "♭" "z" "𝄲" "d" "𝄳"
octave     = one or two digits
```

A note's letter may be written in either case and the `hz` unit in any case, while an accidental is written in lower case or as its own symbol, so `Cs4` reads and `CS4` does not. A note name is written back with its letter as a capital, the accidentals and the octave left exactly as they were typed, so `a#3` is written `A#3` and `bb4` is written `Bb4`. A ratio chord is read as a ratio chord only when a colon parts two of its whole numbers; a whole number carrying no colon is a step of the scale in force, wherever it stands. An octave is one or two digits, so `C99` is a note and `C123` is not.

**What follows an `@` is read as the term it is, and must name one pitch.** So a pitch that itself counts from another pitch stands there with no brackets round it — `5/4@12(4)@C4`, `35:32:40:48@150@C2` — and anchors compose: `150@100@C4` is 250 cents above C4, and grouping the chain either way comes to the same pitch. A term after an `@` naming more than one note is turned down as naming more than one note, whatever stands before the `@`.

**Every place that takes a pitch takes the same things.** A bracketed expression stands wherever one pitch stands — after a general `@`, after a **ratio chord's** `@`, and under an offset hung on the end — so `5/4@(12(4)@C4)`, `4:5:6@(12(4))` and `3(5)@(12(4))+600` all read. What is inside the brackets is read as the term it is, on the divisions and from the pitch around it, and may be anchored and bracketed in its turn to any depth. It must come to one note: terms of it landing on the same pitch count as the one note they are, and what still names several is turned down. Brackets that open once and close at the end are a group; two bracket runs standing side by side, as `(0 400)(3)`, are no term at all.

## Where each term is measured from

Two things travel with a term while it is read: the **divisions** the octave is cut into, and the **pitch** a step of zero lands on.

- Outside any group the divisions are 1200, which is what makes a plain number a cent value, and the pitch is the reference pitch, which is the tab's base note.
- A group hands the terms inside it its own divisions, and the pitch around it.
- An `@` hands whatever stands before it the pitch after it. Nothing else changes: the divisions carry through, and an absolute term such as `G3` stays where it is, so only the relative terms move.

Two kinds of term are measured from the note before them rather than from the pitch: an offset behind a plus, and a note name carrying no octave, which takes the first note of that name above the note before it. Where either comes first in its list it is measured from the pitch instead. A term after a group, or after a ratio chord, is measured from that chord's last note.

## What a note name is measured against

A note name names a place on the twelve-tone equal-tempered grid — the letter, the accidentals written on it, and the octave against them. What pitch that place stands at is the **concert pitch**, `A4 (Hz)` in the Settings window, which says what the note name A4 stands at and opens at 440 Hz. So `C4` is 261.625565 Hz where A4 stands at 440 and 256.868737 Hz where it stands at 432, and every name the app writes is worked out against that same pitch.

A frequency in hertz sounds where it says it does at every concert pitch, and every relative term — a step, a ratio, an offset behind a plus — measures from the pitch around it and so never asks. That is why a chord typed as note names moves with the concert pitch while `4:5:6@440Hz` stands still, and why the intervals of a chord never move whatever it is set to.

## The reading order, and the one place it matters

A term is read as the first of these it matches:

1. **A chord of whole numbers**, taken only when a colon parts two of its whole numbers.
2. **A split at the first `@` outside brackets**: what stands before it read as itself, counting from the pitch after it.
3. **A group**.
4. **A pitch**.

The order decides one thing and nothing else:

- **`4:5:6@C4` keeps its whole numbers**, rather than being read as the terms `4:5:6` counted from C4. The two come to the same frequencies, so this is about what the chord is called, not where it sounds.

A whole number carrying no colon never reaches rule 1, so `400@C4` is 400 cents above C4 and names the same pitch as `C4+400`.

## The reading hands back the shape it read, and one writer prints it

Reading a chord comes to a tree of the shapes above — a chord of terms, each term a chord of whole numbers, terms counted from a pitch, a group, or a pitch — rather than to frequencies alone. Where the notes land is a fold over that tree, and one writer prints a node back as the one text a chord is kept and shown as. Everything that would otherwise work the shape out again from the text asks the tree instead: what a chord is written out as, whether it stands on its own, what it is named on the plot, and what each of its notes is called.

That is what keeps the reading order the one statement of itself. The writer does not restate it: it prints each side of an `@` bare, reads that text back where it stands, and brackets it exactly when what comes back is not what went in. `0 400 700` is bracketed because it reads back as three terms rather than one; `400` is left bare because `400@C4` reads back as the step it was printed from. The pitch after the `@` is settled first, with the terms held in brackets while it is tried so nothing before the `@` can take the split away from it, and it comes out bare wherever the bare text reads back as that same pitch: `35:32:40:48@150@C2`, `5/4@12(4)@C4`. One mechanism, both sides.

Only the messages naming a shape that is no chord come from the reading. The messages about where a note lands — needing a reference pitch, landing below any pitch, a pitch naming more than one note — come from the fold, each of them needing a pitch before it can be asked. So text carrying both a shape that is no chord and a note that lands nowhere is named back by the shape.

## Standing on its own

An expression **stands on its own** when it names the same frequencies whatever the base note is. This is a question about what an expression means, never about its shape: `5/4@(12(4)@C4)` stands on its own and `5/4@(12(4))` does not, and no pattern over the text can tell the two apart. The app settles it by reading the text against two pitches far apart and asking whether the frequencies come out the same.

So it composes: an expression stands on its own exactly when its chain of anchors ends in something absolute, however deep the chain runs. A note name, a frequency in hertz, and anything anchored to one of those stand on their own. A plain step, an offset behind a plus, and a ratio do not, since each counts from the pitch around it.

A chord may be pinned, stored, keyed and compared only if it stands on its own. Text that names a chord only against a base note stands for no chord at all, so nothing stored can drift when the base note moves.

## Three kinds of written pitch

Every text read by these rules is one of three kinds, told apart by what it means rather than by its shape:

- A **fixed note expression** names one pitch and stands on its own: `C4`, `261.63Hz`, `C4+7`, `A4-3.5hz`, `19(4)@C4`, `5/4@440Hz`.
- A **note expression** names one pitch and may be counted from another. It is every fixed note expression, and also `5/4`, `+700`, `G`, and `5/4@(12(4))`.
- A **chord expression** names more than one pitch: `4:5:6`, `C4 E4`, `19(0 4 9)@C4`.

**The base note field takes a fixed note expression and nothing else.** A number with no unit is turned down, naming the unit it needs, since a bare number counted from anything is a number of cents. An expression that must be counted from something is turned down, the base note being what such a term would be counted from. One naming more than one note is turned down as the chord it is.

## What is turned down, and what it is told

- A term of colons alone, and any term matching none of the shapes: *is not a step, a note, a frequency, or a ratio*.
- Brackets that never close, and a bracket that closes before one opens.
- A group of no divisions, and a group holding no terms.
- A pitch after an `@`, or a pitch carrying an offset, that names more than one note.
- Two bracket runs standing side by side with nothing between them, told as none of the things a term may be.
- A note name or a frequency while the base note does not read, since there is no pitch to count from.
- A step or an offset in hertz landing at or below no pitch at all.
- A note landing outside the span of pitches this app can work in, below 0.001 Hz or above 1,000,000 Hz, named as it was written: *"999999999" lands outside any usable frequency*. The whole chord is turned down, as it is for any other term that will not read, and the note is judged where it finally lands, the bend included. Read against no pitch at all, a note is held instead to how far it stands from the pitch bare steps are counted from, which that span allows 35,876 cents of either way.
- **The spelling that put the pitch before the terms**, `19@G3(0 6 11)`, which is named back with the terms-first spelling it is now written in: *"19@G3(0 6 11)" is now written "19(0 6 11)@G3"*.

## Colons a reader types at the edges

A colon leading a chord of whole numbers, closing it, standing immediately before its `@`, or doubled inside it parts no two whole numbers, so it is read and tidied away: `:11+10:16:24+30:@300` is the chord `11+10:16:24+30@300`, and `11:` is the plain step 11. The colons and commas a reader types are theirs to type; what is recorded and read back to them carries only the ones that part something.

## Notes at one pitch, and the order they come back in

Two terms landing on the same pitch are one note, keeping the place and the name of the earlier term. The notes of a chord come back in the order its terms are written, which is the order the names, the volume sliders, the numbering on the plot and the deviation columns all follow. The search for ratio chords and the fit onto a scale read those notes lowest first, so the order terms were typed in changes nothing about which chords are found. The one thing that reads the written order is the anchor note: it names a place in the chord as typed, so the same notes typed in another order are held on another note.

## What each note is called

Every note is named from the term that produced it, in the syntax that term was typed in, with the scale and the pitch it was read against restored around it. A note typed as a note name keeps that name, with its letter written as a capital, and gains the octave it landed in; a cent value keeps its cents; a frequency keeps its hertz; a step of a group keeps its step; a note of a chord of whole numbers reads as its fraction of the first whole number, left unreduced, anchored where that chord stands. No note is named after the quarter tone nearest it. Offsets fold into one offset in cents hung on the end, whether they were typed in cents, in steps of a group, or in hertz.

Two forms come out of that:

- A **note representation** carries every pitch the note counts from, so it names one pitch on its own and may be stored, pinned, or dropped into the base note field. A term read on a scale of `d` divisions is wrapped `d(…)`, a term read from a pitch other than the one around it is anchored `…@<pitch>`, and that pitch is lifted the same way, so `3(5)@4` read inside a twelve-division group counted from C4 is `3(5)@12(4)@C4`.
- A **note display name** is that same name with an anchor the text around it already counts from left off. At the top level that surrounding text is the tab's base note, so `4/3@C4-10` is drawn as `4/3-10` on a C4 tab and in full on any other.

A tab's bend moves every note once its own pitch has been worked out, so it folds into that same offset on the end: a chord bent seven cents up on a C4 tab names its notes `C4+7`, `400@C4+7`. What the chord field holds is untouched by it.

A note landing on the pitch the chord is written against is named by that pitch, in the written form that pitch carries: `0, 435, 702` against a base note of `C4` names `C4`, `435@C4`, `702@C4`.

## A chord of whole numbers need not ascend

The first whole number of a chord of whole numbers is the one standing on the pitch the chord is written against, and every other number reads as its fraction of it, above or below. So `10:3:4:5@C4` puts `10` on C4 and the other three notes below it, and it is a chord this app writes: an answer of the search held on one note of your chord is written with that note's whole number first and the rest in their own ascending order behind it, on the note of yours that produced it — `6:4:5@700@C4`. The pitch stands bare, however many pitches it counts from in its turn, since what follows an `@` runs to the end of the term.

## The ratios box is not read by this grammar

The box saying which ratios an answer must hold has a reading of its own: whole numbers parted by colons, ratios parted by spaces or commas, and nothing else. No offsets, no `@`, no note names, no brackets and no steps of a scale, since a proportion stands on no pitch and counts from nothing. A ratio there needs two or more whole numbers, so `4` names no ratio where a chord field would read it as a step.
