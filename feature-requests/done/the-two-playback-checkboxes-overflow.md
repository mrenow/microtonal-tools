# The two playback checkboxes overflow the Sound Bar

Area: Playback

In the user's words:

> And play chord on moving tab & follow the chord field while playing can be stacked vertically - right now they overflow.

- **Play the chord on moving tab** and **Follow the chord field while playing** sit side by side in the Sound Bar and run out of room.
- Stacking them one above the other is acceptable.
- Note the tension to settle: `sound-bar-shrinks-and-says-bpm` added the criterion *"The Sound Bar is one control tall: every label in it sits on one line above its control, so no control in the bar stands taller than the rest."* Two stacked checkboxes would stand taller than one. Either that criterion is rewritten to say what is really wanted, or the overflow is solved another way.

---

## The reading that was agreed

The pipeline is running autonomously, so nothing here was put to the user. Everything below was decided by the planner and is recorded so it can be reversed by reading this file alone. Base commit: `b11e808`.

The two playback settings are moved into a column at the right of the Sound Bar, one above the other, and the bar is allowed to wrap. The bar's height does not change. The criterion that says the bar is one control tall is rewritten, because it is already false on `main` in two ways, not because stacking breaks it.

## What the overflow actually is, measured

Measured in the running app on `b11e808`, Chromium, page's own font, with the example chord loaded.

The page column (`.app`) is capped at **1040 px**, so the Sound Bar is 1040 px wide at every window of 1088 px or more. Its contents demand a rigid **1187.4 px** of content width against the **1010 px** it has:

| item | width |
| --- | --- |
| the two transport controls | 78.0 |
| bpm | 63.2 |
| Volume, Sound, Decay, Glide together | 541.2 |
| Play the chord on moving tab | 191.8 |
| Follow the chord field while playing | 225.2 |
| four gaps of 22 | 88.0 |
| **total** | **1187.4** |

Nothing shrinks. Every item is already at its smallest — the two settings are set never to break a line, and the sliders and the picker hold their own widths — so the surplus is not absorbed, it is spilled.

**What actually happens: the two settings are drawn outside the bar.** They hang **161.9 px** past the bar's right border, on the page background, over the empty margin beside the card. They are not wrapped, not clipped and not scrolled: every ancestor is `overflow: visible`, so the labels simply escape the panel, and they are still clickable out there.

- At a **1778 px** window: bar 1040 × 80.9, its right border at 1400.6, the last label ending at 1562.4. The overflow is 161.9 px.
- At a **1422 px** window: identical — 161.9 px out. Widening the window never helps, because the column is capped.
- At a **1111 px** window: still 161.9 px out, and now the whole page scrolls sideways — the document is 1229 px wide in a 1111 px viewport. Sideways scrolling starts below roughly a **1365 px** viewport.
- At a **778 px** window: the bar is 713.1 px, the settings end **488.8 px** past its right border, and the document is 1226 px wide.

So the report "they overflow" is right, and it is worse than it sounds: it is not a narrow-window fault. **There is no window width at which the Sound Bar holds its own contents today.**

The bar is **80.9 px** tall and stays 80.9 px at every width, since nothing wraps. Its tallest item is a labelled field at **59.7 px** — a 21.7 px label, a 2 px gap, a 36 px control.

## The height conflict, settled

The criterion `sound-bar-shrinks-and-says-bpm` added reads:

> The Sound Bar is one control tall: every label in it sits on one line above its control, so no control in the bar stands taller than the rest. A label too long for its field would wrap and lift the whole page.

**It is already false on `main`, before this change.** Two ways:

1. "Every label in it sits on one line above its control" is untrue of the two playback settings: their labels sit *beside* their checkbox, not above it. Only the five fields — bpm, Volume, Sound, Decay, Glide — are label-over-control.
2. It promises a shape the bar does not have. It speaks only of height, and the bar's contents do not fit its width at any window size, which is the fault this request is about.

