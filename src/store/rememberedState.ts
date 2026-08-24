import type { ChordLoudness, PlayerSettings } from '../lib/chordPlayer';
import type { CustomSound, SoundId, SoundName } from '../lib/customSound';
import type { RankBy } from '../lib/findChordRatios';

export type TabId = string;

/** Which of the page's two screens is in front. */
export type Screen = 'chords' | 'sounds';

/**
 * Which column the ratio chords are ranked by.
 *
 * The search keeps its results by this column rather than ordering results it already has, so
 * changing it searches again.
 */
export type SortColumn = RankBy;

/** One chord as it was entered, with the pitch it was written against, both in the written form. */
export type EnteredChord = {
    /** The chord entered, written the one way every chord is kept. */
    chordText: string;
    /** What 0 cents meant at the time, written the same way. */
    referenceText: string;
};

/**
 * How a tab's chord ends where another chord follows it.
 *
 * `glide out` keeps the notes sounding and travels them to the chord that follows, so the reader
 * hears one phrase carry on. `stop` lets that chord strike fresh, which is how a phrase is heard to
 * begin again. `staccato` is heard short while the tabs play in turn: the chord sounds for the
 * project's staccato share of the beats the tab is held for and the rest of the hold is silence, so
 * the chord after it is struck fresh. Where no chord follows, the sound fades over the one length
 * every chord fades over, whatever the ending says.
 */
export type TabEnding = 'glide out' | 'stop' | 'staccato';

/** Every ending a tab may be set to, in the order the picker offers them. */
export const TAB_ENDINGS: TabEnding[] = ['glide out', 'stop', 'staccato'];

/** Everything one chord tab remembers while other tabs are in front. */
export type ChordTab = {
    id: TabId;
    /** Name the reader gave this tab, or null for the name the chord in it gives it. */
    name: string | null;
    /** Beats this tab is held for while the tabs play in turn, as the reader wrote the count. */
    beats: string;
    /** How this tab's chord ends when another chord follows it. */
    ending: TabEnding;
    /**
     * How loud each note of this tab's chord stands against the others, in the order the chord's
     * terms are written.
     */
    noteVolumes: number[];
    /**
     * How loud everything this tab sounds is, between silent and four times its notes alone.
     *
     * Halfway leaves the chord exactly as loud as its notes alone make it, so this balances one
     * tab's chord against the other tabs' without touching the balance between its own notes.
     */
    chordVolume: number;
    chordText: string;
    /**
     * Cents every note of this tab's chord is moved by once its own pitch has been worked out.
     *
     * It reaches a note that names its own pitch as surely as one counted from the base note, which
     * is what the base note itself cannot do. The base note and the scale standing on it do not
     * move, so the chord is bent against them, and the chord text is left exactly as it was typed.
     */
    bendCents: number;
    /** The largest whole number this tab's ratio chords may put under their lowest note. */
    lowestNumberLimit: number;
    /**
     * The highest limit this tab's ratio chords may have, or null while no chord is turned away for
     * its limit.
     *
     * The search looks only at chords within it, so the answers are the best chords within the
     * limit rather than what is left of the answers found without one.
     */
    limitAtMost: number | null;
    /**
     * Ratios this tab's ratio chords must hold one of, as the reader wrote them, empty while every
     * chord is offered whatever it holds.
     *
     * Kept as it was typed rather than as the ratios it reads to, so text naming no ratio stays in
     * front of the reader to be corrected.
     */
    ratioSearchText: string;
    toleranceCents: number;
    /**
     * Which note of this tab's chord every ratio chord must stand exactly on, counted from the first
     * note as it is typed, or null to let the answers slide to where they fit best.
     *
     * A place in the chord rather than a pitch, so retyping the chord keeps the place and moves the
     * choice to whatever note now stands there. A chord with no note in that place searches as
     * though no note were named.
     */
    anchorNote: number | null;
    /**
     * Steps the octave is divided into for the scale the chord is played on, or null for a tab
     * offering no chord on a scale at all.
     */
    divisions: number | null;
    referenceText: string;
    /**
     * One entry per plot colour, each a chord written out in full, held until its × is pressed.
     *
     * A pinned chord carries the pitch it sounds on, so nothing typed into a field moves it, takes
     * it off the plot, or changes what it sounds.
     */
    pinnedChords: (string | null)[];
    /**
     * Chord this tab sounds on arrival, written out in full, or the stand-in for the chord field.
     *
     * The stand-in points at the field rather than at any chord, so a tab that sounded its own
     * chord sounds whatever the field holds when the reader next arrives.
     */
    lastPlayed: string | null;
    /** Chords entered in this tab that read as a chord, oldest first, each chord-and-pitch once. */
    enteredChords: EnteredChord[];
    /** Fixes the tab's colour for as long as it exists. */
    colorSlot: number;
};

/** How loud everything a tab sounds is: the balance between its notes, under its own volume. */
export const loudnessOf = (tab: ChordTab): ChordLoudness => ({
    notes: tab.noteVolumes,
    chord: tab.chordVolume,
});

