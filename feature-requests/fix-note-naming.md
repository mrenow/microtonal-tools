# Fix note naming

Area: Global

- Background: All Chords are stored using their formatted representation, not simply a list of frequencies. The chord's representation is then transformed into the list of frequencies, reference note, and individual note names.
- Reference note = first note mentioned.
- Note names are derived as they should already be for chords that come from the frequency comparison page.

Note names should be derived from the representation. For example:

(G3 G D E)
- 1. Resolve a canonical note name if possible -> Gdb3 or A1 or 12@103.2hz(2).
- 2. Apply any further offsets in cents -> "Gdb3+123.12"
- 3. If a ratio, notate like "5/4", where 4 is the first note of the ratio.
- If the note's frequency is identical to the base frequency, use the base frequency instead.

All note names must be parsable by the chord view or anywhere else that takes a noteExpr. So it must be inputtable into the base frequency input, and they must make sense on the chord pinning view.

For example:
3:4-10:5+10 4(11-1:10:@3), 12(G3 3@4(5) +6 D +5) @C4

This will yield note names:

C4, 4/3-10, 5/3+10, 4(0@3)-300, 4(10/11@3), G3, 3@(12(4))(5), 3@(12(4))(5)+600, D5, D5+500

Note how the base note modifications have been turned into cent differences, and alphabetical notes are only used if they were present in the string.
Hz values would also be converted into cent differences as well.


Currently "your chord" on the frequency comparison page shows just the closest alphabetical note name, plus an offset. but we want to be able to identify where in the chord syntax the note came from.
