# Global

## Allow fuzzy ratio syntax
Expand ratios to allow the offset syntax:
11+10:16:24+30@300

where the offsets are from where the note would have been in the chord if they were not there.


Also, allow ratios to allow leading/trailing ":", where the removal of extraenous ":" is a formatting concern
:11+10:16:24+30:@300


## Add fraction syntax

Allow 4/5 to indicate the current base note x 4/5. This would be equivalent to the second note in the chord 4:5.


## Fix note naming
- Background: All Chords are stored using their formatted representation, not simply a list of frequencies. The chord's representation is then transformed into the list of frequencies, reference note, and individual note names.
- Reference note = first note mentioned.
- Note names are derived as they should already be for chords that come from the frequency comparison page.

Note names should be derived from the representation. For example:

(G3 G D E)
- 1. Resolve a canonical note name if possible -> Gdb3 or A1 or 12@103.2hz(2).                                                                                 
- 2. Apply any further offsets in cents -> "Gdb3+123.12"                                                                                                               
- 3. If a ratio, notate like "5/4", where 4 is the first note of the ratio.
- If the note's frequency is identical to the base frequency, use the base frequency instead.

All note names must be parsable by the chord view or anywhere else that takes a note / frequency expression. So it must be inputtable into the base frequency input, and they must make sense on the chord pinning view.

For example:
3:4-10:5+10 4(11-1:10:@3), 12(G3 3@4(5) +6 D +5) @C4

This will yield note names:

C4, 4/3-10, 5/3+10, 4(0@3)-300, 4(10/11@3), G3, 3@(12(4))(5), 3@(12(4))(5)+600, D5, D5+500

Note how the base note modifications have been turned into cent differences, and alphabetical notes are only used if they were present in the string. 
Hz values would also be converted into cent differences as well.


Currently "your chord" on the frequency comparison page shows just the closest alphabetical note name, plus an offset. but we want to be able to identify where in the chord syntax the note came from.


## Chords should have a display that is slightly different to it's representation
- Respects the decimal place restriction, even if the chord itself might have more decimal places. so the display might only show two decimal places,
while putting it into the input field might reveal the rest.

This should declutter the ui.


# Projects
## New project button


# Main input panel
## Recently selected chords should be moved to the top of the chord history.


## Note volume panel
- Order of notes for volume should follow the order that the note names are obtained from the string.
- Hovering over the note position number should immediately show the note name as a hover tooltip popup.

## Base note is too restrictive
- Base note should match to any note expression.


## Chords should have a master volume slider on their input panel.
## Chords should have an offset slider on their input panel (slider from -10 - +10 cents, with an input field)

## Empty input should be a rest. It is useful for organization (with beats = 0) or a rest during playback (with beats !=0 )
- default name should be "rest"

# Frequency Comparison
## Pinned chords stay.
- Pinned chords should survive changes to the input field.

## New metrics:
- supercede current complexity calculation with this new one:
Complexity = euler totient of all lowest common multiple of all numbers in the chord
1. Obtain LCM
2. Factor LCM into primes
3. For each prime factor, mutliply LCM by (p-1)/p
4. Ensure somehow that the output is an int.


## IF it would help speed up calculation, we might go with this scheme:
Large chords are hitting the compute limit. Furthermore, the rms deviation is a bit worse than I had thought.

- Don't consider RMS fit - only consider maximum deviation.
- Don't consider highest integer - rather bound the lowest integer, as there will be less options for the base note.
- This way, you can test all lowest integers, and walk up the chord, filtering out all possibilities that lie outside the max deviation.


# Chords that fit view

## Add option to pin the chord on a particular note
- Add a dropdown on the same line as the other options which has selections for each of the notes in the chord
  -  This dropdown will use the same note names we found in fix note naming
- Search will only include chords that have that particular note at that position.
- Pinned chords will have their pinned note at the front, e.g. if the top note was pinned, then a chord might look like
  - 10:3:4:5
- In the frequency comparison page, pinned chords will take their base note as the name of the note that generated it.
- Create a setting to toggle this behaviour
  - When a chord with a pinned value is put in the input field, do not use the @note syntax, rather put that note into the base frequency field.
- If the base frequency is 


## Creating a new tab should automatically duplicate everything about the currently selected tab, if one exists.

# Playback

## chord volume 
- Chords get softer the more notes there are. This might be some normalization that is being applied? But we need to account that due to randomness, sounds tend to add in a pythagorean way - so we might be off by a factor of sqrt(n), where n is the number of notes in the chord.

## Under each volume slider for the note volumes, lets also allow overriding the instrument for that note - use a smaller dropdown to select an instrument. Can use symbols to make this more compact.
- Design in such a way that is friendly to adding new sounds.

## Are there more sounds that we can add?

## Button and shortcut to play from the beginning.

## Create a setting to immediately update playback of the currently playing chord whenever the input gets committed.





