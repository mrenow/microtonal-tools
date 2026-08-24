# Acceptance criteria

What the chord ratio finder is expected to do, stated so each line can be checked. Each criterion is marked **[test]** when an automated test covers it or **[browser]** when it is confirmed by driving the running app.

Terms used throughout: a **note** is one cent value you typed; a **ratio chord** is one candidate answer, written `4:5:6`; a **chord representation** is a chord written out in full, anchored to a pitch that stands on its own, as `4:5:6@262.21718Hz`, `19(0 6 11)@C4`, or `(0 400 700)@C4`, kept exactly as it was written and never converted, which is how a chord is stored and what its notes and its pitch are named from, while two chords are matched by the pitches they name rather than by how they are written; a **chord display text** is that same chord as it is drawn on screen, to the decimals set; a **note representation** is one note of a chord written out the same way, carrying every pitch it counts from, and a **note display name** is that same note as it is drawn on screen, to the decimals set, with an anchor the text around it already counts from left off; the **offset** is how far a ratio chord slides to fit; the **deviation** of a note is how far its fitted pitch sits from yours; a **fixed note expression** names one pitch on its own, as `C4`, `261.63Hz`, `C4+7`, or `19(4)@C4` do, and is the only thing a base note may be; a **note expression** names one pitch and may be counted from another, so it is every fixed note expression and also `5/4`, `+700`, and `G`, and is what a note may be named as; a **chord expression** names more than one pitch, as `4:5:6` does, and is neither of those; the **reference pitch** is the frequency that 0 cents means, also called a tab's base note; a **tab** holds one chord and everything you set up around it; the **strip** above the plot lists every chord on the plot and the chord now sounding, one entry per chord.

## A chord is read as any mixture of cents, names, frequencies, and whole numbers

- Terms separated by commas, spaces, or both are all accepted, and a term carries no spaces of its own. **[test]**
- A cent value may be negative and may carry decimals. **[test]**
- A note name is read as its distance from the reference pitch, including the quarter-tone accidentals, so `Gz3`, `G#z3`, and `Gdb3` all place a note. **[test]** **[browser]**
- A frequency such as `440Hz` is read as its distance from the reference pitch, in either case of the unit. **[test]**
- An interval written as a ratio of whole numbers, such as `5/4`, places one note at the base note times that fraction. A fraction below one, such as `4/5`, places it below the base note. **[test]**
- A fraction is counted from the base note, or from the pitch its group counts from, never from the note before it, so `G4, 5/4` puts its second note a major third above the base note rather than above G4. **[test]**
- A whole chord of whole numbers, such as `4:5:6`, places one note per number, its lowest note at 0 cents unless a number carries an offset. Any length is accepted, and doubled numbers give the same notes as the simplest form. **[test]**
- A whole number is a chord of whole numbers only where a colon parts it from another; on its own it is a step of the scale in force wherever it stands, so `400@C4` is 400 cents above C4 and names the same pitch as `C4+400`. **[test]** **[browser]**
- A ratio chord sits on the pitch named after an `@` — a cent value, a note name, a frequency, or any expression naming one pitch, bracketed or not — keeping its intervals wherever it sits. That pitch is where its first whole number stands before any offset on that number. **[test]**
- Anchors compose, so `150@100@C4` is 250 cents above C4 and comes to the same pitch however it is grouped. **[test]**
- A pitch that itself counts from another pitch may stand after an `@` without brackets round it, so `5/4@12(4)@C4` and `35:32:40:48@150@C2` read, and read as the same chords as the bracketed spellings. **[test]**
- A chord of whole numbers reads what follows its `@` by the same rules as every other term, so an anchor naming more than one note is named back as naming more than one note rather than as no term at all. **[test]**
- Each whole number of a ratio chord may carry offsets on its end, in cents or in hertz of that note, so `4:5+13.686:6` is a just triad whose third is dragged up to twelve-tone equal temperament. An offset moves only its own note, from where that note would have stood in the ratio. **[test]**
- Offsets on a ratio chord's whole numbers follow one another and are counted in the steps of the group they sit in, as every other offset is. **[test]**
- A colon leading a ratio chord, closing it, standing before its `@`, or doubled inside it is read and tidied away, so `:11+10:16:24+30:@300` is the chord `11+10:16:24+30@300`. **[test]** **[browser]**
- A term of a colon alone holds no chord and is named back to you, and `11:` is the plain cent value 11. **[test]**
- A term after a ratio chord is measured from its last note as that note sounds, offsets included. **[test]**
- Notations mix freely in one chord. **[test]**
- A note name carrying no octave takes the first note of that name above the note before it, so a name repeated climbs an octave each time rather than standing still. **[test]** **[browser]**
- An offset behind a plus is a step from the note before it, in cents or in hertz of that note, so a chord can be typed as a stack of steps. A step downwards carries its own minus behind the plus. **[test]** **[browser]**
- A value carrying one sign names a pitch of its own, so `-50` is the pitch 50 cents below the reference rather than a step down. **[test]**
- A term read against the note before it is read against the reference pitch when it comes first, so a leading name may sit on the reference. **[test]**
- A number parted from a note name by a sign is an offset rather than an octave, so `Dz-10` is D half-sharp ten cents down. **[test]**
- Any pitch may carry an offset on its end, in cents or in hertz of that pitch, as `G#z3+40` and `Fb-3.0hz` do. Offsets may follow one another, and a name keeps the octave written against it. **[test]** **[browser]**
- A ratio chord's own pitch may be tweaked the same way, moving the whole chord. **[test]**
- The note an offset lands on is what the term after it is read against. **[test]**
- A step or an offset that would land below any pitch is turned down. **[test]**
- A note landing outside the span of pitches this app can work in, below 0.001 Hz or above 1,000,000 Hz, is turned down and named back to you in the words the base note field uses, so no chord reaches the page carrying a pitch nothing can be worked out from. On a C4 tab that turns down `999999999`, `30000` and `2000000+1Hz`, and leaves `12000` alone at 267,904 Hz. **[test]** **[browser]**
- A note is judged where it finally lands, the bend included, so raising the bend on a chord whose top note already stands at the edge of that span turns the chord down. **[test]**
- A note read against no reference pitch at all is held instead to how far it stands from the pitch bare steps are counted from, which that span allows 35,876 cents of either way. **[test]**
- Nothing that can be typed into the chord field blanks the page or leaves it spinning, and no saved project blanks it on opening: a chord the app cannot work with is named back to you with every other tab, the plot, the strip and the menus still working, and the same project opens on the same message on the next visit. **[browser]**
- A pitch that cannot be read under an offset is named back to you. **[test]**
- A chord's notes stand in the order its terms are written, so note 1 is the first term typed even where a later term sounds lower. **[test]**
- Two terms landing on one pitch are one note, keeping the place and the name of the earlier term. **[test]**
- The ratio search and the fit onto a scale read a chord's notes in pitch order, so the order the terms are typed in does not change which chords are found. **[test]**
- Cent values and unanchored ratio chords are read with no reference pitch; a note name or frequency asks for one that reads. **[test]**
- A bracketed group reads its terms on a scale and from a pitch of its own, the terms first and the pitch after: `19(0, 4, 9)@G3` counts steps of nineteen to the octave from G3. **[test]** **[browser]**
- Any term may name the pitch it counts from after an `@`, so `5/4@440Hz` is a just third above 440 Hz and `(0 400 700)@C4` is a chord counted from C4. Whatever stands before the `@` is read as it would be read on its own. **[test]**
- The pitch after an `@` anchors the relative terms only, so an absolute term such as `G3` stays where it is and a mixed chord keeps its shape. **[test]**
- The divisions lead the brackets, and the pitch follows them: `19(0 6 11)@G3`. **[test]**
- The pitch after an `@` may itself be counted from something, so `5/4@(12(4))` reads and is a chord counted from the base note in its turn, naming one pitch that moves as that base note moves. **[test]**
- A bracketed expression may stand wherever one pitch may stand: the pitch a group is anchored to, the pitch a ratio chord sits on, and the pitch an offset is hung on. **[test]** **[browser]**
- A bracketed expression standing as a pitch is read as it would be read as a term of its own — on the scale around it, counting from the pitch around it — so a group may be anchored to a pitch that lives on another scale, to any depth. **[test]**
- An offset hung on such a pitch is counted in the steps around it rather than the steps inside it, so `3(5)@(12(4))+600` is 600 cents above the pitch the group counts from. **[test]**
- A bracketed expression standing where one pitch is expected is turned down when it names more than one note, and named back as naming more than one note. **[test]**
- Two terms of such an expression landing on the same pitch count as one note there as anywhere else, so it still names one pitch. **[test]**
- A term made of two bracket runs with nothing between them names no pitch and is named back as none of the things a term may be. **[test]**
- The spelling that put the pitch before the terms, `19@G3(0 6 11)`, is turned down and named back with the terms-first spelling. **[test]** **[browser]**
- Naming no scale leaves the group on the scale around it; naming no pitch leaves it counting from the pitch around it. **[test]**
- A plain list of cent values is that same thing with nothing changed, so `1200(100, 150)@C4` and `100, 150` agree when the reference pitch is C4. **[test]**
- A step number carries past the octave and below the pitch it counts from. **[test]**
- Every other kind of term keeps its meaning inside a group: names, frequencies and ratios are the pitches they always were, and a step in hertz is still hertz. **[test]**
- A step, and an offset hung on a pitch, are counted in the steps of the group they sit in. **[test]**
- A group may sit inside a group, each on its own scale, and terms after a group go back to the scale around it. **[test]**
- A term after a group is measured from the last note of the group. **[test]**
- A group of no divisions, a group holding nothing, and brackets that do not match are all turned down. **[test]**
- A term that is none of these stops the search and is named back to you. **[test]**
- An empty chord field is a rest: it reads as no notes, reports no problem, and puts no message on the page. Whitespace or commas alone are an empty field. **[test]** **[browser]**
- The chord field is named by a line directly under it, saying what it takes, which stays there whatever message is showing above the field. **[test]** **[browser]**
- The chord field holds a line of the chord card to itself, across the card's whole width, so nothing stands beside it and no control added to the card can narrow what is typed into it. **[browser]**
- The base note, the beats, the ending and the bend stand in the card's lower band rather than under the chord field — the base note and the beats on one line, the ending and the bend on the line beneath — with the chord volume fader and the note faders to the left of them. Narrowing the window drops the four fields to a line of their own beneath, the note faders keeping their place beside the chord volume fader. **[browser]**
- What the chord field will not read and what the base note field will not read share the one line above the chord field, the chord field's own being said first where both have something to say. **[test]** **[browser]**

## Setting the reference pitch

- The base note takes any fixed note expression — one naming a pitch on its own, needing nothing to count from. **[test]**
- A note name in scientific pitch notation names its pitch, against the pitch A4 stands at in the Settings window, in twelve-tone equal temperament. **[test]**
- A frequency carries its unit: `261.63Hz` names a frequency, and a plain `261.63` is turned down, naming the unit it needs. **[test]** **[browser]**
- Offsets may be hung on a pitch, in cents or in hertz, so `C4+7`, `A4-3.5hz`, and `A4+40-15` each place the base note. **[test]** **[browser]**
- A group places the base note on a step of a scale: `19(4)@C4` is four steps of nineteen to the octave above C4, and the divisions beside the results are left alone by it. **[test]** **[browser]**
- An expression needing a pitch to count from is turned down and says so, since the base note is what such a term would be counted from: a ratio such as `5/4`, an offset with nothing before it such as `+700`, and a name carrying no octave such as `G`. **[test]**
- A pitch anchored on another is fixed only when the chain of anchors ends in a pitch standing on its own, so `5/4@440Hz` places the base note while `5/4@(12(4))` is turned down for moving with the base note it would be counted from. **[test]**
- An octave is read only where it is written against the note name, so `C-1` is the name `C` with an offset of one cent and is turned down for having nothing to count from. **[test]**
- An expression naming more than one note is turned down as naming a chord rather than one note, so `4:5:6` and `C4 E4` are not base notes. **[test]** **[browser]**
- Sharps and flats are accepted, including several on one note and both spellings of one pitch. **[test]**
- A lower-case letter and `s` for a sharp are accepted, and the field keeps what was typed while every name written against that base note carries a capital letter, so a base note typed `c4` reads 261.63 Hz, stays `c4` in its field, and anchors a chord written `(0 400 700)@C4`. **[test]** **[browser]**
- The field shows the frequency the entry reads as. **[browser]**
- An unreadable entry is named back to you and stops the search. **[test]** **[browser]**
- A frequency of zero, and one landing outside the usable span of frequencies, are turned down. **[test]**

## The chord is bent by up to ten cents without being retyped

- The chord card carries a bend: an upright slider running from −10 cents at its foot to +10 cents at its top in steps of a tenth, with a number field to the right of the track holding the same value. **[test]** **[browser]**
- The bend moves every note of the chord by that many cents once each note's own pitch has been worked out, so a chord written as note names moves exactly as a chord written in cents does. **[test]**
- The base note does not move with the bend, so the chord is bent against it and against the scale standing on it. **[test]** **[browser]**
- The bend never rewrites the chord field and records nothing in the tab's chord history. **[test]** **[browser]**
- The frequencies the chord sounds, its row on the plot, what each note is called, and the pitch each ratio chord slides to all follow the bend, and so does the tab's name while the tab sounds the chord in its field. **[test]** **[browser]**
- The chords that fit are the same chords under any bend, in the same order and missing by the same amounts, each sitting at a pitch moved by the bend. **[test]**
- The chord as the scale plays it may take other steps under a bend, the scale standing still while the chord moves. **[test]** **[browser]**
- The bend belongs to the tab: a first visit opens unbent, and a tab opened as a twin of the tab in front carries that tab's bend. **[test]**
- A whole drag of the bend is one change Ctrl+Z takes back, a pause of about half a second parting one drag from the next, and one tab's drag stands apart from another's. **[test]**
- The bend field keeps a number from −10 to 10 with up to one decimal, and puts back the value it held for anything else. **[test]** **[browser]**
- The bend is reached and named from the keyboard, standing after the beats, and the arrow keys move it a tenth of a cent at a time. **[browser]**
- The bend reads in both light and dark. **[browser]**

