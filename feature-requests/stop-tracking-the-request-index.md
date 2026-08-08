# Add FEATURE_REQUESTS.md to gitignore

Area: Global

> Worth a question before building: the pipeline reads this file to find new requests, and untracking it means the requests written there are no longer part of the repository's history. Confirm that is wanted.

## The concern was settled here, without asking

The user has asked not to be brought planning concerns for this request, so the flagged question was weighed and decided by the planner. What follows says what was chosen, what was rejected, and why, so a later reader can reverse it from this file alone.

## What the file actually is today

It is tracked (`git ls-files` lists it), it sits at the repository root, and it is thirteen lines long. Those thirteen lines are two different things fused together:

- **A standing explanation**, four paragraphs, of how a request starts as a heading and becomes its own file under `feature-requests/`. This is permanent writing.
- **The inbox itself** — a `# New requests` heading with the jottings under it. Right now it holds nothing: it reads `Nothing waiting.`, followed by a dated note about a one-off tidy-up on 8 August 2026.

The pipeline's own set-up step empties it: everything under a `##` heading becomes its own file in `feature-requests/`, word for word, and the file is left holding its opening lines and an empty `## New requests` heading. That step runs in the main checkout, before any planner starts.

Its whole history is seven commits. Five of them fall on 8 August 2026, the day the per-file scheme landed, and three of those five are the pipeline clearing the inbox again — commits whose entire diff is a jotting disappearing and a sentence saying it has been filed. That is the churn.

## What untracking actually costs

**The past is not lost.** Those seven commits stay in the history. Every heading ever jotted there is still readable with `git log -p -- FEATURE_REQUESTS.md`. What ends is *future* jottings appearing in the history.

**Every request that has passed through it already has its own tracked file.** The filing step copies the text across word for word before clearing. So a jotting that reaches a run loses nothing — its words are preserved in a tracked file under `feature-requests/`, and stay there through planning, building, and retirement into `done/`.

**The one real loss** is a jotting written and then withdrawn before the next run: today it would leave a commit, afterwards it leaves nothing anywhere. Judged acceptable, and arguably the point — a withdrawn half-thought is precisely the thing whose permanent record nobody wants.

**The second real loss** is that the file stops existing in a fresh clone and in every worktree. This was checked rather than assumed: `FEATURE_REQUESTS.md` is named in exactly two places in the repository — `CONTRIBUTING.md` and the pipeline's `SKILL.md` set-up step. Nothing in the builder's flow reads it, and builders are the only agents that work in a separate checkout. So the pipeline keeps working. But **`CONTRIBUTING.md` links to it**, and a link to a file that is not in the repository is a dead link for anyone who clones. That has to be fixed in the same change, or untracking quietly breaks the one document that tells a newcomer how to file a request.

**`.gitignore` alone does nothing here.** Git already follows this file; ignoring it changes nothing until it is removed from tracking. The removal must be `git rm --cached`, which stops git following it while leaving it on disk. A plain `git rm` would delete the user's own inbox from their machine.

## What the user most plausibly wants, and what was chosen

The likeliest reading is churn: a file that is scratch space is rewritten every run, and each clear is a commit whose diff says nothing about the app. That reading is accepted.

Untracking is the right answer to it, because **the tracked value of this file is close to zero already**. Its standing explanation is not unique writing — `CONTRIBUTING.md` says the same thing under "Every feature request has its own file", in almost the same words. Strip the duplicated explanation away and what is left is only the inbox, which is scratch by its nature. So the request is built as written, with the two repairs that make it hold together: the file leaves tracking properly, and `CONTRIBUTING.md` stops linking to something that is no longer there.

**Rejected: leave it tracked but stop the pipeline rewriting it.** This does not fix the churn, it moves it onto the user — the jottings would pile up under the heading and the user would have to delete them by hand, and each deletion is still a commit. It also breaks the one thing the present arrangement gets right, which is that the inbox is empty when you go to write in it.

**Rejected: move the jotting into `.feature-work/`, which is ignored already.** Tempting — no new ignore line, one place for all pipeline scratch. Rejected for two reasons. The user asked for this file, at this path, by name, and it is where they already type; moving it costs them the habit and buys only tidiness nobody asked for. And `.feature-work/` is the agents' own scratch directory, written by the orchestrator; putting the user's writing in there makes it easy for a cleanup to take a jotting with it.

