# Recently selected chords should be moved to the top of the chord history.

Area: Main input panel

## What this asks for

Each tab keeps a chord history — the chords entered in that tab — and the control beside the chord field opens it, newest first. Today the order is fixed by when each chord was first entered, so going back to a chord used ten chords ago leaves it sitting ten places down, and the next time it is wanted it has to be hunted for again. A chord settled on in the chord field is now the newest chord in the history, whether it was typed there or picked out of the history itself: the entry already in the history moves to the top rather than a second copy being added. The chord history therefore holds each chord-and-pitch once, and opens on the chords most recently worked with.

The user's name for this is the **chord history**. That is the term used here, in the criteria, and on the control itself.

## Worked examples

A tab whose chord history holds, oldest first, `0 400 700@C4`, `4:5:6@C4`, `0 300 700@C4`. The control lists them newest first: `0 300 700`, `4:5:6`, `0 400 700`.

1. **Picking `4:5:6` out of the history.** The fields show `4:5:6` against `C4`. The history now reads `4:5:6`, `0 300 700`, `0 400 700` — `4:5:6` at the top and marked as the one the fields show, with no second copy further down. Its old place is gone; the history is still three entries long.
2. **Picking the entry already at the top.** The fields already hold it and it is already newest, so nothing changes: the page is the same page, and Ctrl+Z has nothing extra to take back.
3. **Typing a chord that is already in the history.** With the list above, typing `4:5:6` by hand and pressing Enter gives exactly what picking it gives: `4:5:6`, `0 300 700`, `0 400 700`. Before this change it gave `4:5:6`, `0 300 700`, `4:5:6`, `0 400 700` — the same chord twice.
4. **The same chord against another pitch.** A history holding `4:5:6@C4` and `4:5:6@G4` holds two entries. Settling on `4:5:6@C4` moves that one and leaves `4:5:6@G4` where it was: the pitch is part of what an entry is.
5. **A full history.** Forty entries, and the reader goes back to the tenth-oldest. Moving adds nothing, so the history is still forty entries and the oldest chord is still there. Before this change the same act pushed the oldest chord off the end.
6. **Ctrl+Z after picking.** Picking a chord out of the history is one change, as it is today. One press of Ctrl+Z puts back the fields and the order the history had; one press of Ctrl+Shift+Z brings both forward again.

## Questions and the answers they got

**1. Does typing a chord that is already in the chord history also move it to the top, or does only picking from the control move it?** — Both. Any chord settled on, however it got there, moves its existing entry to the top rather than adding a second copy, so the chord history holds each chord-and-pitch once. The criterion saying a chord returned to after another is recorded again is rewritten.

**2. When an entry moves, does its old position empty out, or is the entry copied?** — It moves. One entry, now at the top.

**3. Should the list show any sign that an entry moved?** — No. The control closes on picking, and the new order is simply what shows next time it opens.

**4. Does going back to a chord only by playing it — a results row's play control, or arriving at a tab — count as selecting it?** — No. Only a chord landing in the chord field counts.

**5. Naming.** — The user calls it the chord history. That term is used in the documents and on the control.

**6. What makes two chord history entries the same?** — The same equality the app is gaining for chords generally: two chords are the same when their full written representation is the same. The chord history uses that rather than a test of its own. See "The shared equality" below.

## The shared equality

An entry is the chord as written, in the one written form a chord is kept in, together with the pitch it was written against. Two entries are the same when both match. That is already equality on the full written representation: `canonicalChordText` in `src/lib` is the one place that says what a chord's written form is, and the chord history already stores what it returns.

What does **not** exist yet is one named test, shared with the pinned chords, for "these two written chords are the same". `pinned-chords-stay` is being planned against the same idea — pinned chords stored as their written representation and keyed by it — and needs such a test far more than the chord history does, since the chord history can lean on plain string comparison of the written form it already keeps. **I expect `pinned-chords-stay` to build it**, in `src/lib/canonicalChord.ts` beside `canonicalChordText`. Whichever of the two builds second makes the chord history call it in place of its own comparison, so there is one answer to "same chord" on the page. If `pinned-chords-stay` builds first, this change uses the function it landed; if this builds first, it keeps its comparison in one named place in the reducer so that swapping it is a one-line change.

The pitch side of an entry is the reference-pitch text as typed, trimmed. `base-note-accepts-any-note-expression` widens what that field accepts; it does not change what makes two entries the same, since the written form is still what is compared.

---

# Plan

