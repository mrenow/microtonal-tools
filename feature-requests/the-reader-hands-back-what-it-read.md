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
