# How the code is laid out

## Every import points down through five places

`src/lib` knows nothing of the rest. `src/store` may read `lib`. `src/hooks` may read both. `src/components` may read all three. `src/styles` is read by the page itself. Nothing reaches upward, not even for a type: a type two places need belongs in the lower one.

## `src/lib` — the chord maths and the sound, with no React that knows the store

Reading a chord out of what was typed, searching for ratio chords, fitting a chord onto a scale, naming pitches, and driving the Web Audio graph. Nothing here knows a project, a tab, or a component exists, so every part of it is testable on its own. The shapes the chord field takes, and what each is measured from, are written out in [GRAMMAR.md](GRAMMAR.md).

Fourteen files carry the vocabulary the rest of the app speaks in:

- `chordGrammar.ts` — the shapes a chord may be written in, one kind of node per shape [GRAMMAR.md](GRAMMAR.md) names. Types only, read by everything below it.
- `readChordExpression.ts` — chord text read into the shape it was written in, or the message naming why the text is no chord. The order the shapes are tried in is the app's one statement of the rule that a chord of whole numbers is tried before the split at `@`.
- `writeChordExpression.ts` — one shape written back out as the one text a chord is kept and shown as. It owns the bracketing and settles it by round trip, printing terms bare and reading them back, so the reading order is never restated here.
- `parseChordInput.ts` — where a chord's notes land, in cents against the reference pitch, each carrying the written form of the term that produced it. Reading the text into a shape and folding that shape into notes are the two halves, and the messages divide the same way: a shape that is no chord comes from the reading, and a note that lands nowhere from the fold. The fold also turns down a note landing outside the span of pitches this app works in, so nothing downstream is handed a pitch it cannot be worked out from.
- `chordRepresentation.ts` — where any chord is written out in full and read back, and where the one way a chord's text is settled lives. Any chord that reads gains a written form anchored to a pitch that stands on its own, as `4:5:6@262.21718Hz`, `19(0 6 11)@C4`, or `(0 400 700)@C4`, kept exactly as it was written and never converted; it reads chord text the one way the chord field reads it, and whether a written form names its pitches on its own is settled by reading it against two pitches far apart rather than by its shape. A chord of no notes is written as nothing at all, needing no pitch to be anchored to, and keys as the chord of no pitches.
- `noteRepresentation.ts` — where one note of a chord is written down, from the term that produced it and the scale and pitch it was read against. A note is built as the shape it is written in and handed to the one writer, so brackets before an `@` are settled in one place for chords and notes alike. Two forms come out of it: a note representation, carrying every pitch the note counts from so it names one pitch on its own, and a note display name, that same name with an anchor the text around it already counts from left off.
- `displayText.ts` — where a chord or a note written down becomes what is drawn: every number written to at most the decimals the reader has set, with no padding, and an anchor already standing on the reference pitch left off. Nothing here is ever kept, keyed, compared, or handed to a field.
- `noteExpression.ts` — where the three kinds of written pitch are told apart, by what each of them means. A fixed note expression names one pitch on its own and is the only thing a base note may be, held to the same span of pitches every chord note is held to rather than a span of its own; a note expression names one pitch and may be counted from another; a chord expression names more than one pitch. Two readings come out of it: where a note expression lands against a pitch, and the frequency a fixed note expression names.
- `canonicalChord.ts` — where sameness is decided: two chords are the same chord, and two notes the same note, when they name the same pitches. It reads the representation library, and everything asking whether two chords are drawn or heard alike asks here. A tab's chord history asks its own question, being a record of what was written.
- `drawnChord.ts` — a chord on its own notes, ready to be drawn, named, and sounded. Both kinds of answer take this one shape, so the plot and the strip never ask where a chord came from. An answer of the search is built from the numbers it already holds, and a pinned chord from the text it is stored as, which hands back nothing for text that will not read. A chord of no notes is drawn as the chord with no notes it is, standing on the reference pitch, and this is where the word `rest` it is named by is stated, once, for the strip, the plot, and the tab names alike.
- `nearestGridChord.ts` — a chord's notes each moved to the nearest pitch carrying a name, written out as those names and carrying how far each name stands from the note it was taken from. The names are read against the concert pitch, so the chord it gives is the nearest chord of semitones, or of quarter tones, wherever the notes it was taken from sit. Nothing where a name would not read back to the pitch it was written for, since such a name would name another chord.
- `chordRow.ts` — a chord as the results table lists it, with what each column says about it, and which of the four kinds of chord it is. A column a chord has no answer for is null.
- `sounds.ts` — what sounds the app offers and what each one is made of: the four the output already carries, and five named by their harmonics, each carrying what levels it against a sine and how far it reaches once levelled. This is the one place saying what sounds exist, so the picker, a saved project, and the mark on the chord fader all read the same list.
- `seriesColors.ts` — the sixteen colours a tab may wear, and, said separately, the six chords the plot holds. The two were once one number and are now two, so the colours offered under a tab can grow without moving how many chords the plot takes or refusing a project already saved. A colour is looked up by which slot it is, wrapping past the last, and no colour is named here — each slot names a token the stylesheet draws for light and for dark.

