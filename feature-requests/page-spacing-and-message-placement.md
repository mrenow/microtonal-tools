# Page spacing, and messages scoped to what they are about

Area: Global

Split out of the original `Formatting` request, which held six unrelated items. This one holds the spacing work and the message redesign it turned into.

- undo/redo buttons must vert align with the help and settings buttons.
- Regular space between input panel and frequnency comparison
- No gap between tabs and input panel, but there should be a gap between the buttons and the panel.
- Setitng page and help popover need paddin

## Messages, in the user's words

> Messages should be redesigned to be scoped to the place they are referring to. For the chord input, it should replace the "Chord in cents..." etc dialog (which should be at the bottom, as a subtitle, really). Same with chords that fit — any commentary should be the place to put error messages. If none of these work, then toasts can be used instead.

This is the larger part of this request, not a detail of the spacing. The 64px gap above Frequency comparison exists because one shared message line under the input panel reserves 40px and the page's own 24px gap follows it; scoping each message to the place it is about is what removes that line.

---

## The reading that was agreed

Two pieces of work, the second the larger.

**The spacing.** Centre undo and redo against Help and Settings in the header at the size they already are. Let the tabs sit against the top of the chord card with nothing between them, while the strip's step, copy, paste and add controls stand short of the card so the page's regular clear space stands under them. Give the Settings and Help windows the padding the four project windows already have, with their cap set to the window's own height. And bring the chord card → Frequency comparison gap down to the page's regular 24px.

**The messages.** The one shared line under the chord card goes away entirely, and every message it carried moves to the place it is about: what the chord field or the base note field will not read goes on a line above the chord field, where the helper text stands today; what the search did not finish goes into the commentary under **Chords that fit**; and word of the project goes into the header, under the Project Menu that was asked for it. The helper text `Chord in cents, notes, or whole numbers` gives up its line and becomes a subtitle under the fields row.

**No toasts are built.** The user's own fallback — *"if none of these work, then toasts can be used instead"* — is not reached: every message found a place. Nothing was skipped, and no toast machinery exists in the app or is added by this request.

## Every message the app produces, and where it goes

Taken against `main` at `255560e`, after `empty-input-is-a-rest` merged.

**To the line above the chord field** — everything about what the chord sounds. Ten messages from reading the chord field: `A bracket closes before one opens`, `A bracket opens and never closes`, `"X" is not a step, a note, a frequency, or a ratio`, `"X" needs whole numbers above zero`, `"X" divides the octave into nothing`, `"X" holds no notes`, `"X" is not an interval`, `"X" is not a frequency`, `"X" needs a reference pitch that reads`, `"X" lands below any pitch`. And three from reading the base note field, which share that same line: `Give a frequency in Hz or a note like C4`, `"X" is not a frequency in Hz or a note like C4`, `"X" lands outside any usable frequency`. The chord field's message is shown first where both fields have something to say.

`empty-input-is-a-rest` deleted the eleventh, `Type a chord, e.g. 0, 386.3, 702 or 4:5:6 or C4, E4, G4`, and a rest reports nothing, so on a rest this line is empty. That request owns that, and this one does not change it.

**To the Chords-that-fit commentary** — one message, `The search hit its work limit, so some ratio chords were never examined. Lower the integer limit or the tolerance.` The commentary already carries `The plot holds 6; unpin one to add another.` and `no ratio chord fits.`, so this is one place already doing this job, gaining the one message that was stranded.

**To the header, under the Project Menu** — the eight messages the menu produces: `"X" is kept in this browser.`, `This browser would not keep "X".`, `A new project is on the page.`, `"X" could not be read back.`, `"X" is on the page.`, `It is on the page, kept as "X".`, `Saved to chord-ratio-finder-x.json.`, `"X" is not a project this version can read.`

**Already where they belong, untouched.** The table window's `Type a chord to search.`, `This tab is a rest — nothing to search.` and `No ratio chord fits within N cents using integers up to M. Raise either one.` The plot's `Nothing to draw until the pitch reads.`, `This tab is a rest.` and `Nothing to draw until a chord reads or one is pinned.` Every window's own inline note, including `That is not a project this version can read.` in the paste window and `A project called "X" is already kept. Saving replaces it.` in the naming window.

