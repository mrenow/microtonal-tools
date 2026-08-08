# chord volume

Area: Playback

- Chords get softer the more notes there are. This might be some normalization that is being applied? But we need to account that due to randomness, sounds tend to add in a pythagorean way - so we might be off by a factor of sqrt(n), where n is the number of notes in the chord.

## What this asks for

The note volumes are turned into shares that add to one, so four notes give each note a quarter. Notes at unrelated frequencies drift out of step and add as power rather than as amplitude, so a chord's loudness falls as one over the square root of the number of notes: a four-note chord lands about half as loud as a single note. The fix changes how a note's volume becomes a gain, so that how loud a chord sounds stops depending on how many notes it has.

The new rule is **equal power**: a note's gain is its volume divided by the root sum of the squares of all the volumes, and then divided by the square root of three.

```
gain of note i  =  volume of note i  /  ( √3 × √( sum over all notes of volume² ) )
```

The square root of three is the **anchor**: a chord of three notes at their usual halfway sounds exactly as loud as it does today. One and two notes get quieter, four and more get louder, and every chord of every size now sits at the same loudness.

Dividing by the root sum of squares rather than multiplying today's shares by √n matters when one note dominates. Three notes at `1.0, 0.02, 0.02` are a single note in all but name; equal power leaves them at a single note's loudness, where multiplying by √n would boost them by 1.7 for two notes nobody can hear.

## Worked examples

Gains are what each oscillator is set to. The output peak column is the worst case — the moment the notes happen to line up — at the usual saved output volume of 0.6, whose gain is 0.36.

| Chord | Gains today | Gains after | Change | Worst-case output peak |
| --- | --- | --- | --- | --- |
| one note, halfway | 1.0 | 0.577 | ×0.577, −4.8 dB | 0.21 |
| two notes, both halfway | 0.5, 0.5 | 0.408, 0.408 | ×0.816, −1.8 dB | 0.29 |
| **three notes, all halfway** | 0.333 each | **0.333 each** | **unchanged** | 0.36 |
| four notes, all halfway — `0, 435, 702, 1137` | 0.25 each | 0.289 each | ×1.155, +1.2 dB | 0.42 |
| six notes, all halfway | 0.167 each | 0.236 each | ×1.414, +3 dB | 0.51 |
| three notes at `1.0, 0.5, 0.5` | 0.5, 0.25, 0.25 | 0.471, 0.236, 0.236 | ×0.943, −0.5 dB | 0.34 |
| three notes at `1.0, 0.02, 0.02` | 0.962, 0.019, 0.019 | 0.577, 0.012, 0.012 | ×0.6, −4.4 dB | 0.22 |
| every note at silence | silence | silence | none | 0 |

The balance between notes is never touched: every gain in a chord moves by the same factor.

The last two rows show where the anchor is exact and where it is not. It is exact when the notes stand at equal volume, which nearly every chord does. A chord with one note pushed above the others comes out a little quieter than its note count alone suggests, because equal power counts it as the smaller chord it is. That is what equal power means, and it is accepted.

## What it does to every existing project the moment it lands

Nothing saved changes, and no project is rewritten. What changes is how the volumes a project already holds become gains, so a project opens sounding different the first time this release runs — quieter in some tabs and louder in others:

- a tab whose chord holds **one note** sounds about **5 dB quieter**;
- **two notes**, about **2 dB quieter**;
- **three notes**, exactly as before;
- **four notes**, about **1 dB louder**; **six notes**, about **3 dB louder**;
- a chord where one note is pushed well above the rest sounds quieter than its note count suggests, down to the single-note figure.

Nothing can be done about this beyond choosing where the anchor sits, which is the whole of the decision: any rule that makes a six-note chord as loud as a one-note chord must move one of them. The anchor was put at three notes precisely so the change lands as a small movement either side of the chord sizes people actually type, rather than as everything at once getting much louder. Existing projects keep the output volume they hold, so nothing about the Sound Bar moves under them.

## The loud end — clipping becomes possible, where it was impossible before

Today the gains add to one, so a chord's peak can never pass the output volume and nothing can clip. After the fix the gains add to **P = (sum of the volumes) / (√3 × root sum of squares)**, which for notes at equal volume is **√(n/3)**: 1 at three notes, 1.155 at four, 1.414 at six, 2 at twelve. The chord's worst-case peak at the output is P times the output gain, and because the oscillators all start at phase zero and then drift apart, that worst case is met now and then rather than at every moment — so it is heard as occasional crackle rather than as steady distortion.

- Output volume at the usual **0.6** — a chord fits up to **twenty-three** notes at equal volume; twenty-four or more can crackle.
- Output volume at **full** — three notes sits exactly at full scale, so **four or more** can crackle.

