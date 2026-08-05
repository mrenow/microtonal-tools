# Acceptance criteria

What the chord ratio finder is expected to do, stated so each line can be checked. Each criterion
is marked **[test]** when an automated test covers it or **[browser]** when it is confirmed by
driving the running app.

Terms used throughout: a **note** is one cent value you typed; a **ratio chord** is one candidate
answer, written `4:5:6`; the **offset** is how far a ratio chord slides to fit; the **deviation**
of a note is how far its fitted pitch sits from yours; the **reference pitch** is the frequency
that 0 cents means.

## Reading the chord

- Cent values separated by commas, spaces, or both are all accepted. **[test]**
- Values may be negative and may carry decimals. **[test]**
- The order values are typed in does not change the result. **[test]**
- A cent value repeated in the input counts as one note. **[test]**
- A fragment that is not a number stops the search and is named back to you. **[test]**
- An empty input asks for cent values rather than reporting an error. **[test]**

## Setting the reference pitch

- A plain number is read as a frequency in hertz. **[test]**
- A note name in scientific pitch notation is read as that note's frequency, against A4 at 440 Hz
  in twelve-tone equal temperament. **[test]**
- Sharps and flats are accepted, including several on one note and both spellings of one pitch. **[test]**
- A lower-case letter and `s` for a sharp are accepted. **[test]**
- Negative octaves are accepted. **[test]**
- The field shows the frequency the entry reads as. **[browser]**
- An unreadable entry is named back to you and stops the search. **[test]** **[browser]**
- A frequency at or below zero is turned down. **[test]**

## Finding ratio chords

- Every returned ratio chord holds one integer per note, ascending, sharing no common factor. **[test]**
- Ratio chords that would put two notes at the same pitch are not offered. **[test]**
- The same chord written with doubled integers appears once, in its simplest form. **[test]**
- No integer exceeds the integer limit. **[test]**
- No note deviates by more than the tolerance. **[test]**
- An exactly just chord is found with zero error, and its offset places the fundamental where the
  arithmetic says. **[test]**
- Notes closer together than any pair of integers under the limit can span produce no results, and
  the message says to raise the limit. **[test]**
- Results are ranked by rising RMS, and can be re-ranked by largest integer. **[test]** **[browser]**
- The closest 40 are shown, with the total found stated alongside. **[browser]**
- A search that reaches its work limit of two million ratio chords says so rather than truncating
  silently or hanging. **[test]** **[browser]**
- The default search — four notes, integers to 64 — completes in single-digit milliseconds, and the
  worst case stays near one second. **[browser]**

## Reading the plot

- Your notes appear on an absolute cents axis, marked by full-height reference lines. **[browser]**
- Each pinned ratio chord holds its own row, labelled with the chord and coloured to match its
  entry in the strip and its key in the results table. **[browser]**
- A note's drawn position matches its deviation. **[browser]**
- Hovering or focusing any note gives the frequency it lands on, which integer produced it, your
  own note's frequency and cents, and the deviation. **[browser]**
- Deviations are far smaller than the span between notes, so the axis is not expected to show
  them; the hover readout carries them. **[browser]**
- Up to six ratio chords share the plot. Pinning a seventh is refused with a message rather than
  replacing one. **[browser]**
- A colour belongs to a chord until that chord is unpinned; unpinning one chord does not repaint
  the others. **[browser]**

## Hearing a chord

- Every ratio chord in the results table plays, as does every chord in the strip and your own
  typed chord. **[browser]**
- A ratio chord sounds at its fundamental times each of its integers. **[test]**
- Your typed chord sounds at the reference pitch shifted by each note's cents. **[test]**
- The pitches sounded match the cents drawn. **[test]**
- Chords sound until stopped, then fade over the decay time. **[browser]**
- Starting a chord replaces whatever was sounding, and the button of the sounding chord shows a
  stop control. **[browser]**
- Volume and waveform take effect on the chord already sounding; decay applies at the next stop. **[browser]**
- Volume tracks loudness rather than amplitude. **[browser]**
- Notes outside 20 Hz to 20 kHz are dropped, and a chord left with nothing audible does not claim
  to be playing. **[test]**
- Playing a chord from the results table does not also pin it. **[browser]**

## Keeping the page still

- The page is the same height whether nothing or six ratio chords are pinned. **[browser]**
- The page is the same height for one result, forty results, and no results. **[browser]**
- The page is the same height when the chord or the reference pitch cannot be read; the cards keep
  their frames and hold the message inside. **[browser]**
- All messages share one slot, so none of them shifts the page by appearing. **[browser]**
- The results table scrolls inside a fixed window under a header that stays put. **[browser]**
- Reserved plot space is stated as a ratio of the panel's width, so it holds at any window width. **[browser]**

## Looking right

- Light and dark both render deliberately, following the viewer's setting and any theme stamped on
  the page. **[browser]**
- Series colours pass the lightness, chroma, colour-vision-deficiency separation, normal-vision
  separation, and contrast checks in both modes. **[browser]**
- Chord identity never rests on colour alone: every plot row is labelled, the strip lists every
  chord, and the results table is the table view. **[browser]**

# Maintenance

## Keep this document with the behaviour

Treat this file as part of the change, not a follow-up. A change that alters what the app does is
finished when the criteria here match it.

- Adding behaviour adds criteria. Changing behaviour rewrites the criteria it touches.
- Removing behaviour removes its criteria; a criterion for something that no longer exists is
  worse than no criterion.
- Mark a criterion **[test]** only once a test actually asserts it, and **[browser]** only once it
  has been confirmed against the running app.
- Keep every criterion in the language of the app. A criterion that names a file, function, or CSS
  class has drifted into implementation and needs rewriting.

## Run the gates before calling a change done

```sh
pnpm install
pnpm test        # unit tests over the search, the frequency maths, and the parsers
pnpm build       # type check and production build
pnpm exec oxlint # lint
```

All four are expected to pass with no output beyond their own summaries.

## Confirm the browser criteria in the running app

Unit tests cover the arithmetic and the parsers. Everything marked **[browser]** needs the real
app, because it depends on layout, audio, or paint:

```sh
pnpm dev         # http://localhost:5173
```

- Web Audio does not exist in the test environment, so playback is confirmed by reading the live
  audio graph out of the page — oscillator count, their frequencies and waveform, and the gain
  ramp scheduled on stop. Mocking it would only assert that the mock was called.
- Height stability is confirmed by measuring the page height across the states listed above rather
  than by eye.
- Colour checks come from the palette validator in the `dataviz` skill, run against this app's own
  light and dark surfaces.

## What still needs a person

Whether the sound is pleasant, whether the decay length feels right, and whether a mistuning is
audible when flipping between your chord and a ratio chord. The frequencies reaching the output can
be verified; how they sound cannot.