## Worked examples

**1. Something unreadable in the chord field.** Type `bananas`, press Enter.

Today the line above the field reads `Chord in cents, notes, or whole numbers`; a red `"bananas" is not a step, a note, a frequency, or a ratio` sits in the 40px line under the whole card, beside nothing; then 24px, then Frequency comparison — 64px between the two cards.

After: that red message stands on the line above the chord field itself. Under the fields row the card reads `Chord in cents, notes, or whole numbers`. Frequency comparison sits the page's regular 24px under the card. The strip still names the tab `no chord`, the plot still says `Nothing to draw until a chord reads or one is pinned.`, and the table window still says `Type a chord to search.`

**2. A base note that will not read.** Set `0 cents =` to `bananas`.

Today: red `"bananas" is not a frequency in Hz or a note like C4` in the shared line under the card, four hundred pixels from the field it is about.

After: the same red message on the line above the chord field, which is the one line for anything about what the chord sounds at. The `261.63 Hz` reading beside `0 cents =` is absent, as it is today, which is the field's own sign that it is not reading. Plot: `Nothing to draw until the pitch reads.` Table: `Type a chord to search.`

**3. A search that hits its work limit.** `0 200 400 600 800 1000`, integer limit 512, tolerance 10 — measured elsewhere at 201,389 chords with the limit reached.

Today: grey text in the shared line under the chord card, two cards above the search it is about.

After: the commentary under **Chords that fit** reads `12 on 12-EDO, then 40 ratio chords, closest 40 shown. The search hit its work limit, so some ratio chords were never examined. Lower the integer limit or the tolerance.` — under the heading, above the table, beside the integer limit and the tolerance it asks the reader to lower. That is two lines at 1040px, so the results card grows by one line while the message is showing.

**4. Save project as "Study".**

Today: grey `"Study" is kept in this browser.` in the shared line under the chord card, clearing itself after six seconds. Nothing about that line is about the project.

After: `"Study" is kept in this browser.` on its own line in the header, right under the Project Menu, clearing itself after six seconds. `This browser would not keep "Study".` stands in the same place in the critical colour and waits to be replaced, as it does today.

**5. The header, in numbers.** Undo and redo are 26px tall and Help and Settings 33.8px, all four starting at top 32 — because the header's menu row leaves its children at the top instead of centring them. `align-items: center` on that row centres all four, with no change of size to any of them. Verified from the stylesheet: the two undo controls carry a fixed 26px height, the other three take theirs from 5px of padding either side of 0.8rem text.

**6. The tabs and the strip, in numbers.** The strip is 54px tall and every item in it fills that height. At ten tabs on a 1400px window the tabs run x=164.5→1060.4 while the chord card runs 172.5→922.5, so the tabs already overhang the card by 138px, into the circle plot's column. After: the strip is still 54px, the tabs still fill it and sit against the card with nothing between, and `‹ › ⧉ ⎘` and the plus beside the strip stand 30px tall at the top of the strip, leaving 24px of clear space under them.

**7. Where the height goes.** The shared line takes 40px away, the removed gap under the strip another 24px; the subtitle and its gap inside the card put about 34px back and the header's word line about 24px. The page comes out roughly 5px shorter, not 64px — the empty room is moved rather than removed. What is actually won is that every message stands beside its subject, and that the one gap on the page that was not 24px becomes 24px.

## Questions and their answers

**1. Where does the chord field's message sit, and where does the subtitle land?** — **Just under the chord field's row**, keeping its present wording. The message takes the label's line above the field; the subtitle goes between the fields row and the volumes. So it is not literally the card's bottom: proximity to what it explains was chosen over the letter of "at the bottom".

