# The saved project

A project holds everything on the page: the tabs, what each one is working on, and the settings shared between them. The same document is written to the browser's own storage as the work goes on and downloaded when a copy is asked for, so a file opened in another browser brings the whole page back with it.

## The same document is written to three places

Three places, all holding the same document:

- **The work on the page**, under `microtonal-tools/chord-ratio-finder`. Written as the work changes, whether or not it has been named, and read back on the next visit. This is what keeps work from being lost by closing the page.
- **A project kept by name**, under `microtonal-tools/projects/<name>` — one entry per project, so saving one leaves the others untouched and the name is read straight off the key. A project that is open on the page is written as the work changes, so it follows the page until another project is opened or the work is saved under a new name.
- **A file** on the reader's own device, written when one is asked for and read back when one is opened.

## The document

```json
{
  "format": "microtonal-tools/chord-ratio-finder",
  "version": 27,
  "savedAt": "2026-08-06T09:41:12.418Z",
  "name": "7-limit study",
  "project": {
    "activeTabId": "5c0f…",
    "tabs": [
      {
        "id": "5c0f…",
        "name": null,
        "beats": "1",
        "volumes": [0.5, 0.8, 0.5],
        "chordVolume": 0.5,
        "colorSlot": 0,
        "chord": { "text": "4:5:6@440Hz", "referencePitch": "C4", "bendCents": 0 },
        "search": { "lowestNumberLimit": 24, "limitAtMost": null, "toleranceCents": 25, "anchorNote": 0, "divisions": 19 },
        "plot": { "pinnedChords": ["4:5:6@440Hz", null, null, null, null, null] },
        "playback": { "chordToSound": "4:5:6@440Hz", "glidesIn": true },
        "history": {
          "entries": [
            { "chord": "0, 400, 700", "referencePitch": "C4" },
            { "chord": "4:5:6@440Hz", "referencePitch": "C4" }
          ],
          "at": 1
        }
      }
    ],
    "playback": { "volume": 0.6, "waveform": "soft sawtooth", "decaySeconds": 0.35, "glideMilliseconds": 0, "playOnTabChange": false, "soundFollowsTheField": false, "beatsPerMinute": 100 },
    "soundView": { "windowSeconds": 0.1 },
    "tuning": { "concertPitchHz": 440 },
    "results": { "sortColumn": "deviation", "decimals": 2, "count": 40, "anchorInBaseNoteField": false, "nearestNames": 12 }
  }
}
```

`format` names the app, so a JSON file from somewhere else is turned down rather than read as a project. `version` says which shape the rest is in. `savedAt` records when it was written, and is shown beside each project in the list of what is kept. `name` is what the project was saved under, or `null` for work that has not been named.

The name is read back from an entry in storage, so the page knows which project it is showing. It is **not** read back from a file: a file is kept under whatever name the reader gives it when they open it, so opening one never quietly replaces a project of the same name. Where an entry's key and its `name` disagree, the key wins.

## What each field holds

**Per tab**

