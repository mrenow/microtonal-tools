# Are there more sounds that we can add?

Area: Playback

## What was agreed

### The reading

The Sound picker in the Sound Bar offers four entries — sine, triangle, sawtooth, square — and each is one bare Web Audio oscillator per note. Five more are added: **organ**, **clarinet**, **harmonic stack**, **soft square**, and **soft sawtooth**. The four present entries stay exactly as they are. Since this app exists so a reader can hear whether a chord is justly tuned, a sound earns its place by carrying the partials that make a just interval lock and a mistuned one beat, while holding an exact steady pitch that a Bend can drag without smearing.

Every added sound is a fixed list of partials at whole multiples of the note's own frequency, each with an amplitude and a phase. Nothing added detunes, wavers, dies away, or carries an inharmonic partial.

### The five sounds

| Sound | Partials | Amplitude | Phase |
| --- | --- | --- | --- |
| organ | 1, 2, 3, 4 | 1/m | 0 |
| clarinet | 1, 3, 5, 7 | 1/m | 0 |
| harmonic stack | 1…8 | 1/m | 0 |
| soft square | every odd harmonic that fits below half the sample rate | 1/m | 2π·m^1.5 |
| soft sawtooth | every harmonic that fits below half the sample rate | 1/m | 2π·m^1.5 |

The two soft sounds come from the reader's own formula, `sum (1/(2n-1))·sin((2n-1)(x + 2π(2n-1)^a))` with `a = 0.5`. Multiplying out, partial `m` carries phase `2π·m^1.5`, which is where the table's phase column comes from. That formula is over odd harmonics, which is a square's series, so it is the soft square. **Assumption, not a given:** the soft sawtooth is the same construction over every harmonic — `sum (1/n)·sin(n(x + 2π·n^0.5))`. Working it through supports that reading: it lowers the sawtooth's steepest slope by the same factor the reader's formula lowers the square's.

### What the phase shift does, and what it does not do

Shifting phases leaves every partial's frequency and amplitude untouched. **Beating, locking, and what a mistuning sounds like are therefore identical between square and soft square, and between sawtooth and soft sawtooth.** The soft pair is not a darker or simpler sound; it holds exactly the same harmonics.

What it changes is the steepest slope of the wave, which is what the reader asked for. Measured over one cycle, at k = 16 terms:

| | steepest slope, sine phase | steepest slope, shifted phase |
| --- | --- | --- |
| square series | 16.0 | 6.7 |
| sawtooth series | 16.0 | 6.3 |

A sine-phase square or sawtooth has every partial peaking at the same instant, giving one sharp edge per cycle; spreading the phases takes that edge out while keeping the harmonics, which is the "soft".

**Correction to what was passed down:** the shift does not lower the crest factor and does not buy headroom — it costs headroom. Peak amplitude for the same partials, k = 16:

| | crest, sine phase | crest, shifted phase |
| --- | --- | --- |
| square series | 1.19 (peak 0.93) | 1.87 (peak 1.46) |
| sawtooth series | 1.98 (peak 1.76) | 2.18 (peak 1.94) |

A sine-phase square is the flattest-topped wave there is, so its peak is already near its RMS; scattering the phases can only raise the peak. The soft sawtooth is the most headroom-hungry sound of the nine, and the numbers below are written for that.

### One rule about how many partials a sound carries

**Every sound carries the partials of its list that fit below half the sample rate, and no others.** There are not two rules here. The soft pair's list runs to the 8192nd harmonic, the most a periodic wave holds, which is every harmonic down to a fundamental of about 3 Hz — below hearing, so no note ever loses a partial it should have kept. Organ, clarinet, and the harmonic stack name four, four, and eight harmonics, so the same rule bites only above about 3 kHz, where the harmonic stack's eighth partial would pass 24 kHz. Below that the two behave alike; above it, both quietly shed their top partials, which is what keeps any sound from aliasing at a high note.

### Loudness matching, and the numbers `chord-volume-normalization` needs

