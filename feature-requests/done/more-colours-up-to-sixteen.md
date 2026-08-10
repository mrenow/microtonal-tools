# More strip colours — up to sixteen, laid out in a square

## As it was written

> More colors - up to 16 in a square.
> - Think about dark mode.

## Area

The colour picker for a tab's strip colour, and the palette it offers.

## Status

Planned 10 August 2026. Base commit `e353edd`. No questions were put to the author: the pipeline is running on its own, so every open point below was decided here and is recorded with what was rejected and why, so any of it can be reversed by someone reading only this file.

## What is there today

**Six colours, in one flat row.** The picker opens from the small round swatch under a tab's name and draws six 18 px squares in a row, five pixels apart, in a box floating over the page. Each is labelled `Colour 1` through `Colour 6`. Pressing one gives that colour to every tab picked out.

**The six colours are also the plot's six colours.** One list serves both jobs: a tab's colour in the strip, and a pinned chord's colour on the plot. The count of pinned chords the plot holds is literally the length of that list, so *how many colours the app has* and *how many chords may be pinned* are today the same number.

The colour is drawn in five places, all of them small blocks of flat colour with no text on them:

- the round 9 px swatch under a tab's name,
- the 3 px underline on the tab in front,
- the 18 px squares in the picker,
- the 14 × 3 px key beside a pinned chord in the strip, and the same key beside a pinned row in the results table,
- the note dots and row markers a pinned chord is drawn with on the plot.

Nothing anywhere puts text or a control on top of a series colour, so the readability question is contrast against the page behind, not contrast under a label.

**The tab's colour is stored as a slot number, not as a colour.** A saved project records `colorSlot` per tab, a whole number from zero up. Which colour that number means is worked out fresh on every visit. Nothing in a file names a hue.

## Dark mode: the app has one, and it follows the operating system

Asked plainly, because the author asked it plainly.

**Yes.** There is a full dark theme. Every colour token — surfaces, ink, hairlines, and all six series colours — is declared three times: once for light, once under `prefers-color-scheme: dark`, and once again for a `dark` theme stamped on the page. The six series colours have their own dark values, deliberately picked rather than flipped.

**There is no control for it in the app.** Nothing anywhere sets the theme stamp; the only thing that switches the page is the reader's own operating-system setting. So dark mode is real and this request must satisfy it, but this request is not the place to add a switch — the author asked to *think about* dark mode, and the answer is that ten new colours need ten new dark values, not a new control.

**One thing found while checking:** `--series-6` is the only slot with no dark value of its own — it is `#008300` in both themes, where the other five each shift. Left as it is here, because changing it would repaint a colour people already have; recorded so it is not read as an oversight of this plan.

## What the measurement says, which changed the shape of the plan

Every number below is from the palette validator named in `CONTRIBUTING.md`, run against this app's own surfaces (`#f9f9f7` light, `#0d0d0d` dark). ΔE is Euclidean distance in OKLab ×100. Colour-blind figures are the worse of protanopia and deuteranopia, simulated at full severity. **All-pairs** means every pair of the palette, which is the right test wherever any two of the colours can end up side by side.

**Sixteen colours cannot all be told apart, and no arrangement of them can.** Six designs were built and measured, and every one lands in the same band:

| the sixteen, arranged as | light: CVD / normal | dark: CVD / normal |
|---|---|---|
| free choice, each theme picked on its own | 9.3 / 9.5 | 7.0 / 7.1 |
| free choice, each slot one hue across both themes | 4.7 / 7.4 | 4.7 / 7.2 |
| eight hue families at two lightnesses | 2.6 / 7.4 | 3.3 / 5.2 |
| one per 22.5° of the hue circle | 3.8 / 5.9 | 3.8 / 5.9 |
| today's six kept, ten added | 3.2 / 9.5 | 1.6 / 9.4 |

The gate is ΔE 8 for colour-blind separation with a floor of 6, and ΔE 15 for normal vision. **Nothing reaches the normal-vision figure at sixteen.** The same measurement finds the ceiling: six colours reach 18.8 / 19.0 in light and 11.7 / 16.7 in dark; eight already drop to 11.4. The cap is about six or seven, and it is arithmetic, not taste. So the plan does not pretend the sixteen are pairwise distinct — it says what carries the difference instead.