- `id` — tells the tabs apart, and says which one `activeTabId` means. Drawn at random, so ids from two projects never collide.
- `name` — what the reader called the tab, or `null` for a tab named after the chord in it.
- `beats` — how long the tab is held while the tabs play in turn, written as the reader typed the count: a whole number, a decimal, or a fraction such as `1/3`. Kept as text so a third of a beat stays exactly a third. A count of `0` leaves the tab out of a run through the tabs, which never comes to it and never sounds it.
- `volumes` — how loud each note of this tab's chord stands against the others, in the order the chord's terms are written, each between silent and full. Shorter than the chord when the reader has moved only the notes at the bottom; a note with no volume here stands halfway.
- `chordVolume` — how loud everything this tab sounds is, between silent and full. Halfway is where the chord sounds exactly as loud as its note volumes alone make it, the bottom is silence, and the top is four times that amplitude. A project holding anything outside silent-to-full is turned down.
- `colorSlot` — fixes the tab's colour for as long as it exists.
- `chord.text` — the chord exactly as it was typed, in whichever notation was used. Kept as text rather than as numbers, so a chord written as whole numbers stays exact and stays readable.
- `chord.bendCents` — cents every note of this tab's chord is moved by once its own pitch has been worked out, from −10 to 10 with up to one decimal. It moves a note that names its own pitch as surely as one counted from the base note, and it moves neither the base note nor the scale standing on it. The chord text is left exactly as it was typed, so nothing about how the chord is written, pinned or recorded carries it. A project holding anything the field would not keep is turned down.
- `chord.referencePitch` — the pitch 0 cents means, as typed. It stands on its own, needing nothing to count from, and a frequency carries its unit: `C4`, `261.63Hz`, `C4+7`, `19(4)@C4`.
- `search` — how wide a net the ratio search casts, which note of the chord the answers stand on, and how many divisions of the octave the scale the chord is played on has. `lowestNumberLimit` bounds the whole number under a chord's lowest note only, the numbers above it being held by the tolerance alone. Each of `lowestNumberLimit`, `toleranceCents` and `divisions` is a whole number within the span its own control offers, and a project holding anything else is turned down. `limitAtMost` is the highest limit a ratio chord on this tab may have — the largest prime any of its whole numbers is built from — or `null` for a tab turning no chord away for its limit; the search looks only at chords within it, so the answers are the best chords within the limit rather than what is left of the answers found without one. It is a whole number from 2 to 512 or `null`, and a project holding anything else is turned down.
- `search.anchorNote` — which note of the tab's chord every ratio chord must stand exactly on, counted from `0` for the first note as it is typed, or `null` for answers left free to slide to where they fit best. It is a place in the chord rather than a pitch, so retyping the chord keeps the place and moves the choice to whatever note now stands there; a chord with no note in that place is searched as though `null` were written here, and the place is kept so the choice comes back when the chord does. A project holding anything but `null` or a whole number of zero or more is turned down.
- `plot.pinnedChords` — one entry per plot colour, or `null` for a colour nothing holds. An entry is a chord written out in full, anchored to a pitch that stands on its own: a chord of whole numbers written `4:5:6@262.21718Hz` or `4:5:6@C4`, the pitch being where its first whole number stands before any offset on that number and a chord of one note being written as the pitch it stands on, `209.300452Hz`, there being no chord of one whole number; a chord of whole numbers whose notes carry offsets in cents written `11+10:16:24+30@311.126984Hz`, each offset moving its own note alone; a chord on a scale written `19(0 6 11)@C4` — the divisions, the steps, then the pitch those steps are counted from; or any other chord that reads, written `(0 400 700)@C4`, `5/4@440Hz`, or `C4 E4 G4` where it already names its pitches on its own. The chord is kept exactly as it was written and nothing is converted, and the pitch is part of the chord, so nothing typed into the tab's fields moves a pinned chord. The length is the number of colours the plot has.
- `playback.chordToSound` — the chord this tab sounds on arrival: `your chord`, a marker pointing at the chord field rather than a chord written out in full, or a chord written out in full the way a pinned one is. A chord written out in full sounds again as it was heard, whatever the tab's fields now hold. `null` before the tab has sounded anything.
- `playback.glidesIn` — whether this tab's chord slides in from whatever was sounding before it. A tab with it off is struck fresh however long a slide is set to take, which is how a phrase in a run through the tabs is heard to begin again. A project holding anything but `true` or `false` is turned down.
- `history.entries` — this tab's chord history, oldest first, holding each chord-and-pitch once. Each entry holds the chord in the one written form and the pitch it was written against, since the same chord means other notes against another pitch. Both halves are written the one way the app writes a chord down, so the commas, the stray colons and the small note letters a reader types stay in the fields and never reach the record. A project written by hand may hold the same chord-and-pitch more than once, and is read back exactly as written; the second copy goes as soon as that chord is settled on again.
- `history.at` — written as the index of the last entry, and read only far enough to turn down a project missing it. The fields say for themselves which entry they are showing, by matching. It stays in the shape because a release that reads it refuses a whole project without it, and a refused project is read as a first visit, so dropping it would lose the work of anyone on an older tab or a rolled-back build.

**Shared by every tab**

- `playback` — volume, the sound every chord is played in, decay, how long a chord takes to slide into the one starting after it, whether arriving at a tab sounds its chord, whether a chord already sounding follows the chord field, and how fast the tabs play in turn in beats each minute. `waveform` is the format's own word for the sound, and holds one of `sine`, `triangle`, `sawtooth`, `square`, `organ`, `clarinet`, `harmonic stack`, `soft square`, or `soft sawtooth`; a project naming anything else is turned down. `glideMilliseconds` runs from none at all to 500, and a project holding anything outside that is turned down. These belong to the page, not to a tab: one chord sounds at a time, through one output.
- `soundView.windowSeconds` — how much sound the circle plot draws.