**Rejected: keep a tracked stub at the same path holding only the explanation.** A tracked file and an ignored file cannot share one path, so this means two files with confusingly close names, and a writer who has to know which of them takes a jotting. The explanation belongs in `CONTRIBUTING.md`, where it already is.

## What the app does once this lands

Nothing. The app is untouched — no source file, no store field, no saved-project field, no control, no syntax. This changes only how the repository records the writing-down of requests.

For a person: `FEATURE_REQUESTS.md` stays at the root of your own checkout and you go on jotting into it exactly as now. It no longer appears in `git status`, no longer turns up in a diff, and the pipeline's clearing of it is no longer a commit. A fresh clone has no such file; `CONTRIBUTING.md` tells you to make one, and the pipeline makes one if it is missing.

## Worked examples

**Jotting a request today, and after.** You add `## Let the plot draw in mono` to `FEATURE_REQUESTS.md`. Today: `git status` shows the file modified, and unless you commit it, the jotting exists only on your machine anyway — the tracking buys nothing until someone commits. After: `git status` is silent, and the jotting exists only on your machine, which is the same place it was. The next run gives it `feature-requests/let-the-plot-draw-in-mono.md`, tracked and committed, exactly as today.

**A run clearing the inbox.** Today the run produces two commits: one adding the new request files, one rewriting `FEATURE_REQUESTS.md` back to `Nothing waiting.`. After, it produces one: the request files. The second commit had no content anyone would ever read.

**Cloning the repository fresh.** Today: `FEATURE_REQUESTS.md` is there, and `CONTRIBUTING.md` links to it. After: it is not there, and `CONTRIBUTING.md` says so — that the inbox is a file of your own at the root, that you create it if it is not there, and that a request joins the repository when it gets its own file under `feature-requests/`. Without this repair the link renders fine on GitHub and 404s when clicked, which is exactly the kind of quiet break that survives for months.

**Looking up what was once asked for.** `git log -p -- FEATURE_REQUESTS.md` still returns all seven commits and every heading in them. The history is closed, not erased.

## Decided without asking

- The file is removed from tracking with `git rm --cached`, not `git rm`. The user's own inbox stays on their disk.
- The dated note in the file's last line — `Everything written here up to 8 August 2026 has its own file…` — is bookkeeping about a one-off tidy-up, and once the file is untracked nobody but its owner will ever read it. It is deleted as part of the change. This is an edit to an untracked file, so it appears in no diff; it is written down here because that is the only place it would be visible.
- The standing explanation at the top of the file is left as it is. It is now unreviewable, so it is not worth polishing, and it is accurate.
- `CONTRIBUTING.md` keeps the request-filing paragraph rather than dropping it. That paragraph becomes the only place in the repository that explains the inbox, so it has to carry what the ignored file's opening lines used to.

## The plan

### Files that change

**`.gitignore`** — a new entry at the end, beside the existing `.feature-work/` block, under its own comment:

```
# Where a request is jotted before the pipeline gives it a file
FEATURE_REQUESTS.md
```

**`FEATURE_REQUESTS.md`** — removed from tracking with `git rm --cached FEATURE_REQUESTS.md`. The file stays on disk. Its last line, the dated 8 August 2026 note, is deleted on disk.

**`CONTRIBUTING.md`** — the paragraph under "Every feature request has its own file" is rewritten. Today it reads:

> A request starts as a heading jotted in [FEATURE_REQUESTS.md](FEATURE_REQUESTS.md), and the next run of the pipeline gives it a file of its own. From then on it lives one per file under [feature-requests](feature-requests), naming the app area it belongs to. A request picked up for work gains the reading that was agreed with the author, the questions and their answers, and then the plan — all in that same file. A finished one moves to `feature-requests/done` with all of that still attached, so why a landed feature looks the way it does stays readable.

It becomes:

