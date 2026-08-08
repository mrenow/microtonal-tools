> **Retired without work on 2026-08-08: the app already does this, and by design rather than by accident.** Verified in the running code — `Gdb3` and `Gbd3` both give 179.730700 Hz, `F#z3` and `Fz#3` both give 190.418043 Hz, and all sixteen ordered pairs of two accidentals read, everywhere a name may stand. The criterion is already in ACCEPTANCE.md in this request's own words and the tests already assert its two examples.

# Allow swapping of accidentsl: Gdb = Gbd, F#z = Fz#

Area: Global

## This is already the behaviour — nothing to build

Read against `main` at 9422548. The app already reads a run of accidentals in any order, everywhere a note name may stand, and the behaviour is already written down as a criterion and already asserted by a test that uses the request's own two examples.

### What the app accepts today

A note name is one letter, then any run of accidentals, then the octave written against it. Nine characters name an accidental, carrying four meanings:

- sharp, worth a whole semitone up: `#`, `♯`, `s`
- flat, worth a whole semitone down: `b`, `♭`
- half sharp, worth a quarter tone up: `z`, `𝄪`
- half flat, worth a quarter tone down: `d`, `𝄳`

The reading adds the accidentals up, one at a time, onto the semitones the letter stands for. Addition does not care about order, so **every ordering of every run already reads to the same pitch** — this is not a case that was handled, it is a case that cannot arise. Two accidentals drawn from the four meanings give sixteen ordered pairs; ten of them are distinct sums, so six pairs differ from another pair only by a swap, and all sixteen read today:

| pair | sum | both orders read |
| --- | --- | --- |
| sharp + half sharp | +1.5 semitones | `F#z3` = `Fz#3` |
| flat + half flat | −1.5 semitones | `Gdb3` = `Gbd3` |
| sharp + half flat | +0.5 semitones | `G#d3` = `Gd#3` |
| flat + half sharp | −0.5 semitones | `Gbz3` = `Gzb3` |
| sharp + flat | 0 | `G#b3` = `Gb#3` = `G3` |
| half sharp + half flat | 0 | `Gzd3` = `Gdz3` = `G3` |

### Worked examples, run against the code on `main`

Reference pitch C4 = 261.625565 Hz throughout; names are read in twelve-tone equal temperament against A4 at 440 Hz.

- `Gdb3` → 179.730700 Hz. `Gbd3` → 179.730700 Hz. Both are 150 cents below G3 (195.997718 Hz).
- `F#z3` → 190.418043 Hz. `Fz#3` → 190.418043 Hz. Both are 150 cents above F3 (174.614116 Hz).
- Mixed display symbols and typed letters, in either order: `G♭𝄳3` → 179.730700 Hz, `G𝄳♭3` → 179.730700 Hz.
- The chord field takes both in one chord: `Gdb3, Gbd3` reads as **one** note at −650 cents, because notes at the same pitch collapse to one.
- Order is free wherever a name may stand, not only in the chord field: the base note field takes `Gbd3` and `Gdb3` and shows 179.730700 Hz for each; a name with no octave works either way round (`C, Gbd` → 0, 550 cents); an offset hangs on either order (`Fz#3+40` → −510 cents); and a ratio chord sits on either (`4:5:6@Gbd3` → 179.730700, 224.663393, 269.596050 Hz).

### The criterion and the test already exist

`ACCEPTANCE.md`, under *Naming pitches between the semitones*:

> Accidentals add up, so `#z` is three quarter tones up whichever order the two are typed in, and `db` is three quarter tones down. **[test]**

`src/lib/pitchNames.test.ts` asserts it, on the request's own examples:

> `it('adds accidentals up, so #z is three halves either way round', …)` — `A#z4` and `Az#4` both at MIDI 70.5, `Adb4` and `Abd4` both at MIDI 67.5.

So the request is satisfied, marked, and guarded against regression. Nothing is added by building it again.

## The two things asked about, settled and recorded

Both were asked so a plan would not leave them open. Neither turns out to be this request's to change, so they are recorded here as findings rather than as work.

### What the app writes out

The app never writes a two-accidental name at all, so it never has to choose between `Gdb3` and `Gbd3`. Every one of the 24 quarter tones in an octave has a name carrying exactly one accidental — that is its own criterion — and the pitch both spellings name (150 cents below G3) is written **`F𝄪3`**, `Fz3` in the typed style, because it is the quarter tone a half step above F. So the **note display name** is `F𝄪3` for either spelling.

For the **note representation**, `fix-note-naming` (READY) owns what the app writes, and under it a name comes from the chord as written rather than from the frequency landed on, with the representation kept faithfully and never normalised. So a typed `Gbd3` stays `Gbd3` in the representation and a typed `Gdb3` stays `Gdb3`. There is no canonical order to pick and no order for this request to impose: whichever the reader typed is what is kept. **Decided without asking**, since it follows from the equality policy already settled with the user and from a request that already owns the writing.

### Whether the two spellings are the same note

They name the same pitch, so under the equality policy already settled — the representation is kept as written, while matching and deduplication compare pitches — `Gdb3` and `Gbd3` are **one chord for pinning and two entries in the chord history**, the chord history being the one place that matches on what was written. That is coherent: the strip shows one pinned chord, and typing the other spelling lights that same pin as already pinned rather than offering to pin a second copy, while the chord history keeps both spellings so a reader can get back to the wording they used.

This is a change from what `main` does today, where pins and history alike compare the canonical chord text and so hold `Gdb3` and `Gbd3` as two chords. The change follows from the general policy and belongs to `any-chord-expression-is-a-representation`, which is landing pitch matching. Nothing about accidental order makes it any different from `C4` against `261.625565Hz`, which that request already has to handle.

## Where this meets the other live requests

- **`fix-note-naming`** — owns what the app writes. This request needs nothing from it and gives it nothing; there is no ordering between them because there is no work here.
- **`base-note-accepts-any-note-expression`** — the base note field already takes both spellings today, confirmed above, and it is widening the field rather than narrowing what a name may hold, so both spellings keep working there.
- **`choose-what-note-a4-is`** — moves the anchor every name is measured from, which moves both spellings by exactly the same amount, since they read to the same number of semitones. Nothing to settle.
- **`closest-12-and-24-tone-representations`** — will produce names using these accidentals. It writes single-accidental names like everything else in the app, so order never comes up on the writing side.

## One doc nicety left for the user to decide

`README.md` tells a reader that accidentals add up and gives `G#z3` and `Gdb3` as examples, but does not say in so many words that the order is free — the reader has to work that out from "add up". `ACCEPTANCE.md` does say it outright. If the user wants the README to say it too, that is a one-line edit to the note-names bullet and to the *0 cents =* bullet, and is not worth a request of its own. Flagged rather than done, since this request should not be building anything.