**The conflict with stacking turns out not to be real, and it was measured rather than argued.** The bar's height is set by its tallest item, a 59.7 px field. The two settings stacked with a 6 px gap stand **49.5 px**, which is *shorter* than a field. Measured with the change applied live: the bar is **80.9 px** tall before and **80.9 px** after, and the page is 1718 px before and after.

So the criterion is rewritten to say what was really wanted — the bar is as tall as its tallest control and nothing exceeds it — and gains the width promise it was missing. What `sound-bar-shrinks-and-says-bpm` was protecting (no label wrapping, no growth) is kept word for word in effect: the bar does not grow by one pixel.

## What was measured after the change

Applied live in the browser: the two settings put in a column at the right of the bar, and the bar allowed to wrap.

- At the full 1040 px column: the column is **225.2 × 49.5**, its bottom aligned with the bottom of the fields' controls, its right edge flush with the bar's content edge. The bar's demand falls from 1187.4 to **973.6 px** of content — a saving of 213.8 px — so it fits with **36.4 px** to spare. Nothing is drawn outside the bar; the page does not scroll sideways.
- Bar height **80.9 px**, page height **1718 px** — both unchanged.
- It stands in one row while the window is about **1052 px** or wider. That is the whole normal range, since the column is capped at 1040 px.
- Below that the pair drops to a row of its own **inside** the bar: at a 1000 px window (bar 935.3) the bar is **138.4 px** tall, everything inside it, document 983 px in a 1000 px viewport — no sideways scrolling.
- Still contained at a 711 px window: bar 646.5 px, three rows, 206.1 px tall, rightmost edge 655.9 against a border at 670.5, document 694 px. Below about a 620 px window the Volume–Sound–Decay–Glide group alone is wider than the bar and would spill; that is out of this request's reach and is left alone.

## What was chosen, and what was rejected

**Chosen: stack the two settings in a column at the right of the bar, and let the bar wrap at widths too narrow to hold it.** It costs no height at any normal width, keeps both names in full, and is the thing the user asked for.

**Rejected — shorten the labels so both fit side by side.** For the pair to fit side by side each label may be at most **119.8 px** (261.6 px for the two plus their 22 px gap). Measured in the bar's own font, including the checkbox and its gap: "Play on moving tab" is 127.2 px and "Follow while playing" is 132.7 px — both still too wide. Only a hard cut fits: "Play on arrival" 99.2 px with "Follow the field" 105.8 px, 227 px together. But "Play on arrival" drops the tab, and "Follow the field" drops *while playing*, which is the whole condition — the setting does nothing when nothing is sounding. Both names are quoted in full twice each in `README.md` and in `ACCEPTANCE.md`, and the user names them in full in this request. It buys nothing that stacking does not, and costs the meaning.

**Rejected — move one or both out of the Sound Bar.** Both settings belong to the whole project, not to one tab, so the chord card is the wrong owner. And it would take **191.8 px** or **225.2 px** of width out of the very place `give-the-chord-field-its-space-back` has just spent a whole request winning back — the chord field's typing room went from 378.3 px to 103.6 px and that request is landing the fix now — while `fields-beside-the-volume-fader` is filling the room beside the volume fader with four more controls. `give-the-chord-field-its-space-back` had already rejected the Sound Bar as a home for the card's fields for the mirror-image reason.

**Rejected — wrap only at narrow widths, side by side when there is room.** There is never room: the column is capped at 1040 px and the pair needs 1217.4 px, so this option is "always wrap" in disguise, and wrapping the second setting onto a line of its own makes the bar **138.4 px** tall at *every* width — 57.5 px of page height, permanently, where stacking costs none.

**Decided without asking: the bar wraps rather than spilling at narrow widths.** The user asked only about the stacking. Stacking alone fixes every window down to 1052 px, but below that the pair would still hang outside the card. Letting the bar wrap keeps everything inside the panel at any width, at the cost of the bar growing when the window is too narrow to hold it. The chord card already behaves this way, and says so in its own criterion: "A narrowed window wraps the second line and leaves the chord field's alone." To reverse this, drop the wrap from the bar and the second half of the containment criterion.

**Decided without asking: the settings keep their written order**, Play the chord on moving tab above Follow the chord field while playing, and keep their full names.

