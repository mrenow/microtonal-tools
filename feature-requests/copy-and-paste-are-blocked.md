# Copy & paste is not working

Area: Global

- Ctrl + C and Ctrl + V appear to be blocked. These need to still function as normal.
- Pasting after copying tabs should not paste the tab's clipboard representation, whatever that might be.

## What was reproduced in the running app, against master at 117d7a3

Driven in a real Chromium against `pnpm dev`, with the system clipboard set to a marker text before each press and read back after it.

**Ctrl+C is swallowed wherever the caret is not in a field.** With the chord display text `34:35:43:64` selected in the results table and nothing focused, one press of Ctrl+C left the clipboard holding the marker it held before — the chord was never copied — and the strip's paste control went from `Paste 0 tabs after the last picked out` to `Paste 1 tab after the last picked out`. So the press copied the picked-out tab instead of the text, and the browser's own copy never happened at all. This holds for every selectable thing outside a field: chord display text and the numbers beside it in the results table, note display names, the count of chords found, the headings, the tab names, and anything selected in the Help window or the chord history.

**Ctrl+C and Ctrl+V mean the reader's own text once the caret is in a field.** With the whole chord field selected, Ctrl+C put `100, 150, 500, 1200` on the clipboard. With `4:5:6` on the clipboard and the chord field selected, Ctrl+V left the chord field reading `4:5:6` and added no tab. The base note field, the beats field, the search settings, the rename field on a tab, and the project-as-text window are the same kind of field and stand aside the same way.

**Ctrl+V with nothing focused pastes the copied tabs**, as the shortcut list says it does: one press took the strip from one tab to two.

**Nothing about a tab ever reaches the system clipboard.** The copied tabs are held on the page itself, beside the tabs and the settings, and are carried through a save. The only thing in the app that writes to the system clipboard is **Copy project as text** in the Project Menu, which writes the whole project. So the tab's clipboard representation the second bullet names does not exist today, and the second bullet needs an answer from the author before it can be planned.

One anomaly, reported and not built on: in an early run a single Ctrl+V with the caret in the chord field appeared to leave the strip eight tabs longer. It did not reproduce — on a fresh page, one press with the caret in the field pasted nothing and put the clipboard text in the field, and one press with nothing focused added exactly one tab, twice over.

## The reading that was agreed

Ctrl+C and Ctrl+V mean what they mean in any other page, everywhere on this page but one: they copy and paste tabs only while a tab in the strip holds the keyboard focus. A tab takes the focus when it is pressed, which is what a reader does before copying tabs anyway, so the shortcut is there when it is wanted and out of the way the rest of the time. Copying tabs leaves the system clipboard exactly as it was, so nothing about a tab can ever turn up in a text field.

### Worked examples

1. Chord display text `34:35:43:64` selected in the results table, nothing pressed since, Ctrl+C: the clipboard holds `34:35:43:64`. The copied-tabs count is unchanged. Ctrl+V in the chord field then puts `34:35:43:64` there. Today the clipboard is left untouched and a tab is copied instead.
2. Three tabs picked out by pressing one and shift-pressing another, so the tab pressed last holds the focus, nothing selected, Ctrl+C: those three are copied and the strip's paste control reads `Paste 3 tabs after the last picked out`. The clipboard is left as it was. Ctrl+V: three fresh tabs just after the last picked-out tab.
3. Nothing selected and nothing pressed since the page opened, Ctrl+C: nothing happens, because there is nothing to copy — no text and no tab in hand. Today this copies the picked-out tabs. Pressing a tab first brings the shortcut back; the ⧉ control in the strip copies them with no press of a tab at all.
4. Ctrl+A then Ctrl+C: the whole page's text is on the clipboard. Today the selection is thrown away and a tab is copied.
5. Caret in the base note field with `C4` selected, Ctrl+C, then Ctrl+V in the chord field: `C4` lands in the chord field. Unchanged from today.
6. A tab pressed, then Ctrl+C, then Ctrl+V in the chord field: the field takes whatever the clipboard held before the tabs were copied. Copying tabs never writes to the clipboard, so it never overwrites what is there.

### Questions and their answers