Every sound is scaled so its RMS matches a sine's, so switching sound keeps the level and the nine sounds are comparable. For a partial list that scale is exactly `1 / sqrt(sum of the amplitudes squared)`, which needs no measurement and is unit-testable without audio.

Peak of one note at full share, after that matching:

| Sound | RMS-matching scale | peak |
| --- | --- | --- |
| sine | 1.000 | 1.00 |
| triangle | 1.225 | 1.22 |
| sawtooth | 1.225 | 1.22 |
| square | 0.707 | 0.71 |
| clarinet | 0.924 | 0.86 |
| organ | 0.838 | 1.28 |
| harmonic stack | 0.809 | 1.36 |
| soft square | 0.902 | 1.19 to 1.43, by pitch |
| soft sawtooth | 0.786 | 1.34 to 1.63, by pitch |

Because the soft pair's partial count follows the pitch, its peak does too. Measured across the range, with half the sample rate at 24 kHz:

| Partials that fit | Fundamental, soft sawtooth | Soft sawtooth peak | Soft square peak |
| --- | --- | --- | --- |
| 4 | 6000 Hz | 1.34 | 1.11 |
| 8 | 3000 Hz | 1.35 | 1.23 |
| 16 | 1500 Hz | 1.54 | 1.32 |
| 64 | 375 Hz | 1.62 | 1.39 |
| 256 | 94 Hz | 1.63 | 1.44 |
| 1024 | 23 Hz | 1.62 | 1.43 |

The peak settles by about 64 partials and does not climb after that, so **anything at or below roughly 375 Hz — which is most of the range anyone works in — sees the worst case.**

**The worst case is 1.63, not 1.54.** The note volumes are shares adding to one, so a chord's worst case is all its notes peaking together at the sound's own peak: **up to 1.63 of full scale, about 4.2 dB of headroom, before anything `chord-volume-normalization` adds for note count.** The rule that request should build on stands: **normalization divides by the sound's own scale, not by note count alone.**

`chord-volume-normalization` is READY and fixed the new-project output volume at 0.45 on the strength of a worst-case peak of 1.54. That number needs revisiting. The output volume is squared on its way to gain, so holding the same headroom against a peak of 1.63 puts it at **0.44** rather than 0.45 — a small move, but theirs to make rather than mine.

Loudness holds across pitch even though the partial count does not: dropping the top partials of a 1/m series barely touches its RMS, since the series converges. A note high enough to carry only 8 partials is 0.32 dB quieter than the same sound low down, and one carrying 4 is 0.63 dB quieter. Both are below what anyone hears as a level change, so the matching does not need to follow the pitch.

### Worked examples

- **A tempered fifth, on organ.** C4 at 261.63 Hz with a 12-EDO fifth at 392.00 Hz. Organ carries partial 3, so the root's third partial at 784.89 Hz meets the fifth's second at 783.99 Hz and beats 0.9 times a second — plainly audible. Tuned just, at 392.44 Hz, the two land together and the beating stops dead. On sine the same pair of notes shares no partial at all and nothing beats.
- **A septimal seventh 5 cents out, on clarinet.** 7:4 above C4 is 457.85 Hz; five cents sharp is 459.17 Hz. Clarinet's partial 7 is 17 dB down, so the root's seventh partial at 1831.4 Hz meets the note's fourth partial at 1836.7 Hz and beats 5.3 times a second. On triangle that partial is 34 dB down and the same error passes unheard. The app's own example chord, 14:18:21:27, is built on exactly those partials.
- **Square against soft square.** Play `4:5:6` on square, then switch to soft square while it sounds. The beating between notes is unchanged, note for note, because the partials are unchanged. The edge comes off the tone and the level holds, because both are matched to the same RMS.
- **The picker.** Before: sine, triangle, sawtooth, square. After: sine, triangle, sawtooth, square, organ, clarinet, harmonic stack, soft square, soft sawtooth.
- **A single note on the circle plot.** On triangle it draws two lobes, as today. On organ it draws one, because organ carries an even partial and its squared amplitude repeats once a cycle rather than twice.