## Naming pitches between the semitones

- `z` raises a note by a quarter tone and `d` lowers it by one. **[test]**
- Accidentals add up, so `#z` is three quarter tones up whichever order the two are typed in, and `db` is three quarter tones down. **[test]**
- The accidental symbols the app displays are also accepted as input. **[test]**
- A letter that also names an accidental is still read as the note when it comes first, so `D4`, `Db4`, and `B4` all keep their usual meaning. **[test]**
- Every one of the 24 quarter tones in an octave has a name carrying exactly one accidental. **[test]**
- Octaves are numbered from C, so B3 and C4 are neighbours. **[test]**
- A pitch falling between two quarter tones takes the name of the nearer one. **[test]**
- Names round-trip: reading back a displayed name gives the pitch it came from. **[test]**
- Sharps and flats always show as their own signs. Quarter tones show as the proper symbols where the font can draw them, and fall back to the letters you would type where it cannot, so a name never renders as an empty box. **[test]** **[browser]**

## Note names are read against the concert pitch the reader sets

- The Settings window holds `A4 (Hz)`, what pitch the note name A4 stands at, at 440 Hz until the reader says otherwise. **[test]** **[browser]**
- Every note name is read against that pitch in twelve-tone equal temperament, so with A4 at 432 Hz the base note `C4` reads 256.868737 Hz and the chord `0, 386.3, 702` written against it sounds 31.77 cents lower than it does at 440 Hz. **[test]**
- Every name the app writes is worked out against that same pitch, so a name read back gives the pitch it came from at every concert pitch. **[test]**
- A pitch written in hertz is left where it is: a pinned `4:5:6@440Hz` sounds 440, 550 and 660 Hz at every concert pitch, and the quarter tone nearest its lowest note is the half sharp above A where A4 stands at 432 Hz. **[test]**
- The intervals of a chord are left alone, so the chords that fit, their deviations, their complexity and their limit are the same at every concert pitch. **[test]**
- A concert pitch from 380 to 500 Hz is kept, to a hundredth of a hertz, so `442.5` stands; anything else is turned down and the field puts back what it held. **[test]** **[browser]**
- A chord already sounding is played again at its new pitches the moment the concert pitch is kept, whether or not the sound follows the chord field. **[test]** **[browser]**
- A run through the tabs carries on when the concert pitch is kept, the tuning having moved without what is played changing. **[test]**
- A sounding chord written in hertz is not played again, since the pitches it sounds have not moved. **[test]**
- The concert pitch is kept with the project, so a project written at 415 Hz opens at 415 Hz and sounds as it did. **[test]**
- A project written before the concert pitch could be set opens at 440 Hz, so nothing saved before this sounds different. **[test]**

## Working in tabs

- A tab is named after the notes the chord it sounds spans, lowest to highest, as `C4-G4`, and after that one note alone when that chord holds one. **[test]**
- A tab's name is read off the frequencies that tab sounds, so it says what will be heard rather than what is typed. **[test]**
- Pressing a chord's play control names the tab after that chord: a tab holding `0, 386, 702` that sounds a pinned `4:5:6@440Hz` is named `A4-E5`, and pressing the chord field's own control names it `C4-G4` again. **[test]** **[browser]**
- A tab sounding a chord written out in full keeps that name while its chord field is empty or holds text that will not read. **[test]** **[browser]**
- A chord a tab sounds whose text names no chord names the tab `no chord`. **[test]**
- A tab the reader names keeps that name whatever its chord becomes; emptying the name hands the tab back to its chord. **[test]**
- Each tab is held for a count of beats, typed as a whole number, a decimal, or a fraction such as `3/2`, and zero is a count a tab may be held for. **[test]** **[browser]**
- A count typed as a fraction is kept as that fraction, so a third of a beat is held for exactly a third of a beat rather than for a rounded decimal. **[test]**
- Only the spacing of a count is settled: `1 / 3` and `1/3` are both kept as `1/3`. **[test]**
- A count outside the range a tab may be held for puts the old count back. **[test]**
- The beats a tab is held for are shown under its name and are no part of it. **[browser]**
- Several tabs are picked out at once: holding the platform's modifier while pressing one adds it or drops it, and holding shift picks out the whole run between the tab in front and the one pressed. **[test]** **[browser]**
- The tab in front is always among those picked out, and a tab that closes is let go. **[test]**
- Moving to another tab by any other means picks out that tab alone. **[test]**
- Every picked-out tab takes the colour chosen for it, in one press, from the colour shown on the tab. **[test]** **[browser]**
- The colours offered under a tab are sixteen, laid out four to a row in a square, each named by its number. **[test]** **[browser]**
- A tab keeps the colour it was given when the page switches between light and dark: each of the sixteen is one colour with a value drawn for each. **[browser]**
- A project saved before the palette grew opens with every tab wearing the colour it wore, since a tab holds which colour it was given rather than the colour itself. **[test]**
- A tab carries its colour and its beats on one line under its name, and neither is part of the name. **[browser]**
- Pressing the name of the tab already in front opens it for renaming; pressing the name of any other tab moves to that tab instead. **[browser]**
- The colours opened from a tab are drawn over the page rather than inside the strip, so the strip's own scrolling never cuts them off and the square of sixteen changes nothing about the page's own height. **[browser]**
- The picked-out tabs are copied, and pasted as fresh tabs just after the last picked-out tab. **[test]** **[browser]**
- A pasted tab holds everything the tab it was copied from held, under an id of its own. **[test]**
- Pasting picks out the copies and puts the first of them in front. **[test]**
- The copy and paste controls in the strip name their shortcut and how it is reached, and work from any press. **[test]** **[browser]**
- Neither what is picked out nor what was copied is saved with a project, and opening a project puts the cursor in no field. **[test]**
- Each tab keeps its own chord, lowest number limit, tolerance, anchor note, reference pitch, pinned ratio chords, chord history, and the chord it sounded last. Editing one tab changes nothing in another. **[test]** **[browser]**
- A tab is named after the note the chord it sounds is built on, so a quarter-tone root shows a quarter-tone name. **[browser]**
- A tab sounding the empty chord is named `rest`; a tab sounding its own chord field while that field will not read is named `no chord`. A tab named by hand keeps its own name either way. **[test]** **[browser]**
- A new tab is a twin of the tab in front: the same chord and base note, the same lowest number limit, tolerance, anchor note and divisions, the same beats, the same ending, the same note volumes, the same chord volume, the same pinned chords on the same colours, the same chord sounded on arrival, and the same colour in the strip. It comes to the front and is the only tab picked out. **[test]** **[browser]**
- A twin carries no name of its own, so a twin of a tab named by hand is named after its chord. **[test]** **[browser]**
- A twin starts with an empty chord history, which fills from the chord next settled on in it. **[test]** **[browser]**
- A tab opened from another carries that tab's colour, so a run of tabs opened one from the next share one colour until the colour swatches say otherwise. **[test]** **[browser]**
- Editing a twin — its chord, its pins, its name, its colour — leaves the tab it came from untouched, and the other way about. **[test]** **[browser]**
- A tab added from the control at the end of the strip takes its place after the last tab; that control sits behind the last tab and scrolls with them. **[test]** **[browser]**
- A tab added from the control beside the strip takes the place just after the tab it was added from, and that control names the shortcut that does the same. **[test]** **[browser]**
- Either way the strip scrolls the new tab into sight. **[browser]**
- The tabs sit against the top of the chord card with nothing between them, while the strip's step, copy, paste and add controls stand short of it, leaving the page's regular clear space under them. **[browser]**
- A tab further right than the chord card is wide stands on the page rather than on the card, the strip spanning the page while the card is one column of it. **[browser]**
- Every pair of neighbours down the page stands the same distance apart, the chord card and Frequency comparison included. **[browser]**
- The first tab of a first visit opens on an example chord, so the field shows what it takes. **[test]** **[browser]**
- An empty chord field shows the example chord as its grey text, followed by a note-name and a ratio way of writing a chord, so the field offers what the app itself opened on. **[test]** **[browser]**
- Moving to the next or previous tab loops at both ends. **[test]** **[browser]**
- Shortcuts move to the next and previous tab; the buttons at either end of the strip do the same and each names that shortcut. **[test]** **[browser]**
- Shortcuts move the tab itself later and earlier, wrapping at both ends. **[test]** **[browser]**
- A tab dragged onto another position takes it. **[test]** **[browser]**
- Closing happens from the red control in the corner of the chord card, never from the strip. **[browser]**
- Closing the tab in front puts a neighbour there. **[test]** **[browser]**
- The last tab stays open, and its close control says so rather than doing nothing silently. **[test]** **[browser]**
- With the setting near the title turned on, arriving at a tab sounds the chord that tab sounded last, whether that was your typed chord or one of its pinned ratio chords; editing a chord you have already arrived at does not replay it. **[test]** **[browser]**
- A tab that has sounded nothing sounds the chord in its field on arrival. **[browser]**
- A tab that sounded a chord written out in full sounds it again on arrival even while its chord field is empty. Pressing the rest hands the tab back to its own chord field, so the tab falls silent on arrival and holds its beats in silence in a run. **[test]** **[browser]**
- Pressing a pinned rest makes it what its tab plays, so that tab is silent on arrival while its chord field still holds a chord. **[test]** **[browser]**
- With that setting off, moving between tabs makes no sound. **[browser]**
- Volume, sound, and how long a slide takes are shared by every tab. **[test]**
- A new project opens with its output volume set to leave room for a large chord; a saved project opens at the volume it holds. **[test]**

## A chord is offered on your scale before any ratio chord

- The chord as the tab's scale plays it stands above the ratio chords, below the nearest semitone and quarter-tone chords where those are shown. **[test]** **[browser]**
- The scale is set by the divisions of the octave beside the results, and stands on the reference pitch, repeating every octave. The box may be left empty — by clearing it and pressing Enter, or by clearing it and moving on — and an empty box offers no chord on a scale at all. **[test]** **[browser]**
- A project written before the box could be emptied opens with every tab set to 12 or 24 divisions emptied, those being how a reader used to reach the nearest semitone and quarter-tone chords, and every other tab on the number it held. Typing 12 or 24 back into the box keeps it and says nothing about it; the realization it gives is listed, as one row where it names the pitches a chord already at the head of the table names, and as a row of its own where it does not — which is what a base note standing off the naming grid gives. **[test]** **[browser]**
- A new tab opens with no divisions of the octave. **[test]**
- Each note takes the step nearest it: the realization does not slide, since the scale is fixed against the reference pitch. **[test]**
- A note sitting exactly halfway between two steps is as near to both, so every equally near realization is listed. **[test]** **[browser]**
- Each realization states the steps it stands on, how far it misses at its worst either side, and the frequency its lowest note sounds at. **[browser]**
- A realization plays, and its control puts it back in the chord field as its own steps, which then matches itself with no error. **[test]** **[browser]**
- A realization is drawn on the plot by clicking its row, beside the ratio chords and sharing the same colours. **[test]** **[browser]**
- A drawn realization is labelled by the steps it stands on, led by the divisions they are counted on, and the readout on one of its notes names the step it stands on rather than an integer. **[browser]**
- A drawn realization holds its steps and its pitch whatever the divisions beside the results are changed to; it is let go only when its × or its minus is pressed. **[test]** **[browser]**
- A realization that a tab last sounded is sounded again on returning to the tab. **[test]**
- A scale of nineteen places a just third closer than a scale of twelve, which is the point of looking. **[test]**

## Finding ratio chords