**2. What holds the page's height now the 40px slot is gone?** — **Let the card grow a line when a message needs it.** One line is reserved in each new place, so a message coming and going moves nothing; a message too long for one line takes a second and the card grows by that line while it shows. The promise that the page never changes height is weakened here, deliberately, and the criterion that carried it is rewritten to say exactly what still holds.

**3. Where does the base note error go?** — **It shares the chord field's line.** One place for anything about what the chord sounds at, one line to reserve rather than two, and it is where the reader is looking when the chord looks wrong.

**4. Do the eight project messages become toasts, or get a place?** — **A line in the header, beside the project title**, next to the menu that caused every one of them. Not toasts. Two costs taken knowingly: it is a reserved line in the header, which is another version of the thing this request removes; and it sits at the top of the page while the reader may be at the bottom.

**5. What are the toasts' manners?** — Falls away with the answer to 4.

**6. Does the dashed plus behind the last tab shrink with the other buttons?** — **No.** It stays tab height and flush with the card, because it reads as a tab and the strip stays one continuous row. "The buttons become 30px" means `‹ › ⧉ ⎘` and the plus beside the strip.

**7. Is this the moment to give the silent failures a message?** — **No.** This request moves messages; it does not add them. The four found are recorded below so they are not lost.

### The four silent failures, recorded rather than fixed

Worth their own request one day; nothing here touches them.

- A number typed outside its range in the integer limit, the divisions, the tolerance, the decimals, the beats or the beats a minute is put back with no word said.
- A clipboard write that fails degrades to `Select all of it, or press copy.`, which is also what it says when it has not been tried, so a failure is indistinguishable from not having pressed the button.
- A blocked or failing audio context is entirely silent: there is no catch, no console warning and no message anywhere in the player.
- The browser refusing storage is swallowed, and surfaces only indirectly as `This browser would not keep "X".` when a save is attempted.

### Decided without asking

- **Flush cannot mean every tab lands on the card, and this says why.** The strip spans the whole page while the chord card is only its left column, beside the sound view; the tabs already overhang it by 138px at ten tabs. So flush means the strip's bottom edge and the card's top edge touch, with the tabs further right than the card standing on the page, and the card keeping its rounded top corners.
- **The word of the project goes on the line under the header's row, right-aligned under the Project Menu, rather than alongside the project name.** The header row has about 330px of slack at 1040px and `"chord-ratio-finder-my-study.json" is not a project this version can read.` needs about 420px, so a message on that row would wrap the header unpredictably — the header already wraps its menus at a narrow window. Under the row it has the page's full width to run in and still reads as the menu's.
- **The chord field keeps its name for a screen reader while a message stands in the label's place.** The subtitle under the fields row is the field's real label, bound to it, and the message is tied to the field as its description while it shows.
- **The windows are capped at the window's height less 16px top and bottom**, matching the 16px the width already leaves either side.
- **Both new message places are drawn at the notice's own size**, 0.85rem, not the 0.8rem of the label being replaced. The chord field's line grows by about 1.2px, once.
- **The two colours stay as they are**: an ordinary message in the secondary text colour, a problem in the critical colour. No third level is added.

---

## The plan

Base: `main` at **255560e**.

### What the app does once this lands

Every message stands where the thing it is about lives. What the chord field or the base note field will not read is said on a line directly above the chord field, and that line is there whether or not there is anything to say, so a message coming or going moves nothing. What the chord field takes — cents, notes, or whole numbers — is said under the fields row, as the card's own subtitle. What the search did not finish is said in the commentary under **Chords that fit**, beside the integer limit and the tolerance it asks the reader to change. Word of a project being saved, opened or refused stands in the header under the Project Menu, clearing itself when it is good news and waiting to be replaced when it is not. The reason nothing is listed goes on standing inside the table window, and the reason nothing is drawn inside the plot, as they do today. There is nowhere on the page that speaks about something other than itself.

The header's four controls line up on their centres. The tabs sit against the top of the chord card with nothing between them, while the strip's step, copy, paste and add controls stand 30px tall at the top of the strip with 24px of clear space under them. The chord card and Frequency comparison stand the page's regular 24px apart, as every other pair of neighbours does. The Settings and Help windows hold their content clear of their borders on all four sides, and no window is taller than the window it opens in: on a short window the content scrolls under a title that stays put, and on a tall one Help shows its whole length.