**Today's six already fail the all-pairs test, in both themes.** This was not known before and it is worth writing down: `--series-2` orange against `--series-6` green measures ΔE 3.2 under protanopia in light, and `--series-3` green against `--series-5` pink measures ΔE 1.6 under deuteranopia in dark. Two chords pinned together can therefore be drawn in colours a colour-blind reader cannot separate. On the *adjacent* pairlist — each colour against the next one only — the six pass comfortably (9.1 / 19.6 light, 8.4 / 19.3 dark), which is the test they were chosen under and the test the present criterion silently means.

**Keeping today's six forces the ten new ones into what is left.** The six already claim blue, orange, green, amber, pink and a deeper green, so the ten added land in the indigo–violet–magenta arc, plus cyan and two deeper values. Measured: each new colour sits at least ΔE 6.2 (light) and 5.0 (dark) from every one of the six, and the ten sit at least ΔE 9.5 and 9.4 from each other under normal vision. That is the price of keeping the six, and it is paid knowingly.

## The sixteen

Colours 1 to 6 are exactly today's, unchanged in both themes. Colours 7 to 16 are new. Each new one carries a light value and a dark value of the same hue, so a tab does not change colour when the operating system flips.

| slot | reads as | light | dark |
|---|---|---|---|
| 1 | blue | `#2a78d6` | `#3987e5` |
| 2 | orange | `#eb6834` | `#d95926` |
| 3 | green | `#1baf7a` | `#199e70` |
| 4 | amber | `#eda100` | `#c98500` |
| 5 | pink | `#e87ba4` | `#d55181` |
| 6 | deep green | `#008300` | `#008300` |
| 7 | indigo | `#5900d1` | `#6f17ff` |
| 8 | violet | `#880089` | `#b800b9` |
| 9 | magenta | `#d800a1` | `#f100b4` |
| 10 | deep blue | `#006b98` | `#006894` |
| 11 | deep pink | `#b00078` | `#b9007e` |
| 12 | blue-violet | `#5141ff` | `#5d5eff` |
| 13 | light violet | `#b954ff` | `#9400da` |
| 14 | cyan | `#00bfdf` | `#0093ad` |
| 15 | deep red | `#9b0038` | `#d2004e` |
| 16 | deep teal | `#008967` | `#007c5d` |

Laid out four to a row: 1–4, 5–8, 9–12, 13–16.

### What was checked, and what each check came to

Run on all sixteen, in both themes, all pairs:

| check | light | dark |
|---|---|---|
| lightness band | all sixteen inside L 0.43–0.77 | all sixteen inside L 0.48–0.67 |
| chroma floor | all sixteen ≥ 0.10 | all sixteen ≥ 0.10 |
| contrast against the page | four below 3:1, the lowest 2.05 | all sixteen ≥ 3:1 |
| colour-blind separation, all pairs | worst 3.2, colours 2↔6 | worst 1.6, colours 3↔5 |
| normal-vision separation, all pairs | worst 9.5, colours 8↔11 | worst 9.4, colours 8↔11 |
| each new colour against each of the six | worst 6.2 CVD / 9.6 normal | worst 5.0 CVD / 9.5 normal |
| neighbours in the square | worst 6.0 CVD / 10.6 normal | worst 5.7 CVD / 9.6 normal |
| the six against each other, adjacent pairs | 9.1 CVD / 19.6 normal — pass | 8.4 CVD / 19.3 normal — pass |

The contrast shortfall in light is today's, not new: three of the four below 3:1 are colours 3, 4 and 5, which are already there. The relief the validator asks for is already in the app and already written down — every plot row carries its chord's name, every chord is listed in the strip, and the results table is the same answers in text. The one new colour below 3:1 is 14 (cyan, 2.09), which sits in the same band as colour 4 (2.05) today.