- Every returned ratio chord holds one integer per note, ascending, sharing no common factor. A chord of one note is answered by the single whole number 1, which is written out as the pitch that note stands on. **[test]**
- A chord field holding one note lists that note's realization on the scale and the ratio chord `1`, and the page goes on drawing. **[test]** **[browser]**
- A chord this app writes out reads back as the chord it wrote, whatever count of notes it holds. **[test]**
- Ratio chords that would put two notes at the same pitch are not offered. **[test]**
- The same chord written with doubled integers appears once, in its simplest form. **[test]**
- No chord's lowest whole number exceeds the lowest number limit, and the whole numbers above it are held only by the tolerance, so a chord may reach past that limit. **[test]**
- No note deviates by more than the tolerance. **[test]**
- An exactly just chord is found with zero error, and the pitch it stands on is where the arithmetic says, whether it was placed by the note it is held on or by its fit. **[test]**
- Notes closer together than any pair of whole numbers reachable from the lowest number limit can span produce no results, and the message says to raise the limit. **[test]**
- The lowest number limit and the tolerance are set beside the results they widen or narrow. **[browser]**
- A tab opens at a lowest number limit of 24, and the box takes any whole number from 1 to 512, so closely spaced notes are still reached by raising it: the chord `100, 150, 500, 1200` on C4, with its 50-cent gap, is fitted to within 0.26 cents at 512 and no closer than 20.67 cents at 24. **[test]** **[browser]**
- A box beside the tolerance says the highest limit a ratio chord may have, and no chord above it is offered: the chord `0, 435, 702, 1137` on C4 within 25 cents from a lowest whole number up to 64, left free to slide, answers with twenty-three chords at a limit of 7, headed by `14:18:21:27`, where the same search with the box empty answers with forty of which two are 7-limit or below. **[test]** **[browser]**
- The box left empty turns no chord away for its limit, and the search walks exactly as it walks with no such setting. **[test]**
- The search looks for the best chords within the limit rather than hiding the rows above it, so as many chords are still listed as Results shown asks for wherever that many fit: the case above lists twenty-three where hiding rows would have listed three. **[test]**
- The box takes any whole number from 2 to 512 or nothing at all, and a number that is not prime means no prime above it, so a box of 6 finds what a box of 5 finds. **[test]**
- A chord of one note is answered by the whole number 1 at every setting of the box, that chord being built from no prime. **[test]**
- A limit so tight that no ratio chord fits says so under Chords that fit and names the limit among the settings to loosen: on a C4 tab at a lowest number limit of 24, a box of 3 leaves the chord's realization on the tab's scale listed and nothing else. **[test]** **[browser]**
- The chords played on the scale keep their place at the head of the table however tight the box is, being built from no whole numbers. **[browser]**
- The box belongs to the tab, beside the lowest number limit and the tolerance, and a new tab carries the box of the tab it was opened from. **[test]**
- A chord already pinned stays on the plot, on its colour and sounding the same frequencies, when the box is tightened past its limit. **[test]** **[browser]**
- A box on the search settings line, after the highest limit and before the anchor note, holds ratios parted by spaces or commas, and only a ratio chord holding at least one of them is offered: on a C4 tab the chord `0, 267, 498` within 25 cents from a lowest whole number up to 24, left free to slide, answers with fifteen ratio chords, and with `3:4, 6:5 4:6:7` in the box it answers with five — `6:7:8`, `21:25:28`, `21:24:28`, `15:18:20` and `20:24:27`. Space and comma read alike and the ratios read as *or*. **[test]** **[browser]**
- A ratio is inside a chord when some of the chord's whole numbers stand in that proportion, wherever in the chord they sit and however far apart: `6:7:8` holds `3:4` by its 6 and its 8, `4:5:6:7` holds `4:6:7` by its first, third and fourth numbers, and `51:52:53:68:69` holds `3:4`, its 51 and its 68 being 3 and 4 times 17. A chord holds itself. **[test]**
- A ratio reads the same way up whichever way it is typed and whatever it is written over: `6:5` and `5:6` are one ratio, `6:8` and `3:4` are one ratio, and a chord typed out of pitch order is searched by its whole numbers in rising order, so the same notes typed in any order answer alike. **[test]**
- The search looks for the best chords holding your ratios rather than hiding the rows that do not: the chord `0, 435, 702, 1137` on C4 within 25 cents from a lowest whole number up to 64, left free to slide, answers with forty chords holding a `5:6`, where hiding rows from the unfiltered answer would have listed none. **[test]**
- The box left empty turns no chord away, and the search walks exactly as it walks with no such setting, chord for chord. **[test]**
- A ratio nothing that fits holds lists no ratio chord and says so: `3:4` on the chord `0, 435, 702, 1137` at those settings finds nothing, no two of its notes standing near a fourth apart, and the line under the table says no ratio chord that fits holds your ratios. **[test]** **[browser]**
- A ratio needs two or more whole numbers parted by colons, each from 1 to 1,000,000 and all different, so `4`, `0:4`, `4:4` and `x` name no ratio. Text naming no ratio is kept in the box exactly as it was typed, nothing is filtered on, and the line under the table names the piece that was not read. One unread piece turns down the whole box, so `3:4, x` filters on nothing. **[test]** **[browser]**
- A chord field holding one note is answered by the whole number `1`, which holds no ratio, so any ratio search on it lists no ratio chord. **[test]**
- The chords played on the scale, and the two nearest-grid chords, keep their place at the head of the table under every ratio search, being built from no whole numbers. **[test]** **[browser]**
- The box belongs to the tab, beside the lowest number limit and the tolerance, and a new tab carries the box of the tab it was opened from. **[test]**
- A chord already pinned stays on the plot, on its colour and sounding the same frequencies, when a ratio search it does not hold is set: `23:27:31` pinned from the chord `0, 267, 498` stays drawn and sounds 260.21, 305.47 and 350.72 Hz with `3:4` in the box, which takes it off the table. **[test]** **[browser]**
- With nothing listed at all and a ratio search set, the table window says no ratio chord within the tolerance and the lowest number limit holds your ratios, and asks for the ratios box to be emptied before the two numbers are raised, that being the setting turning the chords away. **[browser]**
- A ratio search that reaches the work limit asks first for the ratio search to be cleared, that being the largest saving there is, and does not ask for a deviation ranking, which is the dearest ranking under a ratio search rather than the cheapest. **[test]**
- A chord too wide for the search to work over is declined before the search builds anything: the chord still reads, is named, is drawn, and has its notes listed on this tab's scale, and the line under Chords that fit says the chord is too wide to search and asks for its notes closer together or a lower lowest number limit. On a C4 tab `-21000, 14000` is declined at every limit the box takes, both its notes being pitches the app can work in. **[test]** **[browser]**
- No chord whose notes a person could hear is ever declined. The widest such chord — 20 Hz to 20,000 Hz, 11,958 cents apart — calls for 574,702 whole numbers at the widest settings the fields allow, against the 1,000,000 the search will build for one chord. **[test]**
- A search that stopped at its work limit says so in the commentary under Chords that fit, beside the lowest number limit and the tolerance it asks the reader to lower. **[test]** **[browser]** Settings the fields allow do reach this state, which the two walk-count criteria below set out: a wide chord under a Complexity ranking at the widest limit and tolerance reaches it, seen in the running app for `0, 12000` on a C4 tab at a limit of 512 and a tolerance of 100. What no longer reaches it is a chord wide enough to break the search on its own: one 16,666 cents wide at those settings reached the work limit after 13.5 seconds while this was planned, and is now declined as too wide before the search starts.
- With nothing listed, the table window itself carries the reason — the tolerance and limit that found nothing, the note every chord was held on and missed too far from, or that a chord and reference pitch are still needed. A chord that reads lists nothing exactly while the divisions box is empty, both nearest-chord boxes are unticked, and no ratio chord fits.
- Results are ranked by how far a chord misses at its worst, and can be ranked instead by rising complexity or by rising cycle. The ranking is what the search keeps its results by, so changing it searches again rather than re-ordering what was already found. **[test]** **[browser]**
- A chord's complexity is read off the lowest common multiple of its whole numbers: one, plus each prime that divides it counted as one less than itself, once for every time it divides. `4:5:6` comes to 9 and `4:5:7` to 13. **[test]**
- A chord's limit is the largest prime any of its whole numbers is built from, shown for each chord. **[test]**
- The deviation column gives how far the chord's notes land either side of the notes in the field, the nearest miss and the furthest, a note above reading positive. **[test]** **[browser]**
- Ranking by deviation ranks by whichever end is further from the notes, either side. **[test]**
- With no anchor note named, a ratio chord sits at the pitch that makes its worst miss as small as it can be, so it misses by the same amount either side and its deviation reads symmetric. **[test]**
- The results a narrowing search holds are the same results, in the same order, as keeping every chord that fits and ranking afterwards. **[test]**
- A chord's cycle is how many octaves above its fundamental the lowest overtone every note shares stands, which is the log to base two of the lowest common multiple of its whole numbers. `4:5:6` comes to 5.91 octaves. **[test]**
- The complexity and the cycle are worked out from the primes the chord's whole numbers are built from, so a chord whose common multiple is too large to hold exactly still gives a true reading. **[test]**
- The cycle column reads to the decimals the reader has set, while complexity and limit stay whole. **[browser]**
- Two chords with the same lowest common multiple read the same complexity and the same cycle: the major triad, the sus chord and the minor triad all read 9 and 5.91. **[test]**
- Results shown, in the Settings window, sets how many ratio chords are kept, from one to two hundred, and is the same in every tab. **[test]** **[browser]**
- A chord whose whole numbers share a factor is offered in its simplest form, which the search reaches on its own from a lower starting number. **[test]**
- A chord played on a scale, and a chord on the nearest semitone or quarter-tone grid, have no complexity, no cycle, and no limit to give, being built from no whole numbers. **[test]**
- The chords the search did not find — the nearest semitone chord, the nearest quarter-tone chord, and the chords played on the tab's scale — keep their place at the head of the list, in that order, under every ranking. **[test]**
- The column the results are ranked by is the same in every tab. **[test]**
- As many chords are shown as Results shown asks for, and the caption says what they were kept by. Where the search finished without filling the list, every chord that fits is on the page and the caption says so. **[test]** **[browser]**
- A search that reaches its work limit says so rather than stopping silently or hanging, and says that the chords shown may not be the best that fit. **[test]**
- Ranked by deviation with no limit set and no ratio search, the search walks narrowly: at every setting the fields allow and up to twenty notes, held on a note of your chord or sliding, it tries thousands of whole numbers rather than millions — under fifty thousand for forty results and under a hundred and fifty thousand for two hundred — against a work limit of two million. **[test]**
- A limit widens a deviation-ranked walk rather than narrowing it, the chords that pass being further from your notes and the walk narrowing on the worst result it holds: at the widest settings the fields allow, over limits spread across the span the box takes, the walk stays under a million and a half whole numbers and never reaches the work limit. The worst found is twenty notes a semitone apart held on the top note at a limit of 17 — 988,392 whole numbers for two hundred results and 820,439 for forty, against 94,779 and 40,885 with the box empty. **[test]**
- A limit narrows a complexity-ranked or cycle-ranked walk sharply, a chord built on a large prime being what those rankings already pay for: the twenty-note case that reaches the work limit ranked by cycle held on its top note comes back under it at every limit up to 97, and down to 108,766 whole numbers at a limit of 7. A limit of 151 or more leaves in nearly every chord that walk would try anyway, so it reaches the work limit as an empty box does. **[test]**
- Ranked by complexity or by cycle the walk is far wider — hundreds of thousands of whole numbers at the widest settings — which is why those are the only rankings dear enough to reach the work limit. A cycle ranking reaches it from sixteen notes, a complexity ranking only when two hundred results are asked for. Holding the chord on its lowest note narrows the walk enough that both finish where a sliding search stops; holding it on the top note does not. **[test]**
- Entering a chord never leaves the page hanging, whatever is typed into the field: at the widest settings the fields allow and up to twenty notes, held on a note of your chord or sliding, with no limit set and no ratio search, the page's longest busy stretch stays under half a second under any ranking, and under a tenth of a second ranked by deviation. Asking for the most results the Settings window allows costs about half as much again, staying under a second under any ranking. A chord too wide to search is declined rather than attempted, so it costs nothing — 21 ms for `-21000, 14000`, which used to blank the page — and the widest chord that is searched, every note of it within hearing, stays under a second at the widest settings and the most results: 954 ms ranked by complexity, 71 ms ranked by deviation. **[browser]**
- A ratio search widens the walk rather than narrowing it, the chords that pass being further from your notes and the walk narrowing on the worst result it holds, and at the widest settings it reaches the work limit: twenty notes a semitone apart at a lowest number limit of 512, a tolerance of 100 and two hundred results, left free to slide, tries 10,077 whole numbers with the box empty, 17,440 searching for `3:4`, and the full two million searching for `4:5:6` or `4:6:7`. Reaching the work limit is said rather than hidden, and the chords listed are still chords that hold your ratios. **[test]**
- A ratio search costs nothing at the settings a tab opens at: at a lowest number limit of 24, a tolerance of 25 and forty results, from three notes to eight, a search for any of fourteen different ratios tries exactly as many whole numbers as the empty box — 55, 66, 78, 91 and 126. **[test]**
- A limit costs time under a deviation ranking rather than saving it, and costs the most where the walk widens most: at the widest settings, twenty notes a semitone apart held on the top note, the page's longest busy stretch runs to about 1.3 seconds for forty results and about 2.5 seconds for two hundred, both at a limit of 17, against about two tenths and eight tenths of a second with the box empty. Every other limit measured across the box's span stays under 1.5 seconds. The page comes back on its own each time; nothing hangs. **[browser]**
- A ratio search costs time rather than saving it, and the work limit is what holds it: at the widest settings the fields allow, twenty notes a semitone apart, two hundred results, ranked by deviation and left free to slide, the page's longest busy stretch runs to about 2.8 seconds over thirteen different ratios searched for, the worst measured being 2.81 seconds searching for `5:6` and 2.80 for `9:10`, against about half a second with the box empty. The page comes back on its own each time; nothing hangs. **[browser]**

## The nearest semitone and quarter-tone chords head the table

