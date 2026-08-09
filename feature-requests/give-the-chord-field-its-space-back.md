# The chord input has lost the space it used to have

Area: Main input panel

In the user's words:

> Take note of spacing, and make sure we have the same space we used to for the old chord input. Usually there is extra space to the right of the note input.

- The chord field is narrower than it was, and the room that used to sit to its right is gone.
- Two builds in this run are known to have moved it. `glide-between-back-to-back-chords` recorded that the chord card grew 59px and "the chord field now starts 40 px narrower" once the Glide in checkbox joined the fields row. `page-spacing-and-message-placement` then added a message line above the row and a subtitle under it.
- What is wanted is the width the chord field used to have, with the extra room to its right, without giving back the message placement or the gaps those two changes were for.

---

## What was measured

Seven commits of this run were run side by side in the browser, each in its own worktree, all at one window width (1422 CSS px of page, chord card 750 px wide, fields row 678.9 px wide), on a first visit with the example chord in the field. Two numbers matter: the **chord field block** (the play control, the field, the pin control and the chord history control together) and the **room to type in** (the field itself).

| commit | what landed | chord field block | room to type in | card height | page height |
| --- | --- | --- | --- | --- | --- |
| `0622b7d` | before any of this run's card work | 466.3 | 378.3 | 315.1 | 1751 |
| `5b9f331` | chord-master-volume-slider | 466.3 | 378.3 | 315.1 | 1751 |
| `8197b2a` | pin-chord-on-a-note (and, before it, the pin control in the chord card) | 466.3 | **334.3** | 315.1 | 1751 |
| `a6fa8e6` | chord-offset-slider — `Bend (c)` | **294.1** | **162.1** | 315.1 | 1751 |
| `ecdd314` | glide-between-back-to-back-chords — `Glide in` | **235.6** | **103.6** | 315.1 | 1751 |
| `3bb6d86` | page-spacing-and-message-placement | 235.6 | 103.6 | **365.8** | **1742** |
| `4a39eb6` | main's head today | 235.6 | 103.6 | 365.8 | 1742 |

Where the space went, plainly:

- **44.0 px went to a new control inside the chord field group**, not to the row: the `+` that puts the chord in the field on the plot, added by `any-chord-expression-is-a-representation` (`76cc349`). The block stayed 466.3 wide; the room to type in fell from 378.3 to 334.3.
- **172.2 px went to `Bend (c)`** (`a6fa8e6`) — the largest single taker by far, a 72 px slider, an 8 px gap and an 8-character number box, plus the row's 16 px gap.
- **58.5 px went to `Glide in`** (`ecdd314`) — a checkbox and the row's gap. This is the "40 px narrower" that build recorded; measured against the same window it is 58.5.
- **0 px went to the reserved message line.** `page-spacing-and-message-placement` (`3bb6d86`) took no width at all: it took **50.7 px of card height** and gave back 9 px of page height (1751 → 1742), because it also fixed the note faders' reserve. The chord card, which used to have about 50 px of slack behind the sound panel, now sets the height of that row itself — the sound panel's own content is 282 px against the card's 365.8.
- **`chord-master-volume-slider` took nothing** from the fields row: its fader went into the note-volume row below.

Net: the chord field block lost **230.7 px** and the room to type in lost **274.7 px** — 73% of it. It now holds about 12 characters of the mono face at the field's size, so the example chord `0, 435, 702, 1137` no longer fits in view.

**A finding that decides the shape of the fix:** the chord field is already the only field in the row that grows — `.field--chord` is `flex: 1 1 200px` and every other field is fixed. So it already takes all the room left over rather than a share of it. There is no share to change. The other four fields want 379.3 px plus 64 px of gaps out of 678.9, and that is what is left. **The old width cannot be had while the row holds all five fields on one line**, at any window width this app is used at.

**The criterion at ACCEPTANCE.md's "The chord card is no taller for carrying the bend and the glide-in choice: its fields hold one line at the usual window width and at a narrowed one" is already false at a narrowed window.** At a 418.7 px card the row is three lines tall today and the room to type in falls to 74.1 px. It wraps by accident, in an order nobody chose.

## The reading taken

The request asks that the chord field be as roomy to type into as it was before the bend, the glide-in choice and the pin control joined the card, and that the roominess be structural rather than whatever happens to be left over after the next control lands.

**The one genuinely ambiguous sentence** is "Usually there is extra space to the right of the note input." Three readings were considered:

- **(A) The field is wide enough that there is empty room inside it after what you type.** — taken.
- (B) The row should not be packed edge to edge, so some of the card's width is left empty to the right of the chord field.
- (C) "note input" means the base note field, and the empty room is to the right of that.

