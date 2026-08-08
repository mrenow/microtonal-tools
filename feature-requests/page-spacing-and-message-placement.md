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