- Two checkboxes stand at the right of the Chords that fit heading, one above the other: **Nearest semitone chord** and **Nearest quarter-tone chord**. Both are ticked until the reader says otherwise, and both are the same in every tab. **[test]** **[browser]**
- Each ticked box puts one chord at the head of the results table: every note of the chord in the field moved to the nearest pitch of the twelve-tone, or the twenty-four-tone, grid the note names stand on, written in letters. The chord `0, 435, 702, 1137` on C4 gives `C4 E4 G4 B4` and `C4 E𝄲4 G4 B𝄲4`. **[test]**
- The grid stands on the concert pitch, not on the base note, so the chord named is the nearest semitone chord wherever the base note sits: on a base note of `C4+13` the same chord gives `C4 E4 G4 C5`, which is not the realization the divisions of the octave 12 would give, and both are listed where the box holds 12. **[test]** **[browser]**
- The two chords stand above the chords on the tab's scale, which stand above the ratio chords, and none of the three is moved by the column the results are ranked by. **[test]**
- Each of the two says how far it misses at its worst either side, worked out per note of the chord in the field, and says nothing in the Complexity, Cycle or Limit columns, being built from no whole numbers. On C4 the chord `0, 435, 702, 1137` reads `-37.00 - 0.00` and `-2.00 - 15.00`. **[test]** **[browser]**
- Each plays, is drawn on the plot by clicking its row, and its control puts it back in the chord field as its own letters, which then read to the pitches it sounds. **[test]** **[browser]**
- A chord already standing on the semitone grid names one chord on both grids, and it is listed once: `0, 400, 700` on C4 lists `C4 E4 G4` and no second row of the same pitches. **[test]** **[browser]**
- Two notes of the chord that take one name give a chord naming that pitch twice, whose deviation still reads both notes: `0, 30` on C4 gives `C4 C4` reading `-30.00 - 0.00`. **[test]**
- A chord with a note below the lowest pitch a name can be written for is given no such row, since a name that does not read back to the pitch it was made from would name another chord. **[test]**
- The names carry the proper quarter-tone symbols where the font can draw them and the letters you would type where it cannot, as every other name on the page does. **[test]**
- The commentary under Chords that fit names each part of the table in turn, so a table headed by both chords and one realization on a scale of nineteen reads *the nearest semitone chord, the nearest quarter-tone chord, 1 on 19-EDO, then the 40 closest ratio chords that fit.* **[test]** **[browser]**
- Unticking a box takes its chord off the table and its phrase out of the commentary, leaving everything else where it stands. **[test]** **[browser]**
- The two settings are kept with the project, and a project written before them opens with both ticked. **[test]**

## A chord may be held on one note of yours

- A dropdown at the end of the search settings, after the lowest number limit, the divisions, the tolerance, the highest limit and the ratios box, names one note of the chord in the field as its anchor note, or no note at all, and opens on the chord's first note as typed. **[test]** **[browser]**
- The notes are named by their own display names, so the dropdown says what the volume sliders and the plot say. **[test]** **[browser]**
- Every ratio chord offered while an anchor note is named stands exactly on that note at that place in the chord, so that note's deviation reads 0.00 and no chord slides. **[test]**
- A chord that would fit by sliding and does not fit while held is not offered, so naming an anchor note narrows the results rather than adding to them. **[test]**
- The anchor note is remembered by its place in the chord: retyping the chord keeps that place, and a chord with no note in that place is searched as though no note were named, the choice coming back when the chord does. **[test]** **[browser]**
- The dropdown is unavailable while the chord field holds no chord. **[test]** **[browser]**
- With no note named, chords slide as they always did and deviations read symmetric. **[test]** **[browser]**
- The anchor note belongs to the tab, beside the lowest number limit and the tolerance, and a new tab carries the anchor note of the tab it was opened from. **[test]**
- The chords played on the scale are not held on the anchor note and keep their place at the head of the list. **[test]**
- Naming a note by where it is typed means the answers move when the same notes are typed in another order, that place being what was chosen. **[test]**
- A chord found on an anchor note is written with that note's whole number first and the rest in ascending order after it, so a chord `3:4:5:10` held on its top note is written `10:3:4:5`. **[test]**
- A chord written that way reads back to the same frequencies, every whole number being its fraction of the first, and is written the same way wherever it appears: the table, the strip, the plot, a pin, and the chord history. **[test]** **[browser]**
- The pitch such a chord is written against is the note representation of the note of yours that produced it, bracketed only where it would otherwise read back as something else, so `4:5:6@C4` and `6:4:5@700@C4` are both written out in full. **[test]** **[browser]**
- A chord's notes are paired against your own by pitch when the deviation is worked out, so a chord written anchor-note-first reports what it misses by correctly. **[test]**

## Naming one note of a chord

- A note is named from the chord as it is written rather than from the frequency it lands on, so the name says which term of the chord the note came from. **[test]** **[browser]**
- A note representation carries every pitch the note counts from, so it names one pitch on its own and reads back with nothing about the tab consulted. **[test]**
- A note typed as a note name keeps that name, gaining the octave of the note it landed on where it was written without one, so `C4, E, G` names `C4`, `E4`, `G4`. **[test]**
- A note name is written back with its letter as a capital whatever case it was typed in, so `c4` names `C4` and `b1` names `B1`. **[test]** **[browser]**
- The accidentals and the octave are written exactly as they were typed, so `a#3` names `A#3` rather than `A♯3`, and `bb4` names `Bb4`. **[test]** **[browser]**
- A name typed without an octave takes its capital before the octave it landed in is written against it, so `c, e, g` names `C4`, `E4`, `G4`. **[test]**
- A note typed as a cent value, a frequency, or a step of a group keeps that form: `0, 435, 702` against C4 names `C4`, `435@C4`, `702@C4`, and a note of `19(0 6 11)@G3` names `19(6)@G3`. **[test]**
- Alphabetical note names appear only where one was typed: a note that was not typed as a note name is never named after the quarter tone nearest it. The nearest-names column beside the results, the quarter tone under a hovered note on the plot, and a tab's own name are read off frequency by design and are not a note's name. **[test]** **[browser]**
- A note of a chord of whole numbers is named as its fraction of the first whole number, left unreduced, anchored where that chord stands: the notes of `4:5:6@440Hz` are `440Hz`, `5/4@440Hz`, `6/4@440Hz`. **[test]** **[browser]**
- The first whole number of such a chord is named by the pitch the chord stands on, with the scale and the pitch around that pitch restored around it. **[test]**
- A note that names no pitch of its own — a step of zero, or the first whole number of a chord standing where the chord stands — is named by the pitch the chord is written against, in the written form that pitch carries. **[test]**
- A term read inside a group is named with its context restored around it, so a step of a three-division group counted from the fourth step of a twelve-division group is named `3(5)@12(4)@C4`. **[test]**
- A written-out chord or note carries a bracket pair only where dropping it would change what the text reads back as, so `35:32:40:48@150@C2` is written rather than `35:32:40:48@((150)@C2)`, while `(0 400 700)@C4` keeps the brackets that hold its terms together. **[test]** **[browser]**
- A one-note answer of the search is written as the pitch it stands on, there being no chord of one whole number to write. **[test]** **[browser]**
- A one-note answer written as the pitch it stands on carries a capital letter, so `1/2@C4` on a tab whose base note was typed `c4`. **[test]** **[browser]**
- Offsets fold into one offset in cents hung on the end of the name, whether they were typed in cents, in steps of a group, or in hertz, so `C4+40-15` names `C4+25`. **[test]**
- A note display name drops an anchor the text around it already counts from, so the note representation `4/3@C4-10` reads as `4/3-10` on a tab whose base note is C4 and reads in full on any other. **[test]** **[browser]**
- A note is drawn as its display name to the decimals shown, so the same note reads `C4+4.5` at two decimals, `C4+5` at none, and `C4+4.5031` at four. **[test]**
- Every note representation reads back as the pitch it was written for, whatever base note it is read against, so a name taken off the page and typed back into a chord sounds the note it named. **[test]** **[browser]**

## Every number, chord, and note is shown to the same decimals

- Every number the page shows reads to the decimals set in the settings window, two of them until the reader says otherwise. **[test]** **[browser]**
- A chord or a note handed back to the chord field is handed as its representation, in full, whatever was drawn. **[test]**
- A chord is kept, keyed, and compared as its representation, and drawn as its display text: that representation with every number written to at most the decimals shown and any anchor already standing on the reference pitch dropped. A note is kept as its representation and drawn as its display name, the same way. **[test]**
- A display text pads nothing: a number already carrying fewer decimals is left as it is, so `4:5:6` reads `4:5:6` at every setting, and a rounding that ends in zeros drops them, so `0 702.9999` reads `0 703`. **[test]**
- A number that rounds away to nothing keeps the sign it was written with, so `C4+0.004` reads `C4+0`. **[test]**
- An anchor that is already the reference pitch is dropped from what is drawn, since a chord written with no anchor stands on the reference pitch anyway: against C4, `4:5:6@261.625565Hz` is drawn `4:5:6` and `19(0 6 11)@261.625565Hz` is drawn `19(0 6 11)`. **[test]**
- An anchor is dropped by the pitch it stands for rather than by how it is written, so a base note typed `C4` and one typed `261.625565Hz` drop the same anchors. **[test]**
- An anchor standing anywhere but on the reference pitch is drawn, so a chord holding its own pitch while the base note moves says where it stands. **[test]** **[browser]**
- Nothing shortened is ever kept, keyed, or compared. Two chords whose display texts read alike are two chords, and the page tells them apart by their representations. **[test]**
- Hovering a chord or a note that has been shortened gives its representation. **[test]** **[browser]**
- The chord history draws each entry as its display text, with the pitch beside it as a display name, and picking one puts both representations back in the fields. **[test]** **[browser]**
- The chord a tab sounds on arrival is written out in the strip as its display text. **[browser]**

## Any chord that reads is a chord written out in full

- Any chord that reads in the chord field has a written form of its own, anchored to a pitch standing on its own, so it can be pinned, stored, and compared like any other chord. **[test]**
- A written form keeps the terms as they were typed and settled: a chord of whole numbers stays whole numbers, a note name stays a name, a ratio stays a ratio. **[test]**
- A chord already naming its pitches on its own is its own written form, so a typed `4:5:6@440Hz` is kept exactly as it was typed. **[test]**
- The pitch a chord is anchored to keeps the written form it was given, so a chord typed against a base note of `C4` is anchored to `C4` and nothing is converted to hertz. A base note written as a bare number, which the base note field reads as hertz, gains that unit. **[test]**
- A ratio chord found by the search is anchored to the fundamental the search worked out, in hertz, that pitch having no other written form. **[test]**
- A chord written against a base note that does not stand on its own has no written form and cannot be pinned. **[test]**
- Text naming a chord only against a base note is no chord written out in full and stands for no chord, so nothing stored moves when the base note moves. **[test]**
- A chord stands on its own exactly when it names the same frequencies whatever the base note is, which is settled by reading it against two pitches far apart rather than by its shape: `(0 400 700)@(12(4)@C4)` is a chord written out in full and `(0 400 700)@(12(4))` is not, and the two differ only in what the anchor turns out to mean. **[test]**
- A chord is named by every part of the form it is written in, so a chord built from several terms where one of them names its own pitch is drawn under all of it: `19(0 6 11)@G3 C4` reads as it is written, on the plot and in the strip. **[test]** **[browser]**
- A chord written as one term counted from a pitch is named by its terms, that pitch being the chord's own and shown beside them, so `(0 400 700)@C4` reads `0 400 700`. **[test]**
- A chord names a scale only where it stands on one, so a chord holding a group of nineteen divisions beside a term standing outside it names no scale. **[test]**
- A written form sounds at the frequencies it was written from, whatever the tab's fields hold afterwards. **[test]**
- The chord in the field is pinned by pressing what it is written as in the strip's first entry, and from a control in the chord card, either way on the first free colour. **[test]** **[browser]**
- Pinning the field's chord adds no second entry: the strip's first entry stays first, takes the pin's colour, and carries a minus. **[test]** **[browser]**
- The chord card's control shows a minus while a pinned chord already names the field chord's pitches, and pressing it takes that pin away and leaves the chord drawn, the field still holding it. **[test]** **[browser]**
- It is unavailable, saying why, while the field holds no chord that reads and while six chords are already pinned. **[test]** **[browser]**
- It is unavailable, saying why, while the base note names no pitch of its own, so the chord has no written form. **[test]**

## Any chord in the strip is pinned by pressing what it is written as

- Pressing what a chord is written as in the strip puts it on the plot on the first free colour. This is the only way to pin the chord the field holds, the chord the tab sounds, and the chord now sounding. **[test]** **[browser]**
- The press pins and never unpins, the × and the minus being what let a chord go. **[test]**
- Pinning from the strip starts, stops and retunes no sound, and leaves a run through the tabs walking. **[test]** **[browser]**
- Pinning from the strip is one change Ctrl+Z reaches, and taking it back leaves the chord where its slot puts it. **[browser]**
- A written-out chord that can be pinned takes a pointer, underlines under the cursor and on focus, sits in tab order, and is named after putting that chord on the plot. **[browser]**
- A written-out chord that cannot be pinned is plain text, keeping its ink so the chord still reads, and says in its hover why it cannot: six chords are already pinned, or the chord has no written form. **[test]** **[browser]**
- A chord whose pitches a pinned chord already names is shown by that pin's own entry, so there is nothing to press and a minus is offered instead. **[test]** **[browser]**

## Two chords are the same chord when they name the same pitches

- Two chords are the same chord when the pitches they name are the same, each pitch read as hertz to six decimals, so how a chord was written decides nothing about whether it matches another. A row of the chords that fit reads as pinned when a pinned chord names its pitches. This is what is asked wherever a chord is drawn, pinned, or sounded; a tab's chord history asks its own question, being a record of what was written. **[test]**
- How a chord is written is kept exactly as it was written, and is what its notes and its pitch are named from. Two chords may match and still read differently, as `4:5:6` and `1/1 5/4 3/2` do. **[test]** **[browser]**
- A chord is matched whatever way it is written, so `4/5` and `8/10` are one chord, `4:5:6` and `8:10:12` are one chord, and a chord typed against `C4` and the same chord typed against `261.625565` are one chord. **[test]**
- Two terms landing on one pitch are already one note, so a chord naming a pitch twice matches the same chord naming it once. **[test]**
- Chords naming different counts of notes are different chords. **[test]**
- A row that fits at another pitch after the chord in the field is edited reads as unpinned, and pinning it puts a second chord on the plot at that pitch. **[test]** **[browser]**
- A ratio chord and the same ratio chord carrying an offset are two chords; colons tidied away are no difference at all. **[test]**
- Two spellings of one name are one chord, so a chord pinned as `4:5:6@c4` and the same chord written afresh as `4:5:6@C4` are one pin, drawn once, and each keeps the text it was stored as. **[test]** **[browser]**

