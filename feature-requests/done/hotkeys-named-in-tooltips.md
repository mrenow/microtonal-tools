# Every control with a hotkey should name it on hover

Area: Global

Split out of the original `Formatting` request.

- All buttons which have hotkeys should show them on hover tooltip text.

---

## The reading that was agreed

Every control that a keyboard shortcut does the same thing as names that shortcut, so a reader who found the control by pointing learns the key without opening the Help window. The name appears in **both** what the control says on hover and what it is called aloud. A control whose shortcut does something subtly different from it names no shortcut at all, because a wrong key taught on a control is worse than no key.

The Help window's shortcut list is not in question. It already lists all eleven shortcuts correctly and stays exactly as it is.

### The audit, checked against the code rather than trusted

Eleven shortcuts are declared, in the one list both the key handler and the Help window read.

| Shortcut | Control on the page | Names it today | This request |
|---|---|---|---|
| Ctrl+[ / Ctrl+] | the strip's ‹ and › | on hover only | gains the spoken label |
| Ctrl+Shift+[ / ] | no control — a tab is moved only by dragging it | — | nothing |
| Ctrl+K | no control does what it does | — | nothing |
| Ctrl+Shift+K | Sound Bar, play from the first | on hover only | gains the spoken label |
| Ctrl+Z / Ctrl+Shift+Z | header undo, redo | on hover only | gains the spoken label |
| Ctrl+Enter | the plus beside the strip | no | gains both |
| Ctrl+C / Ctrl+V | the strip's ⧉ and ⎘ | no | **owned by `copy-and-paste-are-blocked`** |

The strip holds ‹, the tabs, an at-end +, ›, ⧉, ⎘, and a beside +, and nothing else — so there is genuinely no control that moves a tab earlier or later.

Ctrl+K stops a run if one is going; failing that stops the sound if anything is sounding; failing that sounds the chord the tab in front last sounded, which is its typed chord or one of its pinned chords. The Sound Bar's right-hand square instead starts or stops a **run through the tabs**, and the chord field's play control plays your typed chord only. Neither is the same thing.

**Copy and paste are left alone.** `copy-and-paste-are-blocked` is building now, lands before this, and its plan already gives those two controls their wording — `Copy 3 tabs (⌘C after pressing a tab)` and `Paste 3 tabs after the last picked out (⌘V after pressing a tab)` — as both the spoken label and the tooltip. This request does not change that text. It does move those two controls onto the one helper that builds such a label, so all seven controls name their shortcut the same way.

So the work is: one control that names no shortcut starts naming one, four controls that name one on hover start saying it aloud as well, and the shape of that naming lands in one place.

### Worked examples

Written for a Windows or Linux keyboard. On a Mac the same strings read `⌘Enter`, `⌘⇧K`, `⌘Z`, `⌘[`, since a shortcut is already written with the symbols the reader's own keyboard carries.

1. Point at the `+` sitting just outside the strip: `Add a copy of this tab just after it (Ctrl+Enter)`. A screen reader calls it the same. Pressing Ctrl+Enter does exactly what pressing it does — a twin of the tab in front, placed straight after it.
2. Point at the `+` that sits behind the last tab and scrolls with them: unchanged, `Add a copy of this tab at the end`, aloud the same. Ctrl+Enter never puts a tab there.
3. Point at the header's undo: `Undo (Ctrl+Z)` on hover, and now `Undo (Ctrl+Z)` aloud where it said only `Undo`. With nothing to take back the button is greyed and the hover text still appears.
4. Point at the Sound Bar's left square: `Play the tabs from the first (Ctrl+Shift+K)`, aloud the same. With three tabs picked out it reads `Play the 3 picked-out tabs from the first (Ctrl+Shift+K)` — the count is as it is today, and the key is added to whatever the label already says.
5. Point at the Sound Bar's right square: unchanged, `Play the tabs in turn from this one`. No key named — Ctrl+K does not start a run.

## Questions and their answers

**1. Ctrl+K — leave it unnamed?** Answered: **leave it unnamed.** No one control does what it does, and it stays correct in the Help window. The reason on the record: a wrong key taught on a control is worse than no key.

**2. The at-end plus — does it name Ctrl+Enter too?** Answered: **only the beside plus names it.** The two pluses put the tab in different places, so naming the key on the at-end plus would be a lie.