### Questions and answers

1. **Which sounds do we add?** Organ (1, 2, 3, 4), clarinet (odd 1, 3, 5, 7), harmonic stack to the 8th, and two the reader specified: a soft square and a soft sawtooth built from the phase-shift formula above.
2. **Do the four present entries all stay?** Yes, exactly as they are. Nothing is dropped and nothing is said in the app about sine being the one sound that cannot show a mistuning.
3. **Matching loudness across sounds?** Match loudness, and the output volume comes down to pay for it — the default Sound Bar volume for a new project is `chord-volume-normalization`'s to set, informed by the peak table above.
4. **Saved-project format?** Step it, so a release that knows only the four sounds does not misread a project naming a new one.
5. **A brightness control instead of named entries?** Named entries only. A partials slider would be its own request.
6. **The circle plot's two lobes?** The lobe count follows the sound; the criterion and the README are rewritten. This certainly applies now, since organ and the harmonic stack both carry even partials.
7. **Naming?** Rename the code's `waveform` to `sound`, matching the control.
8. **How many partials do the two soft sounds carry?** As many as fit below half the sample rate, so they are exactly as bright as the square and sawtooth they are named after and the phase shift is the only difference between them. The costs were named and taken: a low note and a high note are not quite the same tone, and the headroom figure moves with pitch.
9. **Does the crest-factor correction change what is wanted?** No. The soft pair stays, for the slope. The reader asked for the maximum derivative to come down and that is what it does; the higher peak is accepted. No Schroeder-phase substitute.

### Decided without asking

- **One oscillator per note, carrying a periodic wave.** The five added sounds are built as Web Audio periodic waves — amplitude and phase per harmonic — rather than as a stack of oscillators. The audio graph keeps exactly the shape it has today, one oscillator per note under one gain per note. This is what keeps `chord-offset-slider` working untouched: a Bend retunes a note by setting one frequency, and every partial follows because they are one wave rather than separate voices. It also band-limits by itself, so no added sound can alias at a high note.
- **The saved format keeps its own word.** The file's playback field stays named `waveform`; only the app's own field is renamed to `sound`, with `projectFile.ts` mapping between them, which is where FORMAT.md already says such a difference belongs. Renaming the file's key would cost a migration and buy nothing.
- **Sounds are listed in the picker brightest-last within the added group**, after the four present entries, so the present four keep the positions readers know.
- **The single-note ring uses the chosen sound**, as it does today.

## The plan

