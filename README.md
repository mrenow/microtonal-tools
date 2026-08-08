# Chord ratio finder

Type a chord as cent values, note names, or whole numbers and get back the just-intonation ratio chords that match it. Each ratio chord is free to slide in pitch, so only the intervals between your notes have to line up; the tool reports the slide it chose, how far each note misses, and the frequency the chord's fundamental lands on.

The table of chords that fit opens with the chord as your scale plays it — a grid of pitches standing on the reference pitch and repeating every octave, set by the divisions of the octave beside the results. Each note takes the step nearest it, so the realization does not slide; when a note sits exactly halfway between two steps, every equally near realization is listed. The ratio chords follow, and either kind can be drawn on the plot.

The frequency comparison places every note on an absolute cents axis, one row per pinned chord, so you can see the chord's shape against your own. A chord reads the same there as in the table: `4:5:6`, or `0 6 11 19-EDO` for one played on a scale. Deviations are far smaller than the span between notes and so do not read off the axis; hovering a note leads with where it stands in the chord and that note written out in full, which is how hovering gives back whatever the drawing shortened, and gives beneath that the quarter tone nearest it, its frequency, and how far it misses.

The search stops once it has examined two million combinations, and says so when it did, so a wide integer limit and a loose tolerance cannot leave the page hanging. Every chord plays. Your typed chord plays from two controls — the square control beside the chord field, and one at the left of the strip's first entry, which is the chord in the field — and each results row and each pinned chord in the strip plays its own ratio chord. The strip's control plays your chord straight away whatever else is sounding, so a pinned chord and your own are flipped between in one press each way. The sound holds until you stop it, and starting another chord swaps straight to it, so the mistuning can be flipped in and out. While the sound is something other than the chord now in the field, the control beside the field turns grey and stops the sound instead of starting one; with nothing to play and nothing sounding it is greyed and unpressable. Turn on **Follow the chord field while playing** beside the title to have a chord already sounding play again at its new pitches the moment the chord field or the base note is kept, so an edit is heard rather than leaving that control grey; nothing is started this way, so with the sound stopped an edit stays silent. Clicking a note on the plot rings it on its own, over whatever is already sounding. Volume, waveform, and decay are adjustable, and sit with the autoplay control and the speed above the tabs, since one chord sounds at a time through one output. A new project opens with its volume low enough to leave a large chord room to reach past full scale; a project you saved opens at the volume it holds. The autoplay control plays the tabs in turn from the tab you are on, each held for its own beats: every tab when one is picked out, or just the tabs picked out when you have picked out several. The tabs held for no beats are passed over, so a run covers only the tabs with beats to hold. The control to its left plays those same tabs from the first of them, whether or not they were already playing, and ⌘⇧K does the same. Playing or stopping any chord by hand stops the walk and leaves that chord sounding, and so does an edit the sound follows.

A pinned chord is held as the chord it is, written out in full and anchored to a pitch that stands on its own, so nothing you type moves it: narrowing the integer limit, retuning your chord, adding a note to it, emptying the field, or changing the base note all leave it where it is, on its colour, sounding the same frequencies. It lets go only when its × is pressed. Each chord is drawn on its own notes, so a three-note pinned chord and a five-note chord in the field share the plot without either bending to the other, and the axis spans everything drawn. Each entry in the strip carries that ×, and a control to put the chord's own notes into the chord field; where two pinned chords would read alike, the one not standing on the tab's own base note carries its pitch after its name. Any chord that reads in the field can be pinned: the control beside the chord field puts it on the plot on the first free colour, and reads as a minus while a pinned chord already names its pitches, which a press then takes away, leaving the chord drawn because the field still holds it. It is greyed and says why while the field holds no chord that reads, while the base note names no pitch of its own, and while six chords are already pinned. A chord is held exactly as it was written, anchored to the base note as you wrote it — `(0, 400, 700)@C4`, not the frequency C4 reads as — while two chords naming the same pitches are one chord wherever the app asks, so `4:5:6` and `1/1 5/4 3/2` are pinned once between them and each keeps its own spelling. A chord is named by every part of the form it is written in, so a chord built from several terms where one of them names its own pitch is drawn under all of it — `19(0 6 11)@G3 C4` reads as it is written on the plot and in the strip — while a chord that is one term counted from a pitch is named by its terms, that pitch being the chord's own, so `(0, 400, 700)@C4` reads `0 400 700`. The chord a tab sounds on arrival is in the strip and on the plot whichever way it got there, written out in the strip as the notes it is made of, so what the tab will play is always in front of you. Everything the strip and the plot draw is drawn to the decimals shown, with the chord written out in full on hovering it, and the control that puts a chord in the chord field hands over that full form. Whichever chord is making sound has its row on the plot drawn heavier than the rest. A sound is your chord for exactly as long as the chord field holds it: edit the field away from what you are hearing and the sound becomes a chord of its own, belonging to no field and no pin, and no row is heavier until the field comes back to it.

