# The search's speed test fails now and then

Area: Global

- `findChordRatios` carries a test asserting the search finishes in single-digit milliseconds. During the build of `pin-the-playing-chord-from-the-plot` it failed once at 10.66 ms and passed on the next two runs, in a change that touches nothing in the search.
- A timing assertion that fails intermittently costs every later build a re-run and teaches whoever sees it to ignore a red gate, which is worse than having no check.
- Decide what the check is really for and make it say that: a guard against the search going quadratic again is worth having, but it has to be worded so a loaded machine cannot trip it.
