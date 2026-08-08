# Creating a new tab should automatically duplicate everything about the currently selected tab, if one exists

Area: Chords that fit view

## The reading, after round one

Opening a tab opens a twin of the tab you are on rather than a blank tab. Both pluses in the tab strip and the ⌘/Ctrl+Enter shortcut do it, and each duplicates the tab in front wherever the new tab lands.

A twin carries the chord in the field, the base note it is written against, the integer limit, the tolerance, the divisions, the beats it is held for, the per-note volumes, the pinned chords, the chord the tab sounded last, and the tab's colour. It does not carry a hand-given name, and it does not carry the chord history: it starts with an empty record, which fills from the chord you next settle on.

"If one exists" is vacuous — the last tab cannot be closed, so the page always has a tab to duplicate.

Copy and paste stay as they are, for several tabs at once and for pasting somewhere other than beside the tab you are on.

## Worked examples

**1. The plain case.** A tab called `A4-E5` — named by its chord, not by hand — holds `0, 386, 702` against base note `A4`, integer limit 96, tolerance 25, 19 divisions, held for `3/2` beats, note volumes moved to `[0.8, 0.5, 0.3]`, `4:5:6@…Hz` pinned in the second plot colour, `4:5:6@…Hz` as the chord it sounded last, a chord history of `0 386 702@A4` and `4:5:6@A4`, and the third tab colour.

Today the plus beside the strip opens a tab just after it with an empty chord field, integer limit 96, tolerance 25, 19 divisions, base note `A4`, `3/2` beats, no pins, no record, nothing sounded last, every note back at halfway, and the next colour along.

Once this lands, that tab holds `0, 386, 702` against `A4`, the same limit, tolerance, divisions and beats, the same three note volumes, `4:5:6@…Hz` pinned in the same plot colour, `4:5:6@…Hz` as the chord it sounds on arrival, and the third tab colour — the same colour as the tab it came from. It is named `A4-E5`, because its chord names it. Its record is empty. Its chord field holds `0, 386, 702` with the whole chord selected, so typing replaces it.

**2. A tab named by hand.** A tab renamed `verse` is duplicated. The twin is not called `verse`; it falls back to being named after its chord, so the strip reads `verse` and `A4-E5` side by side, in the same colour.

**3. The twin sounds on arrival.** **Play the chord on moving tab** is on and the tab sounded `4:5:6@…Hz` last. Press the plus: the twin opens and sounds `4:5:6@…Hz` straight away. Today it sounds nothing, the twin's field being empty.

**4. The sounding slot pointing at the field.** The tab last sounded its own typed chord, so its sounding slot points at the chord field rather than holding written text. The twin carries that pointer as it stands. Arriving at the twin plays whatever the twin's own field holds — the same chord at first, and the chord you edit it to afterwards. The pointer is a twin's to follow into its own field, exactly as it is the source tab's to follow into that tab's field.

**5. The plus behind the last tab.** Three tabs, you are on the first, you press the plus behind the last one. The new tab takes its place at the end of the strip, as today, and is a twin of the first tab — the tab you are on — not of the last.

**6. Taking it back.** Opening a tab is one change of its own, so one Ctrl+Z takes the twin away whole, pins and all, and puts you back on the tab you came from.

**7. The twin is a copy, not a link.** Edit the twin's chord, unpin one of its pins, or recolour it: the tab it came from is untouched.

## Questions and answers

**Round one.**

*What carries over — everything a pasted copy carries, everything but the tab's own identity, or everything but the tab's own record?* Everything except the chord history. The colour does carry over. So: chord, base note, integer limit, tolerance, divisions, beats, per-note volumes, pins, chord sounded last, and the same strip colour. The record starts empty and fills from the chord you next settle on.

*The twin's strip colour — the same as the tab it came from, or the next colour along?* The same, settled by the answer above.

*A tab you renamed by hand — does the name come across?* No. The twin falls back to the default naming, so it is named after its chord like any unnamed tab. A twin is the same colour as its source but not the same name.

*Does the twin sound on arrival?* Yes. It carries the chord the tab sounded last, so with **Play the chord on moving tab** on, opening the tab sounds that chord straight away.

*Where does the cursor go?* Into the chord field with the whole chord selected, so typing replaces it.

*Which controls duplicate?* Both pluses and the ⌘/Ctrl+Enter shortcut, all three duplicating the tab in front, with their tooltips rewritten. Many-tab work stays with copy and paste.

*What does a twin carry when the sounding slot points at the chord field rather than holding a written chord?* The pointer itself, carried across as it stands. The twin follows it into its own field.

## The plan