1. **What should Ctrl+C do in each of the four cases — caret in a field, text selected outside a field, nothing selected, tabs picked out?** Answered, narrower than any option offered: *"Only when a tab in the tab strip is focused."* Ctrl+C copies the picked-out tabs only while a tab itself holds the keyboard focus. Not merely when the press lands somewhere in the strip, and not when nothing at all is focused. Everywhere else, including with nothing focused, Ctrl+C is the browser's.
2. **What should Ctrl+V do outside a field?** The author did not speak to Ctrl+V. Read symmetrically with their Ctrl+C answer: pasting tabs also belongs to a focused tab, and Ctrl+V means the browser's everywhere else. This is an inference from the answer to question 1, not something the author said.
3. **The second bullet — what pasted, given that nothing about a tab reaches the clipboard?** Answered: write it as a guarantee. Copying tabs must leave the system clipboard untouched, whatever shape the fix takes. It becomes a criterion and nothing else changes. The finding stands: nothing about a tab reaches the clipboard today, so this is a promise for the future rather than a fault to fix.
4. **Should copied tabs travel between windows of the app?** Answered: no. They stay on the page, nothing new is built, and a copy does not outlive the window.

### Decided without asking

- **A focused tab wins over a text selection.** Press a tab, select some text with the keyboard, press Ctrl+C: the tabs are copied and the text is not. The author's rule is stated as a condition on the focused tab, and adding a selection exception would make the shortcut fail in the one place they asked for it. It is also nearly unreachable: pressing a tab clears any selection, as confirmed in the running app, so the two only coexist if the reader selects text after reaching a tab with the keyboard. The tab's own name is selectable text inside the focused tab, and it too loses to the tabs.
- **Only the tab itself counts, not the controls beside it.** With the strip's ⧉, ⎘, ‹ or › control focused, or the colour swatch inside a tab, Ctrl+C and Ctrl+V are the browser's. This is the strict reading of the answer. The cost: pressing ⧉ with the mouse leaves the focus on ⧉, so Ctrl+V straight afterwards pastes nothing — press the tab you want the copies to follow first, which is the same press that says where they go.
- **A selection collapsed to a bare caret is no selection**, so it makes no difference to any of this.
- **The rename field on a tab is a field, not a tab.** Ctrl+C and Ctrl+V there mean the name being typed.

## The plan