Base commit: `9a58298` (master's head, with `pinned-chords-stay` and `update-playback-on-commit` merged; saved format at version 12, so the step below is to 13, keyed at whatever the version reads when it builds).

### What the app does once this lands

The Sound picker in the Sound Bar offers nine sounds. The four present ones sound exactly as they do today. Organ, clarinet, and harmonic stack are steady tones built from a fixed list of harmonics, each carrying the partials that make just fifths, thirds, and sevenths lock audibly and a mistuning beat at a countable rate. Soft square and soft sawtooth hold the same harmonics as square and sawtooth with the phases spread, so they beat identically and sound less edged; like their namesakes they carry every harmonic that fits, so they are brighter low in the range than high, at the same loudness throughout. Switching sound while a chord is sounding changes it at once and does not change how loud it is. The chosen sound is shared by every tab and saved with the project, as it is now.

### Files that change

- **`src/lib/sounds.ts`** (new) — the nine sounds as data: a name, a list of partials with amplitude and phase, and the RMS-matching scale worked out from them in closed form. The soft pair's list is written out to the 8192nd harmonic, the most a periodic wave holds; the browser keeps those that fit below half the sample rate at the note being played and drops the rest. The four present ones name a built-in oscillator type instead of a partial list. This is the one place that says what sounds exist, which is what `per-note-instrument-override` will read.
- **`src/lib/sounds.test.ts`** (new) — the tests listed below.
- **`src/lib/chordPlayer.ts`** — `Waveform` becomes `Sound` and `WAVEFORMS` becomes `SOUNDS` (re-exported from `sounds.ts`); `PlayerSettings.waveform` becomes `PlayerSettings.sound`. Building a note's oscillator sets either the built-in type or a periodic wave built from the sound's partials, cached per audio context so a chord of six notes builds one wave. The per-note gain takes the sound's RMS-matching scale. `update()` applies a sound change to the chord already sounding. `soundNote()` takes the same path.
- **`src/components/PlayerControls.tsx`** — the picker reads the nine from `SOUNDS`; its label stays **Sound**.
- **`src/store/rememberedState.ts`, `src/store/reducer.ts`** — carry the renamed field through.
- **`src/store/projectFile.ts`** — a format step to the next version (13 as master reads today, keyed at whatever `FORMAT_VERSION` reads when this builds), because a project naming `organ` must not be read by a release that knows only four sounds. The step is a rename of the version only; nothing in the document changes. The file's `playback.waveform` is mapped to the app's `player.sound`, and the check that it names a known sound now checks against the nine.
- **`src/store/projectFile.test.ts`, `src/store/reducer.test.ts`, `src/store/statesUnderTest.ts`** — renamed field, new version in the walk-forward test.
- **`src/components/SoundBar.test.tsx`** — the picker's nine entries.
- **`FORMAT.md`** — the new version's line in the carry-forward paragraph, and the playback field's value list.
- **`README.md`** — "Volume, waveform, and decay are adjustable" becomes "Volume, sound, and decay"; a short passage in the sound section saying what the added sounds are for; the lobe sentence rewritten.
- **`ACCEPTANCE.md`** — as below.
- **`CONTRIBUTING.md`** — the browser-confirmation note reads "oscillator count, their frequencies and the sound set on each".
- **`ARCHITECTURE.md`** — one line naming `sounds.ts` among the files that carry the vocabulary: what sounds the app offers and what each is made of.

### Acceptance criteria

Rewritten, under "Hearing a chord":

- `- Volume, sound, and decay are shared by every tab. **[test]**` (was "Volume, waveform, and decay are shared by every tab.")
- `- Volume and sound take effect on the chord already sounding; decay applies at the next stop. **[browser]**` (was "Volume and waveform take effect…")

Rewritten, under "Seeing the sound itself":

- `- A single note draws one still figure, of two lobes on a sound built from odd harmonics only and one lobe on a sound carrying an even harmonic, since squared amplitude repeats twice a cycle only when the harmonics are all odd. **[test]** **[browser]**`

Added, under "Hearing a chord":

- `- The Sound picker offers nine sounds: sine, triangle, sawtooth, square, organ, clarinet, harmonic stack, soft square, and soft sawtooth. **[test]** **[browser]**`
- `- Every sound holds an exact steady pitch, built from partials at whole multiples of the note, so a note never wavers or beats against itself. **[test]**`
- `- Every sound is matched to the same loudness, so switching sound while a chord is sounding changes the tone and not the level. **[test]** **[browser]**`
- `- Organ, clarinet, and harmonic stack carry harmonics that a sine has not, so a just interval locks and a mistuned one beats at a countable rate. **[browser]**`
- `- Soft square holds the same harmonics as square, and soft sawtooth the same as sawtooth, with the phases spread; the beating between notes is therefore the same and only the edge of the tone differs. **[test]** **[browser]**`
- `- A note rung on its own from the plot uses the chosen sound. **[browser]**`
- `- A sound carries the partials that fit below half the sample rate at the note being played, so a high note sheds the partials that would fold back down against it. Soft square and soft sawtooth therefore carry fewer partials the higher the note, and are matched to the same loudness throughout. **[test]** **[browser]**`

### Tests

In `src/lib/sounds.test.ts`, beside the code it tests, as CONTRIBUTING requires for the sound:

- Every sound's partials are whole multiples of the fundamental, which is what makes a sound retunable without changing its timbre.
- The soft square's partials are the odd harmonics with amplitude 1/m and phase 2π·m^1.5, worked out against the reader's formula term by term; the soft sawtooth the same over every harmonic.
- Soft square and square carry the same harmonics at the same amplitudes, differing only in phase — the criterion that they beat alike.
- The closed-form RMS-matching scale, `1/sqrt(sum of amplitudes squared)`, matches an RMS measured by summing over a cycle, to six places, for all nine.
- Every sound's matched RMS equals a sine's.
- The peak of each sound after matching, as a guard on the headroom table above, so a later change to a recipe cannot quietly eat `chord-volume-normalization`'s room.
- The soft pair's peak measured at 8, 16, 64 and 256 partials, so the worst case of 1.63 stays a stated fact rather than a remembered one, and a later change that pushes it higher fails here rather than in someone's ears.
- Dropping the partials that will not fit below half the sample rate leaves the RMS within a third of a decibel for any sound carrying eight partials or more, which is what lets one matching scale serve every pitch.

In `src/store/projectFile.test.ts`: a project of the previous version carries forward keeping the sound it named; a project naming `organ` reads back; a project naming a sound that does not exist is still refused; the walk-forward test covers the new version.

In `src/components/SoundBar.test.tsx`: the picker lists the nine, in order.

### Confirmed in the running app

Web Audio does not exist in the test environment, so these are read off the live audio graph and by ear:

- Play `4:5:6`, switch through all nine sounds while it holds: the tone changes at once and the level does not jump. Read the graph to confirm one oscillator per note throughout, each carrying the periodic wave of the chosen sound.
- On organ, play the just fifth `0, 702` and the tempered `0, 700`, flipping between them: the just one is still and the tempered one beats about once a second.
- On triangle, then on clarinet, play `4:5:6:7` against the nearest 12-EDO chord: the septimal error is faint on triangle and obvious on clarinet.
- Square against soft square on the same chord: the beating is unchanged and the edge comes off.
- Circle plot: one note on triangle draws two lobes, one note on organ draws one.
- At the default volume, on soft sawtooth, with six notes low in the range — the worst case for headroom — nothing clips, checked against the drawn waveform reaching but not flattening at the edge.
- Soft sawtooth low in the range and three octaves up: the tone is brighter low down, since more partials fit, and the level does not change.
- A note pressed on the plot rings in the chosen sound.

### Where this meets the other live requests

- **`per-note-instrument-override`** — this lands exactly the shape that request asked for: `sounds.ts` is the one list of what exists, and because the graph keeps one oscillator per note, an override is a different periodic wave set on that one note's oscillator. That request adds a per-note sound name on the tab and a dropdown; it needs no player work beyond reading the name.
- **`chord-offset-slider`** — untouched by design, and better than the one-multiply-per-partial it would have needed. **A note is one oscillator, not a stack of them.** A sound's partials are the shape of the wave that oscillator carries, so a Bend retunes a note by setting one frequency and every partial follows on its own. Nothing in that request has to know how many partials a sound has, or that sounds have partials at all.
- **`update-playback-on-commit`**, now merged — the hook that moves the sound with the field plays the chord again at the new frequencies, which builds fresh voices, so it is unaffected for the same reason. This request steps the saved format too, keyed at build time, the same way that one did.
- **`chord-volume-normalization`** — the peak table above is the input it needs, and the worst case is **1.63 of full scale, not 1.54**: soft sawtooth at any fundamental at or below about 375 Hz, which is most of the range anyone works in. That is about 4.2 dB of headroom spent before note count is considered at all. **The new-project output volume fixed at 0.45 was set against 1.54 and needs revisiting; holding the same headroom against 1.63 puts it at 0.44.** The rule that request must carry is unchanged: normalization divides by the sound's own scale, not by note count alone.
- **`per-note-instrument-override`** — see above; `sounds.ts` is the one list of what exists, and an override is one different wave on one note's oscillator.
- **`chord-master-volume-slider`** — that control carries a mark across its track at the point where the chord would pass full scale. That point now depends on which sound is chosen, and for the soft pair slightly on the pitch as well, so the mark must move when the sound changes. Worth handing to whoever builds it.
