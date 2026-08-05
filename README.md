# Chord ratio finder

Type a chord as a list of cent values and get back the just-intonation ratio chords that
match it. Each ratio chord is free to slide in pitch, so only the intervals between your
notes have to line up; the tool reports the slide it chose, how far each note misses, and
the frequency the chord's fundamental lands on.

The pitch map places every note on an absolute cents axis, one row per pinned chord, so you can
see the chord's shape against your own. Deviations are far smaller than the span between notes
and so do not read off the axis; hovering a note gives its frequency and how far it misses.

Every chord plays. Press play on a results row, on a chord in the strip above the plots, or on
your typed chord; the sound holds until you stop it, and starting another chord swaps straight
to it, so the mistuning can be flipped in and out. Volume, waveform, and decay are adjustable.

## Controls

- **Chord in cents** — comma- or space-separated. Repeated values count once, and order
  does not matter.
- **Integer limit** — the largest integer a ratio chord may use. Closely spaced notes need
  a high limit: a 50-cent gap has no integer pair below about 34.
- **Tolerance** — how far a note may miss before its ratio chord is rejected.
- **0 cents =** — the pitch that 0 cents means, as either a frequency in hertz or a note name.
  Note names are scientific pitch notation and accept sharps and flats: `C4`, `A6`, `F#3`, `Bb5`,
  `C-1`. They are read in twelve-tone equal temperament against A4 at 440 Hz. This pitch sets
  where the chord sounds and what each chord's fundamental frequency comes out as.

Click any row to draw it; up to six chords share the plot at once. Every card keeps a fixed
height, so pinning a chord or running a new search never moves the page.

## Running it

```sh
pnpm install
pnpm dev      # http://localhost:5173
pnpm test     # unit tests for the search, the frequency maths, and the parsers
pnpm build    # type check and production build
pnpm exec oxlint
```

## What it is expected to do

[ACCEPTANCE.md](ACCEPTANCE.md) states every expected behaviour as a checkable criterion, marked by
whether an automated test or a run of the app confirms it.

Keeping it current is part of changing the app, not a follow-up: behaviour you add adds criteria,
behaviour you change rewrites the criteria it touches, and behaviour you remove takes its criteria
with it. That file also holds the maintenance steps — the gates to run, how the browser-only
criteria get confirmed, and what still needs a person's ears.

Cents and ratio conversions come from the [xenpaper](https://github.com/dxinteractive/xenpaper)
`mosc` package.