Made against `master` at `0f161b9` (the board's base for this run is `b480ea0`; `0f161b9` is one commit on from it, touching only a test).

## What the app does once this lands

Each tab keeps a chord history. A chord joins it as it is entered, with the pitch it was written against, and only when it reads as a chord. The chord now in the field is the newest entry: settling on a chord already in the history moves that entry to the top instead of adding a second, whether the reader typed it again or picked it out of the history. So the history holds each chord-and-pitch once, the chords most recently worked with sit at the top, and going back to an old chord costs the history nothing — a history at its limit of forty loses no chord when a chord already in it is returned to.

The control beside the chord field is the chord history, opening newest first and marking the entry the fields are showing. Picking one puts it and its pitch in the fields and lifts it to the top. Ctrl+Z takes the whole of that back — fields and order — as one change.

## Files that change, and the change in each

- **`src/store/reducer.ts`** — the one behaviour change. `withChordEntered` today compares the new entry with the last one only, and appends otherwise. It instead drops any entry equal to the new one from wherever it sits and appends the new one, returning the tab untouched when the equal entry was already last. `pickEnteredChord` today sets the fields and returns; it goes on to lift the picked entry the same way, so picking and typing come to the same thing. Its early return for a tab that already holds exactly those fields stays, so a page asked for what it already shows is still the same page. The comparison of two entries lives in one named place, ready to be swapped for the shared written-chord equality.
- **`src/components/EnteredChordsMenu.tsx`** — the control's label and tooltips read "Chord history", "This tab's chord history", and "This tab's chord history is empty". The doc comment loses the clause about the most recent of several equal entries being marked, there being no equal entries. No other change: it already draws the store's order newest first.
- **`ACCEPTANCE.md`** — the criteria below.
- **`README.md`** — the section "Every chord you enter is kept, and you can go back to it" is rewritten to name the chord history and state the move-to-top.
- **`FORMAT.md`** — the description of `history.entries` gains what it now holds. **No version step**: the shape is unchanged, only the order of a list the format already holds, and a project written before this lands opens exactly as written.
- **Tests** — as listed below.

No `ARCHITECTURE.md` change: no code lands anywhere new.

## Code identifiers keep their present names

The store field `enteredChords`, the action `pickEnteredChord`, and the component `EnteredChordsMenu` are left alone. The rename is worth nothing to the reader, `src/store/history.ts` already means the undo history so "history" in the store would read two ways, and the diff would collide with two other live requests inside `reducer.ts`. Everything the reader sees — the control, `README.md`, `ACCEPTANCE.md` — says chord history.

## Reading a project written before this lands

Such a project may hold the same chord twice. It is read back exactly as written; no migration prunes it. The duplicate goes as soon as that chord is settled on again, which is the first time the reader would notice it.

## ACCEPTANCE.md

The section "Each tab keeps a record of the chords entered in it" becomes **"Each tab keeps a chord history"**, and reads:

- A chord joins its tab's chord history as it is entered, so the partial entries typed on the way to it are not kept. **[browser]**
- A chord joins the chord history with the pitch it was written against, since the same chord means other notes against another pitch. **[test]** **[browser]**
- The same chord written against another pitch is an entry of its own. **[test]** **[browser]**
- Picking a chord out of the chord history puts its pitch back in the reference field along with it. **[test]** **[browser]**
- Each entry states the pitch it was written against, as `@C4`. **[browser]**
- A chord joins the chord history in one written form whatever way it was typed: terms parted by single spaces, the commas a reader types being theirs alone. What the field holds while they work is left as they wrote it. **[test]** **[browser]**
- The written form reads as the same chord it was typed as. **[test]**
- Chords kept before the pitch was written beside them are taken to have been written against the pitch their own tab holds. **[test]** **[browser]**
- An entry that cannot be read as cent values never joins the chord history. **[browser]**
- The chord history holds each chord-and-pitch once: settling on a chord already in it moves that entry to the top rather than adding a second. **[test]** **[browser]**
- The chord the fields hold is the newest entry, whether it was typed into the field or picked out of the chord history. **[test]**
- Moving an entry to the top adds no entry, so a chord history holding its forty loses none of them when a chord already in it is returned to. **[test]**
- The oldest entries drop off past forty. **[test]**
- A tab's chord history is its own and is not carried into a new tab. **[test]**
- A control beside the chord field opens the tab's chord history, newest first, marking the entry the fields are showing. **[browser]**
- Picking one puts it and its pitch in the fields and moves it to the top, adding no entry, the chord picked already being in the history. **[test]** **[browser]**
- That control is unavailable while the tab's chord history is empty. **[browser]**

Three of those are rewrites rather than additions. The criterion "The same chord against the same pitch is not recorded twice running, though a chord returned to after another is recorded again" is replaced by "The chord history holds each chord-and-pitch once: settling on a chord already in it moves that entry to the top rather than adding a second." The criterion "A control beside the chord field opens the tab's recorded chords, newest first, marking the one the fields are showing. Where the same chord against the same pitch was entered more than once, the most recent is marked." loses its second sentence, there being no equal entries left to tell apart. The criterion "Picking one puts it in the field, and adds nothing to the record, the chord picked already being in it." gains the move.

Criteria elsewhere that name this list are reworded to say chord history, with no change of meaning:

- "Each tab keeps its own chord, integer limit, tolerance, reference pitch, pinned ratio chords, sort order, chord history, and the chord it sounded last. Editing one tab changes nothing in another. **[test]** **[browser]**"
- "A new tab opens on an empty chord field and comes to the front, carrying over how to search — integer limit, tolerance, reference pitch, sort order — with an empty chord history of its own. **[test]** **[browser]**"
- "A field keeps what is typed only once the reader has finished with it: on Enter, or on leaving the field. Nothing on the way to an entry is searched, drawn, sounded, or kept in the chord history. **[browser]**"
- "Opening a tab, closing one, moving one, renaming one, colouring the picked-out tabs, pasting tabs, pinning and unpinning a chord, keeping a chord or a pitch or a per-tab setting, and picking a chord out of a tab's chord history are each a change of their own. **[test]**"
- "Closing a tab and taking it back brings it whole: its chord, its pins, its colour, its name, and its chord history. **[test]** **[browser]**"
- "Every tab and everything in it comes back on the next visit: the chords as they were typed, how each tab searches, its pinned ratio chords, the chord each sounded last, its chord history, which tab was in front, the output settings, the play-on-arrival setting, and how much sound the circle plot draws. **[test]** **[browser]**"
- "The page is the same height however long a tab's chord history is, since it opens in a menu over the page rather than being added to it. **[browser]**"

And one criterion is added to the Ctrl+Z section:

- "Taking back a chord picked out of the chord history puts back both the fields and the order the history stood in. **[test]**"

## Tests

Following `CONTRIBUTING.md`: the reducer and the format carry their tests beside them in `src/store`.

**`src/store/reducer.test.ts`**, in the block on picking a chord out of the chord history (renamed from "picking a chord out of the record"):

- picking an older entry moves it to the newest end and leaves the history the same length
- picking the newest entry leaves the history exactly as it stood
- the entry picked is the one the fields then match, so the control marks the top
- typing a chord already in the history moves it to the newest end rather than adding a second copy
- the same chord written against another pitch stays where it is when the first is settled on
- a history holding its forty loses none of them when a chord already in it is settled on again
- picking an entry the history does not hold still leaves the page as it stands

**`src/store/history.test.ts`**:

- taking back a chord picked out of the history puts back both the fields and the order
- picking the chord the fields already show still records no change

**`src/store/projectFile.test.ts`**:

- a project holding the same chord twice is read back with both entries, in the order written

## Criteria that need the running app

`pnpm dev`, one tab:

- Enter `0 400 700`, then `4:5:6`, then `0 300 700`. Open the chord history control: three entries, newest first. Pick `4:5:6`. Reopen: `4:5:6` at the top, marked, and appearing once.
- With the same history, type `0 400 700` again into the chord field and press Enter. Reopen: three entries, `0 400 700` at the top, no second copy of it.
- Change the reference pitch to `G4` and enter `4:5:6`. Reopen: four entries, `4:5:6@G4` at the top and `4:5:6@C4` still in place.
- The control's tooltip reads "This tab's chord history", and "This tab's chord history is empty" on a fresh tab, where it is unavailable.
- The page height is unchanged by opening the history on a long one.

## Where this meets the other live requests

- **`pinned-chords-stay`** — the shared written-chord equality above, and the same file, `src/store/reducer.ts`: that request changes what a kept chord does to the pins, this one changes what it does to the chord history, both inside the neighbouring functions. Whichever builds second rebases and makes the chord history call the shared equality.
- **`new-project-button`** — may touch the same store files; no shared behaviour.
- **`base-note-accepts-any-note-expression`** — widens what the reference-pitch field accepts, which is half of an entry. The rule for whether two entries are the same is untouched: the written form is compared either way.
- Every request touching `ACCEPTANCE.md` meets this one there; the sections differ, so the rebase is textual.