One promise is weaker than it was: a message too long for its one line takes a second, and the card holding it grows by that line while it is showing. Everything else about the page's height holds exactly as before.

### Which files change

**`src/App.tsx`** — the `notice` value and the `<div className="notice-slot">` go, and the `<section>` that existed only to hold the input row and that slot together goes with them, `.input-row` becoming a child of the page. What the chord field or the base note field will not read is handed to the chord card, the chord field's own message first. The commentary's text moves out to its own component along with the work-limit message. `useProjectMessage` stays here, since the line it draws is the header's second row, and its word is handed to a component that draws it.

**`src/components/ChordInput.tsx`** — takes one more prop, the problem to say, and draws it on the line above the chord field where the label stands today. The helper text moves out of that label to a line under the fields row, still bound to the chord field as its label. The field points at the message as its description while there is one. The base note and beats fields are untouched.

**`src/components/ResultsCaption.tsx`** — new, a drawing component. It is handed how many chords were found on the scale and as ratio chords, how many are shown, whether the plot is full and whether the search stopped at its work limit, and writes the one commentary line, holding one line's height whatever it says. This is what makes the commentary a place a message can go and a place a test can read.

**`src/components/ProjectWord.tsx`** — new, a drawing component. It is handed the word of the last project action and draws it on the header's second row, right-aligned, holding one line's height when there is nothing to say.

**`src/components/Modal.tsx`** — wraps what it is given in the shared body, so no window can be opened without its padding again.

**`src/components/NewProjectDialog.tsx`, `NameProjectDialog.tsx`, `OpenProjectDialog.tsx`, `ProjectTextDialog.tsx`** — each drops the body wrapper it applies itself. The naming window's form keeps the stacking rule alone, the padding and the scrolling now coming from the body around it.

**`src/styles/page.css`** — `--notice-slot-height` goes; `--page-gap` and `--message-line-height` arrive beside the other reserved heights, so the page's gap and the two message lines are each stated once. `.notice-slot` goes; `.notice` and `.notice--error` stay, being what all the new places draw with. The header becomes two rows — today's row, then the project word — and the row of menus centres its children, which is the whole of the undo alignment fix. `.app__project-word` reserves its line and right-aligns.

**`src/styles/modal.css`** — the window becomes a column capped at the window's height less 16px either end, its title row fixed and its body scrolling; the body loses `max-height: min(60vh, 460px)`. The stacking the body does is pulled out so the naming window's form can have it without the padding twice.

**`src/styles/tabs.css`** — `‹ › ⧉ ⎘` and the plus beside the strip stand 30px at the top of the strip instead of filling it; the dashed plus at the end goes on filling it, being read as a tab. The strip pulls the page's gap back under itself so the tabs meet the card.

**`src/styles/chord-field.css`** — the chord field's message line and the card's subtitle line, both holding their height.

**`src/styles/results-table.css`** — the commentary holds one line's height.

Nothing a tab or a project holds changes, so there is no saved-format step, no migration, and `FORMAT.md` is untouched.

### Criteria in `ACCEPTANCE.md`

**Rewritten.** Under **Nothing on the page changes height**, these two:

> - The page is the same height when the chord or the reference pitch cannot be read; the cards keep their frames and hold the message inside. **[browser]**
> - Parse messages and the work-limit message share one slot, so none of them shifts the page by appearing, and the reason nothing is listed sits inside the fixed table window. **[browser]**

become these three:

> - Each place that carries a message holds one line's height whether or not it has anything to say, so a message appearing or going away moves nothing on the page. **[test]** **[browser]**
> - A message longer than one line takes a second, and the card holding it grows by that one line for as long as it is showing. Nothing else about the page's height depends on what any message says. **[browser]**
> - Every message stands in the place it is about: what the chord field or the base note field will not read, above the chord field; what the search did not finish, in the commentary under Chords that fit; the reason nothing is listed, inside the fixed table window; the reason nothing is drawn, inside the plot; and word of the project, in the header under the Project Menu. No place on the page speaks about anything but itself. **[test]** **[browser]**