**3. Does Escape count?** Answered: **out of scope.** Escape closes any window over the page, which is what that window's own × does, and it also throws away what was typed in a field and cancels a tab rename — but Escape is not one of the app's declared shortcuts. It is answered by a separate dismiss handler. It is deliberately **not** added to the declared list: that list's own promise is that the key handler and the list shown to the reader read one declaration, and Escape's handler is elsewhere, so adding it means restructuring the list — more work than the rest of this request put together. Recorded here because the next reader of that list will wonder the same thing.

**4. Tooltip only, or the spoken label as well?** Answered, against the recommendation: **both, everywhere.** A control's shortcut appears in the tooltip and in the spoken label alike. The four controls that name their key on hover only are brought into line, and `copy-and-paste-are-blocked`, which already plans both, becomes the pattern rather than the exception. The cost the author chose knowingly: a screen-reader user now hears a key on every control that has one.

**Browser tooltips, not a drawn bubble.** Settled, with the reason on the record: a disabled button fires no pointer events, so a drawn bubble would never appear on undo, redo or paste while they are unavailable — exactly when a reader points at them and wonders. The browser's own tooltip shows on a disabled button. The app already relies on this: the play control beside the chord field is greyed while there is nothing to play and still says `Nothing to play` on hover. The shared `Tooltip` that `note-volume-panel-order-and-tooltip` is lifting out of the plot stays for readouts that are swept across and read repeatedly; a shortcut is read once.

### Decided without asking

- **Ctrl+Shift+[ and Ctrl+Shift+] gain nothing**, because no control on the page moves a tab.
- **One string serves both the tooltip and the spoken label** on a control that names a shortcut, rather than a short label aloud and a longer one on hover. Two wordings for one control would be two things to keep in step for no gain, and `copy-and-paste-are-blocked` already uses one string for both.
- **How a control names its shortcut lands in one place**, beside the shortcut list itself, so the seven controls cannot drift apart. Today four of them build the text by hand.

## The plan

### What the app does once this lands

Seven controls name their shortcut, in the same shape, in what they say on hover and in what they are called aloud: the strip's ‹ and ›, its ⧉ and ⎘, the plus beside the strip, the Sound Bar's play-from-the-first, and the header's undo and redo. The name is written with the symbols the reader's own keyboard carries. A control whose shortcut does something subtly different names none: the plus at the end of the strip, the Sound Bar's play-and-stop square, and the play control beside the chord field say what they do and no more. A greyed control still says its text on hover, so undo, redo and paste name their shortcut while they are unavailable. The Help window's shortcut list is unchanged.

### Files that change

**`src/lib/hotkeys.ts`** — gains one exported call that builds what a control says: it takes what the control does, in the reader's words, the action whose shortcut it shares, and an optional condition on when that shortcut acts, and hands back the one string that is both the spoken label and the hover text — `Undo (Ctrl+Z)`, `Copy 3 tabs (⌘C after pressing a tab)`. `hotkeyTextFor` stays as the primitive underneath it and is what the new call uses. The file's opening comment gains a sentence saying that how a control names its shortcut is decided here too.

**`src/components/TabStrip.tsx`** — the beside plus names Ctrl+Enter in its spoken label and its hover text, both from the new call. ‹ and › move onto the new call, so their spoken labels carry the key where today only the hover text does. ⧉ and ⎘ move onto the new call with the condition phrase `after pressing a tab`, keeping the exact text `copy-and-paste-are-blocked` lands — if that request's final wording differs from its plan, the text stays as it built it and only the way it is assembled changes. The at-end plus is untouched.

**`src/components/SoundBar.tsx`** — the play-from-the-first control's spoken label and hover text are the same string, built from the new call around the `Play the ... from the first` wording it already composes. The play-and-stop square is untouched.

**`src/components/UndoButtons.tsx`** — both buttons' spoken labels carry their shortcut, from the new call. The component's docstring gains nothing; its second paragraph, on why these stand on the page as well as on the keyboard, still holds.

No styles change, no store field changes, no saved-format step.

### Acceptance criteria

Three existing criteria are rewritten.

In the tab-strip section, `- Shortcuts move to the next and previous tab; the buttons at either end of the strip do the same. **[browser]**` becomes:

> - Shortcuts move to the next and previous tab; the buttons at either end of the strip do the same and each names that shortcut. **[test]** **[browser]**

and `- A tab added from the control beside the strip takes the place just after the tab it was added from. **[test]** **[browser]**` becomes:

> - A tab added from the control beside the strip takes the place just after the tab it was added from, and that control names the shortcut that does the same. **[test]** **[browser]**

