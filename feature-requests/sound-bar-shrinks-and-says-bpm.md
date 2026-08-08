# The Sound Bar says bpm and takes less room

Area: Playback

Split out of the original `Formatting` request.

- beats per minutes -> bpm, shrink the size of the playback panel.

## The reading that was agreed

The tempo control in the Sound Bar is labelled `Beats a minute`. That label becomes `bpm`, in lower case. That rename is the whole change: the label is itself what makes the Sound Bar tall, because the tempo field is only 63px wide, so a fourteen-character label wraps to two lines and stands that one field 21.75px taller than every other control in the bar. Shortening the label unwraps it and the bar shrinks by exactly that much. Nothing else in the bar is resized, restyled, or moved.

The tab's own **Beats** field is a count of beats, not a rate. It is left exactly as it is.

## What was measured, in the running app on main at 515ff40

The Sound Bar's height is 2px border + 20px padding + the tallest control it holds.

| Control | Height |
| --- | --- |
| transport group (two square buttons) | 36 |
| tempo field, label `Beats a minute` | 81.5 (label 43.5 over two lines + 2 gap + input 36) |
| Volume, Sound, Decay | 59.75 each (label 21.75 + 2 gap + control 36) |
| the two checkbox settings | 21.75 each |

So the bar is **103.5px** today, and the tempo field is the only thing holding it above 59.75.

Measured again with the label read as `bpm` and nothing else touched: the label falls to one line at 21.75px, the tempo field to **59.75px**, the bar to **81.75px**, and the whole page from 1757px to 1735px. **A saving of 21.75px**, which is the entire second line of the label.

There is no text `beats per minute` anywhere in the app, the README, or the criteria. What exists is the label `Beats a minute`, the same phrase in the README's control list, and `beats each minute` / `the beats a minute` in three acceptance criteria and in FORMAT.md's prose.

## Worked examples

- The reader opens the app. The Sound Bar's tempo control reads `bpm` over a field holding `100`, its label on one line level with `Volume`, `Sound` and `Decay`. The bar is 81.75px tall instead of 103.5px, and everything below it — the tabs, the chord card, the plot — sits 22px higher up the page.
- The reader types `240` into that field and presses Enter. The tabs play in turn at 240 beats a minute, exactly as before: only the words above the field changed.
- The reader clears the field and leaves it. The field puts back `240`, as a number field always does. Unchanged by this work.
- The reader looks up what the control does in the README's control list. The entry now reads **bpm** and its sentence still says "how fast the tabs play in turn, in beats a minute, from 20 to 400", so searching the README for either `bpm` or `beats a minute` finds it.

## Questions and answers

**1. How short should the label go — `bpm`, or something in between?** Answered: **`bpm` alone.** The user was shown three sizes and took the smallest change that gets the height: the rename alone (81.75px). They did **not** take tightening every label's line height (which would have reached 71.9px) and did **not** take shrinking the controls from 36px to 32px (67.9px). So nothing but the label changes, and the bar keeps its 36px controls and its present label type.

**2. Do the criteria and README that spell the phrase out get reworded to name the control `bpm`, or does the phrase stay in prose?** Recommended and taken as decided unless the user says otherwise: **name the control `bpm` where the sentence is naming the control; keep the words "beats a minute" where the sentence is stating a rate.** That is one rule, and it lands as:

- Reworded, because they list the control by name: the README control-list entry, and the two criteria that list the tempo field among the page's settings (the drafts criterion and the undo criterion).
- Left alone, because they state a rate rather than name a control: the criterion "A tab is held for its own beats at the page's speed in beats each minute", FORMAT.md's description of what `playback` holds, and the docstring on the stored field.

The reason: a criterion has to be findable from what is on screen, so the ones that point at the control must use the word on the control; but `bpm` inside a sentence explaining how long a tab is held reads as jargon where the full words read plainly, and the full words are what make the unit clear to someone who has never seen the bar.

## Decided without asking