Under **Everything on the page is one project**, this line:

> - Word of a project being saved, opened, or refused shares the message slot with the messages about the chord, and word of something that went well clears itself so it cannot sit over them. **[browser]**

becomes:

> - Word of a project being saved, opened, or refused stands in the header under the Project Menu that was asked for it. Word of something that went well clears itself after a few seconds; word of a problem waits until something else takes its place. **[test]** **[browser]**

Under the undo and redo criteria, this line:

> - Undo and redo controls sit in the header, before the ones that open windows, each carrying its shortcut. **[browser]**

becomes:

> - Undo and redo controls sit in the header, before the ones that open windows, each carrying its shortcut, and their centres line up with the controls beside them though they are the smaller pair. **[browser]**

Under **Playing the tabs in turn**, this line:

> - A chord the app cannot read leaves the sound exactly as it was, with the usual notice. **[test]**

becomes:

> - A chord the app cannot read leaves the sound exactly as it was, and says what it could not read above the chord field. **[test]**

**Added.** Under **A chord is read as any mixture…**, beside the criteria about what the field takes:

> - The chord field is named by a line under the fields row, saying what it takes, which stays there whatever message is showing above the field. **[test]** **[browser]**
> - What the chord field will not read and what the base note field will not read share the one line above the chord field, the chord field's own being said first where both have something to say. **[test]** **[browser]**

Under **Finding ratio chords**:

> - A search that stopped at its work limit says so in the commentary under Chords that fit, beside the integer limit and the tolerance it asks the reader to lower. **[test]** **[browser]**

Under the tab strip criteria:

> - The tabs sit against the top of the chord card with nothing between them, while the strip's step, copy, paste and add controls stand short of it, leaving the page's regular clear space under them. **[browser]**
> - A tab further right than the chord card is wide stands on the page rather than on the card, the strip spanning the page while the card is one column of it. **[browser]**
> - Every pair of neighbours down the page stands the same distance apart, the chord card and Frequency comparison included. **[browser]**

Under **Reaching the shortcuts**, beside the criterion about windows over the page:

> - Every window over the page holds its content clear of its border on all four sides. **[browser]**
> - No window is taller than the window it opens in: on a short window its content scrolls under a title that stays put, and on a tall one it shows its whole length. **[browser]**

### Which tests are written and where they sit

Following `CONTRIBUTING.md`: components are tested beside themselves as `.test.tsx`, hooks beside themselves in `src/hooks`.

**`src/components/ChordInput.test.tsx`** (exists; its harness already passes the card its props) — cases added: a problem handed to the card is drawn above the chord field; the line above the field is there and empty when there is no problem, and the field's own position is the same either way; the line under the fields row says what the field takes and names the field; the problem is drawn as a problem rather than as ordinary text.

**`src/components/ResultsCaption.test.tsx`** — new: the counts read as they do today for a scale fit alone, for ratio chords alone, and for both; one ratio chord reads singular; more found than shown says how many are shown; a full plot says so; a search stopped at its work limit says so, after the counts and not instead of them; the line holds its height with nothing to say.

**`src/components/ProjectWord.test.tsx`** — new: the word is drawn; a problem is drawn as a problem; the line holds its height with nothing to say.

**`src/hooks/useProjectMessage.test.tsx`** — new, and the first test this hook has had: word of something that went well clears itself after six seconds; word of a problem stays until something else takes its place. This is what makes the project-word criterion **[test]** rather than **[browser]** alone.

The precedence between the chord field's message and the base note field's is one line in `App.tsx`, which no test renders; it is confirmed in the running app.

### Which criteria need the running app, and how to drive it

`pnpm dev`, one tab, the first-visit chord.