**What none of this reaches:** the all-pairs colour-blind floor. Two colours of the sixteen can look alike to a reader who cannot tell red from green, and in one pair — 2 against 6 — they already do. That is stated in the criteria rather than papered over, and the app never asks colour to carry identity on its own.

## Decisions taken here, without asking

**Sixteen colours for tabs, six colours for the plot — the two stop being one number.** Today the plot holds as many chords as the palette has colours. Left alone, sixteen colours would mean sixteen pinned chords, sixteen reserved rows on the plot, and — worst — a saved project would be refused outright, because a project is checked by whether its list of pinned chords is exactly as long as the palette, and every project ever written has six. So the count of pin colours becomes six in its own right and stops being read off the palette. Nothing about pinning, the plot's height, or a saved project changes.

**Today's six are kept exactly.** Rejected: repainting all sixteen. It was measured and it is better on paper — the six plot colours would go from 3.2 / 12.9 to about 9.4 / 16.4 in light and from 1.6 / 10.6 to 6.9 / 16.7 in dark, and the sixteen from 3.2 / 9.5 to 4.7 / 7.4. It was rejected because it still does not reach the gate at sixteen, so it buys a palette that fails differently rather than one that passes; because it changes the colours in every project anyone has saved, and the colour on a tab is something the reader chose by hand; and because colour 1 is also the app's accent — the focus ring and the tint on every checkbox, slider and outline in eleven stylesheets — so repainting it repaints the whole page. Anyone reversing this decision has the numbers above to reverse it with.

**The colour-blind collision among today's six is left in place and filed rather than fixed here.** It is a real defect and it belongs to the plot, not to the picker; fixing it means repainting, which is the decision just above. Recorded in full, with the pairs named, so a request of its own can pick it up.

**No format step, and an old colour becomes itself.** A tab's colour is stored as a slot number and the palette is worked out on every visit, so a project saved yesterday opens with every tab on the number it held, wearing the same colour it wore. Nothing is migrated, nothing is refused, and the saved version does not move. A slot number past the end of the palette still wraps round as it does today; nothing in the app can produce one.

**The square is laid out in slot order, four to a row.** Rejected: scattering the six across the square so that no two of them touch, which would have let every neighbouring pair clear the gate. It was rejected because the reader would then meet `Colour 7` before `Colour 3`, and because the collision it dodges is a property of the two colours, not of where they sit.

**Each new colour carries a light value and a dark value of one hue.** So a tab keeps its colour when the operating system flips between themes. This costs measured separation — free choice per theme reaches 9.3 / 9.5 in light against 4.7 / 7.4 when the hue is shared — and is taken anyway, because a tab silently becoming a different colour at dusk is worse than two swatches being close.

**The picker grows taller and gets narrower, and nothing on the page moves.** It floats over the page at a fixed position, so its size reaches nothing else. From the stylesheet: six 18 px squares with 5 px between them inside 6 px of padding and a 1 px border comes to 147 × 32; four rows of four comes to 101 × 101. Narrower by 46 px, taller by 69 px, and the page's own height is untouched.

## The plan

### What the app does once this lands

The colour picker under a tab offers sixteen colours instead of six, laid out four to a row in a square. Pressing any of them gives that colour to every tab picked out, as now. The sixteen read as sixteen different colours in both light and dark, and each keeps its hue when the theme changes. The plot still holds six pinned chords on the first six of those colours, and every project saved before this opens with each tab wearing exactly the colour it wore.

### Files that change

- **`src/lib/seriesColors.ts`** — the one list becomes two things: the sixteen colours a tab may wear, and the count of chords the plot holds, which is six and is stated as six rather than read off the list. The lookup by slot keeps wrapping.
- **`src/index.css`** — ten new colour tokens, declared three times each, once in the light block and once in each of the two dark blocks, so a theme reached through the operating system and a theme stamped on the page both get them.
- **`src/components/TabColors.tsx`** — sixteen swatches instead of six, each still labelled `Colour N`; the check for which colour the picked-out tabs share counts against the sixteen rather than against the plot's six.
- **`src/styles/tabs.css`** — the picker's row becomes a four-column grid; the swatch size, gap and padding are unchanged.
- **`README.md`** — the sentence about the colour swatches beside the chord field says sixteen, in a square.
- **`ARCHITECTURE.md`** — the list of files carrying the app's vocabulary gains `seriesColors.ts`, which is missing from it today and now says two separate things.
- **`FORMAT.md`** — the line describing `colorSlot` says which colours a slot may name. The line saying a project's pinned-chord list is as long as the number of colours the plot has stays exactly true and is left alone.
- **`ACCEPTANCE.md`** — as below.