/** The fields whose half-typed text the page holds. */
export type FieldName =
    | 'chord'
    | 'referencePitch'
    | 'beats'
    | 'bend'
    | 'lowestNumberLimit'
    | 'limitAtMost'
    | 'ratioSearch'
    | 'divisions'
    | 'toleranceCents';

/**
 * Text standing in a field before Enter or blur keeps it, and where it stands.
 *
 * A draft belongs to the tab it was typed in. A run through the tabs moves the tab in front without
 * the reader having left anything, so the draft waits for its own tab to come round again rather
 * than showing against another tab's chord.
 */
export type Draft = { tabId: TabId; field: FieldName; text: string };

export type AppState = {
    tabs: ChordTab[];
    activeTabId: TabId;
    /**
     * Tabs picked out to be acted on together, always holding the tab in front.
     *
     * Colouring, copying, and playing in turn all work on these, so one tab picked out is the
     * ordinary case rather than a special one.
     */
    selectedTabIds: TabId[];
    /** Tabs taken to be pasted, kept for as long as the page is open rather than saved. */
    copiedTabs: ChordTab[];
    /** Name the work on the page is kept under, or null while it is kept under none. */
    projectName: string | null;
    /** Which column the chords that fit are ranked by, in every tab. */
    sortColumn: SortColumn;
    /** Decimals every number on the page is shown to. */
    decimals: number;
    /**
     * What pitch the note name A4 stands at, which every note name is read and written against.
     *
     * A pitch written in hertz is left where it is, and the intervals of a chord never move, so
     * only what the page sounds and the frequencies it reports follow this.
     */
    concertPitchHz: number;
    /**
     * Whether putting a chord in the fields writes the pitch it stands on into the base note field.
     *
     * With this off, that pitch stays in the chord text and the base note field is left alone.
     */
    anchorInBaseNoteField: boolean;
    /** How many ratio chords the search keeps, in every tab. */
    resultCount: number;
    /**
     * Whether the chord of the semitones nearest the chord in the field heads the results table, in
     * every tab.
     *
     * The chord is built from the names of the twelve-tone grid, so it stands on the concert pitch
     * and is the nearest semitone chord wherever the base note sits.
     */
    listsTheNearestSemitoneChord: boolean;
    /** Whether the chord of the quarter tones nearest the chord in the field heads the results table. */
    listsTheNearestQuarterToneChord: boolean;
    /** Sounds a tab's chord when you move to it. */
    playOnTabChange: boolean;
    /** Re-makes the chord now sounding whenever what it sounds at changes. */
    soundFollowsTheField: boolean;
    /** How fast the picked-out tabs play in turn, in beats each minute. */
    beatsPerMinute: number;
    /** Output settings, shared by every tab. */
    player: PlayerSettings;
    /** Seconds of sound the circle plot draws. */
    waveformWindowSeconds: number;
    /**
     * The sounds this project holds, each built by placing its harmonics, in the order the picker
     * lists them.
     *
     * A sound holds its harmonics in the order they were placed, the one at the note itself first,
     * so a harmonic dragged past another is still the same harmonic. What draws them sorts a copy.
     */
    sounds: CustomSound[];
    /** Which of the project's own sounds the Sounds screen is editing, or null while it is editing none. */
    editingSoundId: SoundId | null;
    /** Which screen is in front. */
    screen: Screen;
    /**
     * Text standing in a field before it is kept, or null while no field is part-way typed into.
     *
     * One slot is enough: only one field can hold the caret. Every field standing for part of the
     * work hands its text over, however short. A field left holding its own would keep what was
     * typed on the way out, landing a change after the reader had taken one back and putting what
     * lay ahead out of reach.
     */
    draft: Draft | null;
    /** A field the caret belongs in, put there by a change being taken back or put forward. */
    focusDraftField: FieldName | null;
    /**
     * The tab just opened, whose chord field the caret belongs in with the whole chord selected.
     *
     * Opening a tab is the one thing that asks for the caret, so a tab merely arrived at leaves it
     * where the reader put it. Which tab this names belongs to the visit, as the picking does.
     */
    openedTabId: TabId | null;
};