## A chord reads the same on the plot, in the strip, and in the table

- Your notes appear on an absolute cents axis, marked by full-height reference lines. **[browser]**
- Each pinned chord holds its own row, labelled with the chord and coloured to match its entry in the strip and its key in the table of chords that fit. **[browser]**
- A chord reads the same wherever it appears — the plot, the strip, and the table — as one run of text: its display text, which reads back into the chord field as the chord it names. A chord played on a scale leads its steps with the divisions they are counted on, as `19(0 6 11)`. **[test]** **[browser]**
- The strip names each chord and no more, how far a chord misses being the table's to say. **[browser]**
- The chord a tab sounds holds a row of its own beneath the pinned chords, filled while a chord is sounding that neither the chord field nor a pinned chord already holds, and holding what was sounded after the sound stops. It reads in the strip as the notes it is made of rather than by name. **[test]** **[browser]**
- Each chord has one entry in the strip however many reasons there are to show it, claimed by the chord in the field first, then in pin order, then by the chord the tab sounds and the chord now sounding. An entry's key is the pin's colour when a pin holds the chord, an upright bar when it is the chord in the field, and a dashed outline otherwise. **[test]** **[browser]**
- The chord now sounding, when neither the chord field nor any pinned chord holds it, is written out and listed in the strip behind a dashed key, its play control showing a stop. It is not drawn on the plot until it is pinned, and it is listed only while it sounds. **[test]** **[browser]**
- A chord now sounding whose written form cannot be worked out is listed nowhere. **[test]**
- That row points at the chord field when the field's own chord is what sounded, so arriving at the tab plays whatever the field now holds. **[test]** **[browser]**
- That chord is drawn in the page's own ink rather than in one of the plot's colours, on a row kept for it beneath the pinned chords. **[browser]**
- The row of the chord making sound is drawn heavier than the rest. No row is heavier while nothing drawn is what is sounding, which is where a chord of its own stands until something on the plot names its pitches. **[browser]**
- A note's drawn position matches its deviation. **[browser]**
- Hovering or focusing any note leads with where it stands in the chord and that note's representation, as `1: 4/3@C4-10`, so hovering gives back whatever the display name shortened, and gives beneath that the quarter tone nearest it and the frequency it lands on. Your own note's frequency and cents and the deviation come with it only where that chord carries one note per note of yours. Which chord it belongs to is the row it is drawn on and is left unsaid. **[test]** **[browser]**
- Deviations are far smaller than the span between notes, so the axis is not expected to show them; the hover readout carries them. **[browser]**
- The plot reserves a row for each of its colours and one more for the chord sounded on arrival, so what is drawn never changes its height. **[browser]**
- The sound is drawn on a square, and the readings beneath it hold their room whether they take one line or two, so the drawing keeps its size however many decimals are shown. **[browser]**
- Up to six ratio chords share the plot. Pinning a seventh is refused with a message rather than replacing one. **[browser]**
- A colour belongs to a chord until that chord is unpinned; unpinning one chord does not repaint the others. **[browser]**
- A pinned chord is held as the chord it is, written out in full and anchored to a pitch that stands on its own, so narrowing the lowest number limit or the tolerance past it leaves it on the plot. **[test]** **[browser]**
- A chord written out in full may carry an offset in cents on any of its whole numbers, and sounds at its anchor pitch times each whole number over the first, each note moved by its own offset. **[test]**
- A pinned chord is let go only when its × or its minus is pressed. Retuning the chord in the field, adding a note to it, taking one away, emptying it, or changing the base note leaves every pinned chord on the plot, on its colour, sounding the same frequencies. **[test]** **[browser]**
- Each pinned chord is drawn on its own notes, so a pinned chord and the chord in the field may carry different counts of notes and share the plot. **[test]** **[browser]**
- The axis spans every note drawn, your own and every chord's, so nothing drawn falls off it. **[browser]**
- The plot is drawn whenever there is anything to draw — the chord in the field or any pinned chord — and gives its message only when there is nothing. **[browser]**
- A tab whose chord field is empty says it is a rest where the plot would otherwise say there is nothing to draw, and says the same in the table window in place of the reason nothing is listed. Pinned chords carrying notes are still drawn, and a plot with no note on it anywhere says the tab is a rest. The strip is listed either way, so the rest keeps its play control while the plot carries its message. **[browser]**
- The pin control beside an empty chord field puts the rest on the plot on the first free colour, and reads as a minus once it is pinned. **[test]** **[browser]**
- A pinned rest is listed in the strip as `rest` on its colour and takes that colour's row on the plot with no note drawn on it. **[browser]**
- Putting a pinned rest into the chord field empties that field and leaves the base note alone. **[test]** **[browser]**
- Two pinned chords are told apart by their own display texts, each carrying whatever anchor it stands on, so no chord is given a pitch it did not already say. **[test]** **[browser]**
- A pinned chord that no slot holds carries a × in the strip that takes it off the plot. **[test]** **[browser]**
- A pinned chord that a slot holds — the chord the field holds, the chord the tab sounds, or the chord now sounding — carries a minus instead, which takes its pin away and leaves it where its slot puts it, its colour going back to the free ones and the other pins keeping theirs. **[test]** **[browser]**
- Such an entry never carries a ×, no press being able to take a chord off the plot while its slot holds it. **[test]** **[browser]**
- A ratio chord and a chord played on a scale are drawn, named, sounded, and let go the same way, the plot knowing only that a chord lands on a pitch per note. **[test]**

## Playing the tabs in turn

- Playing or stopping any chord by hand stops the walk through the tabs, leaving that chord sounding. **[browser]**

- The autoplay control plays the tabs in turn from the tab in front, each sounding the chord it sounds on arrival, so a run picks the progression up where the reader is standing. **[test]** **[browser]**
- A tab in front that the run leaves out gives way to the first tab the run does cover. **[test]**
- Picking out several tabs narrows the run to those; with one tab picked out the run covers every tab, since moving to a tab picks out that tab alone. **[test]** **[browser]**
- A tab whose chord field is empty holds its beats without sounding the chord before it. It sounds the chord it sounded last where that chord carries its own pitch, and falls silent where what it sounded last was the chord in its own field. **[test]** **[browser]**
- A run through the tabs passes over a tab held for zero beats: it is neither brought to the front nor sounded, whether or not it holds a chord. **[test]** **[browser]**
- Playing from the first tab starts at the first tab held for more than zero beats. **[test]**
- Pressing play with every tab of the run held for zero beats sounds nothing. **[test]**
- Moving to a tab held for zero beats by hand sounds it as any other tab does, a count of zero belonging to the run rather than to the tab. **[browser]**
- A tab is held for its own beats at the page's speed in beats each minute. **[test]**
- The tab in front follows what is heard, and the tabs picked out stay picked out throughout. **[test]** **[browser]**
- Playing stops after the last picked-out tab, silencing what was sounding. **[test]**
- Pressing the control again stops what is playing. **[test]** **[browser]**
- Playing from the first tab starts again whether or not the tabs were already playing. **[test]**
- A control in the Sound Bar, beside the one that plays from the tab in front, plays the tabs in turn from the first tab of the run, and names the shortcut that does the same. **[test]** **[browser]**
- Playing from the first tab starts at the first tab the run covers, so a run narrowed to tabs picked out starts at the first of those rather than at the first tab of the strip. **[test]** **[browser]**
- A tab left out of a picking of several is passed over. **[test]**
- While the tabs are playing in turn, arriving at a tab does not sound it a second time. **[browser]**
- A run holds a staccato tab for its own beats: the chord sounds for the staccato share of them and the rest of the hold is silence, so the progression keeps its time and the chord is heard with air after it. **[test]** **[browser]**
- A chord cut short by staccato fades out over the same hundredth of a second any chord ends on, and leaves nothing sounding: the play controls show a play mark again and no row on the plot is drawn heavier. **[browser]**
- A staccato tab is heard short only in a run through the tabs. A chord the reader asks to hear on such a tab — a results row, a pinned chord, the control beside the chord field, the strip's first entry, arriving at the tab, the shortcut that sounds the tab in front, or a chord played again because the sound follows the chord field — sounds until something stops it, as it does on any other tab. **[test]** **[browser]**
- A staccato note is never shorter than its own attack and fade together, so a short beat at a fast tempo is still heard at the level it was struck at. **[test]**
- A run stopped part-way through a staccato tab takes nothing away from the chord that follows: a cut reaches only the chord it was set for. **[test]** **[browser]**
- A run through the tabs passes over a tab held for zero beats whatever its ending says, so a staccato tab held for no beats is never sounded and never cut. **[test]**

## Hearing a chord

- The Sound Bar says what share of a staccato tab's hold is heard, from 5% to 95% in steps of five, opening at 50%, and it is shared by every tab. **[test]** **[browser]**
- The staccato share moved, the tempo changed, or the beats retyped while a chord is sounding leaves that chord's own cut where it was set; the next chord the run plays takes the new numbers. **[test]**
- The staccato share is a setting, so Ctrl+Z leaves it where the reader put it; a tab turned to staccato is that tab's work, so Ctrl+Z reaches it. **[test]**

- Each note of the chord has a volume of its own, moved by a slider standing under the number of its place in the chord, the places running in the order the chord's terms are written. **[test]** **[browser]**
- A note stands halfway between silent and full until the reader moves it. **[test]**
- Pointing at a note's number names that note at once, in the same readout the frequency comparison uses for a note hovered on it, standing above the number and giving the note's display name alone. **[test]** **[browser]**
- Focusing a note's volume slider names that note the same way, so the note being moved is named while a keyboard or a drag moves it. **[test]** **[browser]**
- The name goes as the pointer leaves the number or the slider loses focus, with no wait either way. **[test]** **[browser]**
- A note's name is drawn on one line however long it is, reaching past the panel's edges rather than wrapping or being cut. **[browser]**
- The note faders take the room between the chord volume fader and the tab's fields. They stand a fader's width apart until there are more notes than that room holds, and then divide it evenly and draw closer and narrower rather than past the edge of the card or into the fields, so a chord of sixteen notes is drawn inside the card. **[browser]**
- The note volumes set the balance between the notes of a chord without changing how loud the chord is: moving one note moves that note against the others, and the chord goes on sounding at the loudness its notes together ask for. **[browser]**
- How loud a chord sounds does not depend on how many notes it has: chords of one, three, and six notes at their usual volumes are equally loud. **[test]** **[browser]**
- A chord of three notes at their usual volumes is the point the loudness is anchored at, so it sounds exactly as loud as it did before chords were levelled. **[test]**
- A chord where one note stands well above the others is as loud as the smaller chord it amounts to. **[test]**
- A note outside hearing leaves the chord and is not counted, so a chord of four notes with one above hearing is as loud as any chord of three. **[test]**
- A note rung from the plot sounds at one voice of a two-note chord. **[test]** **[browser]**
- A large chord, above all on a rich sound and at a high output volume, can pass full scale and crackle. The output volume is what holds it back. **[browser]**
- The chord in the tab has a volume of its own, a taller fader standing at the left of the card's lower band and parted by a rule from the note faders and the tab's fields beside it, which moves how loud the whole chord sounds without touching the balance between its notes. **[test]** **[browser]**
- The chord volume opens halfway, where the chord sounds exactly as loud as its notes alone make it, and reaches silence at the bottom and four times that amplitude at the top. **[test]** **[browser]**
- The chord volume tracks loudness rather than amplitude, so it is squared the way the output volume is. **[test]** **[browser]**
- A tab's chord volume applies to everything that tab sounds: the typed chord, a ratio chord from the results, a pinned chord, and the chord the tab sounds on arrival. **[browser]**
- A chord volume moved while a chord is sounding is heard as it moves. **[browser]**
- A chord volume at silence leaves the tab sounding nothing while it goes on holding its chord, searching, being drawn, and being named after its notes; a run through the tabs holds it for its beats with the output silent. **[test]** **[browser]**
- A tab's chord volume is its own: it is kept with the project, carried by a tab opened as a twin, and stands halfway on a project opened from a document written before chords had one. **[test]** **[browser]**
- Above halfway a chord can pass full scale and distort. The fader carries a mark where that begins, given the volume and the sound the Sound Bar is set to and how far this chord reaches past them, and carries none while the whole fader fits under full scale. A sound reaching further than a sine brings the mark down the fader. How far a sound you built reaches is worked out from its own harmonics, so the mark moves up the fader as a harmonic is made quieter and down it as one is added. **[test]** **[browser]**
- A volume moved while a chord is sounding is heard as it moves. **[browser]**
- A bend moved while your own chord is sounding is heard as it moves: the notes already sounding are retuned, with no fresh attack and no restart of the drawing, and the square control beside the chord field keeps the sounding colour. **[browser]**
- A bend moved while a chord carrying its own frequencies is sounding leaves that sound exactly as it is. **[browser]**

