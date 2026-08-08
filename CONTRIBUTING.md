# Making a change here

A change is finished when the app does the new thing, the documents say so, and the gates pass. [ARCHITECTURE.md](ARCHITECTURE.md) says where new code goes. [GRAMMAR.md](GRAMMAR.md) says what the chord field takes; a change to the syntax changes that file too.

## Every feature request has its own file

A request starts as a heading jotted in `FEATURE_REQUESTS.md` at the root of your own checkout. That file is yours and is not part of the repository — make one if it is not there, and write as little as you like under a `##` heading. The next run of the pipeline copies each heading into a file of its own and empties the inbox again. From then on the request lives one per file under [feature-requests](feature-requests), naming the app area it belongs to, and that is where it becomes part of the repository. A request picked up for work gains the reading that was agreed with the author, the questions and their answers, and then the plan — all in that same file. A finished one moves to `feature-requests/done` with all of that still attached, so why a landed feature looks the way it does stays readable.

`/feature-pipeline` works through the open requests: it clarifies several at once, then builds them one at a time, each in its own worktree.

## Every change carries its own tests

Chord maths, parsing, and the sound go in `src/lib`, and each file carries a `.test.ts` beside it. The reducer, the saved-project format, and storage carry theirs beside them in `src/store`. Hooks and components are tested beside them in `src/hooks` and `src/components`, written as `.test.tsx`, which vitest runs against a browser-like page rather than plain node. `src/store/statesUnderTest.ts` holds the pages every test starts from, and `src/store/memoryStorage.ts` stands in for the browser's storage.

Anything that depends on real layout, real audio, or real paint is confirmed in the running app instead, and marked **[browser]** in the criteria.

## Keep the acceptance criteria with the behaviour

Treat [ACCEPTANCE.md](ACCEPTANCE.md) as part of the change, not a follow-up. A change that alters what the app does is finished when the criteria there match it.

- Adding behaviour adds criteria. Changing behaviour rewrites the criteria it touches.
- Removing behaviour removes its criteria; a criterion for something that no longer exists is worse than no criterion.
- Mark a criterion **[test]** only once a test actually asserts it, and **[browser]** only once it has been confirmed against the running app.
- Keep every criterion in the language of the app. A criterion that names a file, function, or CSS class has drifted into implementation and needs rewriting.

## Run the gates before calling a change done

```sh
pnpm install
pnpm test        # unit tests over the maths, the parsers, the store, and the hooks
pnpm build       # type check and production build
pnpm exec oxlint # lint
```

All of them are expected to pass with no output beyond their own summaries.

## Every piece of state lives in one store

Tabs, which tab is in front, the play-on-arrival setting, and the output settings are held in a single reducer, and the whole page is drawn from it. A control that needs to remember something adds a field and an action there rather than keeping its own copy, which is what lets the tab strip and the page always agree.

The store is written as a versioned project — to the browser's own storage under one key as the work goes on, and to a file when one is asked for. Anything read back is checked field by field before it is trusted, since it may have been written by an older release or edited by hand, and a project that fails any check is treated as though nothing were saved. An older version is carried forward one step at a time rather than discarded. [FORMAT.md](FORMAT.md) states the shape, the steps, and what to do when the shape changes; changing what a tab holds means following those steps.

## Confirm the browser criteria in the running app

Unit tests cover the arithmetic and the parsers. Everything marked **[browser]** needs the real app, because it depends on layout, audio, or paint:

```sh
pnpm dev         # http://localhost:5173
```

- Web Audio does not exist in the test environment, so playback is confirmed by reading the live audio graph out of the page — oscillator count, their frequencies and the sound set on each, and the gain ramp scheduled on stop. Mocking it would only assert that the mock was called.
- Height stability is confirmed by measuring the page height across the states listed above rather than by eye.
- Colour checks come from the palette validator in the `dataviz` skill, run against this app's own light and dark surfaces.
- How long something takes is confirmed in the running app too. No test here watches a clock: a bound loose enough that a loaded machine cannot trip it is too loose to catch anything, and a bound that fails now and then teaches the reader to re-run a red gate. What the suite guards instead is the count the work limit is set against — how many whole numbers the search tries — which is the same on every machine.

## What still needs a person

Whether the sound is pleasant, whether the decay length feels right, and whether a mistuning is audible when flipping between your chord and a ratio chord. The frequencies reaching the output can be verified; how they sound cannot.