**Decided without asking: the pair sits against the bottom of the bar's controls**, so its lower checkbox lines up with the bottom edge of the fields' inputs rather than floating in the middle of the bar.

**Noticed and deliberately left alone:** `README.md` says both settings are set "beside the title". They are in the Sound Bar, which is under the header and above the tabs. That looseness predates this request and this change does not touch it; correcting it would churn two paragraphs for nothing.

## The plan

Base commit: `b11e808`.

### What the app does once this lands

The Sound Bar holds everything it carries inside itself. **Play the chord on moving tab** and **Follow the chord field while playing** stand one above the other at the right-hand end of the bar, in that order, their pair as tall as 49.5 px against the 59.7 px of a labelled field beside them, so the bar stays exactly as tall as it is today and the page does not change height. Nothing is drawn on the page background outside the bar, and the page no longer scrolls sideways at ordinary window widths. At a window too narrow to hold the bar's contents in one row, the pair drops to a row of its own inside the bar, and the bar grows by that row for as long as the window is that narrow.

### Files that change

- `src/components/SoundBar.tsx` — the two `sound-bar__setting` labels are wrapped in one `div` with class `sound-bar__settings`, in the order they are in now. Nothing else about the component changes: same testids, same actions, same text.
- `src/styles/sound-bar.css` — three edits:
  - `.sound-bar` gains wrapping, with a row gap smaller than the column gap: `flex-wrap: wrap` and `gap: 8px 22px` in place of `gap: 22px`. The comment above it, "Its contents never change size, so the bar takes their height and keeps it", is rewritten to say the bar takes its tallest control's height and wraps rather than spilling when the window is too narrow.
  - a new `.sound-bar__settings` rule: `margin-left: auto`, `display: flex`, `flex-direction: column`, `gap: 6px`, carrying a comment saying the pair stands one above the other so it takes one control's width.
  - `.sound-bar__setting` loses `margin-left: auto`, which now belongs to the group; it keeps its row layout, gap, size, colour and never breaking a line.
- `ACCEPTANCE.md` — one heading renamed, one criterion rewritten, one added (below).
- `src/components/SoundBar.test.tsx` — one added test (below).

No store field, no saved-project field: `FORMAT.md` is untouched and there is no format step. No new home for code: `ARCHITECTURE.md` is untouched. No control and no syntax changes name or place: `README.md` is untouched.

### Criteria

The section heading at `ACCEPTANCE.md` line 654 is renamed, since the section now carries a claim about width as well:

> ## Nothing on the page changes height, and nothing is drawn outside its panel

**Rewritten.** Today:

> - The Sound Bar is one control tall: every label in it sits on one line above its control, so no control in the bar stands taller than the rest. A label too long for its field would wrap and lift the whole page. **[browser]**

becomes:

> - The Sound Bar's height is set by its tallest control — a field's label on one line above its control — and nothing in the bar stands taller than that. No label wraps, and the two playback settings stand one above the other within that same height, so the bar is no taller for carrying them. **[browser]**

**Added**, beside it:

> - Everything in the Sound Bar is drawn inside the bar. At the page's full width it all stands in one row; at a window too narrow for that, the playback settings drop to a row of their own inside the bar and the bar grows by that row, rather than anything hanging past the bar's edge or the page scrolling sideways. **[browser]**

**Unchanged**: "The Sound Bar is no taller for carrying how long a slide takes", the criterion that the Sound Bar carries a setting for the sound to follow the chord field while playing, and the play-on-moving-tab criteria — both settings keep their names, their place in the Sound Bar and what they do.

### Tests

Layout is confirmed in the running app, as `CONTRIBUTING.md` requires, so both criteria above are **[browser]** and neither is marked **[test]**.

One test is added to `src/components/SoundBar.test.tsx`, in a new `describe('the two playback settings')`, guarding the regrouping against losing a control: both settings are found in the bar by their testids, each starts off, and each keeps what it is set to when pressed. The existing tests in that file reach their controls by testid and by label, so the added wrapper leaves every one of them passing unchanged.

### Confirming in the running app

