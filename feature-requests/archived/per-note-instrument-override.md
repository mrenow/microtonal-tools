> **Archived on 2026-08-08 at the user's request, before it was planned.** Nothing was built and no plan was written. What is below is the request exactly as written, followed by what the planner found before it stopped.

# Under each volume slider for the note volumes, lets also allow overriding the instrument for that note

Area: Playback

Under each volume slider for the note volumes, lets also allow overriding the instrument for that note - use a smaller dropdown to select an instrument. Can use symbols to make this more compact.

- Design in such a way that is friendly to adding new sounds.


---

## What the planner found before this was archived

It ended its turn with questions and wrote no plan, so the request above is untouched.

**It cannot be built before `more-sounds`.** The dropdown is a list over whatever the sounds file holds, and the whole cheapness of this feature rests on a note being one oscillator carrying a shaped wave — so an override is one different wave on one note, with no audio work at all.

**The unresolved part was never the audio.** It was how to show nine sounds plus a "follow the chord's sound" entry in a control that small. The planner's recommendation was a tiny wave picture drawn from each sound's own list of partials, so a sound added later draws its own symbol and nobody has to invent a glyph for "harmonic stack". The alternatives it costed were one character per sound (three of them unguessable), two-letter codes, and full names in a plain dropdown.

**One thing has changed since, and would need re-asking.** `chord-master-volume-slider` merged as `5b9f331` with the note-volume row's height unchanged — the card measures 316px across an empty field, one note, four and six — and its fader's track is built to that row's height. Adding a line of dropdowns under the sliders means either growing the fader with the row or breaking the equal-height arrangement it was measured against.
