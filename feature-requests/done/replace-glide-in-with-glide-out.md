# Replace and migrate glide-in with glide out

Area: Playback

Replace and migrate glide-in with glide out.

> Filed 14 August 2026 from the inbox. `feature-requests/done/glide-between-back-to-back-chords.md` is where `Glide in` was built and is the thing being replaced and migrated away from. The staccato request (`staccato-as-a-third-option`) adds a third option to the same control, so the two are close neighbours.

## The reading that was agreed

The per-tab choice moves from the arriving tab to the departing tab, and turns from a question about starting into a question about ending. Today `Glide in` sits on the tab whose chord is about to start and says whether that chord slides in from whatever was sounding. From now on each tab says how its **own chord ends**: it **glides out** into whatever starts after it, or it **stops** and lets the next chord strike fresh, the old chord fading over the hundredth of a second every chord fades over.

The control is a picker labelled **Ending**, standing where the checkbox stands now, beside the bend and under the beats. It offers **Glide out** and **Stop**. Staccato joins it later as a third entry, and is not built here.

A phrase boundary is a thing the reader hears at the end of a chord, and this is what lets them mark it on the chord that ends the phrase rather than on the one that begins the next.

Everything else about sliding stands: the shared `Glide` slider in the Sound Bar from none at all to half a second, opening at none; pairing by nearest pitch with voices allowed to cross; a note with nowhere to go fading out where it stands and one with nothing behind it fading in; the note gains ramping across the slide; and the circle plot following the lowest note through it. A chord starting from silence still attacks, and a slide still needs the glide length above nothing.

**Whose choice governs a handover.** The ending read is the one belonging to the tab **the sounding chord was started on**. In a run through the tabs that is the tab just left. Everywhere else — pressing a results row, a pinned chord, the typed chord, or a chord played again because the sound follows the chord field — the sounding chord was started on the tab in front, so that tab's own ending governs.

## Worked examples

Glide length 120 ms throughout, base note C4 = 261.625565 Hz.

**A — marking a phrase boundary.** Three tabs in a run. Today the reader turns `Glide in` off on tab 3, so 2→3 strikes. From now on the same boundary is marked by setting **tab 2's ending to Stop**: 1→2 slides, 2→3 strikes, and tab 3 slides on into tab 4. The sound is the same; the mark has moved one tab back, onto the chord that ends the phrase.

**B — a saved project carried forward.** A version-30 project with three tabs holding `glidesIn = [true, false, true]`: today 1→2 strikes and 2→3 slides. Shifting each value back one tab gives endings `[Stop, Glide out, Glide out]` — tab 1 takes tab 2's old `false`, tab 2 takes tab 3's old `true`, and tab 3, having nothing after it, glides out. A straight run through the tabs sounds exactly as it did.

**C — two chords on one tab.** On tab 1, ending **Glide out**, chord `0 400 700` sounding (261.63, 329.63, 392.00 Hz). Pressing the results row `4:5:6@293.664768Hz` slides the three notes up 200.0, 186.3 and 202.0 cents over 120 ms with no attack. Set tab 1's ending to **Stop** and the same press strikes, the sounding chord fading over the hundredth of a second under the new attack.

**D — the length still governs.** Glide at 0 ms with every tab set to Glide out: nothing slides anywhere, exactly as today. Every project carried forward from before version 20 opens at 0 ms, so no saved work sounds different.

**E — the end of a run.** Tabs 1 and 2 in a run, both Glide out. 1→2 slides. After tab 2's beat the run ends, and with no chord to join to the sound fades over the hundredth of a second, exactly as it does today. Pressing stop does the same, and so does a rest arriving.

## Questions and answers

**1. Is `glide out` the ending of a chord?** — Yes. The per-tab choice moves onto the departing tab and says how that tab's chord ends: glide out into whatever starts next, or stop. It is not a slow release into silence in place of a slide, and it is not both.

**2. What shape does the control take, and what does its label read?** — A picker with two entries, **Glide out** and **Stop**, labelled **Ending**, standing where the checkbox stands now, so staccato joins it as a third entry with no further reshaping. The card's field row is tight, so what the picker costs was measured; see *What the layout probe measured*.