> A request starts as a heading jotted in `FEATURE_REQUESTS.md` at the root of your own checkout. That file is yours and is not part of the repository — make one if it is not there, and write as little as you like under a `##` heading. The next run of the pipeline copies each heading into a file of its own and empties the inbox again. From then on the request lives one per file under [feature-requests](feature-requests), naming the app area it belongs to, and that is where it becomes part of the repository. A request picked up for work gains the reading that was agreed with the author, the questions and their answers, and then the plan — all in that same file. A finished one moves to `feature-requests/done` with all of that still attached, so why a landed feature looks the way it does stays readable.

The link to `FEATURE_REQUESTS.md` goes; the link to `feature-requests` stays.

**`.claude/skills/feature-pipeline/SKILL.md`** — two edits in "Set up". The `.gitignore` bullet gains the second file:

> - Create the board if it is missing, and make sure both `.feature-work/` and `FEATURE_REQUESTS.md` are in `.gitignore`.

And the "Empty the inbox first" bullet opens by saying the file may not be there and is never committed:

> - **Empty the inbox first.** `FEATURE_REQUESTS.md` sits at the root of the main checkout and is not tracked, so it may not be there at all — if it is missing, make it, holding its opening lines and an empty `## New requests` heading, and there is nothing to file. Everything jotted under a `##` heading becomes its own file in `feature-requests/`, named after what it asks for, carrying the heading, the app area if the writer named one, and the text exactly as written. Then leave `FEATURE_REQUESTS.md` holding its opening lines and an empty `## New requests` heading, and never commit it. Change no wording on the way through: a heading and nothing else is a fine request, and its planner is what turns it into something buildable. If a jotted request is plainly the same as one already in `feature-requests/`, add the new wording to the existing file rather than making a second one, and say so.

### Acceptance criteria

None added, none rewritten. `ACCEPTANCE.md` states what the app does for a person using it; every one of its headings is about chords, tabs, sound, or the page. How the repository records a request is not app behaviour and has no place there. Adding a criterion for this would be the first entry in that document about the repository itself.

### Tests

None. `CONTRIBUTING.md` asks every change to carry tests, and it means changes to the app — chord maths, the reducer, the saved format, hooks, components. There is no code here to test. The check that this landed is `git status` staying silent after a jotting, which is confirmed by hand below.

### Confirming it by hand

Not the running app — the app is untouched, so nothing here is marked **[browser]**. Three checks in a shell, all in the main checkout:

1. `git ls-files FEATURE_REQUESTS.md` returns nothing, and `ls FEATURE_REQUESTS.md` shows the file still on disk. Tracking is off; the user's inbox survives.
2. Add a `## test heading` line to the file, then `git status --short` shows nothing at all — neither modified nor untracked. The ignore rule is doing its work. Remove the line again.
3. `git log --oneline -- FEATURE_REQUESTS.md` still lists all seven commits. Nothing was rewritten out of the history.

And one read-through: `CONTRIBUTING.md` no longer links to a file the repository does not hold, and no other document does either — `README.md` links to `ARCHITECTURE.md` and `CONTRIBUTING.md` and never names this file.

### Other documents

- `README.md` — no change. It does not name this file.
- `ARCHITECTURE.md` — no change. No code lands anywhere new.
- `FORMAT.md` — no change, and no version step. Nothing a saved project holds is touched.
- `GRAMMAR.md` — no change. No syntax is touched.

### Where this meets the other live requests

Nowhere in the app. This request touches no source file, no store field, no saved-project field, and no acceptance criterion, so it cannot collide with `fix-note-naming`, `the-reader-hands-back-what-it-read`, `any-chord-expression-is-a-representation`, or any of the parser chain.

The one place it meets the others is procedural, and it is safe: every planner and builder writes into `feature-requests/`, which stays tracked and is not touched here. Only the inbox above that directory leaves tracking. The pipeline's `SKILL.md` is edited, so this should not land in the same commit as another change to that file; nothing else live is editing it.

Worth telling whoever runs the pipeline next: after this lands, a jotting made in the main checkout is invisible to a worktree, so the inbox must go on being emptied in the main checkout before planners start, exactly as the set-up step already says.

### Base

Planned against `eff0da0`, the head of `main`. There is no `master` branch any more — it was renamed during this run, and the board's `0f161b9` is from before the rename.
