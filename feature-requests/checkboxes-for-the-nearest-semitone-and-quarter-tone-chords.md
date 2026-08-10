# Two checkboxes put the nearest semitone and quarter-tone chords at the top of the table

## As it was written

> Remove nearest 12 tone column, rather, have two vertically stacked checkboxes in the chords taht fit panel that toggle adding a Nearest semitone and quater-tone chords, as the first entries.
> Order in the chord table:
> - semitone chord
> - quarter tone chord
> - divisions of the octave chords
> - The rest of the ratio chords
>
> By default, tick both.
>
> Also, allow the divisions of the octave setting to be cleared, in which case no division of the octave chord is shown.
>
> Also, perform a migration to set all divisions of the octave = 12 or 24 settings to null, as they now get superceded by the new feature (though someone entering 12 or 24 in future should be allowed to without any commentary.)

## Area

The chords-that-fit panel and its table, the divisions-of-the-octave setting, and the saved format.

## History this request revises

`closest-12-and-24-tone-representations` landed on 8 August as commit `7ecb2a1`, format 23. It added a column giving the letter-name spelling of a chord's nearest 12- and 24-tone reading, plus one setting in the Settings window. That planner **deliberately added no row control**, on the reasoning that setting divisions of the octave to 12 or 24 already put such a chord at the head of the table, so a second route to the same object would be a second way of doing one thing. This request asks for exactly that row control and takes the column away.

Two findings from that work still hold and bear on this one:

- Such a name is worked out from frequency, so it is neither a chord representation nor a display name — both are forbidden to be derived that way.
- Every quarter tone carries exactly one accidental, so the spelling the original request asked for (`Gdb3`) does not appear; that pitch is spelled `F𝄲3`.

## Status

Filed 10 August 2026 from the inbox. Not yet clarified.
