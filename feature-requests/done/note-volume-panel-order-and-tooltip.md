# Note volume panel

Area: Main input panel

- Order of notes for volume should follow the order that the note names are obtained from the string.
- Hovering over the note position number should immediately show the note name as a hover tooltip popup.

## The reading that was agreed

The request has two halves, and only the second is built here.

**The first half is `fix-note-naming`'s.** That request plans written order outright — the note names, the volume sliders, the plot's numbering, the deviation columns, and the saved volumes with a format step — and it also replaces where this panel gets its names from: today the panel names each pitch itself from the frequency it was handed, and after that change it is handed display names. So this request invents no ordering work. It lands **after** `fix-note-naming`, because the names it shows on hover are the ones that request derives.

**The second half is this request.** The number under each volume slider names its note **at once** on hover, rather than after the browser's own wait. Today that number is a plain span carrying a `title` attribute, so the name appears only after roughly a second of stillness, in the operating system's own grey box that no styling reaches, and only under a mouse pointer — keyboard focus shows nothing, and the name reaches a keyboard reader only inside the slider's spoken label.

The app already draws a readout of its own with no wait: the frequency comparison plot. Hovering or focusing a note there pops a bordered bubble on the page's own surface, a bold monospace lead line with quieter rows beneath, on the first pointer event and with nothing timed. That look is lifted into one shared tooltip and used in both places, so the plot and the volume panel stay in step.

Two things differ between the two halves of the panel's hover, deliberately, and a reader should not have to work out why:

- **The hover target is the number**, faithful to the request, even though a single 0.7rem digit is a small thing to hit. `cursor: help` stays on it, since with the native tooltip gone that cursor is the only sign there is anything there at all.
- **The focus target is the slider**, because the number is not a control and gaining a tab stop of its own would add one dead stop per note. Focusing a slider pops the same bubble for the same note, matching what the plot already does on focus, so somebody arrowing through the volumes sees which note they are moving.

## Worked examples

Base note C4 throughout.

### The first-visit chord

Chord field `0, 435, 702, 1137`. Four sliders numbered 1–4.

| Doing this | Today | Once this lands |
|---|---|---|
| Point at the "2" | about a second of stillness, then a grey system box reading `E4+35` — the nearest quarter tone, since the panel names the frequency | the app's own bubble above the "2" on the first pointer event, reading `435` |
| Move the pointer off | the box fades on the system's own schedule | the bubble goes as the pointer leaves the number |
| Tab to slider 3 | nothing is drawn; the name is spoken in the slider's label only | the bubble stands above the "3" reading `702`, and stays there while the arrow keys move that volume |
| Tab away | nothing | the bubble goes |

### The long example

Chord field `3:4-10:5+10 4(11-1:10@3) 12(G3 3(5)@4 +6 D +5)`, ten sliders. Sweeping the pointer along 1 → 10 reads the chord off in one pass: `C4`, `4/3-10`, `5/3+10`, `4(0@3)-300`, `4(10/11@3)`, `G3`, `3(5)@(12(4))`, `3(5)@(12(4))+600`, `D7`, `D7+500`. Today that pass shows nothing at all, because no digit is dwelt on for the second the browser wants.

Note 7's name is 13 characters over a one-character target, and note 1's sits at the left edge of the panel beside the chord fader. Both are drawn on one line, centred on their own number, reaching past the panel's edges. Nothing clips them: no ancestor of the panel sets `overflow: hidden`.

### A ratio chord put in the field

`4:5:6@440Hz` on a C4 tab: hovering the "2" gives `5/4@440Hz`. On a 440Hz tab it gives `5/4`. The panel shows the display name, so what it says follows the tab, exactly as `fix-note-naming` and `chord-display-decimal-places` decide it.

### Dragging

Pressing a slider gives it focus, so the bubble is up for the whole drag and names the note being moved. That is the point of showing it on focus, not a side effect to be suppressed.

## Questions and answers

**1. Which tooltip does this become — a shared component lifted out of the plot, a CSS-only bubble local to the panel, or panel-local state of its own?** Answered: **lift the plot's readout into a tooltip component and use it in both places**, so the app has one tooltip look. The cost was named and accepted: it puts this request in the plot's file, which `chord-display-decimal-places` is also editing, so the plan below says which of the two lands first and what the second has to do.

**2. What has to be hovered — the number, or the whole note column?** Answered: **the number only**, faithful to the request. That the digit is small and fiddly was said plainly and chosen anyway. The target is not widened to the slider. `cursor: help` stays on the number as the affordance, which matters more now that the native tooltip is gone.