Made against `master` at **d6d4f57**.

### What the app does once this lands

Opening a tab opens a twin of the tab you are on. The twin holds the same chord against the same base note, searches the same way, is held for the same beats, stands its notes at the same volumes, carries the same pinned chords on the same plot colours, sounds the same chord on arrival, and takes the same colour in the strip. It carries no name of its own even where the tab it came from was named by hand, so it is named after its chord until you name it. Its record of chords entered starts empty and fills from the chord you next settle on in it.

The twin lands where a new tab lands today: just after the tab you are on from the plus beside the strip, at the end of the strip from the plus behind the last tab, and just after the tab you are on from the shortcut. It comes to the front and is the only tab picked out. Its chord field takes the cursor with the whole chord selected, so typing replaces the chord and the arrow keys put you inside it.

With **Play the chord on moving tab** on, opening a tab sounds the chord the tab it came from sounded last, straight away. Where that tab's sounding slot points at its chord field, the twin's points at the twin's own field, so arriving plays whatever the twin now holds.

Editing a twin leaves the tab it came from alone, and the other way about. Taking the change back removes the twin whole.

One tab opened from another shares its colour, so a run of tabs opened one from the next reads in one colour until the colour swatches say otherwise. This is what carrying the colour over means once it is carried repeatedly: colours no longer advance by themselves.

### Which files change

**`src/store/rememberedState.ts`** — `ChordTab` is unchanged. `AppState` gains `openedTabId: TabId | null` — the tab just opened, whose chord field takes the cursor with its chord selected. It belongs to the visit rather than to the work, as which tabs are picked out does. A new action `{ type: 'takeOpenedFocus' }` clears it once the field has taken the cursor.

**`src/store/reducer.ts`** — `addTab` builds the twin from the tab in front: every field of that tab, under a fresh id, with `name: null` and `enteredChords: []`. Everything else — `chordText`, `integerLimit`, `toleranceCents`, `divisions`, `referenceText`, `beats`, `noteVolumes`, `pinnedChords`, `lastPlayed`, `colorSlot` — comes across as it stands. The twin is put at the same place it is put today, comes to the front, is the only tab picked out, and `openedTabId` is set to its id. `settingsOf` and `freshColorSlot` go, having no caller left: the first tab of a first visit takes colour 0 and `DEFAULT_SETTINGS`. `takeOpenedFocus` clears `openedTabId`, in the shape `takeDraftFocus` already has.

**`src/store/history.ts`** — `openedTabId` joins `settledByARestore`, beside `focusDraftField`: taking a change back or putting it forward leaves it null, since the cursor is asked for by opening a tab rather than carried through a restore.

**`src/store/projectFile.ts`** — `openedTabId` reads back as null with the other fields belonging to the visit. No new field is written, so **no format version step**.

**`src/components/ChordInput.tsx`** — the effect that puts the cursor in an empty chord field is replaced by one that watches `openedTabId`: when it names the tab in front, the field takes the cursor, its whole text is selected, and `takeOpenedFocus` is dispatched. Arriving at a tab that merely happens to hold an empty field no longer takes the cursor — opening a tab is the only thing that asks for it, which is what the criterion has always said.

**`src/components/TabStrip.tsx`** — the two pluses keep their places and their `+`, and say what they now do: the one behind the last tab is `Add a copy of this tab at the end`, the one beside the strip `Add a copy of this tab just after it`, in both the label and the title.

**`src/lib/hotkeys.ts`** — the `newTab` shortcut's description becomes `New tab from this one`, which is what the shortcut list at the foot of the page shows.

**`src/store/statesUnderTest.ts`** — `workedOn()` opens its second tab with `addTab` and then types into it, so it still ends in the same state; its second tab now arrives carrying the first tab's pins and colour before being typed into. The fixture is left as it is and its comment is rewritten to say what the second tab holds.

### Which criteria change in `ACCEPTANCE.md`

Rewritten, in the tabs section:

- "A new tab is a twin of the tab in front: the same chord and base note, the same integer limit, tolerance and divisions, the same beats, the same note volumes, the same pinned chords on the same colours, the same chord sounded on arrival, and the same colour in the strip. It comes to the front and is the only tab picked out. **[test]** **[browser]**"
- "A twin carries no name of its own, so a twin of a tab named by hand is named after its chord. **[test]**"
- "A twin starts with an empty record of chords entered, which fills from the chord next settled on in it. **[test]**"
- "A tab opened from another carries that tab's colour, so a run of tabs opened one from the next share one colour until the colour swatches say otherwise. **[test]** **[browser]**"

