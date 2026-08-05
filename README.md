# Chord ratio finder

Type a chord as a list of cent values and get back the just-intonation ratio chords that
match it. Each ratio chord is free to slide in pitch, so only the intervals between your
notes have to line up; the tool reports the slide it chose, how far each note misses, and
the frequency the chord's fundamental lands on.

The pitch map places every note on an absolute cents axis, one row per pinned chord, so you can
see the chord's shape against your own. Deviations are far smaller than the span between notes
and so do not read off the axis; hovering a note gives its frequency and how far it misses.

Every chord plays. The square control beside the chord field plays what you typed; each results row
and each pinned chord in the strip plays its own ratio chord. The sound holds until you stop it, and
starting another chord swaps straight to it, so the mistuning can be flipped in and out. While the
sound is something other than the chord now in the field, that control turns grey and stops the
sound instead of starting one. Clicking a note on the plot rings it on its own, over whatever is
already sounding. Volume, waveform, and decay are adjustable.

A pinned chord is drawn from its own integers laid over your notes, so narrowing the integer limit or
the tolerance past it leaves it on the plot; it lets go only when the field takes a different count
of notes. Each entry in the strip carries a control to take it off the plot.

## Tabs

Each tab holds one chord and everything you set up around it, and is named after the note that
chord is built on. Add tabs to work through a progression: shortcuts step between them and loop at
both ends, others move the tab itself, and a tab can be dragged to a new position. Turn on **Play
the chord on moving tab** beside the title to hear each chord as you arrive at it — each tab sounds
the chord it sounded last, so a tab left playing one of its ratio chords plays that one again. A tab
is closed by the red control in the corner of its chord card; the last tab stays open.

A new tab opens on an empty field ahead of the tab you added it from, carrying over only how to
search — the integer limit, tolerance, and reference pitch you were using.

Names cover quarter tones, so a root halfway between semitones still reads as a note.

Everything is kept in the browser between visits: the tabs, their chords and settings, what is
pinned, and the output settings. A first visit opens one tab holding an example chord.

## Stepping back through chords

Each tab records the chords you type, once typing settles and only when they read as cent values.
Undo steps back through them and redo returns; typing a new chord after undoing drops what was
ahead, as undo stacks usually do. The control beside the field opens the whole record, newest first,
and picking one puts it in the field and carries on stepping from there.

The control at the end of a results row replaces the field with a ratio chord's own cent values —
search again and it matches itself.

## The sound itself

A square panel beside the chord fields draws what is playing. The last stretch of what reached the
output is wrapped around a circle that turns once per cycle of the lowest note sounding, with
distance from the inner edge showing squared amplitude against the loudest sample on screen. Adjust how much sound is drawn from 5 ms to half a second. The older half
of it fades away, so the figure carries a trail behind the sound just played.

Every play starts at the top of the circle, so the same chord is drawn in the same place each time.

A chord whose frequencies are whole multiples of one cycle closes into a still figure — a just 4:5:6
takes four turns to close, which is why it draws four loops. A tempered chord shares no cycle, so
its figure turns instead of closing. A single note draws two lobes, since squared amplitude repeats
twice per cycle.

## Shortcuts

Every shortcut is declared in one list, `src/lib/hotkeys.ts`. The key handler and the list shown at
the bottom of the page both read it, so a shortcut cannot work without appearing there. Add a
binding by adding an entry and handling its action.

## Controls

- **Chord in cents** — comma- or space-separated. Repeated values count once, and order
  does not matter.
- **Integer limit** — the largest integer a ratio chord may use, set beside the results. Closely
  spaced notes need a high limit: a 50-cent gap has no integer pair below about 34.
- **Tolerance** — how far a note may miss before its ratio chord is rejected, set beside the
  results.
- **0 cents =** — the pitch that 0 cents means, as either a frequency in hertz or a note name.
  Note names are scientific pitch notation: `C4`, `A6`, `F#3`, `Bb5`, `C-1`. Quarter tones are
  typed as `z` for a half sharp and `d` for a half flat, and accidentals add up — `A#z4` is three
  quarter tones above A4, `Adb4` three below. They are read in twelve-tone equal temperament
  against A4 at 440 Hz. This pitch sets where the chord sounds and what each chord's fundamental
  frequency comes out as.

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
