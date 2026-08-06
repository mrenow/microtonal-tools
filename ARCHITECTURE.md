# How the code is laid out

Four places, each allowed to know about the ones below it and nothing above.

## `src/lib` — the chord maths and the sound, with no React in it

Reading a chord out of what was typed, searching for ratio chords, fitting a chord onto a scale, naming pitches, and driving the Web Audio graph. Nothing here knows a project, a tab, or a component exists, so every part of it is testable on its own and all of the unit tests live against this layer.

Three files carry the vocabulary the rest of the app speaks in:

- `chordKey.ts` — the name a chord is known by wherever one is pinned, played, or kept. Keys are written and read here only, so nothing else needs to know that `4:5:6` and `19edo:0,6,11` are told apart by their shape.
- `drawnChord.ts` — a chord laid over your notes, ready to be drawn, named, and sounded. Both kinds of answer take this one shape, so the plot and the strip never ask where a chord came from.
- `chordRow.ts` — a chord as the results table lists it, with what each column says about it. A column a chord has no answer for is null.

The hooks that are about the sound alone (`usePlayer`, `useHotkeys`, `useDismiss`) live here too, since they know nothing of the store.

## `src/store` — what the page remembers

The tabs, their chords, what is pinned, and the settings, held in one reducer. Beside it: the saved-project format and its migrations (`projectFile.ts`), the working copy and files (`persistence.ts`), projects kept by name (`projectLibrary.ts`), and the one way to reach the browser's storage (`browserStorage.ts`).

The format keeps its own words for things. Where they differ from the app's — the format's `chord.text` against a tab's `chordText` — `projectFile.ts` is the one place that maps between them, so the app's own naming never bends to fit a file written years ago.

## `src/hooks` — what the page works out

One hook per job, each reaching for the store itself:

- `useChordsThatFit` — reads the chord in front of the reader and works out every chord that fits it, what is pinned, and what the plot holds.
- `useChordRecording` — records a chord as it is entered, with the pitch it was written against.
- `useArrivalSound` — sounds a tab's own chord as the reader arrives at it.
- `useTabNames` — names each tab after the note its chord is built on.
- `useProjectSaying` — holds word of what became of the last project action.

`App.tsx` calls these and lays out the page. Work that grows past a few lines there belongs in a hook.

## `src/components` — two kinds, and the rule for telling them apart

**A card reaches for the store.** `ChordInput`, `SearchSettings`, `PlayerControls`, `SoundView`, `TabStrip`, `ProjectMenu`, `ChordHistoryMenu` each stand for a part of what the page remembers, so each reads the store and dispatches to it. They take props only for what the store does not hold — the live sound, a message to say.

**A drawing component takes props.** `CandidateTable`, `CentsPlot`, `WaveformCircle`, `ChordName`, `PlayButton`, `Modal` are given what to draw and hand back what was pressed. They hold no store, so the same component draws a ratio chord and a chord played on a scale without knowing which is which, and every one of them can be dropped into a test or another page unchanged.

A component that would need both is two components.

## `src/styles` — one file per area of the page

`App.css` is the list of them, in the order they are read. A rule belongs in the file named after the part of the page it draws, and the reserved heights that keep the page from moving are declared once at the top of `page.css`.
