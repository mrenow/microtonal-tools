# Button and shortcut to play from the beginning

Area: Playback

## The reading that was agreed

The Sound Bar gains a control that plays the tabs in turn starting at the first tab of the run, rather than at the tab in front. The shortcut for this already exists and works — ⌘⇧K (Ctrl+Shift+K), listed as "Play the tabs from the first" — and the autoplay behaviour behind it is already there and already tested. What is missing is a control on the page: today the only way to reach it is the key press, mentioned in passing in the play control's tooltip. So this request adds one control to the Sound Bar, wired to behaviour that already exists, and leaves the shortcut untouched.

"The beginning" means the beginning of the run, not the first tab of the strip. With several tabs picked out, the run covers those tabs, and the control starts at the first of them.

## Worked examples

Three tabs in the strip, in order: **C4-G4**, **E4-B4**, **G4-D5**, at 120 beats a minute, one beat each, nothing picked out beyond the tab in front.

1. **Standing on the third tab, nothing playing, press the new control.** The page moves to the first tab, sounds its chord, holds half a second, moves to the second, then the third, then stops and goes silent.
2. **A run is already going and has reached the second tab; press the new control.** It does not stop — it moves back to the first tab and plays the run again from there. This differs from the play control, which stops when pressed during a run.
3. **⌘-click picks out the second and third tabs, standing on the third; press the new control.** It moves to the **second** tab, plays second then third, then stops.
4. **One tab in the strip, press the new control.** That tab sounds for its beats and the run then stops.
5. **A chord is ringing because the reader pressed play beside the chord field; press the new control.** The run takes the output over: the first tab's chord replaces what was sounding.

## Questions and the answers they got

**1. Is the request satisfied by adding the control alone, given the shortcut already works?** — Yes. Add the control, leave ⌘⇧K exactly as it is.

**2. Does "the beginning" mean the first tab of the run, or the first tab of the strip?** — The first tab of the run. With tabs 2 and 3 picked out, the control starts at tab 2. That is what the shortcut does today, so the control matches it and no existing playback behaviour changes.

**3. What should the control do while a run is already playing?** — Restart from the beginning. Stopping stays the play control's job.

**4. Where should it sit, and what should it look like?** — Left of the play control in the Sound Bar, a square icon control of the same size.

**5. Should it be dimmed when there is only one tab to play?** — No. Always active; with one tab it plays that tab.

**Terminology fixed for the project during this round.** The row holding the play control and beats a minute is the **Sound Bar**. The dropdown beside the project title is the **Project Menu**.

## The plan

Base commit: `0f161b9` (master at planning time; the run's base `b480ea0` plus one test-only commit).

### What the app does once this lands

The Sound Bar opens with two square controls side by side. The left one plays the tabs in turn from the first tab of the run, whether or not they were already playing; the right one is the play control as it stands, starting the run at the tab in front and stopping it when pressed again. The left control names its shortcut, ⌘⇧K, in its tooltip; the play control's tooltip drops the clause about the first tab, since the control beside it now says that itself. Everything about how a run walks the tabs is unchanged.

### Files that change

- `src/components/SoundBar.tsx` — a new control before the play control, calling the autoplay's "from the start" entry point, labelled for the tabs the run covers ("Play the tabs from the first" / "Play the 2 picked-out tabs from the first", following the wording the play control already builds from what is picked out), titled with the shortcut, carrying a `data-testid` of `autoplay-from-start`. Its figure is the back-to-the-start transport shape — a bar at the left with a triangle pointing into it — in the same 12×12 box the play figure uses. The play control's `title` drops `(⌘⇧K from the first)` and becomes its own label alone. No pressed state on the new control: it is a momentary action, and the play control is what shows whether a run is going.
- `src/styles/sound-bar.css` — the square shape, border, focus ring, and figure size move from `.sound-bar__play` onto a class both controls carry, `.sound-bar__transport`; `.sound-bar__play` keeps only the rule that colours it while a run is going. The two controls sit in a group with a small gap so they read as one transport, and the group takes the bar's control height, so the bar's fixed height is untouched.
- `src/components/SoundBar.test.tsx` — new file (there is no test beside this component today).

No change to `src/hooks/useAutoplay.ts`, `src/lib/hotkeys.ts`, `src/App.tsx`, the store, or the saved format. The behaviour and the shortcut both already exist.

### Acceptance criteria

Under **Playing the tabs in turn**, one criterion is added after "Playing from the first tab starts again whether or not the tabs were already playing":

> - A control in the Sound Bar, beside the one that plays from the tab in front, plays the tabs in turn from the first tab of the run, and carries the shortcut that does the same. **[test]** **[browser]**

And one more, recording what "the first tab" means when a run is narrowed:

> - Playing from the first tab starts at the first tab the run covers, so a run narrowed to tabs picked out starts at the first of those rather than at the first tab of the strip. **[test]**

No existing criterion is rewritten: nothing about how a run walks the tabs changes. The criterion at line 191, "Playing from the first tab starts again whether or not the tabs were already playing", still holds as written and now describes the control as well as the shortcut.

### Tests

`src/components/SoundBar.test.tsx`, beside the component, as `CONTRIBUTING.md` asks for components. It renders the Sound Bar inside a store holding three tabs, built with `storeHolding` from `src/store/statesUnderTest.ts` the way `useAutoplay.test.tsx` builds its page, and hands it an autoplay stub that records which of its entry points was called.

- Pressing the control beside the play control asks for a run from the first tab, not a toggle.
- Pressing the play control still toggles, so the new control has taken nothing from it.
- Both controls name what the run covers: with several tabs picked out, both labels say how many.
- The new control's tooltip carries the shortcut for playing from the first.

The behaviour the control reaches — going back to the first tab of the run and playing from there, whether or not a run was going — is already asserted in `src/hooks/useAutoplay.test.tsx` ("goes back to the first tab and plays from there when asked"). That test grows one case for a run narrowed to tabs picked out, starting at the first picked-out tab rather than the first tab of the strip, which is the second new criterion.

### What needs the running app

- The two controls sit side by side at the left of the Sound Bar, the same size, reading as one transport, and the bar's height is unchanged — measured across the page states the height check already covers rather than judged by eye.
- Standing on the third of three tabs and pressing the new control: the strip moves to the first tab and the chords sound in order, first to last.
- Pressing it mid-run: the strip jumps back to the first tab and the run carries on from there without a gap of silence beyond the swap.
- The new control takes a visible focus ring from the keyboard, and its label is read out with what the run covers.

### Other documents

- `README.md` — the paragraph on playing, which today reads "The autoplay control plays the tabs in turn from the tab you are on… Its shortcut starts from the first tab instead", is rewritten so the control is named rather than only the shortcut: the control beside it plays from the first tab of the run, and the shortcut does the same. The "What each control does" list is unaffected, since neither control is a field.
- `FORMAT.md` — untouched. Nothing new is saved, so no version step.
- `ARCHITECTURE.md` — untouched. The control is one more thing in a card that already exists.

### Where this meets the other live requests

`chord-master-volume-slider` and the volume slider work beside it land in the same Sound Bar row and the same stylesheet, changing the volume control and its layout. My change adds a control at the left end of that row and moves the square-control rules onto a shared class in the same file. The two do not share behaviour, but they share `src/components/SoundBar.tsx`, `src/components/PlayerControls.tsx`'s neighbourhood, and `src/styles/sound-bar.css`, so whichever builds second rebases onto the first.

`new-project-button` is going into the Project Menu only, so it does not reach the Sound Bar.

Nothing else live touches the autoplay hook, the shortcut list, or the "Playing the tabs in turn" criteria.