- **Lower case `bpm`.** Every other label in the bar is sentence case, but `bpm` is an abbreviation rather than a word, the user wrote it lower case, and `Bpm` reads as a misspelling. If the user wants `BPM` it is a one-word edit.
- **No unit in brackets.** The bar's other labels carry units bare (`Decay 0.10 s`), and `bpm` is itself the unit, so it is not written `Tempo (bpm)` — that is fourteen characters again and wraps.
- **The field keeps its width.** `7ch` stays; narrowing it would re-wrap nothing but would make a three-digit tempo tighter to read.
- **A new criterion is added for the bar standing one control tall**, so that this saving is protected rather than being an unstated side effect that the next control added to the bar quietly undoes.

## The plan

Base commit: **515ff40** on `main`.

### What the app does once this lands

The Sound Bar's tempo control is labelled `bpm`. Every label in the bar sits on one line, so no control in the bar stands taller than another and the bar is one control tall — 81.75px rather than 103.5px, with the whole page 22px shorter. What the control does, the range it takes, what it keeps and how it keeps it are all unchanged.

### Files that change

- `src/components/SoundBar.tsx` — the tempo field's label text becomes `bpm`.
- `src/components/SoundBar.test.tsx` — one test added, that the tempo field is labelled `bpm`.
- `README.md` — the control-list entry becomes `- **bpm** — how fast the tabs play in turn, in beats a minute, from 20 to 400.`
- `ACCEPTANCE.md` — two criteria reworded, one added. Quoted below.

Nothing else. No CSS change: the height comes from the label fitting, not from a rule. No stored field changes, so **no FORMAT.md change and no version step**. No new code location, so **no ARCHITECTURE.md change**. FORMAT.md's `playback` sentence and the store field's docstring both describe the stored rate rather than the control, so both stay as they are.

### Acceptance criteria

Reworded, under "A field keeps what is typed only once the reader has finished with it":

> - The fields that stand for a setting rather than for the work — the decimals, the bpm, a project's name — keep their own drafts, undo not reaching them either way. **[test]**

Reworded, under "One press of Ctrl+Z takes back one change, wherever it was made":

> - Settings are left alone by taking a change back: the decimals, the column the chords are ranked by, the output settings, the bpm, the play-on-arrival setting, and how much sound the circle plot draws all stay where the reader put them. **[test]** **[browser]**

Added, under "Nothing on the page changes height":

> - The Sound Bar is one control tall: every label in it sits on one line above its control, so no control in the bar stands taller than the rest. A label too long for its field would wrap and lift the whole page. **[browser]**

Left as it stands, under "Playing the tabs in turn", since it states a rate rather than naming the control:

> - A tab is held for its own beats at the page's speed in beats each minute. **[test]**

### Tests

`src/components/SoundBar.test.tsx` already renders the bar over a page of three tabs. One test joins it there, in a describe of its own for the tempo control: the tempo field is labelled `bpm` — found by its label text rather than by its test id, so a label reverted to the long phrase fails. That is the whole test surface; the height itself is layout and cannot be asserted in the test environment.

### What needs the running app

The new height criterion, and it is measured rather than eyeballed, as CONTRIBUTING requires. With `pnpm dev`, read the bounding heights of the Sound Bar and of each of its children:

- the bar comes to **81.75px**, against 103.5px on `main`;
- the tempo field comes to **59.75px**, level with Volume, Sound and Decay;
- the tempo label comes to **21.75px**, one line;
- the page's scroll height falls by 22px.

The reworded undo criterion is already marked **[browser]** and its behaviour is untouched, so it needs no fresh run.

### Where this meets the other live requests

**`glide-between-back-to-back-chords` (ready) is the one that can undo this.** It adds a `Glide (ms)` control to the Sound Bar beside Decay. If that label does not fit its control's width on one line, the label wraps, the bar grows back past 81.75px, and this work is lost — the saving here is nothing but one label fitting. Measured on the running app: `Glide (ms)` at the bar's label size comes to 63px, which fits the 63px tempo field exactly and fits with room to spare beside a 110px slider, so as written it is safe. Whoever builds it should measure the bar's height after adding the control and hold it at 81.75px, and the new height criterion above is what says so.

Anything else that adds a control to the Sound Bar is under the same constraint: `more-sounds` widens the Sound picker's options but not its label, and the two checkbox settings are 21.75px rows that never set the bar's height.

No other live request touches the tempo label, the README control-list entry, or the two criteria reworded here. `chord-display-decimal-places` touches the decimals setting, which is named in both of those criteria, so whichever lands second re-reads the line rather than replaying its own copy of it.
