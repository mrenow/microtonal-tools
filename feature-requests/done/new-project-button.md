# New project button

Area: Projects

## What this asks for

The Project Menu can save the work, save it under a new name, open a kept project, and bring one in from a file or from text. It has no way to put the work aside and start over. This adds one item to the Project Menu that clears the page back to a fresh project: one tab, the example chord, the default settings, nothing pinned, and no name.

It is the counterpart of **Open project…**, except that what it opens is a blank project rather than a kept one. It lives in the Project Menu only — not beside the title, and not in the Sound Bar.

The request also settles what a fresh page opens on. The example chord becomes a supermajor seventh chord, written in cents as `0, 435, 702, 1137`. This is the chord a first visit opens on as well, so the change is not confined to the new item.

### Why that chord, written that way

A supermajor seventh chord stacks a supermajor third, a subminor third, and another supermajor third: `14:18:21:27`, which is `1 : 9/7 : 3/2 : 27/14`. Those come to 0, 435.08, 701.96, and 1137.04 cents.

It is written as cents rather than as `14:18:21:27` because the page's job is to take a chord you have measured and hand back the ratio chords that fit it. Typed as cents, the first visit opens with the search already doing that work: within the default integer limit of 64 and tolerance of 25 cents, `14:18:21:27` comes back with every note under a tenth of a cent out. Typed as whole numbers the chord would answer itself, and the opening page would show the search finding what it was already given.

Rounding to whole cents is deliberate: it is what somebody typing a chord out of a tuner would write, and it keeps the example short.

## Worked examples

**A named project, mid-work.** "7-limit study" is open — five tabs, three chords pinned on tab 2, decimals at 4. **New project** in the Project Menu. No asking. The page shows one tab, chord field `0, 435, 702, 1137`, nothing pinned, integer limit 64, tolerance 25, twelve divisions, reference `C4`, and the title reads *Unsaved project*. "7-limit study" still holds all five tabs, and opening it from the list brings them back. The message slot says *A new project is on the page.*

**Unnamed work, mid-work.** Three tabs of chords, never saved. **New project** asks first: *Start a new project? The work on the page is not kept under any name, so it will be gone.* Cancel leaves every tab exactly as it was. Confirming replaces the page, and those three tabs are reachable from nowhere — not from the list of projects, and not by Ctrl+Z.

**A first visit.** One tab holding `0, 435, 702, 1137`. The scale rows at the top of the results table show that chord on twelve divisions — 0, 400, 700, 1100 — and the ratio chords under them open with `14:18:21:27`.

**Straight after a new project, press Save project.** The page has no name, so it asks for one, exactly as it does on a first visit. Saving under a name a project already holds warns before replacing it. Unchanged behaviour.

## Questions and the answers they got

**1. A button beside the title, an item in the Project Menu, or both?** — The Project Menu only. The dropdown beside the project title is the **Project Menu**; the row holding the play control and the beats a minute is the **Sound Bar**. Those names are used here and anywhere a reader sees them.

**2. What does the fresh page start as?** — Exactly a first visit, with the example chord changed to a supermajor seventh chord. The default output settings, decimals, and beats a minute all come back with it; nothing is carried over from the work being put aside.

**3. What guards work that has never been saved?** — Ask only when the work is unnamed. A named project is written into its name as it changes, so it loses nothing and needs no question.

**4. Is a fresh project reachable by Ctrl+Z?** — No. It clears the changes behind the page, exactly as opening a project does. The asking in question 3 stands in for undo.

**5. Is the fresh project named right away?** — No. The title reads *Unsaved project*, and Save project asks for a name the first time.

**6. A keyboard shortcut?** — No. It is rare, and it throws work away.

## Plan

### What the app does once this lands

The Project Menu opens on **New project**, above Save project and parted from it, since it is the one item that puts work aside rather than keeping it.

Pressing it while the work is kept under a name starts a fresh project at once. Pressing it while the work has no name asks first, and Cancel leaves the page as it was. A fresh project is one tab holding the example chord, the default search and output settings, nothing pinned, and no name — the same page a first visit opens on. The changes behind the page go with it, so Ctrl+Z does not reach the work put aside.

The example chord itself becomes `0, 435, 702, 1137`, a supermajor seventh chord, wherever a first visit or a fresh project opens.

### Which files change

- **`src/store/reducer.ts`** — `EXAMPLE_CHORD` becomes `'0, 435, 702, 1137'`, and the comment on it says which chord that is. Nothing else in the store changes: a fresh project is `replaceState` carrying `initialState()`, which already clears the changes either side of the page and leaves the project name null.
- **`src/components/ProjectMenu.tsx`** — a **New project** item at the head of the options list. The press closes the menu, then either starts the fresh project or opens the asking, depending on whether the work has a name. Starting it dispatches `replaceState` with `initialState()` and says *A new project is on the page.* through the message the menu already hands up. `OpenDialog` gains a `'new'` member.
- **`src/components/NewProjectDialog.tsx`** — new. A drawing component over `Modal`, beside `NameProjectDialog` and `OpenProjectDialog`: the question, a Cancel, and a **New project** control. It holds no state and reaches for nothing; the menu decides when it is shown.
- **`src/styles/project-menu.css`** — a hairline under the first item, parting New project from the items that keep work.
- **`src/store/reducer.test.ts`** — the first-visit example-chord expectation takes the new chord.
- **`src/components/ProjectMenu.test.tsx`** — new.
- **`README.md`**, **`ACCEPTANCE.md`** — as below.