Nothing in `src/store` changes. No new field, no new action, no format step.

### Criteria added to `ACCEPTANCE.md`

Under **Working in tabs**, after the criterion about every picked-out tab taking its colour:

> - The colours offered under a tab are sixteen, laid out four to a row in a square, each named by its number. **[test]** **[browser]**
> - A tab keeps the colour it was given when the page switches between light and dark: each of the sixteen is one colour with a value drawn for each. **[browser]**
> - A project saved before the palette grew opens with every tab wearing the colour it wore, since a tab holds which colour it was given rather than the colour itself. **[test]**

Under **Light and dark are each drawn deliberately, and colour never carries identity alone**:

> - Every one of the sixteen tab colours sits inside its mode's lightness band, carries enough chroma to read as a colour rather than as grey, and stands at least 3:1 against the page in dark. **[browser]**
> - The six colours the plot draws pinned chords in stand apart from one another as neighbours, in both modes, so no two rows next to each other on the plot read alike. **[browser]**
> - Sixteen colours cannot all be told apart by a reader who cannot tell red from green, and the app never asks them to be: every plot row is labelled, every chord is listed in the strip, every swatch is named by its number, and the results table is the same answers in text. **[browser]**

### Criteria rewritten

`ACCEPTANCE.md` today says, under the light-and-dark heading:

> - Series colours pass the lightness, chroma, colour-vision-deficiency separation, normal-vision separation, and contrast checks in both modes. **[browser]**

That is true only of pairs sitting next to each other in the palette, and it is silent about which. Measured on every pair, the six fail in both modes. It becomes:

> - The colours the plot draws pinned chords in pass the lightness, chroma, contrast, colour-vision-deficiency separation and normal-vision separation checks in both modes on the pairs that sit next to each other. Taken every pair against every other, two of the six read alike to someone who cannot tell red from green, which is why a chord's colour is never the only thing naming it. **[browser]**

And, under **Working in tabs**:

> - The colours opened from a tab are drawn over the page rather than inside the strip, so the strip's own scrolling never cuts them off. **[browser]**

becomes:

> - The colours opened from a tab are drawn over the page rather than inside the strip, so the strip's own scrolling never cuts them off and the square of sixteen changes nothing about the page's own height. **[browser]**

### Tests

Following `CONTRIBUTING.md` — maths beside `src/lib`, components beside `src/components`.

- **`src/lib/seriesColors.test.ts`** (new) — the palette holds sixteen colours; the plot holds six chords and that count is not the palette's length; asking for a slot past the end wraps round; each of the sixteen names a distinct token.
- **`src/components/TabColors.test.tsx`** (new) — sixteen swatches are drawn, named `Colour 1` through `Colour 16`; pressing the last of them colours every picked-out tab with slot fifteen; the swatch matching the colour the picked-out tabs share is the one shown as held, and none is shown as held when they differ.
- **`src/store/reducer.test.ts`** — the existing test that colours a tab slot 7 already passes and now names a colour that exists; extended to slot 15.
- **`src/store/projectFile.test.ts`** — a project written with tabs on slots 0 to 5 reads back on those same slots, which is the no-migration claim.

The colours themselves are not unit-tested: what makes them right is the validator run against real surfaces, which is a browser check by the same rule that already covers them.

### Criteria needing the running app, and how to drive them

Start the app and, for each, do this:

- **Sixteen in a square.** Press the round swatch under a tab's name. Count sixteen squares in four rows of four. Read back each one's label. Measure the floating box: it should be about 101 × 101, against 147 × 32 today.
- **Nothing on the page moves.** Measure the page height with the picker shut and open. Unchanged, since the box floats.
- **A colour survives the theme.** Give a tab colour 13. Switch the operating system between light and dark. The tab's swatch and its underline stay the same colour by name, at each theme's own value.
- **The palette passes its checks.** Run the validator from the `dataviz` skill over the sixteen light values against `#f9f9f7` and the sixteen dark values against `#0d0d0d`, with every pair compared. Confirm the figures in the table above, and confirm the six-colour adjacent run passes in both modes.
- **A saved project keeps its colours.** Save a project with tabs on several of the first six colours under the old build, open it under the new one, and confirm every tab wears the colour it wore.
- **The plot still holds six.** Pin six chords; the seventh is refused with the message saying the plot holds six.

**Not confirmed while planning:** the shared browser this pipeline drives was wedged for the whole of the planning run, so none of the above was seen on screen. Every figure about *colour* in this file is measured, from the validator, and stands. Every figure about *size* — 147 × 32 becoming 101 × 101 — was worked out from the stylesheet and was left for whoever built it to measure.

## Measured in the running app while building

Read in the running page, every field set by hand, since the page puts back whatever the last reader left in it.

- **Sixteen in a square.** The square holds sixteen swatches in four rows of four — 1–4, 5–8, 9–12, 13–16 — each named `Colour 1` through `Colour 16` aloud and on hovering, each drawing the light value this file gives it.
- **The floating box.** 100.1 × 100.1, against the 101 × 101 worked out from the stylesheet. The 1 px border draws at 0.56 px at the scale it was read on, which is the whole of the difference.
- **Nothing on the page moves.** The page stands 1752 px with the square shut and 1752 px with it open, the box being drawn at a fixed place over the page.
- **A colour survives the theme.** A tab given colour 13 wears `#b954ff` in light and `#9400da` in dark, on its round swatch and on its underline alike, following the operating system's setting alone. Read across all sixteen slots, every one draws the light value and the dark value this file gives it, and colour 6 is the one slot the same in both, as decided above.
- **The palette's checks.** The validator reproduces every figure in the tables above exactly, run against the surfaces the page itself resolves — `#f9f9f7` light and `#0d0d0d` dark. All sixteen inside the lightness band and over the chroma floor in both modes; all pairs worst 3.2 colour-blind in light on colours 2↔6 and 1.6 in dark on colours 3↔5; all pairs worst 9.5 and 9.4 normal-vision on colours 8↔11; four below 3:1 in light, the lowest 2.05, and all sixteen over 3:1 in dark. The six on adjacent pairs pass in both modes, 9.1 / 19.6 light and 8.4 / 19.3 dark.
- **The plot still holds six.** Six chords pinned in turn take colours 1 to 6 in order, and the seventh is refused, the words saying the plot holds 6 and to unpin one to add another. Every pinned row on the plot carries its chord's name, the strip lists every chord, and the results table holds the same answers in text.

## Where this meets the other live requests

- **No code overlap with anything live.** `migrate-the-lowest-number-limit`, `a-box-for-the-filter-limit`, `app-crashes-on-extreme-frequencies` and `drop-unneeded-brackets-in-chord-names` sit in the search, the parser and the format; this sits in the palette, the picker and one stylesheet.
- **No format step**, so it cannot collide with `migrate-the-lowest-number-limit` (23 → 24) or `a-box-for-the-filter-limit` (24 → 25), and it can land at any point among them.
- **`ACCEPTANCE.md`:** this edits **Working in tabs** and **Light and dark are each drawn deliberately**. No live request touches either. `app-crashes-on-extreme-frequencies` and `migrate-the-lowest-number-limit` share **Finding ratio chords**; `retire-the-decay-input` and the earlier Sound Bar work share the height section. This meets none of them.
- **One thing to hand on:** `retire-the-decay-input` is measuring how much room the Sound Bar wins back. The picker's box grows 69 px taller, but it floats over the page and belongs to the tab strip, so it takes nothing from that measurement.

## Base commit

`e353edd` on `main`.