## A chord is any mixture of cents, note names, frequencies, and whole numbers

Terms are separated by commas or spaces, and a term carries no spaces of its own. Any mixture of these works in one chord:

- **Cents** — `100`, `-50.5`, `0`, against the reference pitch.
- **Note names** — `C4`, `G#z3`, `Gdb3`, `Bb5`. The octave is the number written against the name; a number parted from it by a sign is an offset, so `Dz-10` is D half-sharp ten cents down. Quarter tones are `z` for a half sharp and `d` for a half flat, and accidentals add up, so `G#z3` is three quarter tones above G3 and `Gdb3` three below.
- **Frequencies** — `440Hz`.
- **Intervals as ratios** — `5/4`, whole numbers only. The note lands at the base note times the fraction, so `5/4` is a major third above it and `4/5` a major third below. A ratio is counted from the base note, or from the pitch its group counts from, never from the note before it.
- **A whole chord of whole numbers** — `4:5:6`, of any length. Its lowest note sits at 0 cents unless a pitch is named after an `@`: `4:5:6@700`, `4:5:6@G4`, `4:5:6@261.6Hz` all put the lowest note there. One whole number carrying a pitch is a chord of one note sounding there, as `1@209.300452Hz`; a whole number with no pitch after it is a step of the scale in force, which is what makes `500` a cent value. Written this way the chord is exact, which is how the control at the end of a results row writes a ratio chord into the field — `34:35:43:64@277.182631Hz` rather than cent values rounded off. Any of the whole numbers may hang an offset on its end, moving that note alone from where the ratio would have put it: `4:5+13.686:6` is a just triad whose third is dragged up to twelve-tone equal temperament, and the pitch after the `@` still says where the first whole number stands before any offset on it. Colons at the edges of the chord are tidied away, so `:11+10:16:24+30:@300` is the chord `11+10:16:24+30@300` and `11:` is the plain cent value 11.

A bracketed group hands its terms a scale of their own, and a pitch named after an `@` hands them a pitch to count from — the terms first, the pitch after: `19(0, 4, 9, +13, G3, +-30hz, 20)@G3` reads its plain numbers as steps of nineteen to the octave counted from G3. The divisions lead the brackets and the pitch follows them. Anything a term can be elsewhere it can be inside a group, and a step past the octave keeps counting — `20` is an octave and one step up. Plain cent values are the same thing with the scale left as it starts, so `100, 150` and `1200(100, 150)@C4` are one and the same when the reference pitch is C4.

Any term at all may name the pitch it counts from after an `@`, not only a group: `5/4@440Hz` is a just third above 440 Hz, `+700@C4` is a fifth above C4, and `(0, 400, 700)@C4` is that chord counted from C4. Whatever stands before the `@` is read as it would be read on its own, and the pitch after it is read as any other pitch is, so `5/4@(12(4)@C4)` is a just third above the fourth step of twelve-tone equal temperament counted from C4.

