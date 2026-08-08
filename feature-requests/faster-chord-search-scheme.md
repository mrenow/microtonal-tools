# IF it would help speed up calculation, we might go with this scheme

Area: Frequency Comparison

Large chords are hitting the compute limit. Furthermore, the rms deviation is a bit worse than I had thought.

- Don't consider RMS fit - only consider maximum deviation.
- Don't consider highest integer - rather bound the lowest integer, as there will be less options for the base note.
- This way, you can test all lowest integers, and walk up the chord, filtering out all possibilities that lie outside the max deviation.