Base: `d45295b` (master's head; `fuzzy-ratio-syntax` merged there and touches nothing this changes).

### What the app does once this lands

Every shortcut behaves as it does today except copying and pasting tabs, which act only while a tab in the strip holds the keyboard focus. Everywhere else — a field, the results table, the plot, the Help window, the chord history, or nothing focused at all — Ctrl+C and Ctrl+V are the browser's, so anything selected on the page can be copied out of it and any field can be pasted into. Copying tabs writes nothing to the system clipboard. The ⧉ and ⎘ controls in the strip go on working from any press, and each names its shortcut and how to reach it.

### Which files change

- **`src/lib/hotkeys.ts`** — the `standsAsideForFields` flag on copying and pasting is replaced by one that says the shortcut acts only while a tab in the strip holds the focus, and `whileTyping` is replaced by a test of whether the press landed on a tab. A field is not a tab, so the field case that works today keeps working through the same one rule rather than a second one. The two descriptions gain the condition: `Copy the picked-out tabs, after pressing a tab` and `Paste the copied tabs, after pressing a tab`. Nothing else in the list changes, and no other shortcut gains the flag — stepping tabs, moving them, undo, redo, the sound and the new tab all go on working wherever the reader is.
- **`src/lib/useHotkeys.ts`** — no change to the code; its docstring says today that "a shortcut works wherever the reader is typing", which is no longer true of two of them, so it is reworded. The press is already left to the browser whenever no action comes back, which is what makes the fix work.
- **`src/components/TabStrip.tsx`** — the copy and paste controls name their shortcut and how to reach it: `Copy 3 tabs (⌘C after pressing a tab)` and `Paste 3 tabs after the last picked out (⌘V after pressing a tab)`, both as the label read aloud and as the tooltip, with the symbols the reader's own keyboard carries. The counts are as they are today.
- **`src/lib/hotkeys.test.ts`** — the two tests standing for the old rule are rewritten (see below).
- **`src/lib/useHotkeys.test.tsx`** — new, so that the fault itself is pinned: a press the list answers to is taken from the browser, and one it does not is left to it.
- **`src/components/TabStrip.test.tsx`** — new, for the two tooltips.

No store field changes, no action changes, no saved-format step, and so no `FORMAT.md` change and no migration: the copied tabs stay where they are, beside the settings, untouched by undo. No new code location, so `ARCHITECTURE.md` is unchanged.

### Criteria in `ACCEPTANCE.md`

One criterion is rewritten. Under **Reaching the shortcuts**, this line:

> - Copying and pasting tabs stand aside for a field the reader is typing in, where those keys mean their own text. Every other shortcut works there. **[test]** **[browser]**

becomes these four:

> - Copying and pasting tabs act only while a tab in the strip holds the keyboard focus, which a tab takes when it is pressed. Every other shortcut works wherever the reader is. **[test]** **[browser]**
> - Ctrl+C and Ctrl+V are left to the browser everywhere else — in a field, over anything selected on the page, and with nothing focused at all — so whatever is selected can be copied out of the page and any field can be pasted into. **[test]** **[browser]**
> - A tab holding the focus wins over anything selected on the page, so the shortcut never fails where it is asked for. **[test]**
> - Copying tabs leaves the system clipboard exactly as it was, so nothing about a tab can turn up in a field pasted into afterwards. **[browser]**

Beside them, in the same section, the criterion reading "Shortcuts work while a field has focus, since each one acts on the chord in front of the reader rather than on the field's text" keeps its wording: it is about every other shortcut, and every other shortcut still does this.

Under the tab-strip criteria, "The picked-out tabs are copied, and pasted as fresh tabs just after the last picked-out tab", "A pasted tab holds everything the tab it was copied from held, under an id of its own", and "Pasting picks out the copies and puts the first of them in front" are all untouched — what copying and pasting do is unchanged, only when the keys mean it. One is added there, for the controls:

> - The copy and paste controls in the strip name their shortcut and how it is reached, and work from any press. **[test]** **[browser]**

### Tests

- `src/lib/hotkeys.test.ts`, replacing the two tests that stand for the old rule: copying and pasting come back for a press landing on a tab in the strip; they come back as nothing for a press landing in a field, on a plain part of the page, or on a control in the strip. The test that undo still reaches the page from inside a field stays as it is. The press stubs there carry a tag name and whether they are content-editable; they gain whatever the tab test needs, in the same shape.
- `src/lib/useHotkeys.test.tsx`, new — a browser-like page, since it turns on a real keydown: a press the list answers to is taken from the browser and reaches its handler; a Ctrl+C landing anywhere but a tab is left to the browser untouched and reaches no handler. This is the fault itself, and it is what a later shortcut must not undo.
- `src/components/TabStrip.test.tsx`, new — the copy and paste controls name their count, their shortcut, and how it is reached; the paste control is out of reach while nothing is copied. Built on the store harness the Sound Bar's own test uses.

### Confirmed in the running app

Driven the way the fault was found: the system clipboard is set to a marker text before each press and read back after it, since only the clipboard says whether the browser's copy happened.

1. Select the chord display text of a results row with nothing pressed since; press Ctrl+C; read the clipboard. It holds that chord's text, and the strip's paste control still says `Paste 0 tabs`.
2. Press a tab, then Ctrl+C, then read the clipboard: it still holds the marker, and the paste control now names the tabs picked out. Press Ctrl+V twice: two tabs are added, one for each press, which also shows the focus surviving a paste.
3. Press ⧉ with the mouse, then Ctrl+V: nothing is pasted. Press a tab, then Ctrl+V: the copies land just after the last picked-out tab.
4. With the caret in the chord field and text on the clipboard, Ctrl+V puts that text in the field and adds no tab; Ctrl+C with the field selected puts the field's text on the clipboard.
5. Ctrl+A then Ctrl+C: the clipboard holds the page's text.
6. Open the Help window and read the two lines, which must name the condition.

### Where this meets the other live requests

- **`formatting-and-layout-tidy-up`** left copying and pasting out of its tooltip pass, in case this request took the keys off the tab controls. It did not: the keys stay and gain a condition. **This request owns the copy and paste tooltips in the strip**, in the wording above; that request should leave them alone.
- **`chord-display-decimal-places`** decides the text in the results table that this makes copyable. No key handling, no overlap in code.
- **`empty-input-is-a-rest`**, building now, changes a tab's name and the messages. It touches neither the shortcut list nor the strip's controls.
- Nothing else on the board goes near the shortcut list.