(In the answer to question 2 below I put the figure at the usual volume at nine notes. That was wrong; the true figure is twenty-three, which is more headroom rather than less, so the choice it was offered under stands unchanged.)

Once `more-sounds` lands the sound chosen counts too, though less than the guess in an earlier draft of this plan said: the peakiest sound, the soft sawtooth, peaks 1.63 times a sine's at the same loudness. At the usual saved output volume of 0.6 that brings the first crackle down from twenty-three notes to **nine**; eight notes on that sound reaches 0.96 of full scale and still fits, and a six-note chord reaches 0.83.

## How this composes with `more-sounds`

`more-sounds` adds sounds built as stacks of sines, and matches one sound to another by **loudness, not by peak**, so a rich sound peaks well past full scale on its own. Each sound therefore carries its own scale — how loud one voice of it is against one voice of a sine — and each voice's gain is divided by it.

The two compose by simple multiplication and do not have to know about each other. This request settles how a note's **volume** becomes a gain; `more-sounds` settles how the **sound** divides that gain again. Both are per-voice multipliers, so which is applied first makes no difference, and the equal-power rule goes on making every chord equally loud whatever sound it is played with.

Two things settled in that plan make the composition simpler than it might have been. Its loudness matching does not follow the pitch — dropping the top of the partial series barely moves the RMS — so one matching number per sound serves every pitch, and a voice's gain is this rule's number divided by that one number. And a note stays **one oscillator** carrying a periodic wave rather than a stack of oscillators, so the per-note gain nodes this rule writes to keep exactly the shape they have today.