(B) and (C) describe no state this app has ever been in: at `0622b7d` the chord field grew to fill the row exactly, and the base note field was followed by Beats up to the row's edge. Only (A) describes something that was true and has stopped being true. So (A) is what is restored, and "the same space we used to" is read as a **floor, not a target** — more room to type in than before is not a fault.

## What is decided, and by whom

The user asked to be left out of planning for the time being, so everything below was **decided without asking**. Each decision names what it rejected, so a later reader can reverse it from this file alone.

### Decided: the chord field is given a line of the card to itself

`.field--chord` becomes `flex: 1 1 100%`. It then spans the fields row, and the base note, the beats, the glide-in choice and the bend fall to the line under it, in the order they are in now.

Measured on main's head with that one rule applied: the chord field block goes 235.6 → **678.9**, the room to type in goes 103.6 → **546.9** (against 378.3 before any of this run's work), the card goes 365.8 → **419.8**, and the page goes 1742 → **1796**.

**The cost, stated plainly: the chord card and the page each stand about 54 px taller.** There is no slack left to absorb it — the chord card, not the sound panel beside it, is what sets that row's height today. This is a deliberate trade of height for width, and it is the opposite direction to the run's earlier care about growth, so it is recorded here rather than left to be discovered.

What this buys beyond the width: nothing can ever share the chord field's line, so no control added to the card in future can narrow what is typed into — which is exactly how the last 230 px went.

Rejected:

- **Letting the chord field take the room left over rather than a share** — already true today, so it changes nothing. This is the first thing measured, and it is why no adjustment of flex weights can work.
- **Moving `Bend (c)` out of the fields row.** Gives back 172.2 px (block 407.8, room to type 275.6) — still short of the old width, and if Bend is put on a line of its own the card grows **79.7 px**, worse in both directions than the 54 px above, because that line carries a label and the chord field's does not.
- **Moving both `Bend (c)` and `Glide in` out.** This lands exactly on the old numbers — block 466.3, room to type 334.3, card 364.7 — but there is no good home for them. The volumes row would hold two controls that have nothing to do with loudness and would squeeze the note faders by about 160 px; the Sound Bar is project-wide and both of these belong to the tab; a row of their own inside the card costs more height than the wrap does. It also collides with the live work on that card's volume controls.
- **Letting the row wrap by item order** (a large flex-basis on the chord field, letting Bend fall off the end). The break point then moves with the window width and with every future control — accidental wrapping is what the card does today at a narrow window, and it is part of the complaint.
- **Trimming the other controls in place** — dropping Bend's number box for a value in its label, narrowing the base note field. Recovers 84–120 px at best, does not reach the old width, and takes a readable control away to pay for it.
- **Capping the chord field at its old 466.3 px** so that empty card shows to its right. That would reproduce reading (B) of the request. Rejected: dead space beside a field that could be using it, in exchange for nothing.

### Decided: the line naming the chord field moves up under the chord field

Today the subtitle "Chord in cents, notes, or whole numbers" sits under the whole fields row. Once the row is two lines, leaving it there puts a whole line of other fields between the chord field and its own name. So the subtitle joins the fields row as a full-width item directly after the chord field: **chord field, the line naming it, then the fields that go with it.**

Measured: card 421.8, page 1798 — 2 px more than leaving the subtitle where it is, since the row's gap is 16 px and the card's is 14 px. The total growth against main's head is **56 px**.

Rejected: leaving the subtitle under both lines. Cheaper by 2 px, and it separates a label from the field it names, which is the thing `page-spacing-and-message-placement` was for.

### Decided: the reserved message line, the subtitle, and the card's gaps are untouched

The request says so outright. The message line above the chord field keeps its reserved height, the subtitle keeps existing, and the 14 px between the card's blocks and the 24 px down the page stay as they are.

### Decided: no test file changes

The change is CSS and one moved element; nothing about what the app reads, plays or stores moves. Widths and heights have no meaning in the test environment, so per CONTRIBUTING every criterion here is confirmed in the running app and marked **[browser]**. The existing chord-card tests must go on passing unchanged — the moved subtitle keeps its class, its text and its `for` pointing at the chord field.

## Worked examples

At the usual window width, chord card 750 px wide:

1. **A first visit, example chord `0, 435, 702, 1137`.** Today the field shows about `0, 435, 70` before the text runs out of view. After: the whole chord stands in the field with roughly 400 px of room to its right.
2. **Typing `19(0 6 11)@G3` on a narrowed window** (chord card 418.7 px). Today the fields take three lines and the field is 74.1 px wide — about eight characters. After: the field holds the card's full 418.7 px on its own line, with the base note, beats, glide-in choice and bend wrapping among themselves beneath.
3. **A chord that will not read.** The message stands on its reserved line above the chord field exactly as it does now; the card does not change height as it appears or goes away. Measured with the field emptied: the card is 419.8 px with a chord and 419.8 px without, so the note faders' reserve still holds.
4. **Bending the chord.** `Bend (c)` is where it was in the order of the fields, now on the second line beside Glide in. Its slider and number box keep their sizes; nothing about the bend changes.

## The plan

Base commit: `4a39eb6`.

### What the app does once this lands

The chord field holds a line of the chord card to itself, spanning the card, with the line naming what it takes directly under it, and the base note, the beats, the glide-in choice and the bend on the line under that. What is typed has more room than it had before any of this run's controls joined the card, and no control put in the card later can take that room, since nothing shares the chord field's line. The chord card and the page stand about 56 px taller than they do today.

### Files that change

- **`src/styles/fields.css`** — `.field--chord` becomes `flex: 1 1 100%`, and its comment is rewritten from "Narrow enough that the fields beside it … all stay on the same row" to say that the chord field holds the row's first line to itself so nothing added to the card can narrow what is typed.
- **`src/styles/chord-field.css`** — `.chord-field__subtitle` gains `flex: 1 1 100%` so it holds a line of the row to itself, with a comment saying it names the field above it.
- **`src/components/ChordInput.tsx`** — the subtitle `<label>` moves from after the fields row to inside it, directly after the chord field's block. Its class, its text and its `htmlFor` are unchanged.
- **`ACCEPTANCE.md`** — as below.
- **`README.md`** — the sentence at line 15, "What the field takes is named under the row of fields it leads", becomes "What the field takes is named on the line directly under it". The Bend entry and the Glide in entry ("a checkbox beside the beats") stay true and are left alone.
- **`ARCHITECTURE.md`**, **`FORMAT.md`**, **`GRAMMAR.md`** — untouched. No code lands anywhere new, nothing a tab holds changes, so there is no format step, and no syntax moves.

### Criteria

Rewritten, in "Reading a chord" (today: "The chord field is named by a line under the fields row, saying what it takes, which stays there whatever message is showing above the field."):

> - The chord field is named by a line directly under it, saying what it takes, which stays there whatever message is showing above the field. **[test]** **[browser]**

Added, in the same place:

> - The chord field holds a line of the chord card to itself, across the card's whole width, so nothing stands beside it and no control added to the card can narrow what is typed into it. **[browser]**
> - The base note, the beats, the glide-in choice and the bend stand together on the line under the line naming the chord field, in that order, and wrap among themselves rather than beside the chord field when the window is narrowed. **[browser]**

Rewritten, in "Nothing on the page changes height" (today: "The chord card is no taller for carrying the bend and the glide-in choice: its fields hold one line at the usual window width and at a narrowed one."):

> - The chord card's fields stand on two lines — the chord field, then everything that goes with it — at the usual window width, so the bend and the glide-in choice never take a line of their own. A narrowed window wraps the second line and leaves the chord field's alone. **[browser]**

The height criteria already there — the card being the same height whether or not the chord reads, and each message holding one line whether or not it speaks — are unchanged in wording and were both confirmed to still hold under the new layout while measuring.

### Tests

None added or changed. `src/components/ChordInput.test.tsx` and the other chord-card tests must pass untouched; if the moved subtitle breaks one, the test was asserting placement the test environment cannot see and the failure should be reported rather than papered over.

### What the running app has to confirm

Run `pnpm dev` and, at the usual window width and again at one narrowed to about a 420 px card:

1. The chord field spans the card on its own line; the line naming it is directly beneath; the other four fields are on the line below that, in the order base note, beats, glide-in choice, bend.
2. Measure the chord field and the field inside it. At the usual width the room to type in is about 547 px, against 103.6 px on `4a39eb6` and 378.3 px on `0622b7d`.
3. Measure the chord card and the page with the field holding a chord and with it empty: both readings the same, about 421.8 and 1798.
4. Type a chord that will not read and watch the card's height across the message appearing and going away: unchanged.
5. Bend the chord and toggle the glide-in choice: both work as before from their new line.

### Where this meets other live requests

- Anything that adds a control to the chord card's fields row now lands on the **second** line, and cannot take width from the chord field. That is the point of the change, and whoever plans such a control should know their control no longer costs the chord field anything — it costs the second line's width, and past that, height.
- The work on the card's volume controls sits in the volumes row below and does not touch the fields row, but it shares the card's height budget, which this change spends 56 px of.
- `save-projects-to-the-cloud`, the only other open request, is nowhere near this.