In the section on playing the tabs in turn, `- A control in the Sound Bar, beside the one that plays from the tab in front, plays the tabs in turn from the first tab of the run, and carries the shortcut that does the same. **[test]** **[browser]**` becomes:

> - A control in the Sound Bar, beside the one that plays from the tab in front, plays the tabs in turn from the first tab of the run, and names the shortcut that does the same. **[test]** **[browser]**

In the undo section, `- Undo and redo controls sit in the header, before the ones that open windows, each carrying its shortcut. **[browser]**` becomes:

> - Undo and redo controls sit in the header, before the ones that open windows, each naming its shortcut. **[test]** **[browser]**

Four criteria are added, in `Reaching the shortcuts`:

> - A control that does what a shortcut does names that shortcut, in what it says on hover and in what it is called aloud alike, so pointing at a control teaches the key and a reader who hears the page is told it too. **[test]** **[browser]**
> - A control that does something a shortcut does not do exactly names no shortcut: the plus at the end of the strip, which puts a tab after the last rather than beside this one, and the control that plays the tabs in turn, which starts a run rather than sounding the tab in front. **[test]** **[browser]**
> - The shortcut a control names is written from the same one declaration the shortcut list reads, so a control cannot name a key that has moved. **[test]**
> - A control that is unavailable still says what it does and names its shortcut on hover, since that is when a reader is most likely to point at it. **[browser]**

Nothing is removed.

### Tests

- **`src/lib/hotkeys.test.ts`** — cases added for the new call: the text it builds for an action ends in that action's shortcut as the shortcut list writes it; a condition phrase is carried inside the same brackets after the key; the label given is kept word for word at the front. Asserted the way this file already asserts a written shortcut — by looking for the key rather than for a whole platform-specific string — so it passes on either keyboard.
- **`src/components/TabStrip.test.tsx`** — cases added to the file `copy-and-paste-are-blocked` creates. The plus beside the strip is called, and says on hover, something naming Ctrl+Enter, and the two are the same string; the plus at the end names no shortcut; ‹ and › are each called something naming their bracket key. If that request has not landed the file, this one creates it.
- **`src/components/SoundBar.test.tsx`** — a case added: the play-from-the-first control's spoken label and hover text are the same string and name its shortcut; the play-and-stop square's name holds no shortcut.
- **`src/components/UndoButtons.test.tsx`** — new. Both buttons are called something naming their shortcut, and say the same on hover; the naming is unchanged while the button is unavailable.

### Criteria needing the running app

- **A control that is unavailable still names its shortcut on hover.** Open the app fresh, so undo is greyed and nothing has been copied. Point at undo and at the strip's ⎘ and wait for the browser's tooltip: each appears and names its key. This is the one thing no unit test can show, since the tooltip is drawn by the browser and not by the page.
- **Every naming, read on a real keyboard.** Point at each of the seven controls in turn and read the tooltip: it names the key with the symbols this machine's keyboard carries, and matches what the Help window's list shows for the same action.
- **The two controls that name nothing.** Point at the at-end plus and at the Sound Bar's play-and-stop square: neither tooltip holds a key.
- **The page does not move.** Adding text to a spoken label draws nothing, so the page height across the states already measured is unchanged; confirmed by measuring rather than by eye.

### Other documents

- **README.md** — untouched. No control and no syntax changes; the only shortcut README names by key is Ctrl+Z, and it already says the buttons in the header do the same.
- **FORMAT.md** — untouched. Nothing a tab holds changes.
- **ARCHITECTURE.md** — untouched. The new call sits in `src/lib/hotkeys.ts`, which that document already describes as the one place a shortcut is declared; no code lands anywhere new.

### Where this meets the other live requests

- **`copy-and-paste-are-blocked`** (building now) — it owns the ⧉ and ⎘ wording and creates `src/components/TabStrip.test.tsx`. This request adds to that file rather than creating it, keeps its text exactly, and only moves those two controls onto the shared call. If its wording differs from its plan, its wording wins.
- **`note-volume-panel-order-and-tooltip`** (ready) — it lifts the plot's readout into a shared `Tooltip` component. This request deliberately does not use it, for the disabled-control reason above. The two do not touch the same files.
- Nothing else. No store field, no format step, no acceptance criteria shared with another live request beyond the tab-strip section, where the criteria being rewritten are not ones any other request touches.

### Base

Planned against `255560e`.
