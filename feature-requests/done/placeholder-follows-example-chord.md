# Chord field placeholder should show the example chord

Area: Main input panel

- The grey placeholder text in the chord field still reads `100, 150, 500, 1200`, while the app now opens on the supermajor seventh `0, 435, 702, 1137`.
- The placeholder should show the example chord, so what you see before typing matches what the app opens on.
- If the example chord changes again, the placeholder should follow it rather than being written out a second time.

## The reading that was agreed

The chord field's grey placeholder offers three ways of writing a chord, one per syntax: cents, note names, ratios. Only the cents one is stale. It becomes the example chord a first visit opens on, and it is read from the one place that chord is written, so changing the example chord changes the placeholder with it and nobody has to remember to change two things. The note-name and ratio parts stay as they are — they are there to show the other two syntaxes, not to repeat the example chord in another form.

No question was put to the user: the request names the old text, the new text, and the reason, and the app already holds the example chord in exactly one named place.

## Worked examples

**A first visit.** One tab, chord field holding `0, 435, 702, 1137`, so no placeholder is showing. Same as today.

**Clearing the field.** Select all in the chord field and delete. The field is empty and the grey text now reads `0, 435, 702, 1137 · C4, E4, G4 · 4:5:6`. Today it reads `100, 150, 500, 1200 · C4, E4, G4 · 4:5:6`. Typing over it behaves exactly as before — the placeholder is grey text only, never a value, and never committed.

**A new tab.** A tab added from the tab strip opens with an empty chord field and the cursor in it, so the grey text is the first thing seen: `0, 435, 702, 1137 · C4, E4, G4 · 4:5:6` — the same chord the app opened on, now offered as the thing to type.

**The example chord changes again.** Say a later request makes the example chord `0, 386, 702`. Nothing in the input panel is touched, and the empty chord field then reads `0, 386, 702 · C4, E4, G4 · 4:5:6`.

## Edges, and how each is settled

- **The other two parts of the placeholder.** They stay written out where they are. They are syntax examples, not the example chord.
- **The separator and the order.** Unchanged: three parts, `·` between them, cents first.
- **The reference-pitch and beats placeholders.** Untouched.
- **Where the example chord lives.** It stays in the store, beside the page a first visit opens on, and becomes readable from outside rather than moving. Components may read the store, so nothing about the layering changes.
- **The example chord as a value versus as text.** The placeholder shows the chord exactly as it is written into the field — the same string, commas and spaces included — not a re-rendering of it. That is what makes "what you see before typing matches what the app opens on" true to the letter.

## The plan

Base commit: `ea72630` (master's head).

### What the app does once this lands

The empty chord field's grey text opens with the chord the app itself opens on. There is one place the example chord is written, and both the first tab of a first visit and the placeholder read it from there.

### Files that change

- **`src/store/reducer.ts`** — `EXAMPLE_CHORD` becomes exported. Its comment already says what it is for; it gains the second thing that reads it, so the comment says the chord is both the one a first visit opens on and the one the empty field offers.
- **`src/components/ChordInput.tsx`** — the chord field's `placeholder` becomes built from `EXAMPLE_CHORD`: the example chord, then ` · C4, E4, G4 · 4:5:6`. Nothing else in the file moves.

### Acceptance criteria

One criterion is added, in the section holding the input panel's criteria, beside the existing "The first tab of a first visit opens on an example chord, so the field shows what it takes." (ACCEPTANCE.md line 94):

> - An empty chord field shows the example chord as its grey text, followed by a note-name and a ratio way of writing a chord, so the field offers what the app itself opened on. **[test]** **[browser]**

No existing criterion is rewritten: none of them state the placeholder's text today.

### Tests

- **`src/components/ChordInput.test.tsx`** — new file, beside the component as `CONTRIBUTING.md` asks. It renders the chord input over a page whose chord field has been emptied, through `StoreContext` the way `ProjectMenu.test.tsx` does, and asserts the field's placeholder starts with the chord the first tab of a first visit holds — read from `initialState()`, not written out again — and that the rest of it still offers a note-name and a ratio chord. Reading the chord from `initialState()` is what makes the test fail if a later change to the example chord leaves the placeholder behind.

### Confirming in the running app

`pnpm dev`, clear the field on the first tab, and read the grey text: `0, 435, 702, 1137 · C4, E4, G4 · 4:5:6`. Then add a tab and read the same grey text in the empty field it opens with. That is the **[browser]** half of the new criterion.

### Other documents

None. `README.md` already names the example chord and does not quote the placeholder; `FORMAT.md` is untouched, since nothing a tab holds changes; `ARCHITECTURE.md` is untouched, since no code lands anywhere new.

### Where this meets the other live requests

- **`chord-offset-slider`** (a `Bend (c)` control) and **`chord-master-volume-slider`** both add controls to the same input panel card, and `chord-offset-slider` names `src/components/ChordInput.tsx` among the files it touches. This change is two lines in that file, at the chord field's own props — expect a rebase, not a real overlap.
- **`recently-selected-chords-to-top`**, building now, works on the chord history menu that sits inside the chord field's row, and on the store reducer. This change touches neither the menu nor any reducer behaviour — only a `const` in `reducer.ts` gaining `export`. Rebase, no conflict of meaning.
- **`empty-input-is-a-rest`**, still being planned, decides what an empty chord field means. It shares the state this change is visible in — the field with nothing in it — so if a rest gets its own grey text or its own reading of the empty field, the two should be read together. Nothing here forecloses that: the placeholder stays grey text with no meaning of its own.