- Volume, sound, and how long a slide takes stand with the speed the tabs play at, one output being what they all describe. **[browser]**
- Opening a tab puts the cursor in its chord field with the whole chord selected, so typing replaces it. **[test]** **[browser]**
- With the page set to play the chord on moving tab, opening a tab sounds the chord the tab it came from sounded last, straight away. **[test]** **[browser]**
- Every ratio chord in the results table plays, as does every pinned chord in the strip. **[browser]**
- Your typed chord plays from two controls: the square control beside the chord field, and one at the left of the strip's first entry, which is the chord in the field. **[browser]**
- The play control beside the chord field carries a rest symbol while that field is empty, in place of the play triangle and the stop square, and is pressable. Pressing it plays the rest: whatever was sounding stops, nothing starts, and the chord field becomes what the tab plays. **[test]** **[browser]**
- The play control beside the chord field is unavailable while the field holds text that will not read and nothing is sounding, and stops the sound while something is. **[test]** **[browser]**
- A rest is a chord with no notes: it is pressed, chosen as what a tab plays, put on the plot and taken off it as any chord is, and playing it leaves nothing sounding. **[test]** **[browser]**
- Two rests are one chord wherever the app asks, so a rest is pinned once. **[test]**
- Pressing the rest is a change Ctrl+Z reaches: taking it back puts back what the tab played before and leaves the sound as it is. **[test]**
- A rest is never written into a tab's chord history. **[test]**
- That control shows a stop while anything is sounding, save on an empty field, where it keeps the rest symbol and its plain ink. It is grey rather than the sounding colour while what is sounding is a pinned chord or a chord of its own rather than the chord the field holds, and pressing it then silences the sound. A chord edited since it started does not leave it grey while the sound is set to follow the chord field, the sound having moved with the edit and stayed the field's chord. **[browser]**
- The strip's first entry is the chord in the field, and carries a play control at its left, named after the notes it will sound. The entry and its control appear together whenever the chord field reads, an empty field included, where the entry is named `rest` and its control carries the rest symbol. **[test]** **[browser]**
- That control plays the field's chord straight away whatever else is sounding, as every other entry in the strip does, so a pinned chord and your own chord are flipped between in one press each way. **[browser]**
- It shows a stop only while what is sounding is the chord the field holds, and pressing it then silences the sound. **[test]** **[browser]**
- Pressing it is reaching for the output by hand: it stops a run through the tabs, and the tab remembers your chord as what it sounds on arrival. **[browser]**
- Pressing a note on the plot rings that note alone for a moment, leaving the chord already sounding untouched. **[browser]**
- A ratio chord sounds at its fundamental times each of its integers. **[test]**
- Your typed chord sounds at the reference pitch shifted by each note's cents. **[test]**
- The pitches sounded match the cents drawn. **[test]**
- Chords sound until stopped, then fade out over a hundredth of a second — short enough to be heard as an ending, long enough that the sound never clicks. There is no fade length to set. **[browser]**
- Starting a chord takes the output from whatever was sounding, and the button of the sounding chord shows a stop control. **[browser]**
- Volume and sound take effect on the chord already sounding. **[browser]**
- Volume tracks loudness rather than amplitude. **[browser]**
- Notes outside 20 Hz to 20 kHz are dropped, and a chord left with nothing audible does not claim to be playing. **[test]**
- Playing a chord from the results table does not also pin it. **[browser]**

- The Sound picker offers nine built-in sounds — sine, triangle, sawtooth, square, organ, clarinet, harmonic stack, soft square, and soft sawtooth — and beneath them every sound this project holds, by name. **[test]** **[browser]**
- A built-in sound holds an exact steady pitch, built from partials at whole multiples of the note, so a note never wavers or beats against itself. A sound whose harmonics you have placed off the whole multiples beats against itself, which is what placing them there is for. **[test]**
- Every sound is matched to the same loudness, so switching sound while a chord is sounding changes the tone and not the level. **[test]** **[browser]**
- Organ, clarinet, and harmonic stack carry harmonics a sine has not, so two notes sharing a harmonic lock audibly still when the interval is just and beat at a countable rate when it is missed. Which intervals a sound shows follows the harmonics it holds: organ and harmonic stack show a fifth, while clarinet, soft square and square, holding odd harmonics only, show the intervals whose two whole numbers are both odd, such as a just major sixth. **[browser]**
- Soft square holds the same harmonics as square, and soft sawtooth the same as sawtooth, with the phases spread; the beating between notes is therefore the same and only the edge of the tone differs. **[test]** **[browser]**
- A note rung on its own from the plot uses the chosen sound. **[browser]**
- A sound carries no partial at or above half the sample rate at the note being played, so a high note sheds the partials that would fold back down against it. Soft square and soft sawtooth therefore carry fewer partials the higher the note, and are matched to the same loudness throughout. A sound you built sheds its high harmonics the same way, so a harmonic at 40× is dropped from a note high in the range and kept low in it. **[test]** **[browser]**

- The Sound Bar carries a setting for the sound to follow the chord field while playing, off until it is turned on. **[test]** **[browser]**
- While it is on, a chord already sounding is played again at once whenever what it sounds at changes: a chord kept, a base note kept, a change taken back or put forward, or a chord picked out of the chord history. **[test]** **[browser]**
- The chord that is sounding stays the chord that is sounding: one carrying its own pitch goes on sounding it, and the sound never swaps to the chord in the field while the sounding chord can still be worked out. **[test]** **[browser]**
- A sounding chord that cannot be worked out against what the field now holds gives way to the chord in the field, which the tab then remembers as what it sounds. **[test]**
- A chord the app cannot read leaves the sound exactly as it was, and says what it could not read above the chord field. **[test]**
- The setting neither starts a sound nor stops one: with nothing sounding, every one of those changes is silent. **[test]** **[browser]**
- A change the sound follows stops a run through the tabs and leaves the chord just played sounding, as reaching for a play control does. **[test]** **[browser]**
- Moving to another tab is not the field changing, so it plays no chord again and stops no run. **[test]** **[browser]**
- With the setting off, a chord goes on sounding the pitches it started on however the field is edited. **[test]** **[browser]**
- A chord chosen by hand while the setting is on is played once, the choosing having played it. **[test]** **[browser]**

- The sound is called your chord exactly while the chord field in front of the reader holds what is sounding. Once that field holds a different chord — edited, its base note moved, a change taken back, or another tab come to — what is sounding is a chord of its own, belonging to no field and no pin, and is called by the written form of the chord it is sounding, so it can be put on the plot and a pinned chord naming its pitches shows a stop. **[test]** **[browser]**
- That written form is the chord the field held while the sound was still the field's, so it names the pitches that are sounding. Where that chord has no written form the sound is called by a name kept apart from every chord written out, and is listed nowhere. **[test]**
- A sound becoming a chord of its own, or becoming your chord again, is silent: the same pitches go on sounding from the moment they started, so the drawing of the sound does not jump. **[test]** **[browser]**
- A field coming back to the pitches that are sounding calls the sound your chord again, so taking an edit back puts the sound back in the field's hands. **[test]** **[browser]**
- A field holding no chord that reads leaves the sound called what it was called, there being no other chord for the field to hold. **[test]**
- A chord of its own is never remembered as what a tab sounds on arrival, that slot going on pointing at the chord field, so arriving at the tab plays whatever the field then holds. **[test]**

## Sliding from one chord into the next

- The Sound Bar says how long a chord takes to slide into the next, from none at all to half a second, and is shared by every tab. **[test]** **[browser]**
- Each tab says how its own chord ends, from a picker beside its beats: it glides out into whatever starts after it, it stops and lets the next chord strike fresh, or it is staccato and is heard short while the tabs play in turn. A tab opens gliding out. **[test]** **[browser]**
- A chord starting while another is sounding slides into it when the glide length is above nothing and the tab the sounding chord was started on glides out: the notes already sounding stay sounding and travel to the new pitches, with no fresh attack and nothing cut loose. **[browser]**
- With the glide length at nothing, or where the tab the sounding chord was started on ends with stop, a chord starting replaces whatever was sounding: the old chord fades out over that same hundredth of a second while the new chord attacks, so two chords are never heard together. **[browser]**
- The ending read is the one belonging to the tab the sounding chord was started on, so a run through the tabs reads the tab just left, while pressing one chord after another on a single tab reads the tab in front. **[test]**
- A chord whose tab has since been deleted is followed by a chord struck fresh. **[test]**
- A chord starting from silence attacks, whatever the glide length says. **[test]** **[browser]**
- The slide is even in cents, so every note covers the same musical distance at each moment and all of them arrive together. **[browser]**
- Notes are paired by nearest pitch, the nearest pair taken first, and voices may cross: two notes a hundred cents apart sliding to a pair fifty cents below and thirty cents above end with the lower voice above the upper one. **[test]**
- A note with no note to slide to holds its pitch and fades to silence across the slide; a note with no note to come from fades in at its own pitch across the slide. **[test]** **[browser]**
- The note gains ramp across the slide, so a chord changing size stays as loud as it was and no gain steps. **[browser]**
- A slide broken into by another chord starts again from where the notes have got to. **[browser]**
- A chord arriving on the pitches already sounding moves nothing and attacks nothing. **[browser]**
- A chord arriving with no note within hearing stops the sound, there being nothing to slide to. **[test]**
- Sliding is how every chord takes over from another: walking the tabs, arriving at a tab, playing a chord from the plot or the results table, playing the typed chord, and a chord played again because the sound follows the chord field. **[test]** **[browser]**
- A tab ending with stop is followed by a chord struck fresh however generous the glide length, which is how a phrase is heard to begin again, and the reader marks that boundary on the chord the phrase ends on. **[test]** **[browser]**
- A tab ending with staccato is followed by a chord struck fresh however generous the glide length, there being silence for that chord to start from. **[test]** **[browser]**
- A tab's ending says where its chord goes when another chord follows it. Where none does — the end of a run, the reader pressing stop, a rest arriving — the sound fades over the same hundredth of a second every chord ends on, whatever the ending says. **[test]** **[browser]**
- How a tab's chord ends is part of that tab's work, so Ctrl+Z reaches it; the glide length is a setting, so Ctrl+Z leaves it where the reader put it. **[test]**

## A field keeps what is typed only once the reader has finished with it

- A field keeps what is typed only once the reader has finished with it: on Enter, or on leaving the field. Nothing on the way to an entry is searched, drawn, sounded, or kept in the chord history. **[browser]**
- Every field standing for part of the work — the chord, the pitch it is written against, the beats, and the five search settings — hands its half-typed text to the page, so Ctrl+Z reaches it. A field holding its own draft would go on showing what was typed after a change was taken back, then keep it on leaving, landing a change the reader never asked for and putting what lay ahead out of reach. **[test]** **[browser]**
- Each field is a run of its own, so typing in one and then another is two changes. **[test]**
- The fields that stand for a setting rather than for the work — the decimals, the bpm, a project's name — keep their own drafts, undo not reaching them either way. **[test]**
- A half-typed chord is not saved: a fresh visit opens on the last chord kept. **[test]** **[browser]**
- A dead key or an input method builds its character in the field alone, and shortcuts pressed part-way through it are left to the composition. **[test]**
- Escape puts back what the field held. **[browser]**
- A change from elsewhere — undoing, opening a project, moving tab, putting a chord in the field from a row — takes the field with it. **[browser]**
- A number field writes what it keeps plainly, so `00032` settles as `32`. **[test]** **[browser]**
- A number field given something it cannot keep — outside its range, or not a whole number — puts back the value it held, and so does one given nothing at all, except the highest limit, where an empty box is the setting itself and means no limit. **[test]** **[browser]**
- Sliders and pickers keep their changes as they are made, since dragging a volume that only took effect on letting go could not be heard. **[browser]**

## Each tab keeps a chord history

- A chord joins its tab's chord history as it is entered, so the partial entries typed on the way to it are not kept. **[browser]**
- A chord joins the chord history with the pitch it was written against, since the same chord means other notes against another pitch. **[test]** **[browser]**
- The same chord written against another pitch is an entry of its own. **[test]** **[browser]**
- Picking a chord out of the chord history puts its pitch back in the reference field along with it. **[test]** **[browser]**
- Each entry states the pitch it was written against, as `@C4`. **[browser]**
- A chord joins the chord history in one written form whatever way it was typed, and so does the pitch beside it: terms parted by single spaces, the colons that part no two whole numbers gone, and every note name carrying a capital letter, so `c4, e4, g4` and `C4 E4 G4` join as one entry. The commas, the stray colons and the small letters a reader types are theirs alone, and what the fields hold while they work is left as they wrote it. **[test]** **[browser]**
- The written form reads as the same chord it was typed as. **[test]**
- Chords kept before the pitch was written beside them are taken to have been written against the pitch their own tab holds. **[test]** **[browser]**
- An entry that cannot be read as cent values never joins the chord history. **[test]** **[browser]**
- The chord history holds each chord-and-pitch once: settling on a chord already in it moves that entry to the top rather than adding a second. **[test]** **[browser]**
- The chord the fields hold is the newest entry, whether it was typed into the field or picked out of the chord history. **[test]**
- Moving an entry to the top adds no entry, so a chord history holding its forty loses none of them when a chord already in it is returned to. **[test]**
- The oldest entries drop off past forty. **[test]**
- The chord history is a record of what was written, so two entries are the same entry when the chord and the base note come to the same written form. Chords that sound alike but are written differently are entries of their own, so `4:5:6` and `1/1 5/4 3/2` are two entries, and `4:5:6` against `C4` and against `261.625565` are two entries, while two spellings of one written chord — `c4 e4 g4` and `C4 E4 G4`, or a base note typed `c4` and one typed `C4` — are one. **[test]** **[browser]**
- A chord history saved before this rule opens formatted, with entries that have come to the same chord-and-pitch collapsed onto one, keeping the newest of their places, and every entry still naming the pitches it always named. **[test]** **[browser]**
- A tab's chord history is its own and is not carried into a new tab. **[test]**
- A control beside the chord field opens the tab's chord history, newest first, marking the entry the fields are showing. **[browser]**
- Picking one puts it and its pitch in the fields and moves it to the top, adding no entry, the chord picked already being in the history. **[test]** **[browser]**
- That control is unavailable while the tab's chord history is empty. **[browser]**