Which tabs are picked out, which were copied to be pasted, and which tab was just opened all belong to the visit rather than to the work, so none of them is written. A project opens with its tab in front picked out, nothing copied, and the cursor in no field.
- `results.sortColumn` — which column the chords that fit are ranked by: `deviation`, `complexity`, or `cycle`. The search keeps its results by this column rather than ordering results it already has, so changing it searches again. This belongs to the page, not to a tab, so moving between tabs keeps one ranking.
- `results.decimals` — how many decimals every number the page shows reads to.
- `results.count` — how many ratio chords the search keeps, from 1 to 200. This belongs to the page as the ranking does.
- `results.anchorInBaseNoteField` — whether putting a chord back into the fields writes the pitch it stands on into the base note field rather than leaving it in the chord text. This belongs to the page as the ranking does.
- `results.nearestNames` — which grid the chords that fit are spelled on in letters beside each chord: `12`, `24`, or `null` for a table without the spelling. This belongs to the page as the ranking does. A project holding anything else is turned down.
- `tuning.concertPitchHz` — what pitch the note name A4 stands at, from 380 to 500 Hz, which every note name in every tab is read and written against. A pitch written in hertz is left where it is by it, and the intervals of a chord never move. It sits under a group of its own rather than beside the results, saying nothing about the results table. A project holding anything outside the span is turned down.

## A project is read whole or not at all

A project is read whole or not at all. Every field is checked before it is trusted, since the document may have been written by an older release or edited by hand, and a project that fails any check is treated as though nothing were saved — a half-read project would replace real work with a mixture.