Replaced: "A new tab carries over the beats of the tab it was opened beside" and "A new tab opens on an empty chord field and comes to the front, carrying over how to search — integer limit, tolerance, reference pitch, sort order — with an empty record of its own" both go, said now by the twin criteria above. "Each tab carries its own colour, held for as long as the tab exists. Colours repeat once there are more tabs than colours" is replaced by the colour criterion above.

Added, in the tabs section:

- "Editing a twin — its chord, its pins, its name, its colour — leaves the tab it came from untouched, and the other way about. **[test]**"

Rewritten, under hearing a chord:

- "Opening a tab puts the cursor in its chord field with the whole chord selected, so typing replaces it. **[browser]**"

Added, under hearing a chord:

- "With the page set to play the chord on moving tab, opening a tab sounds the chord the tab it came from sounded last, straight away. **[test]** **[browser]**"

Kept as they stand: the criteria for where each plus puts the new tab, for the strip scrolling it into sight, for pasted tabs holding everything they were copied from, for each tab keeping its own chord and settings, and for closing a tab and taking it back bringing it whole.

### Which tests are written, and where

- `src/store/reducer.test.ts` — the test "opens a new tab on an empty field, keeping how to search" becomes "opens a new tab as a twin of the tab in front": every carried field matches, the id is fresh, the name is null even when the tab it came from was named by hand, and the record is empty. The test "gives each tab its own colour" becomes one asserting that tabs opened one from the next share the first tab's colour, and that the colour swatches still set one by hand. A further test: editing the twin's chord and unpinning one of its pins leaves the source tab as it was. The two tests for where each plus puts the tab are unchanged.
- `src/store/history.test.ts` — one Ctrl+Z takes a twin away whole, pins and record included, and puts the tab it came from in front; a restore leaves nothing asking for the cursor.
- `src/hooks/useArrivalSound.test.tsx` — the tests built on `addTab` are reworked for a twin: opening a tab while the page plays on moving tab sounds the chord the source sounded last, at once; where the source's slot points at its field, the twin plays its own field's chord, and plays the edited chord after the twin's field is edited.
- `src/components/ChordInput.test.tsx` (new) — opening a tab puts the cursor in the chord field with the whole text selected; arriving at an existing tab does not take the cursor.
- `src/store/projectFile.test.ts` — a project read back asks for no cursor.

### Which criteria need the running app

Start it with `pnpm dev`. Set up a tab as in worked example 1 — a chord, a moved base note, a narrowed limit, two notes' volumes moved, a pin, and a colour from the swatches — then press each plus and the shortcut in turn and read the twin against it: the same chord drawn, the same pin on the same colour, the same colour in the strip, its own name, an empty record behind the control beside the chord field, and the chord selected in the field so that one keystroke replaces it. Turn on **Play the chord on moving tab**, sound a ratio chord in the source tab, and press the plus — the twin sounds that chord as it opens. Press the plus five times over and read the strip: one colour throughout. Press Ctrl+Z and watch the twin go. Confirm the strip still scrolls the new tab into sight from both pluses.

### Which other documents move

- **`README.md`** — "A new tab opens on an empty field, carrying over only how to search — the integer limit, tolerance, reference pitch, and beats you were using" is rewritten to say a new tab is a twin of the tab you are on, listing what it carries and saying it takes no name and starts its own record. The sentence about the two pluses keeps its two placements. The sentence "A copy holds everything the tab it came from held" gains that copy and paste are for several tabs at once, one tab being what the pluses do.
- **`FORMAT.md`** — the sentence saying which tabs are picked out and which were copied belong to the visit rather than to the work gains the tab just opened. No version step: nothing new is written.
- **`ARCHITECTURE.md`** — unchanged. No code lands anywhere new.

### Where this meets the other live requests

- **`pinned-chords-stay`** (READY) — a pin is written out in full with its own pitch, so copying the pin list across needs no knowledge of what a pin holds. The sounding slot it defines is what a twin carries, pointer and all; the pointer value is a tab's own, so the twin follows it into its own field. If that request lands first, nothing here changes; if this lands first, the twin copies the pin list whatever shape a pin has.
- **`recently-selected-chords-to-top`** (READY) — a twin carries no chord history, so nothing in that request's logic is touched.
- **`new-project-button`** (READY, building next) — shares `src/store/reducer.ts`, in neighbouring functions: that request changes the chord a fresh project opens on, this one changes what a fresh tab starts from and removes `settingsOf` and `freshColorSlot`. Whichever builds second rebases.
- **`update-playback-on-commit`** (planning) — writes the sounding slot a twin carries. No overlap in files unless it changes how the slot is stored.