## One press of Ctrl+Z takes back one change, wherever it was made

- One history covers the whole page rather than one tab each, so Ctrl+Z takes back the last change made anywhere in it. **[test]** **[browser]**
- Taking back a change made on another tab brings that tab to the front, so the change is seen going. **[test]** **[browser]**
- However many times Ctrl+Z is pressed, the same number of Ctrl+Shift+Z presses brings the page back exactly as it was, including anything changed in between that records nothing of its own. **[test]**
- Opening a tab, closing one, moving one, renaming one, colouring the picked-out tabs, pasting tabs, pinning and unpinning a chord, keeping a chord or a pitch or a per-tab setting, and picking a chord out of a tab's chord history are each a change of their own. **[test]**
- Taking back a chord picked out of the chord history puts back both the fields and the order the history stood in. **[test]**
- Dragging a note's volume, or a tab's chord volume, is one change however far the fader travels, a pause of about half a second parting one drag from the next. One note's drag is apart from another's, a chord volume's is apart from any note's, and one tab's is apart from another's. **[test]** **[browser]**
- A burst runs on through anything that records nothing of its own, so ranking the chords another way part-way through a drag does not break it in two. **[test]**
- Closing a tab and taking it back brings it whole: its chord, its pins, its colour, its name, and its chord history. **[test]** **[browser]**
- Settings are left alone by taking a change back: the decimals, the concert pitch, the column the chords are ranked by, whether the anchor note goes in the base note field, the output settings, the bpm, the play-on-arrival setting, and how much sound the circle plot draws all stay where the reader put them. **[test]** **[browser]**
- Whether the sound follows the chord field is a setting, so Ctrl+Z leaves it where the reader put it. **[test]**
- Moving between tabs is not itself a change, and neither is filling the clipboard or a run through the tabs moving on a beat. None of them puts what lies ahead out of reach. **[test]**
- Playing a chord is a change of its own that Ctrl+Z reaches. Taking it back changes what the tab sounds on arrival and leaves the sound exactly as it is, neither starting nor stopping it. **[test]** **[browser]**
- A page asked for what it already shows records no change, so Ctrl+Z never appears to do nothing. **[test]**
- Undo and redo hold still at either end rather than wrapping. **[test]** **[browser]**
- A fresh change drops whatever lay ahead of it. **[test]**
- Opening a project starts the history over: the work it replaces is not reachable by Ctrl+Z. **[test]** **[browser]**
- The history reaches two hundred changes back, the oldest dropping off past that. A press of Ctrl+Z answered by a press of Ctrl+Shift+Z loses none of them. **[test]**
- The history is not saved: a fresh visit starts with nothing behind it. **[browser]**
- Taking a change back stops a run through the tabs, which would otherwise move off the tab the change was made on at the next beat. **[browser]**
- Ctrl+Z reaches the page while a field has the caret, rather than the field's own text. **[test]**
- Typing into the chord field is taken back one burst at a time: letters typed without a pause of about half a second go together, and one press puts back what stood before the burst, with the caret back in the field. **[test]** **[browser]**
- Typing a chord and pressing Enter is one press of Ctrl+Z, not two: keeping a field belongs to the typing that led to it. The same chord put in the field from a button is a change of its own. **[test]** **[browser]**
- Pressing Enter ends the run, so a second entry typed straight after the first is a change of its own however soon it comes. **[test]** **[browser]**
- Retyping what a field already holds is one change, not a burst followed by a discard, and leaving such a field lets the caret go. **[test]** **[browser]**
- Escape throws what was typed away as a change of its own, so one press of Ctrl+Z brings it back. Typing resumed afterwards does not join it. **[test]** **[browser]**
- Moving to another tab keeps what stands half typed, against the tab it was typed in. Leaving a field is leaving a field, whether by pressing Enter, clicking away, or going to another tab. **[test]** **[browser]**
- An entry the field would not have kept is thrown away by moving tab, as it is by leaving the field any other way. **[test]**
- Typing and then moving tab is one press of Ctrl+Z, and the press brings that tab back to the front. **[test]** **[browser]**
- A half-typed chord stands through playing a chord and through a run of the tabs, a run moving the tab in front without the reader having left anything. It waits for its own tab to come round rather than showing against another tab's chord, and is kept by nothing done on any other tab. **[test]** **[browser]**
- Undo and redo controls sit in the header, before the ones that open windows, each naming its shortcut, and their centres line up with the controls beside them though they are the smaller pair. **[test]** **[browser]**
- Each is unavailable when there is nothing behind or nothing ahead, so a press that reached something out of sight is told apart from one that reached nothing. **[browser]**

## Everything on the page comes back on the next visit

- Every tab and everything in it comes back on the next visit: the chords as they were typed, how far each is bent, how each ends, how each tab searches, its pinned ratio chords, the chord each sounded last, its chord history, which tab was in front, the output settings including how long a slide takes, the play-on-arrival setting, and how much sound the circle plot draws. **[test]** **[browser]**
- A project written before a chord could be bent opens with every tab unbent, where it sounds exactly as it did. **[test]**
- A project written before chords slid into one another opens with no slide at all and every tab gliding out, so it sounds exactly as it did until the reader asks for a slide. **[test]**
- A project written while each tab said whether it glided in opens with each tab ending as the tab after it began: a tab whose successor was struck fresh ends with stop, and every other tab glides out, so a run through the tabs sounds exactly as it did. **[test]**
- A project written before a staccato share could be set opens at 50%, with every tab keeping the ending it holds, so it sounds exactly as it did. **[test]**
- A chord is saved as the text that was typed, so a chord written as whole numbers comes back written that way. **[test]**
- A project written before the terms-first spelling opens with every chord in it rewritten to it: the chords pinned, the chord each tab sounds, each tab's chord field, and every chord history entry. **[test]**
- A project written before a base note had to carry its unit opens with each base note reading the pitch it always did, in the tab and in every chord history entry. **[test]** **[browser]**
- A project written before the lowest number limit meant the lowest whole number alone opens with every tab's limit at no more than 24, so a limit that used to bound every whole number of a chord no longer lets the lowest note climb to it. A tab holding 24 or less opens on the number it held. **[test]** **[browser]**
- A project holding a limit above 24 is brought down once and written back, so raising the box again afterwards is kept across visits. **[test]** **[browser]**
- A saved limit that is not a whole number the box would keep still has its project turned down, rather than being brought down to 24. **[test]**
- A project written before the limit could be bounded opens with every tab's highest-limit box empty, so it finds exactly what it always found. **[test]**
- A saved highest limit that is neither empty nor a whole number the box would keep has its project turned down. **[test]**
- A project written before ratios could be searched for opens with every tab's ratios box empty, so it finds exactly what it always found. **[test]**
- A saved ratio search that is not a run of text has its project turned down. **[test]**
- A project written while a fade length could be set opens with that setting dropped, its chords fading out over the same hundredth of a second as a chord made today, and everything else it holds untouched. **[test]**
- Saving waits for a pause in typing, so a chord is not written letter by letter, and a page closing during that pause still saves what was typed. **[browser]**
- A first visit opens one tab holding the example chord — a supermajor seventh chord written in cents — and the default settings. **[test]** **[browser]**
- The example chord reads as a chord and is found by the search under the default lowest number limit and tolerance, which put `14:18:21:27` at the head of the ratio chords, so a first visit opens on results rather than on an empty table. **[test]** **[browser]**
- A saved project that cannot be read — not JSON, not this app's, missing or mistyped fields — is treated as a first visit rather than loaded in part. **[test]** **[browser]**
- A number a project holds is turned down unless its own field would keep it, so a hand-written lowest number limit of a thousand or a scale of half a division cannot get in where typing one could not. **[test]**
- A saved tab in front that is no longer among the tabs is repaired to the first tab. **[test]**
- A browser that refuses storage still runs, and forgets everything between visits. **[test]**

## Keeping projects by name

- Every way of keeping or opening a project sits in one menu beside the title, which also shows the name the work on the page is kept under, or that it has none. **[browser]**
- A menu closes on a press outside it or on Escape, and stays open under a press on its own items. Focus leaving does not close it, since a press on a control does not give it focus on every browser and the item would be taken out from under the press. **[browser]**
- Saving the work asks for a name the first time, and keeps it under that name from then on. **[browser]**
- Saving under a name already kept says so before it replaces what that name holds. **[browser]**
- Saving under a new name carries the work on under it; what the old name holds stays where it is. **[browser]**
- While a project is open its work is kept under that name as it changes, so nothing has to be pressed to keep it. **[test]** **[browser]**
- Each project is kept on its own, so saving one leaves the others as they were. **[test]**
- Opening a project puts everything it holds on the page: its tabs, their chords, what each searches with, what is pinned, and the settings shared between them. **[test]** **[browser]**
- **New project** in the Project Menu puts a fresh project on the page: one tab holding the example chord, the default settings, nothing pinned, and no name. **[test]** **[browser]**
- Starting a new project while the work is kept under a name asks nothing, and what that name holds stays where it is. **[test]** **[browser]**
- Starting a new project while the work has no name asks first, saying the work is kept under no name; cancelling leaves the page exactly as it was. **[test]** **[browser]**
- A new project cannot be taken back by Ctrl+Z, as opening a project cannot, since the work it replaced is no longer on the page. **[test]**
- The list of projects gives every one kept in this browser with when it was last saved, the newest first, and marks the one on the page. **[test]** **[browser]**
- A project is thrown away only after the asking is answered, and throwing one away leaves the others alone. **[test]** **[browser]**
- A project the browser holds nothing readable under, or that it refuses to keep, is said to be unreadable or unkept rather than passed over in silence. **[test]** **[browser]**

## Keeping a project as a file

- The whole project downloads as one file from the menu, laid out to be read and edited by hand. **[test]** **[browser]**
- The file's own name carries the project's, cut down to what a file name can hold. **[test]**
- Opening a project file replaces everything on the page with what the file holds. **[test]** **[browser]**
- A file brings no name with it: the reader is asked what to keep it under, warned when that name is already taken, and the name written in the file is ignored. **[test]** **[browser]**
- A project file dropped anywhere on the page opens the same way a picked one does. **[browser]**
- The picker is opened by a press on the file field's own label rather than by script, since a picker asked for by script can be turned down without a word. **[browser]**
- A project can be copied out as text and opened again from text, so a browser that refuses file pickers or downloads can still carry a project in and out. **[browser]**
- Text that is not a project says so in the window it was pasted into, leaving the page as it was. **[browser]**
- A downloaded project opened again gives back exactly what was saved. **[test]**
- The file names the format and the version it was written under, and stamps when it was written. **[test]**
- A file that is not this app's project, or one written under a later version, is refused with a message rather than read in part. **[test]** **[browser]**
- A project written under an earlier version is carried forward one version at a time, so no step has to know about more than the shape before it. **[test]**
- A field the earlier version had no answer for takes a value that loses nothing rather than a guess. **[test]**
- A project saved before a whole number carrying no colon became a step opens on the pitches it always had: a lone whole number standing on a pitch is carried forward as that pitch, so a pin drawn at −1200 cents is still drawn at −1200 cents. **[test]**
- Entries written before the format carried its name are read as its first version, so work saved by earlier releases still opens. **[test]**
- The same project is written to the browser and to a file, so a file opened in another browser brings the whole page with it. **[test]**
- Word of a project being saved, opened, or refused stands in the header under the Project Menu that was asked for it. Word of something that went well clears itself after a few seconds; word of a problem waits until something else takes its place. **[test]** **[browser]**
- A window over the page — the list of projects, or the asking for a name — moves nothing underneath. **[browser]**

## Reaching the shortcuts

- The shortcuts and how a chord is written are reached from one Help control, in a window over the page. **[browser]**
- Every window over the page holds its content clear of its border on all four sides. **[browser]**
- No window is taller than the window it opens in: on a short window its content scrolls under a title that stays put, and on a tall one it shows its whole length. **[browser]**
- The page itself carries no explanation beyond the labels on its controls. **[browser]**
- Every shortcut is declared once, in one list. The handler that listens for keys and the list shown on the page both read it, so a shortcut cannot work undocumented or be documented without working. **[test]** **[browser]**
- No two shortcuts claim the same action. **[test]**
- Undo answers to Control or Command alike, so one binding suits either keyboard. **[test]** **[browser]**
- The tabs are stepped through with the bracket keys under Control or Command, and the tab itself is moved by holding shift as well. The braces those keys produce under shift are read the same. **[test]** **[browser]**
- A key pressed without its modifiers, or with extra ones, does nothing. **[test]**
- Shortcuts are written with the symbols the reader's own keyboard carries. **[test]** **[browser]**
- Shortcuts work while a field has focus, since each one acts on the chord in front of the reader rather than on the field's text. **[browser]**
- Copying and pasting tabs act only while a tab in the strip holds the keyboard focus, which a tab takes when it is pressed. Every other shortcut works wherever the reader is. **[test]** **[browser]**
- Ctrl+C and Ctrl+V are left to the browser everywhere else — in a field, over anything selected on the page, and with nothing focused at all — so whatever is selected can be copied out of the page and any field can be pasted into. **[test]** **[browser]**
- A tab holding the focus wins over anything selected on the page, so the shortcut never fails where it is asked for. **[test]**
- Copying tabs leaves the system clipboard exactly as it was, so nothing about a tab can turn up in a field pasted into afterwards. **[browser]**
- A control that does what a shortcut does names that shortcut, in what it says on hover and in what it is called aloud alike, so pointing at a control teaches the key and a reader who hears the page is told it too. **[test]** **[browser]**
- A control that does something a shortcut does not do exactly names no shortcut: the plus at the end of the strip, which puts a tab after the last rather than beside this one, and the control that plays the tabs in turn, which starts a run rather than sounding the tab in front. **[test]** **[browser]**
- The shortcut a control names is written from the same one declaration the shortcut list reads, so a control cannot name a key that has moved. **[test]**
- A control that is unavailable still says what it does and names its shortcut on hover, since that is when a reader is most likely to point at it. **[browser]**