A bracketed expression may stand wherever one pitch may stand, so a chord can stand on a pitch borrowed from another scale: `3(5)@(12(4))` counts steps of three to the octave from the fourth step of twelve, `19(0, 6, 11)@(12(4))` is a nineteen-tone chord on that same pitch, and `4:5:6@(12(4))` is a just triad on it. What is inside the brackets is read as it would be read anywhere else — on the scale around it, counting from the pitch around it — and may hold groups and pitches of its own to any depth. It has to name one note: a bracketed expression naming several is turned down as naming more than one note.

The exact shapes, and what each term is measured from, are in [GRAMMAR.md](GRAMMAR.md).

Two things a group changes, and only for the terms inside it:

- **What a plain number means** — a step of the scale the group names, 1200 to the octave outside any group, which is what makes a plain number a cent value by default.
- **Where those numbers are counted from** — the pitch after the `@`, the reference pitch where none is named. A term that has nothing before it to be measured from measures from there, and an absolute term such as `G3` stays where it is however the pitch moves.

Any pitch can be tweaked by hanging an offset on its end, in cents or in hertz of that pitch: `G#z3+40` is 40 cents above G♯z3, `Fb-3.0hz` is 3 Hz below F♭, and `4:5:6@C4+40` puts the whole chord 40 cents above C4. A ratio chord's own whole numbers take offsets the same way, each moving its own note only — `4:5-2hz:6` pulls the third of a just triad two hertz down. Offsets can follow one another — `C4+40-15` is 25 cents above C4, and `11+10-3:16` moves its first note seven cents up in all. An offset hangs on a bracketed pitch the same way and is counted in the steps around it rather than the steps inside it, so `3(5)@(12(4))+600` sits 600 cents above the pitch its group counts from.

Two kinds of term are read against the note before them, so a chord can be typed as a stack of steps rather than as a list of absolute pitches. Both fall back to the reference pitch when they come first.

- **A name with no octave** takes the first note of that name above the note before it: `C4, E, G` climbs a major triad, and `C, C, C` gives three octaves rather than three of the same note.
- **An offset behind a plus** is a step from the note before it: `100, +50` is a note 50 cents above the first, and `0, +34.23Hz` a note 34.23 Hz above it. A step downwards carries its own minus behind the plus — `100, +-30` — since a plain `-30` names the pitch 30 cents below the reference.

Two terms landing on the same pitch count as one note, keeping the place and the name of the earlier one. A chord's notes stand in the order its terms are typed, so note 1 is the first term you wrote even where a later term sounds lower; the search for ratio chords and the fit onto a scale read them lowest first, so the order changes nothing about which chords are found.

Every note is named after the term that placed it rather than after the frequency it lands on, so a name says where in your own text the note came from. A note typed `G3` reads `G3`, a note typed as a cent value reads that cent value, a step of a nineteen-division group counted from G3 reads `19(6)@G3`, and a note of `4:5:6@440Hz` reads `5/4` — or `5/4@440Hz` on a tab standing anywhere but 440 Hz, since a name written out in full carries every pitch it counts from and can be typed straight into the base note field. Alphabetical note names appear only where you typed one.

A field keeps what you type when you press Enter or leave it, not as you type, so a chord half written searches for nothing. Escape puts back what the field held. The number fields beside the results write what they keep plainly — `00032` becomes `32` — and put the old value back for anything they cannot keep. Sliders and pickers still take effect as you move them.

## Everything on the page is one project, saved as you work

Everything on the page is one project: the tabs, their chords, what each one searches with, what is pinned, how loud each tab's chord is, what each tab last sounded, and the output settings. It is saved in the browser as you work, named or not, and comes back on the next visit.

The **Project Menu** beside the title holds the rest:

- **New project** puts a fresh page up — one tab, the example chord, the default settings. Work kept under a name stays where it is; work under no name is asked about first, since starting over is the one thing here that does not keep a copy.
- **Save project** keeps the work under its name, asking for one the first time.
- **Save project as…** carries the work on under a new name. What the old name holds stays where it is.
- **Open project…** lists every project kept in this browser, newest first, with when it was last saved. A project can be opened from there or thrown away.
- **Save to a file** downloads the project, its name carried into the file's name.
- **Open a file…** reads one back. A project file can also be dropped anywhere on the page.
- **Copy project as text** and **Open from text…** do the same job without a file at all, for a browser that is set up to refuse file pickers or downloads. Some managed Chrome installs are: `chrome://policy` shows `FileSelectionDialogsAllowed` or `DownloadRestrictions` when they are.