**3. How do saved projects come forward?** — Shift by one. Tab N's ending is **Stop** where tab N+1 had `Glide in` off, and the last tab glides out. Two costs come with this and are **known and accepted, not defects**:

- Pressing two chords one after another on a single tab reads that tab's own ending, where it used to read that tab's own `Glide in`. A tab that glided in but takes `Stop` from the tab after it now strikes where it used to slide (worked example C).
- A run narrowed to tabs picked out walks them in strip order, so where the tab after tab N in the strip is not the tab the run plays after it, the shift lands the boundary on another handover.

**4. Does the shared `Glide` length stay as it is?** — Unchanged: none at all to half a second, shared by the whole project, a new project opening at none at all. A tab set to `Glide out` does nothing until the reader raises the slider, as today, and no saved work sounds different.

**5. Does `glide out` reach the end of a run, where no chord follows?** — No. `Glide out` governs the join between two chords and nothing else. Ending a run, pressing stop, and a rest arriving all keep the hundredth-of-a-second fade every chord ends on. Where there is no chord to join to, nothing about a tab's ending changes what happens.

## Decided without asking

- **Which tab's ending is read** is the tab the sounding chord was started on, not the tab in front. Every chord start already goes through one hook, so that hook remembers the tab each chord was started under.
- **A tab that has since been deleted** leaves the next chord to be struck.
- **Nothing sounding** means the chord attacks, whatever any ending says, as today.
- **A chord with no note within hearing** stops the sound, as today.
- **The saved field holds a word rather than a yes-or-no** — `"glide out"` or `"stop"` — so staccato joins the list without changing the field's kind again. A project naming anything else is turned down, as one naming an unknown sound is.
- **A new tab opens on Glide out**, and a twin carries its source's ending as it carries the beats.
- **The ending is part of the tab's work**, so Ctrl+Z reaches it, exactly as `Glide in` was reached.
- **Ringing a note from the plot, the bend, the volume faders, the sound picker, the decay and the circle plot are untouched.**
- **A rest following a tab that glides out is never slid into**: a rest holds no note, so there is nothing to pair with and no note keeps sounding across it. The sound fades into that silence over the hundredth of a second, as it does at the end of a run, which is what the answer to question 5 says.
- **Every ending fades over the same hundredth of a second.** Nothing in this request makes any fade longer or shorter. `Glide out` says where a chord goes when another chord follows it; it changes nothing about a chord that stops.

## What the layout probe measured

Taken on a page whose state I set myself, immediately before reading: I overwrote the working-copy storage entry, reloaded, and the app opened on its own opening state — the four-note example chord `0, 435, 702, 1137`, one tab, the glide length at none. The **before** figures are that page as it stands on `aa628de`. The **after** figures come from standing a real two-entry `<select>` reading `Glide out` / `Stop`, with the label reading `Ending`, exactly where the checkbox stands, in that same live page. They are a probe of the shape, not of built code, so the builder measures again once the picker is real.

| | window 1422 px | window 778 px (narrow layout) |
| --- | --- | --- |
| chord card height, before → after | 342.1 px → 342.1 px | 528.4 px → 528.4 px |
| chord field width, before → after | 546.9 px → 546.9 px | 236.7 px → 236.7 px |
| page height, before → after | 1764 px → 1764 px | 2053 px → 2053 px |
| the tab's own block of fields, before → after | 196.6 px → 218.1 px | 196.6 px → 218.1 px |

The picker itself measures 101.9 px against the checkbox's few. It costs the chord field nothing: the block of the tab's own fields grows 21.5 px into slack the card already had, at the usual width and at a narrowed one alike, and the base note and beats stay on their line with the ending and the bend on theirs. **So the chord field does not give up any width, and the plan does not ask it to.**

## The plan

Base commit: `aa628de` (this checkout has no `master`; `main` stands there, as the board says).

### What the app does once this lands