## Putting a ratio chord in the chord field

- Every results row carries a control at its end that replaces the chord field with that ratio chord's own whole numbers, on the pitch it sounds at — `4:5:6@440Hz`, never cent values rounded off — and takes the bend back to none, that pitch being where the chord sounded with the bend on it. What is heard does not change across the press. **[test]** **[browser]**
- Every chord in the strip above the plot carries the same control, pinned or not. An entry the chord field itself holds carries none, that field already holding the chord. **[browser]**
- The pitch is where the chord's lowest note sounds, written to at most six decimals. **[test]**
- Searching it again finds the same ratio chord with no error, since whole numbers keep the chord exact. **[test]**
- Using that control does not also pin the row. **[browser]**
- The pitch a chord stands on is left off the chord text when it says what the tab's base note already says, so a chord held on the first note of a C4 tab is written into the field as `4:5:6`. **[test]** **[browser]**
- With **Put the anchor note in the base note field** turned on in the Settings window, the control writes the chord's terms into the chord field and the pitch it stands on into the base note field, and the chord sounds the same pitches it was drawn at. **[test]** **[browser]**
- With that setting off, which is how it opens, the pitch stays in the chord text and the base note field is untouched. **[test]** **[browser]**
- Both fields are written in one change, so one press of Ctrl+Z puts both back, and the bend goes back with them. **[test]** **[browser]**
- A chord landing in the fields clears a chord standing half typed, as keeping one in the field does. **[test]**

## Seeing the sound itself

- The plot draws the sound that reached the output, tapped on its way there. **[browser]**
- The last stretch of it is wrapped around a circle that turns once per cycle of the lowest note sounding, following that note as it slides. **[test]** **[browser]**
- Samples a whole number of base-note cycles apart land on the same angle, so a partial that is a whole multiple of the base note holds still while anything else drifts round. **[test]** **[browser]**
- Angles count the cycles the lowest note has turned through since it began, so a chord struck from silence starts at the top of the circle and is drawn the same way every time it is struck. **[test]** **[browser]**
- A chord reached by sliding is anchored the same way, its lowest note's cycle beginning at the top, and the figure turns and changes shape continuously across the slide rather than jumping at either end. Its notes carry the phases they arrived with, so the shape it settles into depends on the chord it came from rather than matching the same chord struck from silence. **[browser]**
- Angles do not come from a sample's place in the stretch on screen. That stretch slides forward continuously, so measuring from its start would turn the whole figure a little every frame — a chord that should hold still would appear to drift. **[test]** **[browser]**
- The newer half of the stretch is drawn at full strength and the older half fades evenly away, giving the figure a trail. The trail is a share of the stretch rather than a fixed length, so it stays in proportion however much sound is drawn. **[test]** **[browser]**
- Distance from the inner edge is squared amplitude, so a sample half as loud sits a quarter of the way out, and a swing either way reads the same. **[test]**
- The outer edge is the loudest sample on screen, so the shape stays legible at any volume, and the inner edge is silence. **[test]** **[browser]**
- The plot sits in a square panel beside the chord fields, so the sound and the numbers describing it are read together. **[browser]**
- How much sound is drawn is adjustable from 5 ms to half a second, holding at those ends, and the panel states the stretch in milliseconds alongside the base note and how many turns it makes. **[test]** **[browser]**
- A single note draws one still figure, of two lobes on a sound built from odd harmonics only and one lobe on a sound carrying an even harmonic, since squared amplitude repeats twice a cycle only when the harmonics are all odd. This holds for a sound whose harmonics are whole multiples. A single note of a sound with a harmonic off the whole multiples draws a figure that turns and never closes, since its partials share no cycle. **[test]** **[browser]**
- A just 4:5:6 closes into a still figure, taking four turns to do so — which is why four loops appear. Its partials are whole multiples of a cycle four times longer than the base note's. This holds on a sound whose harmonics are whole multiples; on any other sound the figure turns, whatever the chord. **[test]** **[browser]**
- The same chord tempered turns instead of closing, since its partials share no cycle. This is the point of drawing it this way. **[test]** **[browser]**
- With nothing sounding the circle is empty and the caption says to play a chord. **[browser]**
- The trace takes its colours from the page, so light and dark both come out right. **[browser]**

## A sound is built from its harmonics

- The page has two screens, Chords and Sounds, named in tabs above the Sound Bar. The Sound Bar stands on both, so a run through the tabs goes on playing and stays controllable while a sound is being built. **[browser]**
- Which screen you were last on is kept with the project. **[test]**
- The harmonic view draws one stem per harmonic, on an axis of multiples of the fundamental ticked at whole numbers, with the level of each in decibels from full at the top to sixty decibels down at the floor. **[browser]**
- The harmonic at 1× is always there: it cannot be moved, cannot be made quieter, and cannot be deleted. **[test]** **[browser]**
- Dragging a stem's head up and down sets its level and sideways sets its multiple, and one drag is one change Ctrl+Z takes back. **[test]** **[browser]**
- Double-clicking empty graph adds a harmonic at that multiple and that level. **[browser]**
- Clicking a stem selects it and puts the caret in the label at its foot, which takes a position typed in the grammar the chord field takes, read against the fundamental: `5/4` puts the harmonic at 1.25× and `300` at 1.189207×, a bare number meaning cents as it does everywhere else. **[test]** **[browser]**
- The label reads the multiple back to the decimals the reader has set and gives it in full while it holds the caret, so a value typed exactly is never coarsened by being read back. **[test]** **[browser]**
- A value typed that falls outside the view widens the view to hold it, and scrolls it into view once the view can widen no further. **[browser]**
- ⌘+backspace deletes the selected harmonic. Dragging one to the floor makes it silent and leaves it where it is. **[test]** **[browser]**
- A sound holds at most 64 harmonics, and two may sit at the same multiple. **[test]**
- The wheel zooms the view about the pointer, shift and the wheel pans it, dragging empty graph pans it, and the left edge never passes zero. **[browser]**
- The dissonance curve draws how rough the sound is against a copy of itself at each interval, on its own cents axis scrolled its own way. **[test]** **[browser]**
- The curve is worked out at one fixed pitch, C4, which the panel states. Two sounds are therefore drawn on the same footing and a valley stays where it was learned; the curve describes C4 rather than the register the reader is working in. **[test]** **[browser]**
- The curve is sampled at even steps and at every offset where one copy's harmonic lands on another of the sound's, since that is where the troughs are and an even sweep walks past them. **[test]**
- Every local minimum of the curve is circled, and clicking one reads its cents out. A stretch the curve holds level is not a minimum. **[test]** **[browser]**
- A sound of harmonics at 1×, 2×, 3× and 4× has troughs at 498, 702, 1200 and 1902 cents. Carried to 1250, 1980 and 2500 cents above the fundamental, the same sound's troughs stand at 520, 730, 1250 and 1980 cents. **[test]**
- A sound named in the Sound picker never widens the Sound Bar, however long its name: the picker cuts the name short inside its own width, and the bar goes on standing in one row down to the width it wrapped at before sounds could be named. **[browser]**
- The curve is redrawn as a harmonic is dragged, so the troughs move under the hand. **[browser]**
- While a chord is sounding, its notes are drawn over the curve as upright lines at their cents above the playing tab's base note. A note outside the view is not drawn, and nothing is drawn while nothing sounds. **[browser]**
- The picker at the top right names the sound being edited, renames one in place, deletes one, and ends with **+ new sound**, which opens the Copy From popup. **[browser]**
- Copy From offers the nine built-in sounds and the project's own sounds, and takes a copy of one, up to 64 harmonics of it. The copy is unrelated to what it came from afterwards. **[test]** **[browser]**
- A built-in sound is never shown in the harmonic view; it is a starting point in Copy From and nothing else. **[browser]**
- Deleting a sound always goes through, and anything pointing at it is handed back to triangle. **[test]**
- The play control on the Sounds screen is always a play triangle and never a stop. **[browser]**
- With nothing sounding it is drawn in plain ink, and pressing it sounds the active tab's chord and makes the sound being edited the project's sound. **[test]** **[browser]**
- With a chord sounding on another sound it is grey, and pressing it swaps the sound under what is already sounding, with no fresh attack and no restart of the drawing. **[test]** **[browser]**
- With a chord sounding on the sound being edited it is drawn as sounding, and pressing it does nothing. **[test]** **[browser]**
- An edit to the sound that is sounding is heard at once, without a fresh attack. **[browser]**
- The project's sounds are saved with the project and travel with the file, and every change to one is a change Ctrl+Z reaches. **[test]**
- A project written before sounds could be built opens holding none, editing none, on the Chords screen, and sounding the built-in sound it named. **[test]**

## Nothing on the page changes height, and nothing is drawn outside its panel

- The page is the same height whether nothing or six ratio chords are pinned. **[browser]**
- The page is the same height for one result, forty results, and no results. **[browser]**
- The page is the same height whether or not the chord reads: the note faders keep the room a fader and the numeral under it take, whether or not there are notes to draw. **[browser]**
- The card's lower band takes its height from the note faders, the tab's fields beside them standing shorter than the room those faders keep, so moving a field, reading a longer frequency, or typing a chord of more notes never moves the card. **[browser]**
- Each place that carries a message holds one line's height whether or not it has anything to say, so a message appearing or going away moves nothing on the page. **[test]** **[browser]**
- A message longer than one line takes a second, and the card holding it grows by that one line for as long as it is showing. Nothing else about the page's height depends on what any message says. **[browser]**
- Every message stands in the place it is about: what the chord field or the base note field will not read, above the chord field; what the search did not finish, in the commentary under Chords that fit; the reason nothing is listed, inside the fixed table window; the reason nothing is drawn, inside the plot; and word of the project, in the header under the Project Menu. No place on the page speaks about anything but itself. **[test]** **[browser]**
- The results table scrolls inside a fixed window under a header that stays put. **[browser]**
- The two nearest-chord checkboxes stand one above the other at the right of the Chords that fit heading, inside the card and beside the search settings, and the head of that panel is no taller than the search settings alone make it. At a window too narrow to hold both beside the heading, they drop onto a line of their own inside the card rather than anything hanging past its edge or the page scrolling sideways. **[browser]**
- The search settings hold six controls on one line — the lowest number limit, the divisions, the tolerance, the highest limit, the ratios box and the anchor note — taking 723 px of the 1,003 px the panel's head offers at a 1,600 px window, one row 62.6 px tall. At a window narrow enough to leave them no room, the line wraps inside the panel rather than anything hanging past its edge. **[browser]**
- Reserved plot space is stated as a ratio of the panel's width, so it holds at any window width. **[browser]**
- The page is the same height however many tabs exist; the strip scrolls sideways rather than wrapping. **[browser]**
- The circle plot keeps one height whether or not anything is sounding. **[browser]**
- The chord card's fields stand on two lines — the chord field, then everything that goes with it — at the usual window width, so the bend and the ending never take a line of their own. A narrowed window wraps the second line and leaves the chord field's alone. **[browser]**
- The Sound Bar is no taller for carrying how long a slide takes. **[browser]**
- The Sound Bar's height is set by its tallest control — a field's label on one line above its control — and nothing in the bar stands taller than that. No label wraps, and the two playback settings stand one above the other within that same height, so the bar is no taller for carrying them. **[browser]**
- Everything in the Sound Bar is drawn inside the bar. At the page's full width it all stands in one row; at a window too narrow for that, the playback settings drop to a row of their own inside the bar and the bar grows by that row, rather than anything hanging past the bar's edge or the page scrolling sideways. **[browser]**
- The page is the same height however long a tab's chord history is, since it opens in a menu over the page rather than being added to it. **[browser]**
- The Sounds screen keeps one height whatever sound is open on it: a sound of one harmonic and a sound of sixty-four stand equally tall, and a chord sounding moves nothing. The screen holding no sound at all reserves its own room, being a different thing on screen. **[browser]**

## Light and dark are each drawn deliberately, and colour never carries identity alone

- Light and dark both render deliberately, following the viewer's setting and any theme stamped on the page. **[browser]**
- The colours the plot draws pinned chords in pass the lightness, chroma, contrast, colour-vision-deficiency separation and normal-vision separation checks in both modes on the pairs that sit next to each other. Taken every pair against every other, two of the six read alike to someone who cannot tell red from green, which is why a chord's colour is never the only thing naming it. **[browser]**
- Every one of the sixteen tab colours sits inside its mode's lightness band, carries enough chroma to read as a colour rather than as grey, and stands at least 3:1 against the page in dark. **[browser]**
- The six colours the plot draws pinned chords in stand apart from one another as neighbours, in both modes, so no two rows next to each other on the plot read alike. **[browser]**
- Sixteen colours cannot all be told apart by a reader who cannot tell red from green, and the app never asks them to be: every plot row is labelled, every chord is listed in the strip, every swatch is named by its number, and the results table is the same answers in text. **[browser]**
- Chord identity never rests on colour alone: every plot row is labelled, the strip lists every chord, and the results table is the table view. **[browser]**
- The dissonance curve, its trough circles, the harmonic view's stems and the sounding chord's lines are drawn in the page's own colours, and both light and dark come out right. **[browser]**