The hooks that know nothing of the store live here too: `usePlayer` drives the audio graph, `useHotkeys` answers the shortcuts, `useDismiss` closes what is open on the page.

## `src/store` — what the page remembers

The tabs, their chords, what is pinned, and the settings, held in one reducer (`reducer.ts`) over one set of types (`rememberedState.ts`), which names every change a tab can undergo. A second reducer wraps it (`history.ts`) and keeps the work behind and ahead of the page, so any run of changes can be walked back; it is the only part that knows what Ctrl+Z reaches and what it leaves alone. Beside them, `fieldEntry.ts` says how each field reads what is typed into it and what change keeping that makes, so pressing Enter and walking away from a field cannot come to different things. `AppStore.tsx` holds the changes behind and ahead of the page and writes the page out once the typing stops; `useStore.ts` is how everything else reads it, through `useAppState`, `useDispatch`, and `useActiveTab`.

Beside them: the saved-project format and its migrations (`projectFile.ts`), the working copy and files (`persistence.ts`), projects kept by name (`projectLibrary.ts`), the one way to reach the browser's storage (`browserStorage.ts`), and a stand-in for that storage used by the tests (`memoryStorage.ts`).

The format keeps its own words for things. Where they differ from the app's — the format's `chord.text` against a tab's `chordText` — `projectFile.ts` is the one place that maps between them, so the app's own naming never bends to fit a file written years ago. What each version holds, and how a project written under an older one is carried forward, is in [FORMAT.md](FORMAT.md).

Most unit tests live against `lib`; the reducer, the format, and storage carry their own here.

## `src/hooks` — what the page works out

One hook per job:

- `useChordsThatFit` — reads the chord in front of the reader and works out every chord that fits it, what is pinned, and every chord the strip lists. The strip's entries are worked out here in one list, one entry per chord, and the plot's rows are drawn from that same list, so what is listed and what is drawn cannot drift apart.
- `useArrivalSound` — sounds a tab's own chord as the reader arrives at it.
- `useSoundFollowsTheField` — plays the chord now sounding again when what it sounds at moves.
- `useStartChord` — the one place saying how a chord takes over from whatever was sounding: it slides into it where the tab the sounding chord was started on glides out and a slide is set to take some time at all, and strikes it otherwise. Everything that starts a chord goes through it, so walking the tabs, arriving at a tab, pressing a chord and a chord played again all take over the same way. It is also where a chord start says which way it is being played — in the run, where a run through the tabs sounds each tab it reaches, or as a sample, where the reader asks to hear a chord — and where a chord played in the run on a tab ending with staccato is cut short, part-way through the beats that tab is held for.
- `useSoundKeepsItsChord` — calls the sound your chord while the chord field holds what is sounding, and the written form of the chord it is sounding once that field does not, starting and stopping nothing.
- `useTabNames` — names each tab after the chord that tab sounds, asking for that chord's frequencies the one way everything else asks.
- `useDrafting` — hands a field's half-typed text to the page, so that taking a change back reaches it.
- `useDisplayText` — draws a chord and a note to the decimals the reader has set, as `useShowNumber` does for a loose number, taking the pitch steps count from at each call since that pitch belongs to a tab.
- `useProjectMessage` — holds word of what became of the last project action, and clears it once it has been read. The only one here that takes nothing from the store.

`App.tsx` calls these and lays out the page. Work that grows past a few lines there belongs in a hook.

## `src/components` — two kinds, and the rule for telling them apart

**A card reaches for the store.** `ChordInput`, `TabFields`, `SearchSettings`, `PlayerControls`, `SoundView`, `TabStrip`, `ProjectMenu`, `EnteredChordsMenu` each stand for a part of what the page remembers, so each reads the store and dispatches to it. They take props only for what the store does not hold — the live sound, a message to say.

**Every other component takes props.** It is given what to draw and hands back what was pressed, holding no state but its own working state — which of its rows is being confirmed, what has been typed but not yet committed. So the same component draws a ratio chord and a chord played on a scale without knowing which is which, and any of them can be dropped into a test or another page unchanged. The dialogs are drawing components too: `ProjectMenu` reads the projects kept in this browser and hands them down.

A component that would need both is two components.

Every chord in the strip above the plot is drawn by `StripEntry`, which reads off the entry it is given what key to draw, whether the chord's written form is a press, and whether the control at its end is a × or a minus. One component holding those rules is what keeps one kind of entry from quietly gaining the wrong control.

## `src/styles` — one file per area of the page

`App.css` is the list of them, in the order they are read. A rule belongs in the file named after the part of the page it draws. The reserved heights that keep the page from moving are declared once at the top of `page.css`, and the colours, the type, and the light and dark themes are in `src/index.css`, which the page reads before any of these.