What does change is the peak. A chord's worst-case peak becomes `P × the sound's peak against a sine at matched loudness × the output gain`. A stack of sines in phase raises that second factor well above one, and the two sounds the user picked that are phase-shifted so their peak sits far below their harmonic content bring it back down and give the headroom back. So the honest statement about the loud end is about a **large chord on a rich sound at a high output volume**, not about the note count alone — and the wording of the criterion below is written that way so `more-sounds` does not have to rewrite it.

## The default output volume

The user's answer to question 3 was to lower the default output volume for new projects and to work out the number under the three-note anchor. **Chosen: 0.45**, from 0.6.

Under this anchor the note count alone does not need the headroom — a chord fits to twenty-three notes at 0.6. The headroom is being bought for `more-sounds`.

The number was first chosen against a **guess**: that the peakiest sound would reach about three and a half times a sine's peak at the same loudness, at which a six-note chord at 0.45 lands exactly at full scale. `more-sounds` is now READY with the real figure, and the guess was far too pessimistic. Each sound carries as many partials as fit below half the sample rate, and the peakiest of them, the soft sawtooth, reaches **1.63** — measured at 1.34 with 4 partials, 1.54 with 16, 1.62 with 64, and settling at 1.63 by 256, so every fundamental at or below about 375 Hz meets the worst case, which is most of the range anyone works in.

Redone against 1.63, the same "six notes at full scale" boundary asks for an output volume of **0.66**, and a twelve-note chord asks for **0.55**. So the measured sounds need much less holding back than the guess did.

**The number stays at 0.45**, and this is a decision rather than an oversight. The user settled that the default drops; what the new figure changes is how much room that buys, not whether to buy it. At 0.45 the output gain is 0.2025, and:

| Chord on the soft sawtooth | Peak at the output |
| --- | --- |
| three notes | 0.33 |
| six notes | 0.47 |
| twelve notes | 0.66 |
| about twenty-eight notes | full scale |

Holding exactly the same margin against 1.63 rather than the coordinator's 1.54 would put the number at **0.44**. That is a difference of 0.4 dB — below what anyone hears, and below what one drag of the fader resolves — while 0.45 is a number a reader can read off a fader and say back. The round number is worth more than the fourth digit, so 0.45 it is.

A plain three-note chord at 0.45 sits at a third of full scale, about 5 dB quieter than a new project opens today, which the reader raises with one drag if they want it.

Existing projects keep whatever output volume they hold. A saved project must carry its own volume to be read at all, so nothing carried forward takes the new default.

## The note rung from the plot

Clicking a note on the plot rings it alone at a fixed 0.5, described as matching one voice of a two-note chord. Under the new rule one voice of a two-note chord is **1/√6 ≈ 0.408**, so the rung note takes that instead — worked out from the same rule rather than written down as a number, so it stays true if the rule ever moves. A rung note keeps exactly the standing against the chord it rings over that it has today. (Question 4, decided here.)

## Questions asked, and the answers

**1. Equal power, or literally multiplying today's shares by √n?** — **Equal power.** A note's gain is its volume divided by the root sum of the squares of all the volumes.

**2. Where does the anchor sit, given that the loudness of every existing project moves?** — **At a three-note chord.** Everything divided by √3, so three notes at equal volume sounds exactly as it does today; one and two notes get quieter and four and more get louder. Not the planner's recommendation, which was to anchor at one note and let everything get louder.

**3. What happens at the loud end, now that clipping is possible?** — **Say so plainly, and lower the default output volume for new projects.** The README and the criteria state that a large chord at a high output volume can pass full scale; the default drops from 0.6 to a number worked out under this anchor, which is 0.45 as set out above. Existing projects keep the volume they hold.

**4. What gain does the note rung from the plot take?** — **Left to the planner:** one voice of a two-note chord, 1/√6, worked out from the rule rather than written as a constant.

**5. Does the page say anywhere that the compensation is happening?** — **No.** Nothing on the page; the README explains it.

### Decided without asking

- **Only the notes that sound are counted.** A note outside 20 Hz to 20 kHz already leaves the chord and takes its volume with it; the normalization is worked out over what is left, so a four-note chord with one note above hearing is as loud as any three-note chord.
- **Every volume at zero is silence**, as today, rather than a division by zero.
- **The anchor is exact only for notes at equal volume**, as the worked examples show.
- **No saved-format step.** No field on a tab or on the page changes shape; only how the numbers already saved are read into gains, and one default that a saved project never takes.

## The plan

Base commit: `cf36266` (master's head, with `pinned-chords-stay` and format version 11 already on it).

### What the app does once this lands

How loud a chord sounds no longer depends on how many notes it has. A note's volume is read as its standing in a chord of equal power: three notes at their usual halfway sound exactly as they did before, one and two notes sound a little quieter, and four and more sound a little louder, with the balance between the notes of a chord untouched. A note rung from the plot sounds at one voice of a two-note chord. A new project opens with its output volume at 0.45 rather than 0.6, holding room for the chord sizes and sounds that can now pass full scale; a saved project opens at whatever volume it holds. A large chord at a high output volume can pass full scale and crackle, which the README and the criteria say plainly.

### Files that change

- **`src/lib/chordPlayer.ts`** — `sharesOf` becomes the equal-power rule and is exported for testing: a note's gain is its volume divided by the root sum of squares of the volumes and by the square root of the note count the loudness is anchored at, a named constant standing at three. All volumes at zero stays silence; a note left out of the volumes given still stands at halfway. A second export gives the chord's **peak factor** — the sum of those gains — which is what says whether a chord can pass full scale, and which `chord-master-volume-slider` needs for its mark. The fixed gain of the note rung from the plot is replaced by the gain the rule gives one voice of a two-note chord. `DEFAULT_PLAYER_SETTINGS.volume` becomes 0.45.
- **`src/lib/chordPlayer.test.ts`** — new tests, below. The file's existing tests stand.
- **`src/store/reducer.test.ts`** — the fresh page's output volume, below.
- **`src/store/projectFile.test.ts`** — a saved project keeps its own volume, below.

Nothing else in the code changes: `play` and `soundAtVolumes` keep their shapes, the store holds no new field, and no component moves.

### Acceptance criteria

Rewritten under **Hearing a chord** — the existing line reads "The volumes are shares of the chord, so the chord is at full scale whatever they are and moving one note never makes the chord clip. **[browser]**":

> - The note volumes set the balance between the notes of a chord without changing how loud the chord is: moving one note moves that note against the others, and the chord goes on sounding at the loudness its notes together ask for. **[browser]**

Added under **Hearing a chord**:

> - How loud a chord sounds does not depend on how many notes it has: chords of one, three, and six notes at their usual volumes are equally loud. **[test]** **[browser]**
> - A chord of three notes at their usual volumes is the point the loudness is anchored at, so it sounds exactly as loud as it did before chords were levelled. **[test]**
> - A chord where one note stands well above the others is as loud as the smaller chord it amounts to. **[test]**
> - A note outside hearing leaves the chord and is not counted, so a chord of four notes with one above hearing is as loud as any chord of three. **[test]**
> - A note rung from the plot sounds at one voice of a two-note chord. **[test]**
> - A large chord, above all on a rich sound and at a high output volume, can pass full scale and crackle. The output volume is what holds it back. **[browser]**

Added beside the criterion "Volume, waveform, and decay are shared by every tab":

> - A new project opens with its output volume set to leave room for a large chord; a saved project opens at the volume it holds. **[test]**

### Tests

- **`src/lib/chordPlayer.test.ts`** — the equal-power gains, beside the existing tests in that file:
  - three notes at halfway come to a third each, the same as the shares rule gives today;
  - one note at halfway comes to 1/√3, two notes to 1/√6 each, six notes to 1/√18 each;
  - every chord of every size has the same power — the gains squared add to a third whatever the note count;
  - the balance is untouched: three notes at `1.0, 0.5, 0.5` come to gains in the ratio 2:1:1;
  - a chord with one note far above the others is close to that note alone at the single-note gain;
  - every volume at zero comes to silence, and a note left out of the volumes given stands at halfway;
  - the peak factor is 1 for three notes at halfway, √(4/3) for four, and 2 for twelve;
  - the note rung from the plot takes the two-note voice gain, 1/√6.
- **`src/store/reducer.test.ts`** — a fresh page opens with its output volume at the new default.
- **`src/store/projectFile.test.ts`** — a project saved with an output volume of 0.6 reads back at 0.6, so an existing project is not moved by the new default. The existing round-trip fixture already carries 0.6 and covers this once asserted.

No test asserts loudness by ear; the arithmetic above is the whole of what can be checked without the running app.

### Criteria needing the running app

Web Audio does not exist in the test environment, so these are read off the live audio graph in the running page:

- **Chords are level** — play a single note, then `0, 702, 1200`, then a six-note chord, and read each oscillator's gain: 0.577 for the one, 0.333 each for the three, 0.236 each for the six. Then listen: the three sound equally loud, where today the six is plainly the quietest.
- **The anchor holds** — play `0, 435, 702` against master and read the same gains from both.
- **A note moved is still only a balance** — with a chord sounding, drag one note's volume and hear the balance move without the chord as a whole jumping in loudness.
- **The rung note** — click a note on the plot over a sounding chord and read 0.408 on its gain.
- **A new project opens at 0.45** — open a new project and read the Sound Bar; then open a project saved before this release and read 0.6.
- **The loud end tells the truth** — output volume at full, a chord of six notes, listened to for crackle; then the same chord at 0.45.

### Other documents

- **`README.md`** — the **Note volumes** entry in "What each control does" is reworded: the volumes set how each note stands against the others, and the chord as a whole sounds at one steady loudness however many notes it has, so a chord of six is no quieter than a chord of one. A sentence is added there saying that a large chord at a high output volume can pass full scale, and that the output volume is what holds it back. The paragraph naming volume, waveform, and decay says a new project opens with the output volume low enough to leave that room.
- **`FORMAT.md`** — the sample document's `"volume": 0.6` is left as it stands: it is a saved project, and a saved project keeps its own volume. No version step, no field change.
- **`ARCHITECTURE.md`** — nothing moves. The rule stays in `lib` beside the sound.
- **`ACCEPTANCE.md`** — as above.

### Where this meets the other live requests

- **`chord-master-volume-slider`** — the two multiply cleanly: this settles the per-note gains, that fader settles the one chord gain node above them. Two claims in that plan stop being true and whoever builds second must carry them:
  1. **Halfway no longer means "exactly as today".** It means "as loud as the note volumes alone make it", which after this fix is the equal-power loudness. Against the app the reader has now, halfway is neutral only for a **three-note** chord at equal volumes; a one-note tab at halfway is about 5 dB quieter than today and a six-note tab about 3 dB louder. That is the re-balancing the user has already accepted.
  2. **The full-scale mark becomes chord-dependent.** That plan puts the mark at `1 / (2 × output volume)`, which assumes the note gains add to one. They now add to the chord's peak factor **P**, so the mark stands at `1 / (2 × output volume × √P)` and moves as notes are added. With three notes at halfway P is 1 and the mark stands at five sixths with the output at 0.6 — exactly the number in that plan. With six notes P is 1.414 and the mark drops to 0.70. With one note P is 0.577 and there is no mark at all, since the fader cannot reach full scale. The rule "no mark while the output sits at half or below" likewise becomes "no mark while the output sits at or below `1 / (2√P)`" — half for three notes, 0.42 for six, 0.66 for one. The player exports P for the sounding chord so the fader reads it rather than working it out again.
  3. Both requests rewrite the same existing criterion, the one saying the volumes are shares and nothing can clip. Whichever builds second merges the two rewrites rather than replacing the first.
- **`more-sounds`** — as set out above: that request divides each voice by the sound's own loudness scale, this one by the chord's, and the two multiply. It owns the peak consequence of a rich sound; this request's criterion about the loud end is worded to hold either way, so it needs no rewrite when the sounds land.
- **`per-note-instrument-override`** — once a note can take a sound of its own, each voice divides by **its own** sound's scale rather than the chord's one sound. The equal-power rule is unaffected: it works on the volumes, before any sound is chosen.
- **`update-playback-on-commit`**, **`chord-offset-slider`**, **`empty-input-is-a-rest`** — no meeting. None of them touches how a volume becomes a gain, and this request steps no format version and adds no field, so it collides with none of the format steps in flight.