export type Action =
    | { type: 'replaceState'; state: AppState }
    /** Opens a copy of the tab in front, beside it or at the end of the strip. */
    | { type: 'addTab'; where?: 'afterActive' | 'end' }
    | { type: 'closeActiveTab' }
    /**
     * Puts a tab in front.
     *
     * `add` picks it out alongside those already picked, or drops it from them; `through` picks out
     * every tab between the one in front and this one. Neither leaves the tab in front unpicked.
     */
    | { type: 'selectTab'; id: TabId; add?: boolean; through?: boolean }
    /** Gives every picked-out tab the same colour. */
    | { type: 'setTabColor'; colorSlot: number }
    | { type: 'copySelectedTabs' }
    /** Puts a copy of every taken tab after the last picked-out tab, and picks out the copies. */
    | { type: 'pasteTabs' }
    | { type: 'stepTab'; by: number }
    | { type: 'moveActiveTab'; by: number }
    | { type: 'moveTab'; id: TabId; toIndex: number }
    | { type: 'setChordText'; chordText: string }
    /**
     * Puts a chord back in front of the reader, with the pitch it stands on where that pitch is
     * wanted in the base note field, and the bend back at none.
     *
     * The chord is written at the pitch it sounded at, the bend being folded into that pitch, so the
     * press changes nothing about what is heard. Every field moves together, so one press of Ctrl+Z
     * puts them all back.
     */
    | { type: 'putChordInFields'; chordText: string; referenceText: string | null }
    /** Names the tab in front, or hands it back to the chord in it. */
    | { type: 'setTabName'; name: string | null }
    | { type: 'setBeats'; beats: string }
    /** Says how this tab's chord ends when another chord follows it. */
    | { type: 'setEnding'; ending: TabEnding }
    | { type: 'setNoteVolume'; note: number; volume: number }
    | { type: 'setChordVolume'; chordVolume: number }
    /** Moves every note of this tab's chord by this many cents, once each note's pitch is worked out. */
    | { type: 'setBendCents'; bendCents: number }
    | { type: 'setReferenceText'; referenceText: string }
    | { type: 'setLowestNumberLimit'; lowestNumberLimit: number }
    /** Says the highest limit this tab's ratio chords may have, or that none are turned away for it. */
    | { type: 'setLimitAtMost'; limitAtMost: number | null }
    /** Says which ratios this tab's ratio chords must hold one of, as the reader wrote them. */
    | { type: 'setRatioSearchText'; ratioSearchText: string }
    | { type: 'setToleranceCents'; toleranceCents: number }
    /** Names which note of the tab's chord every ratio chord must stand on, or no note at all. */
    | { type: 'setAnchorNote'; anchorNote: number | null }
    /** Says how finely this tab's octave is divided, or that it offers no chord on a scale. */
    | { type: 'setDivisions'; divisions: number | null }
    | { type: 'setSortColumn'; sortColumn: SortColumn }
    /** Remembers the chord this tab sounds on arrival, written out in full. */
    | { type: 'setLastPlayed'; chord: string }
    /** Puts a chord out of the tab's record back in the fields, with the pitch it was written against. */
    | { type: 'pickEnteredChord'; index: number }
    | { type: 'togglePinned'; chord: string }
    | { type: 'setProjectName'; projectName: string | null }
    | { type: 'setPlayOnTabChange'; playOnTabChange: boolean }
    | { type: 'setSoundFollowsTheField'; soundFollowsTheField: boolean }
    | { type: 'setBeatsPerMinute'; beatsPerMinute: number }
    | { type: 'setDecimals'; decimals: number }
    | { type: 'setConcertPitch'; hz: number }
    | { type: 'setAnchorInBaseNoteField'; anchorInBaseNoteField: boolean }
    | { type: 'setResultCount'; resultCount: number }
    /** Says whether the chord of the nearest semitones heads the results table. */
    | { type: 'setListsTheNearestSemitoneChord'; listsTheNearestSemitoneChord: boolean }
    /** Says whether the chord of the nearest quarter tones heads the results table. */
    | { type: 'setListsTheNearestQuarterToneChord'; listsTheNearestQuarterToneChord: boolean }
    /** Puts a tab in front, leaving the picked-out tabs as they are. */
    | { type: 'visitTab'; id: TabId }
    | { type: 'setPlayerSettings'; player: PlayerSettings }
    | { type: 'setWaveformWindowSeconds'; seconds: number }
    /** Holds what has been typed into a field so far, before the reader has finished with it. */
    | { type: 'typeInField'; field: FieldName; text: string }
    /** The field could not keep what was typed, or it was what the field already held. */
    | { type: 'putFieldBack'; field: FieldName }
    /** Escape in a field: what was typed is thrown away. */
    | { type: 'discardDraft'; field: FieldName }
    /** A field saying it has taken the caret that a change taken back asked it to take. */
    | { type: 'takeDraftFocus' }
    /** The chord field saying it has taken the caret that opening a tab asked it to take. */
    | { type: 'takeOpenedFocus' }
    | { type: 'showScreen'; screen: Screen }
    /** Takes a copy of a built-in sound or one of the project's own into a new sound of the project's, and edits it. */
    | { type: 'addSoundCopiedFrom'; from: SoundName; name: string }
    | { type: 'renameSound'; id: SoundId; name: string }
    /** Drops a sound, handing anything pointing at it back to the sound every project opens on. */
    | { type: 'deleteSound'; id: SoundId }
    /** Says which of the project's sounds the Sounds screen is editing. */
    | { type: 'editSound'; id: SoundId | null }
    | { type: 'addHarmonic'; id: SoundId; multiple: number; decibels: number }
    /** Moves one harmonic of a sound: where it stands and how loud it is, both at once, so one drag is one change. */
    | { type: 'placeHarmonic'; id: SoundId; at: number; multiple: number; decibels: number }
    | { type: 'deleteHarmonic'; id: SoundId; at: number };
