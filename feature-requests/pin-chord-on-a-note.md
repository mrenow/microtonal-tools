# Add option to pin the chord on a particular note

Area: Chords that fit view

- Add a dropdown on the same line as the other options which has selections for each of the notes in the chord
  -  This dropdown will use the same note names we found in fix note naming
- Search will only include chords that have that particular note at that position.
- Pinned chords will have their pinned note at the front, e.g. if the top note was pinned, then a chord might look like
  - 10:3:4:5
- In the frequency comparison page, pinned chords will take their base note as the name of the note that generated it.
- Create a setting to toggle this behaviour
  - When a chord with a pinned value is put in the input field, do not use the @noteExpr syntax, rather put that note into the base frequency field.
- If the base frequency is symbolically equal to the current base note, omit the @noteExpr.
- by default, pin on the base note, but have an option to select no note.