`FORMAT.md` does not move: nothing a project holds changes shape, so there is no version step. `ARCHITECTURE.md` does not move: the new dialog is another drawing component, which that file already covers without listing each one.

### Acceptance criteria

Under **Keeping projects by name**, four new criteria after the one about opening a project:

- `- **New project** in the Project Menu puts a fresh project on the page: one tab holding the example chord, the default settings, nothing pinned, and no name. **[test]** **[browser]**`
- `- Starting a new project while the work is kept under a name asks nothing, and what that name holds stays where it is. **[test]** **[browser]**`
- `- Starting a new project while the work has no name asks first, saying the work is kept under no name; cancelling leaves the page exactly as it was. **[test]** **[browser]**`
- `- A new project cannot be taken back by Ctrl+Z, as opening a project cannot, since the work it replaced is no longer on the page. **[test]**`

Under **Everything on the page comes back on the next visit**, the first-visit criterion is rewritten:

- was: `- A first visit opens one tab holding the example chord and the default settings. **[test]** **[browser]**`
- becomes: `- A first visit opens one tab holding the example chord — a supermajor seventh chord written in cents — and the default settings. **[test]** **[browser]**`

And one criterion added beside it, since the example is now a chord the search has an exact answer for:

- `- The example chord reads as a chord and is found by the search under the default integer limit and tolerance, so a first visit opens on results rather than on an empty table. **[test]**`

### Tests

- `src/store/reducer.test.ts` — the existing "opens the first tab of a first visit on an example chord" takes `'0, 435, 702, 1137'`. One test beside it reads that chord through the parser and asserts the search under the default integer limit and tolerance returns `14:18:21:27` with every note within a tenth of a cent.
- `src/components/ProjectMenu.test.tsx` — new, rendering the menu against a store the way the hook tests do (`historyReducer` over `startingFrom`, handed down through `StoreContext` with `storeHolding`), and against jsdom's own `localStorage`, cleared between tests. Four cases:
  - Work with a name: pressing New project asks nothing, the page comes back to one tab on the example chord with no name, and the entry the name was kept under still holds the tabs that were there.
  - Work with no name: pressing New project shows the asking and changes nothing yet.
  - Cancelling that asking leaves every tab as it was.
  - Confirming it puts the fresh page up.
- Ctrl+Z reaching nothing after a new project is asserted in `src/store/history.test.ts`, beside the test that already covers `replaceState`: a page walked through changes, then `replaceState` with `initialState()`, has nothing behind it.

### What needs the running app

- `pnpm dev`, then in the Project Menu press **New project** on work that carries a name — confirm no question is asked, the page comes back to one tab on the supermajor seventh chord, the title reads *Unsaved project*, and the message slot says so. Open the named project from the list and confirm its tabs come back whole.
- Reload to unnamed work, add a couple of tabs, press **New project** — confirm the asking appears, that Cancel leaves the tabs untouched, and that confirming clears them.
- Confirm the asking window moves nothing underneath it, which the criteria already require of every window over the page.
- Clear the browser's storage and reload — confirm a first visit opens on `0, 435, 702, 1137` with the results table already listing `14:18:21:27` at the top under the default ranking.

### Other documents

`README.md`, in **Everything on the page is one project, saved as you work**: the paragraph opening the list is reworded to name the **Project Menu** beside the title, and a first item is added to the list:

- `- **New project** puts a fresh page up — one tab, the example chord, the default settings. Work kept under a name stays where it is; work under no name is asked about first, since starting over is the one thing here that does not keep a copy.`

`README.md`, in **Each tab holds one chord and everything around it**: "A first visit opens one tab holding an example chord" becomes "A first visit opens one tab holding an example chord — a supermajor seventh chord, `0, 435, 702, 1137`, which the search answers with `14:18:21:27`."

### Where this meets the other live requests

- **chord-display-decimal-places** and **chord-master-volume-slider** sit on settings a fresh project puts back to their defaults. No shared file. If either changes a default or lifts a setting out of the project, this plan's "exactly a first visit" follows it rather than the other way round.
- **pinned-chords-stay** touches what is pinned, which a fresh project clears. No shared file; whichever builds second rebases only if `initialState` changes shape.
- **play-from-the-beginning** is in the Sound Bar and its stylesheet. Nothing in common.
- Nothing else in flight touches the Project Menu, `ProjectMenu.tsx`, or `project-menu.css`. The one file that could collide is `src/store/reducer.ts`, which several requests may reach; the change here is one string constant.

### Base

Planned against `master` at `0f161b9`. The board's run base is `b480ea0`, one commit behind; nothing in that commit touches this work.