- **An older version** is carried forward one step at a time: version 1 becomes version 2, version 2 becomes version 3, and so on until it reaches the version this release writes. Each step is a small function, and the steps are read in order, so no step ever has to know about more than the one shape before it. Version 1 held every tab field flat; version 2 grouped them as they are grouped now; version 3 added the name; version 4 added the divisions of the octave, which a tab carried forward from version 3 takes as twelve; version 5 recorded the pitch beside each chord, which a chord carried forward from version 4 takes from the pitch its own tab holds; version 6 lifted the ranking column out of each tab onto the page and replaced ranking by largest whole number with ranking by complexity, a project carried forward from version 5 taking the column its tab in front held; version 7 gave a tab a name of its own and a length in beats, a tab carried forward from version 6 keeping the name its chord gives it and being held one beat; version 8 added the speed the tabs play in turn at, a project carried forward from version 7 taking the usual hundred beats a minute; version 9 kept a tab's beats as text rather than as a number, gave each note of a chord its own volume, and set how many decimals the page shows, a project carried forward from version 8 keeping the count it held, leaving every note at its usual halfway, and showing two decimals; version 10 let the chords that fit be ranked by two more columns, which a release that knows only the first two must not read as its own; version 11 wrote every pinned chord, and the chord a tab sounds, out in full with the pitch it sounds on, a chord of whole numbers carried forward from version 10 keeping the pitch its tab drew it at, one its tab's chord never had a place for standing on that tab's base note, and a chord on a scale taking the base note its steps were counted from; version 12 added whether a chord already sounding follows the chord field, which a project carried forward from version 11 does not do; version 13 gave each tab a volume of its own over its note volumes, and a tab carried forward from version 12 stands halfway, where it sounds exactly as it did; version 14 turned every bracketed group round so its terms lead and the pitch they are counted from follows, and a project carried forward from version 13 has every group rewritten wherever it sits — the chords pinned, the chord each tab sounds, each chord field, and every chord history entry — so `19@G3(0 6 11)` becomes `19(0 6 11)@G3` and sounds the same frequencies; version 15 gave a tab's note volumes in the order the chord's terms are written rather than lowest note first, and a project carried forward from version 14 keeps its volumes exactly as they stand, so a chord that was typed out of pitch order has its volumes land on other notes; version 16 has every base note carry its unit, and a project carried forward from version 15 has each base note written as a plain number given the unit that release read it as — the tab's own base note and the one each chord history entry was written against — so every base note reads the pitch it always did; version 17 dropped ranking by how far a chord misses on the whole and by the largest prime it reaches, bounded the whole number under a chord's lowest note in place of every whole number in it, and gave the reader how many results are shown, so a project carried forward from version 16 held by either ranking that went opens ranked by how far a chord misses at its worst, keeps its limit at the number it held, and shows the usual forty; version 18 holds each tab's answers on one note of its chord and says whether the pitch a chord stands on goes into the base note field, and a project carried forward from version 17 opens with every tab held on the first note of its chord, as a fresh tab does, and with that pitch staying in the chord text; version 19 gives each tab a bend of its own over the chord in it, and a project carried forward from version 18 opens with every tab unbent, where it sounds exactly as it did; version 20 says how long a chord takes to slide into the one starting after it and whether each tab glides in, and a project carried forward from version 19 opens with no slide at all and every tab ready to glide in, where it sounds exactly as it did until the reader asks for a slide. Version 21 offers nine sounds where version 20 offered four, so a project naming one of the five added is not read by a release that would find no such sound; a project carried forward from version 20 keeps the sound it named and nothing else about it changes. Version 22 says what pitch the note name A4 stands at, and a project carried forward from version 21 stands at 440 Hz, which is the only pitch that release could read a note name against, so every name reads as it always did and nothing saved before it sounds different. Version 23 says which grid the chords that fit are spelled on in letters, and a project carried forward from version 22 is spelled at twelve tones, which is where a project made today opens. Version 24 brings every tab's lowest number limit down to no more than 24: the limit written by version 23 and before was a number chosen while the box bounded every whole number of a chord, so it says nothing about how high the lowest note was meant to climb, and a project carried forward from version 23 holding more than 24 opens at 24 while one holding 24 or less opens on the number it held. The step reaches only a limit the box itself would keep, so a project holding a limit outside the box's span is still turned down rather than corrected. It is a one-time correction, not a bound the format enforces: the box goes on taking any whole number from 1 to 512, and what the reader raises it to afterwards is kept. Version 25 reads a whole number carrying no colon as a step of the scale in force wherever it stands, where version 24 and before read a lone whole number standing on a pitch as a chord of that one number and so sounded the pitch itself: `1@261.625565Hz` sounded that pitch and now sounds a cent above it. So a project carried forward from version 24 has every lone whole number standing on a pitch written as that pitch, carrying whatever moves the number carried — `1@(1/2@C4)` becomes `1/2@C4`, `1@261.625565Hz` becomes `261.625565Hz`, `1+10@C4` becomes `C4+10` — wherever such text sits: each tab's chord field and base note, the chords pinned, the chord the tab sounds, and every chord and base note in its chord history. It reaches every depth, so `4:5:6@(1@440Hz)` becomes `4:5:6@440Hz`, and it leaves any term carrying a colon alone. Every project carried forward opens on exactly the pitches it always had. Version 26 writes both halves of every chord history entry the one way the app writes a chord down, where version 25 and before wrote the chord as it read when it was entered and the pitch beside it as it was typed, so one chord on one pitch could sit in the record twice in two spellings — `c4 e4 g4` beside `C4 E4 G4`, or one chord entered on a base note typed `c4` and again on one typed `C4`. A project carried forward from version 25 has every entry's chord and pitch read and written back, with entries that come to the same chord-and-pitch left once, in the newest of the places their spellings held. It rewrites spelling and never which pitches an entry names, and it reaches the chord history alone: the chords pinned, the chord each tab sounds, its chord field and its base note are left exactly as they stand. Version 27 says the highest limit each tab's ratio chords may have, where version 26 and before turned no chord away for its limit, there being no box to say one in; a project carried forward from version 26 opens with every tab's box empty, so it finds exactly what it always found.
- **A later version** is left alone. Only the release that wrote it knows its shape, and guessing would quietly drop whatever it holds.
- **A version no release ever wrote** is refused.

## Adding a version is six steps

Do this whenever a field is added, renamed, removed, or given a new meaning.

1. Raise `FORMAT_VERSION` by one in `src/store/projectFile.ts`.
2. Write the new shape out: change what `writeProject` produces and what the readers accept.
3. Add one step to `MIGRATIONS`, keyed by the version it reads, returning the document as the next version — including its new `version`. The step works on plain data, never on the app's own state, so it keeps working after the app's state changes shape again.
4. Give a field that the older version had no answer for a value that loses nothing: a setting takes its default, and something the reader chose is left empty rather than guessed at.
5. Add the version to the walk-forward test, which writes a project of every past version and reads each one back.
6. Rewrite the shape above, and the field list, to match what is written today.

## Work saved before the format had a name still opens

Earlier releases wrote the state straight to storage as `{ "version": 1 | 2 | 3, "state": … }`, with no `format` and with every tab field flat. Such an entry is read as version 1 of this format, so work saved by those releases still opens. Version 1 knew nothing of the chord a tab sounded last, so a tab carried forward from it sounds its own typed chord on arrival.