A project that arrives from outside — a file, a drop, or pasted text — brings no name with it. You are asked what to keep it under, and told if that name is already taken and would be replaced.

A named project follows the page: while it is open, the work is kept under that name as it changes, so there is nothing to remember to press. A file that is not a project of this app, or one written by a later version, is refused rather than half-read.

[FORMAT.md](FORMAT.md) states the saved shape field by field, where projects are kept, how one written under an older version is carried forward, and the steps to follow when the shape changes.

## Each tab holds one chord and everything around it

Each tab holds one chord and everything you set up around it, and is named after the note that chord is built on. Add tabs to work through a progression: shortcuts step between them and loop at both ends, others move the tab itself, and a tab can be dragged to a new position. Turn on **Play the chord on moving tab** beside the title to hear each chord as you arrive at it — each tab sounds the chord it sounded last, so a tab left playing one of its ratio chords plays that one again, even when its chord field has since been emptied. A tab that sounded its own typed chord sounds whatever that field now holds. A tab is closed by the red control in the corner of its chord card; the last tab stays open.

A tab is named after the notes its chord spans, lowest to highest — `C4-G4` — unless you name it yourself in the tab name field, which it then keeps whatever its chord becomes; emptying that field hands it back to its chord. A tab whose chord field is empty is a rest, and is named `rest`; a tab whose chord field will not read is named `no chord`. Under the name is how long the tab is held while the tabs play in turn, typed in the beats field as a whole number, a decimal, or a fraction such as `3/2`. Zero is a count as well: a tab held for no beats is no part of the progression, so the tabs playing in turn pass over it entirely, whether or not it holds a chord. That is how a tab is used to organise rather than to be heard.

A new tab is a twin of the tab you are on: the same chord against the same base note, the same integer limit, tolerance and divisions, the same beats, the same note volumes, the same chord volume, the same pinned chords, the same chord sounded on arrival, and the same colour in the strip. It takes no name of its own, so it is named after its chord until you name it, and it starts its own chord history empty. Its chord field takes the cursor with the whole chord selected, so one keystroke replaces it. There are two ways to add one: the plus behind the last tab puts it at the end of the strip, and the plus at the far right puts it just after the tab you are on. Because a twin keeps its source's colour, a run of tabs opened one from the next reads in one colour until the swatches say otherwise.

Several tabs can be picked out at once — hold ⌘ or Ctrl to add one or drop it, hold Shift to pick out the whole run. The colour swatches beside the chord field colour every tab picked out, and the copy and paste controls in the strip copy them and put the copies just after the last one picked out. A copy holds everything the tab it came from held. Copy and paste are for several tabs at once, and for putting them somewhere other than beside the tab you are on; one tab is what the pluses do. Ctrl+C and Ctrl+V do the same as those two controls, but only once you have pressed a tab: everywhere else on the page they are the browser's own copy and paste, so anything you select can be copied out and any field can be pasted into. Copying tabs never touches your clipboard, so what you had there is still there afterwards.

Names cover quarter tones, so a root halfway between semitones still reads as a note.

Everything is kept in the browser between visits: the tabs, their chords and settings, what is pinned, and the output settings. A first visit opens one tab holding an example chord — a supermajor seventh chord, `0, 435, 702, 1137`, which the search answers with `14:18:21:27`.

## Each tab keeps a chord history, and you can go back to any of it

Each tab keeps a chord history: the chords you enter, as you enter them and only when they read as a chord. A chord joins it with the pitch it was written against, shown as `@C4` — the same chord means other notes against another base note — and picking one out of the list brings that pitch back with it. Chords in the history are written one way whatever way you typed them, with terms parted by single spaces; the field itself keeps your own text. Each entry is drawn to the decimals shown, with the chord and its pitch given in full on hovering it, and picking one puts both back in the fields in full.