Each tab carries an **Ending** picker under its beats, beside the bend, opening on **Glide out**. With the Sound Bar's `Glide` above none at all, a chord starting while another sounds slides into it when the tab **the sounding chord was started on** ends with Glide out: the notes already sounding stay sounding and travel to the new pitches, paired by nearest pitch, nothing attacking and nothing cut loose. Where that tab ends with **Stop**, or the glide length is none at all, or nothing is sounding, the chord is struck fresh and whatever was sounding fades over the hundredth of a second under it. So a reader marks a phrase boundary by ending the chord before it with Stop. An ending says where a chord goes when another chord follows it and nothing more: at the end of a run, on the stop control, and where a rest arrives, the sound fades over that same hundredth of a second whatever the ending says. Everything else about the slide, and the shared glide length, is as it was.

### Files that change

**`src/store/rememberedState.ts`** — `glidesIn: boolean` on a tab becomes `ending: TabEnding`, where `TabEnding` is `'glide out' | 'stop'`, with the doc saying what each ending does to the chord that follows. The `setGlidesIn` action becomes `setEnding`.

**`src/store/reducer.ts`** — the tab's opening ending is `'glide out'`; the field joins the list of what a tab patch may carry; the `setGlidesIn` case becomes `setEnding`. The twin already carries everything a tab holds.

**`src/store/history.ts`** — `setEnding` is recorded, as `setGlidesIn` was.

**`src/store/projectFile.ts`** — `FORMAT_VERSION` goes to 31. Each tab's `playback.glidesIn` becomes `playback.ending`, holding `"glide out"` or `"stop"`. A step keyed at 30 reads the tab **after** each one, so it works over the list of tabs rather than through `withEachTab`: a tab whose successor held `glidesIn: false` ends with `"stop"`, every other tab ends with `"glide out"`, the last tab ends with `"glide out"`, and `glidesIn` is dropped. A tab whose `glidesIn` is neither `true` nor `false` is given no ending, so such a project is turned down exactly as it is today rather than quietly corrected. Reading back checks `ending` names one of the two.

**`src/hooks/useStartChord.ts`** — the hook remembers which tab the sounding chord was started on, and reads the ending off that tab rather than off the tab in front. It slides when the glide length is above nothing, something is sounding, and that tab is still there and ends with Glide out. The loudness the arriving chord comes in under goes on being the tab in front's, since that is the chord being played.

**`src/components/TabFields.tsx`** — the checkbox becomes a picker labelled `Ending` with entries `Glide out` and `Stop`, dispatching `setEnding`. The doc comment on the component says the ending rather than the glide-in choice.

**`src/styles/tab-fields.css`** — `.glide-in` and `.field--glide-in input` go; the field becomes `.field--ending`, taking the height every field in the row stands at. The probe showed a bare picker already stands at that height, so this may come to a rename alone.

**`src/store/statesUnderTest.ts`** — the pages the tests start from carry endings rather than glide-in choices.

### Acceptance criteria

In *Sliding from one chord into the next*, rewritten:

- "Each tab says how its own chord ends, from a picker beside its beats: it glides out into whatever starts after it, or it stops and lets the next chord strike fresh. A tab opens gliding out. **[test]** **[browser]**"
- "A chord starting while another is sounding slides into it when the glide length is above nothing and the tab the sounding chord was started on glides out: the notes already sounding stay sounding and travel to the new pitches, with no fresh attack and nothing cut loose. **[browser]**"
- "With the glide length at nothing, or where the tab the sounding chord was started on ends with stop, a chord starting replaces whatever was sounding: the old chord fades out over that same hundredth of a second while the new chord attacks, so two chords are never heard together. **[browser]**"
- "A tab ending with stop is followed by a chord struck fresh however generous the glide length, which is how a phrase is heard to begin again, and the reader marks that boundary on the chord the phrase ends on. **[test]** **[browser]**"
- "How a tab's chord ends is part of that tab's work, so Ctrl+Z reaches it; the glide length is a setting, so Ctrl+Z leaves it where the reader put it. **[test]**"

Added:

- "The ending read is the one belonging to the tab the sounding chord was started on, so a run through the tabs reads the tab just left, while pressing one chord after another on a single tab reads the tab in front. **[test]**"
- "A chord whose tab has since been deleted is followed by a chord struck fresh. **[test]**"

Criteria elsewhere, rewritten:

- *Working in tabs*, the twin: "…the same beats, the same ending, the same note volumes…" in place of "the same choice of gliding in".
- The chord card's fields: "The base note, the beats, the ending and the bend stand in the card's lower band…" in place of "the glide-in choice", in both places that name it, keeping the rest of each criterion as it stands.
- *Keeping the work*: "…how far each is bent, how each ends, how each tab searches…" in place of "whether each glides in".
- The version-20 promise: "A project written before chords slid into one another opens with no slide at all and every tab gliding out, so it sounds exactly as it did until the reader asks for a slide. **[test]**"
- Added beside it: "A project written while each tab said whether it glided in opens with each tab ending as the tab after it began: a tab whose successor was struck fresh ends with stop, and every other tab glides out, so a run through the tabs sounds exactly as it did. **[test]**"

Added, so that what an ending leaves alone is written down rather than assumed:

- "A tab's ending says where its chord goes when another chord follows it. Where none does — the end of a run, the reader pressing stop, a rest arriving — the sound fades over the same hundredth of a second every chord ends on, whatever the ending says. **[test]** **[browser]**"

Nothing is added or rewritten about the end of a run, the stop control, or a rest beyond that one criterion: today's criteria for all three stand exactly as they are.

### Tests

- `src/components/TabFields.test.tsx` — the glide-in block becomes the ending picker: it opens on Glide out, picking Stop keeps it, and a change from elsewhere shows in it.
- `src/hooks/useStartChord.test.tsx` — against a stub player: strikes with nothing sounding; strikes at a glide length of nothing; slides where the tab the sound was started on glides out; **strikes where that tab ends with Stop although the tab now in front glides out**, over two tabs, which is the new rule and the one the old suite could not tell apart; strikes where that tab has been deleted; the toggle stops on the key already sounding, asking the stub player for a plain stop and no length, whatever the tab's ending says.
- `src/hooks/useSoundFollowsTheField.test.tsx` — the chord played again while the sound follows the field slides, and strikes where that tab ends with Stop.
- `src/store/reducer.test.ts` — a tab opens gliding out, `setEnding` keeps an ending, and a twin carries it.
- `src/store/history.test.ts` — the ending is a change of its own that Ctrl+Z reaches; the glide length still records nothing.
- `src/store/projectFile.test.ts` — a version-30 project whose tabs hold `glidesIn = [true, false, true]` comes back with endings `[stop, glide out, glide out]`; a tab holding an ending that is neither word, and one holding no ending, are turned down; a tab whose version-30 glide-in choice is not yes or no is still turned down; the ending round-trips; the walk-forward test gains version 31.
- `src/store/persistence.test.ts` and `src/components/ChordVolume.test.tsx` carry the renamed field.

### What needs the running app

Web Audio and real layout do not exist in the test environment. Each of these is read on a page whose state the builder sets in full immediately before reading, the working-copy storage entry written by the builder and the page reloaded:

- Two tabs, tab 1 ending with **Glide out**, glide length 120 ms: play tab 1's chord, walk to tab 2, and read the live audio graph — the same oscillator nodes are still there, none newly made, their frequencies ramping to tab 2's pitches over 120 ms.
- The same two tabs with tab 1 ending with **Stop**: the walk gives a fresh set of oscillators and a gain ramping down on the old ones. Tab 2's own ending makes no difference to this handover, which is the whole change.
- Pressing two chords one after another on a single tab: the tab in front's own ending governs, sliding on Glide out and striking on Stop.
- The chord card at the usual window width and at a narrowed one: the card's height, the chord field's width and the page height measured against `aa628de`, and the base note and beats staying on their line with the ending and the bend on theirs. The probe above says these should not move; the builder confirms it against the built picker.
- A project saved by an earlier release opened back: its endings read as the shift rule says, and a run through its tabs sounds as it did.
- A run ending on a tab that glides out, and the stop control pressed on one: the gain ramps down over the hundredth of a second, the same ramp a tab ending with Stop gives, so an ending changes nothing where no chord follows.