- **The header.** Measure the four controls in the header's menu row and confirm their centres agree while undo and redo stay 26px and Help and Settings 33.8px.
- **The gaps.** Measure every gap down the page and confirm they are all the page's one gap, the chord card to Frequency comparison included, and that the tabs and the card have nothing between them.
- **The strip.** Measure `‹`, `›`, `⧉`, `⎘` and the plus beside the strip at 30px with 24px of clear space to the card, the tabs and the dashed plus at 54px meeting it, and the strip's own height unchanged against `main`. Open ten tabs at 1400px and confirm a tab further right than the card stands on the page.
- **The message places.** Type `bananas` and read the line above the chord field, then set the base note to `bananas` and read the same line; then set both and confirm the chord field's message is the one shown. Measure the page height across all four states and confirm it moves only by the one line a long message takes. Empty the field and confirm the line is empty and the page unmoved, which is `empty-input-is-a-rest`'s promise still holding.
- **The commentary.** Search `0 200 400 600 800 1000` at integer limit 512 and tolerance 10 and read the work-limit sentence in the commentary under **Chords that fit**; measure the results card growing by one line and returning when the limit is lowered.
- **The header's word.** Save the project under a name and read the word under the Project Menu; watch it clear itself; then open a file that is not a project and confirm the problem stays.
- **The windows.** Open Settings and Help and measure the padding on all four sides of each. At a tall window confirm Help shows its whole length; shrink the window to 500px tall and confirm the body scrolls with the title staying put and the last shortcut clear of the border. Confirm the four project windows still read as they do.

### Which other documents move

**`README.md`** — the sentence `Every card keeps a fixed height, so pinning a chord or running a new search never moves the page.` gains what is now true of a message: a card grows by one line while a message too long for its line is showing, and nothing else moves. The chord field's description gains that what the field takes is said under the fields row, and that what it will not read is said above it. The Project Menu section gains that word of what became of an action stands beside the project title.

**`FORMAT.md`** — untouched. Nothing a tab or a project holds changes, so there is no version step and no migration.

**`ARCHITECTURE.md`** — untouched, and this is deliberate rather than an oversight. The two new components take props and hold nothing, which is the rule that document already states for everything that is not a card; `useProjectMessage` stays a hook called by the page; and the claim that the reserved heights are declared once at the top of `page.css` stays true, `--notice-slot-height` being replaced there by the page's gap and the message line's height rather than scattered.

### Where this meets the other live requests

- **`empty-input-is-a-rest`** — merged as `255560e`, so it is read rather than argued with. It owns what the chord field's message place says for a rest: nothing. Its criterion *"An empty chord field is a rest: it reads as no notes, reports no problem, and puts no message on the page"* stays word for word true and is not rewritten. Its deletion of `Type a chord, e.g. …` is already taken into the inventory above.
- **`faster-chord-search-scheme`** (ready) — the two meet in the commentary, and cleanly. That request owns every word of it: the new counts, `all that fit`, `the 40 simplest ratio chords that fit`, and the reworded work-limit warning, which its own measuring confirmed **stays** rather than going away. This request owns where those words are drawn, and moves them out of `App.tsx` into `ResultsCaption`. Whichever lands second writes its wording into that component instead of into the page, and its caption criterion becomes **[test]** where it is **[browser]** today. Its wording wins over anything quoted here.
- **`copy-and-paste-are-blocked`** (building) and **`hotkeys-named-in-tooltips`** (ready) — both change what the strip's controls are called and neither changes their size or the strip's layout. This request changes only `tabs.css`, and does not touch `TabStrip.tsx` at all, so the three do not meet.
- **`chord-master-volume-slider`** (merged) and **`chord-offset-slider`** (ready) — both live in the chord card, whose contents this request reorders by putting the subtitle between the fields row and the volumes. `Bend (c)` is a field, so it lands in the fields row above the subtitle rather than below it; whichever builds second reads the card's order rather than assuming it.
- **`chord-display-decimal-places`** (ready) — the commentary carries no numbers with decimals, so the move of the commentary into its own component does not reach it.