The chord history is a record of what you wrote, so two chords that sound alike but were written differently are entries of their own: `4:5:6` and `1/1 5/4 3/2` are two entries, as are `4:5:6` against `C4` and against `261.625565`. The control beside the chord field opens the chord history, newest first, and picking one puts it and its pitch in the fields. The chord you have settled on is always the newest of the list, whether you typed it or picked it, so a chord you come back to moves to the top instead of being added a second time. The history therefore holds each chord-and-pitch once, opens on what you have worked with most recently, and loses nothing off its far end when you go back to something old.

Ctrl+Z is separate, and covers the whole page rather than one tab: it takes back the last thing you did anywhere — a chord, a pin, a tab opened or closed or renamed or recoloured — and brings the tab it happened on to the front so you see it go. Ctrl+Shift+Z puts it back, and the buttons in the header do the same. It reaches any field you are still typing in, taking back a burst at a time, so a press part-way through puts back what stood before you started that burst. Moving to another tab keeps what you were typing, on the tab you typed it in. Settings are left alone by both, so changing the decimals does not become something to undo.

The control at the end of a results row replaces the field with a ratio chord's own cent values — search again and it matches itself.

## The sound is drawn as it is made

A square panel beside the chord fields draws what is playing. The last stretch of what reached the output is wrapped around a circle that turns once per cycle of the lowest note sounding, with distance from the inner edge showing squared amplitude against the loudest sample on screen. Adjust how much sound is drawn from 5 ms to half a second. The older half of it fades away, so the figure carries a trail behind the sound just played.

Every play starts at the top of the circle, so the same chord is drawn in the same place each time.

A chord whose frequencies are whole multiples of one cycle closes into a still figure — a just 4:5:6 takes four turns to close, which is why it draws four loops. A tempered chord shares no cycle, so its figure turns instead of closing. A single note draws two lobes, since squared amplitude repeats twice per cycle.

## The keyboard reaches the tabs and everything you have done

Control or Command with `[` and `]` steps to the tab before or after; holding shift as well moves the tab itself. Control or Command with Z takes back the last change you made, and shift with it puts it back. The page lists them all at the bottom, written with the keys your own keyboard carries.

## What each control does

- **Chord** — comma- or space-separated terms, as described above.
- **Beats** — how long this tab is held while the tabs play in turn. Takes a whole number, a decimal, or a fraction such as `3/2`, and a fraction is kept as a fraction so a third of a beat is exactly a third. `0` leaves the tab out of the progression: the tabs playing in turn never come to it and never sound it, though moving to it by hand sounds it as any other tab does.
- **Chord volume** — how loud everything this tab sounds is, against what the other tabs sound. A taller fader at the left of the note volumes, silent at the bottom and four times as loud at the top, opening halfway, where the chord sounds exactly as loud as its notes alone make it. It tracks loudness rather than amplitude, as the output volume does, and it moves the whole chord without touching the balance between its notes. It is what evens out a progression whose tabs hold chords of different sizes. Above halfway a chord can reach past full scale and crackle, so the track carries a mark where that begins at the volume now set, with the stretch above it drawn in red; there is no mark while the whole fader fits under full scale.
- **Note volumes** — how loud each note of the chord stands against the others, one slider per note, in the order the chord's terms are typed, each at halfway until you move it. The number under a slider is where that note stands in the chord; hover it for the note's name. The volumes set how each note stands against the others, and how loud the chord as a whole sounds is the chord volume's to say: a chord sounds at one steady loudness however many notes it holds, so a chord of six is no quieter than a chord of one. Because of that a large chord reaches further at the output than a small one: a large chord at a high output volume can pass full scale and crackle, and the output volume is what holds it back.
- **Decimals shown** — set in the Settings window. Every number, chord, and note the page draws reads to this many decimals. A chord and a note are cut rather than padded, so whole numbers and short numbers are left exactly as they are and `4:5:6` reads `4:5:6` at every setting; an anchor already standing on the base note is left off what is drawn, a chord written with no anchor standing there anyway. What the page keeps and hands back is the chord or the note written out in full, so a chord put back into the chord field carries every decimal it was written with, and hovering anything shortened gives it back in full.
- **Follow the chord field while playing** — set beside the title. While it is on, a chord already sounding plays again at its new pitches whenever what it sounds at changes: the chord field or the base note kept, a change taken back or put forward, or a chord picked out of the chord history. The chord that is sounding stays the chord that is sounding, so one of the ratio chords goes on sounding its own pitches. A chord the app cannot read leaves the sound as it was.
- **Beats a minute** — how fast the tabs play in turn, from 20 to 400.
- **Divisions of the octave** — the scale the chord is played on, set beside the results. The rows at the top of the table are the chord as that scale plays it.
- **Integer limit** — the largest integer a ratio chord may use, set beside the results. Closely spaced notes need a high limit: a 50-cent gap has no integer pair below about 34.
- **Complexity** — the prime factors of every whole number the chord is built from, added up, counting each factor as often as it divides. `4:5:6` comes to 14 and `4:5:7` to 16, so ranking by it puts the chords that are simplest to hear first.
- **Limit** — the largest prime any of the chord's whole numbers is built from. `4:5:6` is 5-limit and `4:5:7` is 7-limit, so it says which harmonies the chord draws on rather than how many. It separates chords that complexity ties.
- **Deviation** — how far the chord's notes land either side of your notes, the nearest miss and the furthest, as `-0.20 – 13.69`. A note above yours reads positive. Ranking by it ranks by whichever end is further out, so it answers "what is the worst this chord does" where RMS answers "how far off is it on the whole".