### Other documents

- **`FORMAT.md`** — the shape gains `"ending": "glide out"` in each tab's `playback` in place of `glidesIn`; the field list says what the two words mean and that anything else is turned down; the migration paragraph gains version 31, saying that version 30 and before had each tab say whether it slid **in** and that a project carried forward has each tab end as the tab after it began, the last tab gliding out, so a run through the tabs sounds exactly as it did.
- **`README.md`** — the playback paragraph and the control list: `Glide in` becomes `Ending`, described as how this tab's chord ends, gliding out into whatever starts after it or stopping so the next chord strikes fresh, and the sentence about marking a phrase boundary says it is marked on the chord the phrase ends on.
- **`ARCHITECTURE.md`** — `useStartChord` is described as sliding where the tab the sounding chord was started on glides out.
- **`CONTRIBUTING.md`**, **`GRAMMAR.md`** — untouched; no syntax and no gate changes.

### Where this meets the other live requests

- **`staccato-as-a-third-option`** — held for this plan and reading this file. What it inherits: a per-tab picker labelled **Ending** in `TabFields`, holding `TabEnding` (`'glide out' | 'stop'`) on the tab in `rememberedState.ts`, changed by `setEnding`, recorded by Ctrl+Z, and written as the word in `playback.ending` at format version 31. Staccato is a third word in that type, a third entry in that picker, and a format step of its own for the project-wide staccato percentage. Nothing else about the control needs reshaping for it. **On what a staccato cut fades over: every ending here fades over the same hundredth of a second, and nothing in this request makes any fade longer or shorter.** A chord with no chord to join to — the end of a run, the stop control, a rest arriving — fades over that hundredth of a second whatever its tab's ending says. So staccato is free to settle what its own cut fades over without waiting on anything here. What the staccato percentage means for a tab whose chord is cut short is likewise its own question, not settled here.
- **`empty-play-targets-are-playable-rests`** — being built ahead of this, being a fix. Settled between us: a rest holds no note, so a tab that glides out **never slides into a rest** — there is nothing to pair with, and no note keeps sounding across it — and the sound fades into that rest over the ordinary hundredth of a second. So that request's plan needs nothing from this one, and this one asks only that the place where a chord stops be left as it is, which its builder was told to do; the ending hangs beside it rather than on it. This plan changes nothing about what a rest is or how it is reached.
- The chord card's row of fields is shared with anything else adding to the card. This request adds 21.5 px to the tab's own block of fields and takes nothing from the chord field, measured above.
- The format step is keyed at build time, as the other requests' steps are: it reads whatever version the app writes when this is built, and the numbers above are what stands at `aa628de`.

## What the built picker measured

Measured on the built picker, against `5a6965b` running beside it, each page's state set in full immediately before reading: the storage entry emptied and the page loaded again, so both sides opened on the app's own opening state — the four-note example chord `0, 435, 702, 1137`, one tab, the glide length at none.

| | window 1422 px | window 778 px (narrow layout) |
| --- | --- | --- |
| chord card height, before → after | 342.1 px → 342.1 px | 528.4 px → 528.4 px |
| chord field width, before → after | 678.9 px → 678.9 px | 438.7 px → 438.7 px |
| page height, before → after | 1764 px → 1764 px | 1998 px → 1998 px |
| the tab's own block of fields, before → after | 196.6 px → 218.1 px | 196.6 px → 218.1 px |

The picker measures 101.9 px wide and stands 38 px tall, the height every field in the row stands at. **The chord field gives up no width at either window width**, the card is no taller, the page is no taller, and the base note and beats stay on their line with the ending and the bend on theirs. The probe's reading holds: the 21.5 px go into slack the tab's own block of fields already had. The chord field's widths differ from the probe's figures because the probe measured the typing box and this measures the field block around it; the before and after here are read the same way as each other.