**3. Does focusing show it?** Answered: **yes — focusing the slider pops the bubble as hovering the number does**, matching the plot, so somebody arrowing through the volumes sees which note they are moving. This is why the hover target and the focus target are different elements.

**4. Where does the bubble sit?** Answered: **above the number**, overlapping the foot of its own slider, which is the plot's convention. With `per-note-instrument-override` archived there is nothing beneath the number to collide with, but the bubble still goes above.

**5. What does it say?** Answered: **the note's display name alone**, not the name and the frequency. This is about reading a chord off fast.

**6. What happens to a long name?** Answered: **one line, never wrapped, centred on its number, allowed past the panel's edges.** Nothing clips it.

## Decided without asking

- **The bubble is not announced to a screen reader.** The slider's spoken label already carries the note's name, so a live region here would say the name twice on focus. The plot's readout keeps being announced, since nothing else there says what it says. The shared tooltip therefore takes whether it is spoken as one of its inputs rather than settling it for both callers.
- **The `title` attribute goes** from the number. Keeping it beside the drawn bubble would mean two tooltips for one hover, the second arriving a second late.
- **Nothing is timed, in either direction.** No wait before the bubble appears and none before it goes. A delay before hiding would only make a sweep along the numbers leave a trail.
- **Escape does not dismiss it.** The pointer leaving the number and the slider losing focus are the two ways it goes, which is what the plot does.
- **One bubble at a time.** The panel remembers which single note's name is up, so pointing at one number while another slider holds focus shows the note being pointed at.
- **The tooltip's styles get a file of their own**, `tooltip.css`, rather than staying in the plot's file once two areas draw it. The style folder already holds files named after one control rather than one area of the page — `play-button.css`, `put-in-field.css` — so this needs no rule change.

## The plan

Base commit: `3bf4a02`.

### What the app does once this lands

Pointing at the number under a volume slider names that note straight away, with no wait: the app draws the same bubble the frequency comparison draws for a note hovered on the plot — bordered, on the page's own surface, the name in bold monospace — standing above the number and centred on it. The name is the note's display name and nothing else. Focusing a volume slider does the same for that slider's note, so a note being moved by keyboard, or held during a drag, is named while it moves. The bubble goes as the pointer leaves the number or the slider loses focus. A long name stays on one line and reaches past the panel's edges rather than wrapping or being cut. The plot's own readout is unchanged in what it says and where it sits; it is now drawn by the same tooltip.

### Which files change and what each change is

**`src/components/Tooltip.tsx`** — new. The one bubble the app pops on hover: a lead line and any number of quieter rows beneath, each row able to carry a colour key. Two placements — standing on a point given in pixels within the nearest positioned ancestor, which is what a mark on the plot needs, or centred above that ancestor, which is what a number under a slider needs — chosen by whether a point is given. Whether it is announced as a status is its caller's to say.

**`src/styles/tooltip.css`** — new. The `.tooltip` rules move here out of `plot.css` unchanged, and gain the two placements: the point-anchored one keeps today's `translate(-50%, -100%)`, and the above-its-container one stands centred over the top edge with a small gap. `white-space: nowrap` stays, which is what keeps a long name on one line.

**`src/App.css`** — `tooltip.css` joins the list, read before `note-volumes.css` and `plot.css`.

**`src/styles/plot.css`** — loses the `.tooltip` rules and the mention of them in its opening line.

**`src/components/CentsPlot.tsx`** — the hover readout it draws in place becomes a `Tooltip`, handed the same lead line and rows it builds today, placed on the same pixel anchor, and asked to be announced as it is today. Nothing about the plot's own hovering, anchoring, or wording changes.

**`src/components/NoteVolumes.tsx`** — remembers which note's name is up. The number carries `onPointerEnter` and `onPointerLeave` and loses its `title`; the slider carries `onFocus` and `onBlur`; both put the same note's name up. A `Tooltip` is drawn inside the number's span, centred above it, holding the note's display name and nothing else, unannounced. Its docstring's second paragraph is rewritten to say that the name appears on pointing at the number and on focusing the slider, and why those are two different elements.

**`src/styles/note-volumes.css`** — the number's span becomes a positioned box so the bubble can stand above it, and keeps `cursor: help`.

### Criteria in ACCEPTANCE.md

Under **Hearing a chord**, this one criterion —

- Hovering a note's number gives that note's name. **[browser]**

— which `fix-note-naming` will already have reworded to say *display name*, is replaced by these four:

- Hovering a note's number names that note at once, in the readout the plot uses for a note hovered on it, standing above the number and giving the note's display name alone. **[test]** **[browser]**
- Focusing a note's volume slider names that note the same way, so the note being moved is named while a keyboard or a drag moves it. **[test]** **[browser]**
- The name goes as the pointer leaves the number or the slider loses focus, with no wait either way. **[test]** **[browser]**
- A note's name is drawn on one line however long it is, reaching past the panel's edges rather than wrapping or being cut. **[browser]**

Nothing in the plot's own section changes: what it says on hover and where it stands are the same, and the criteria there stand as written.

### Tests

- **`src/components/Tooltip.test.tsx`** — new, beside the new file. The lead line and the rows are drawn, a row's colour key is drawn only where the row carries one, a point given places the bubble on that point and no point leaves it centred above its container, and it is announced as a status only when asked to be.
- **`src/components/NoteVolumes.test.tsx`** — cases added to the file `fix-note-naming` creates. Pointing at the number for note 2 shows a readout holding that note's display name and nothing else; leaving it clears it; focusing slider 3 shows note 3's name; blurring clears it; the number carries no `title`. These are asserted with no timers advanced, which is what makes "at once" a test rather than only a browser check.

### Confirmed in the running app

Start it with `pnpm dev`.

- Type `3:4-10:5+10 4(11-1:10@3) 12(G3 3(5)@4 +6 D +5)` against base note `C4` and sweep the pointer along the numbers 1 to 10 in one pass, reading each name as it is passed. Nothing is waited for and nothing is missed.
- Point at note 1's number, at the left edge of the panel beside the chord fader, and at note 7's, whose name is long: both are on one line, centred on their number, spilling past the panel and cut by nothing.
- Tab into the volume sliders and arrow one up and down: the bubble names that note throughout. Tab on, and it moves to the next note's.
- Drag a slider with the pointer: the note is named for the whole drag, and the sound follows the drag as it already does.
- Hover a note on the plot and read the readout: the same box, saying what it says today, in the same place.
- Measure the input panel's height with a bubble up and with none: unchanged at 316px, since the bubble is lifted out of the flow.

### Other documents

- **README.md** — the **Note volumes** bullet's sentence "The number under a slider is where that note stands in the chord; hover it for the note's name" becomes: the number under a slider is where that note stands in the chord, and pointing at it names that note straight away, in the same readout the frequency comparison uses; moving a slider by keyboard names its note the same way. `fix-note-naming` edits this same sentence to say the numbers run in the order the chord's terms are written, so whichever lands second keeps the other's words.
- **FORMAT.md** — untouched. Nothing new is stored and no version steps.
- **ARCHITECTURE.md** — untouched. `Tooltip` is a component given what to draw, which the components section already covers, and `tooltip.css` is a file named after one control, which the style folder already holds two of.
- **ACCEPTANCE.md** — as above.

### Where this meets the other live requests

- **`fix-note-naming`** — it owns the first half of this request outright and must land first, because the names shown on hover are the display names it derives and the panel does not receive names as a prop until it lands. It also creates `NoteVolumes.test.tsx`, which this request adds cases to, and it rewrites the same README sentence and the same acceptance criterion. If the order ever slips, the one line to change is where the panel gets the string it shows: the bubble shows whatever the panel names at that time.
- **`chord-display-decimal-places`** — the only real overlap, and both of us edit `CentsPlot.tsx` and `NoteVolumes.tsx`. **It should land first.** Its plot edits are spread through the strip, the lane labels and the `Naming` bundle it passes around, and its one panel edit is the string the hover shows; none of that touches the readout's markup. Then this request makes one mechanical change on top: the readout's markup becomes a `Tooltip` call handed the same lead line and rows. If this request lands first instead, that request's plot edits stand exactly as written with one difference — the hover readout's lead line and rows are now props of `Tooltip` rather than JSX written in place, so its rule that the plot's readout keeps leading with the note representation is set where those props are built. Neither ordering changes a word of what either draws.
- **`chord-master-volume-slider`** — merged as `5b9f331`. Its fader stands at the left of the note-volume row and its rule parts it from the note faders. The bubble for note 1 stands above that note's number and reaches over the fader when the name is long; the fader is not hovered and does not move.
- **`per-note-instrument-override`** — archived, so the space below the number is free. The bubble still goes above, matching the plot.
- **`chord-volume-normalization`** — merged. It changes how a volume becomes a gain and nothing about the numbers under the sliders.