`pnpm dev`, with the example chord the app opens on. At each width, read the Sound Bar's box and its children's boxes, the document's scroll width against the viewport width, and the page height.

1. **1440 × 900.** The bar is 1040 wide and **80.9** tall — the same as on `b11e808`. Every child's right edge is inside the bar's right border. The document's scroll width is no wider than the viewport. Page height 1718, the same as on `b11e808`. The two settings stand one above the other at the right, Play the chord on moving tab on top, the lower one's bottom level with the bottom of the Glide slider.
2. **1000 × 900.** The pair is on a row of its own inside the bar, the bar about 138 px tall, every child inside the bar's border, and the document no wider than the viewport.
3. **711 × 900.** Everything still inside the bar's border and the document no wider than the viewport.
4. Press each of the two settings and confirm it takes effect: with **Play the chord on moving tab** on, moving to another tab sounds that tab's chord; with **Follow the chord field while playing** on, keeping an edit to a sounding chord plays it again at its new pitches.

### Where this meets the other live requests

- **`fields-beside-the-volume-fader`** — being planned now. It stacks the base note, beats, glide-in choice and `Bend (c)` beside the chord volume fader, in the **chord card**. This request touches only `src/components/SoundBar.tsx` and `src/styles/sound-bar.css`, which that request does not touch, so there is no code overlap. The two meet in `ACCEPTANCE.md`, in the section renamed above: that request is likely to rewrite the chord card's wrapping criterion, which sits four lines from the two Sound Bar criteria. Whichever lands second re-reads that section, and should keep the renamed heading. The two are the same idea in two places — controls that will not fit one row stand in two — and the wording here was chosen to read alongside the card's existing "A narrowed window wraps the second line and leaves the chord field's alone".
- **`give-the-chord-field-its-space-back`** — building. It is why moving either setting into the chord card was rejected. No file overlap.
- **`sound-bar-shrinks-and-says-bpm`** — retired. Its criterion is rewritten here, keeping what it was protecting: the bar's height is unchanged at 80.9 px and no label wraps.

## What the build measured, on today's `main`

Built on `9d37b13`, not on the plan's `b11e808`. What landed in between (`1bbe078`) rebuilt the **chord card's** lower band and touched neither Sound Bar file, so the plan stood as written and nothing was absorbed beyond re-reading the acceptance section it had also edited. Every figure was re-measured rather than trusted; all of the plan's Sound Bar numbers came out right.

**The fault, seen before the fix.** At a 1440 px window the bar was 1040 × 80.9, the two settings ended **161.8 px** past its right border, on the page background. At a 1111 px window the overflow was the same 161.9 px and the document was **1229 px wide in a 1111 px viewport** — the page scrolled sideways, exactly as the plan said. Page height 1718 px.

**The old height criterion was confirmed false before it was rewritten.** Each setting is one 21.8 px line with its text *beside* its checkbox; only the labelled fields put their label over their control.

**After the change**, at a 1440 px window: bar **1040 × 80.9** and page **1718 px**, both unchanged to the tenth of a pixel. The settings column is **225.2 × 49.5**, its right edge **14.6 px inside** the bar's border and its bottom level with the bottom of the Glide slider, Play the chord on moving tab on top. Document 1423 px in a 1440 px viewport — no sideways scrolling.

- **1000 px window:** the pair drops to a row of its own inside the bar; bar 935.3 × **138.4**, nothing past its border, document 983 px. The page is 1745 px there — the bar grows by that row for as long as the window is that narrow, which is the cost the plan named.
- **711 px window:** bar 646.5 × 206.1, the furthest thing inside it at 655.9 against a border at 670.5, document 694 px.

**Both settings still work after the regrouping**, read off the live audio graph. With Play the chord on moving tab on, moving to the first tab sounded 262.686 / 330.963 / 393.584 Hz (its 0, 400, 700) and moving to the second sounded 262.686 / 350.643 / 441.783 Hz (its 0, 500, 900). With Follow the chord field while playing on, editing that sounding chord to 0, 600, 1000 moved the same three oscillators to 262.686 / 371.493 / 468.052 Hz.