Ranking is the same in every tab.
- **Tolerance** — how far a note may miss before its ratio chord is rejected, set beside the results.
- **0 cents =** — the pitch that 0 cents means, written as any pitch that stands on its own: a note name, a frequency carrying its unit as `261.63Hz`, either of those with offsets hung on the end as `C4+7` or `A4-3.5hz`, or a step of a scale counted from such a pitch as `19(4)@C4`. A number with no unit is turned down, as is anything that would have to be counted from the base note itself — `5/4`, `+700`, `G` — and anything naming more than one note. Note names are scientific pitch notation: `C4`, `A6`, `F#3`, `Bb5`. Quarter tones are typed as `z` for a half sharp and `d` for a half flat, and accidentals add up — `A#z4` is three quarter tones above A4, `Adb4` three below. They are read in twelve-tone equal temperament against A4 at 440 Hz. This pitch sets where the chord sounds and what each chord's fundamental frequency comes out as.

Click any row to draw it — a realization on your scale or a ratio chord, either way; up to six chords share the plot at once. Every card keeps a fixed height, so pinning a chord or running a new search never moves the page.

## Running it

```sh
pnpm install
pnpm dev      # http://localhost:5173
pnpm test     # unit tests for the search, the frequency maths, and the parsers
pnpm build    # type check and production build
pnpm exec oxlint
```

## How the code is laid out

[ARCHITECTURE.md](ARCHITECTURE.md) states what each part of `src` is for and the rule for where new code goes: chord maths in `lib`, what the page remembers in `store`, what it works out in `hooks`, and two kinds of component — cards that reach for the store, drawing components that take props. [CONTRIBUTING.md](CONTRIBUTING.md) states how a change is made: which tests it carries, which documents it updates, and the gates it passes.

## Every expected behaviour is written down and checkable

[ACCEPTANCE.md](ACCEPTANCE.md) states every expected behaviour as a checkable criterion, marked by whether an automated test or a run of the app confirms it.

Keeping it current is part of changing the app, not a follow-up: behaviour you add adds criteria, behaviour you change rewrites the criteria it touches, and behaviour you remove takes its criteria with it. That file also holds the maintenance steps — the gates to run, how the browser-only criteria get confirmed, and what still needs a person's ears.

Cents and ratio conversions come from the [xenpaper](https://github.com/dxinteractive/xenpaper) `mosc` package.
