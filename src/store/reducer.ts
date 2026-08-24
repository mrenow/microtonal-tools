import { DEFAULT_BEATS } from '../lib/beats';
import { sameChord } from '../lib/canonicalChord';
import { canonicalChordText } from '../lib/chordRepresentation';
import {
    DEFAULT_CHORD_VOLUME,
    DEFAULT_NOTE_VOLUME,
    DEFAULT_PLAYER_SETTINGS,
} from '../lib/chordPlayer';
import {
    DEFAULT_SOUND_NAME,
    FULL_DECIBELS,
    FUNDAMENTAL_MULTIPLE,
    MOST_HARMONICS,
    QUIETEST_DECIBELS,
    harmonicsCopiedFrom,
    soundBuiltFrom,
    type CustomSound,
    type Harmonic,
    type SoundId,
} from '../lib/customSound';
import { FIELD_ENTRIES, FINISHES_A_FIELD } from './fieldEntry';
import { parseChordInput, type ParsedNote } from '../lib/parseChordInput';
import { readFixedNoteExpression } from '../lib/noteExpression';
import { MAX_PINNED } from '../lib/seriesColors';
import type { Action, AppState, ChordTab, FieldName, EnteredChord, TabId } from './rememberedState';

/** Chord entries one tab keeps before the oldest drop off. */
const MOST_ENTERED_CHORDS = 40;

/**
 * Steps the octave is divided into for a tab that has not said otherwise: none at all.
 *
 * A tab opens offering no chord on a scale, the chords of the nearest semitones and quarter tones
 * standing at the head of the table already, so a tab that divided its octave in twelve would list
 * the same pitches twice for a base note standing on a name.
 */
export const DEFAULT_DIVISIONS: number | null = null;

/** Decimals every number is shown to until the reader says otherwise, and the range on offer. */
export const DEFAULT_DECIMALS = 2;
export const FEWEST_DECIMALS = 0;
export const MOST_DECIMALS = 6;

/**
 * What pitch the note name A4 stands at until the reader says otherwise, and the span they may set
 * it within.
 *
 * Every concert pitch anyone has played at sits inside the span — Baroque 392 and 415, classical
 * 430, modern 440 to 448 — so a number outside it is a typo rather than a tuning. Nothing musical
 * is lost by the span, since the base note field names any frequency directly.
 */
export const DEFAULT_CONCERT_PITCH_HZ = 440;

/** How fine a concert pitch may be set, a hundredth of a hertz being finer than any tuning named. */
export const CONCERT_PITCH_DECIMALS = 2;
export const LOWEST_CONCERT_PITCH_HZ = 380;
export const HIGHEST_CONCERT_PITCH_HZ = 500;

/**
 * Whether the chords of the nearest semitones and quarter tones head the results table until the
 * reader says otherwise.
 *
 * Both stand: what a chord is against a piano, and what it is against a piano with the quarter tones
 * filled in, are the two readings nearly every reader wants.
 */
export const LISTS_THE_NEAREST_GRID_CHORDS = true;

/** How many ratio chords the search keeps, and the span the reader may set it within. */
export const DEFAULT_RESULT_COUNT = 40;
export const FEWEST_RESULTS = 1;
export const MOST_RESULTS = 200;

/** How fast the tabs play in turn until the reader says otherwise, and the range they may play at. */
export const DEFAULT_BEATS_PER_MINUTE = 100;
export const SLOWEST_BEATS_PER_MINUTE = 20;
export const FASTEST_BEATS_PER_MINUTE = 400;

const emptyPins = (): (string | null)[] => Array.from({ length: MAX_PINNED }, () => null);

let fallbackTabNumber = 0;

/** An id no tab restored from a previous visit can carry. */
const freshTabId = (): TabId =>
    typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `tab-${Date.now()}-${++fallbackTabNumber}`;

/**
 * A copy of a tab under an id of its own, carrying no name and an empty record of chords entered.
 *
 * Everything else comes across as it stands, so the copy searches, sounds and reads the same until
 * it is worked on, and editing either leaves the other alone. It carries no name so that the chord
 * in it names it, and its record starts empty so it fills from the chords settled on in this tab.
 */
const twinOf = (tab: ChordTab): ChordTab => ({
    ...tab,
    id: freshTabId(),
    name: null,
    enteredChords: [],
});

/** How a tab searches, against which pitch, how long it is held, and how its chord ends. */
type TabSettings = Pick<
    ChordTab,
    | 'lowestNumberLimit'
    | 'limitAtMost'
    | 'ratioSearchText'
    | 'toleranceCents'
    | 'anchorNote'
    | 'divisions'
    | 'referenceText'
    | 'beats'
    | 'ending'
>;

/** What the ratios box holds while every chord is offered whatever ratios it holds. */
export const NO_RATIO_SEARCH = '';

/** Which note of a chord a tab holds its answers on until the reader says otherwise. */
export const DEFAULT_ANCHOR_NOTE = 0;

/** A chord standing exactly where its own terms put it. */
export const NO_BEND = 0;

const DEFAULT_SETTINGS: TabSettings = {
    lowestNumberLimit: 24,
    limitAtMost: null,
    ratioSearchText: NO_RATIO_SEARCH,
    toleranceCents: 25,
    anchorNote: DEFAULT_ANCHOR_NOTE,
    divisions: DEFAULT_DIVISIONS,
    referenceText: 'C4',
    beats: DEFAULT_BEATS,
    ending: 'glide out',
};

/** The one tab a first visit opens on, taking the first colour and every setting's default. */
const firstTab = (): ChordTab => ({
    id: freshTabId(),
    name: null,
    chordText: EXAMPLE_CHORD,
    bendCents: NO_BEND,
    ...DEFAULT_SETTINGS,
    pinnedChords: emptyPins(),
    noteVolumes: [],
    chordVolume: DEFAULT_CHORD_VOLUME,
    lastPlayed: null,
    enteredChords: [],
    colorSlot: 0,
});

/**
 * The chord a first visit opens on, and the one an empty chord field offers as its grey text.
 *
 * A supermajor seventh chord, written in cents the way somebody reading a tuner would write it, so
 * the page opens on the search answering it with 14:18:21:27 rather than on a chord already given
 * as whole numbers, which would answer itself.
 */
export const EXAMPLE_CHORD = '0, 435, 702, 1137';

export function initialState(): AppState {
    const first = withChordEntered(firstTab(), DEFAULT_CONCERT_PITCH_HZ);
    return {
        tabs: [first],
        activeTabId: first.id,
        selectedTabIds: [first.id],
        copiedTabs: [],
        projectName: null,
        sortColumn: 'deviation',
        decimals: DEFAULT_DECIMALS,
        concertPitchHz: DEFAULT_CONCERT_PITCH_HZ,
        anchorInBaseNoteField: false,
        resultCount: DEFAULT_RESULT_COUNT,
        listsTheNearestSemitoneChord: LISTS_THE_NEAREST_GRID_CHORDS,
        listsTheNearestQuarterToneChord: LISTS_THE_NEAREST_GRID_CHORDS,
        playOnTabChange: false,
        soundFollowsTheField: false,
        beatsPerMinute: DEFAULT_BEATS_PER_MINUTE,
        player: DEFAULT_PLAYER_SETTINGS,
        waveformWindowSeconds: DEFAULT_WAVEFORM_WINDOW_SECONDS,
        draft: null,
        focusDraftField: null,
        openedTabId: null,
        sounds: [],
        editingSoundId: null,
        screen: 'chords',
    };
}

const DEFAULT_WAVEFORM_WINDOW_SECONDS = 0.1;
export const SHORTEST_WAVEFORM_WINDOW_SECONDS = 0.005;
export const LONGEST_WAVEFORM_WINDOW_SECONDS = 0.5;

export const activeTabOf = (state: AppState): ChordTab =>
    state.tabs.find((tab) => tab.id === state.activeTabId) ?? state.tabs[0];

/** Which tabs are picked out once one is put in front, by a plain press, a widening, or a run. */
function pickedAfter(
    state: AppState,
    id: TabId,
    add: boolean | undefined,
    through: boolean | undefined,
): TabId[] {
    if (through) {
        const from = state.tabs.findIndex((tab) => tab.id === state.activeTabId);
        const to = state.tabs.findIndex((tab) => tab.id === id);
        return state.tabs
            .slice(Math.min(from, to), Math.max(from, to) + 1)
            .map((tab) => tab.id);
    }

    if (!add) return [id];
    return state.selectedTabIds.includes(id) ? state.selectedTabIds : [...state.selectedTabIds, id];
}

/** Wraps an index into the tab list, so stepping past either end lands on the other. */
const wrap = (index: number, length: number): number => ((index % length) + length) % length;

/**
 * Actions by which the reader themselves leaves the tab they are on.
 *
 * A run through the tabs is not among them: it moves the tab in front without the reader having
 * left anything, so what they are typing waits for its own tab rather than being kept on a beat.
 */
const LEAVING_THE_TAB: ReadonlySet<Action['type']> = new Set([
    'selectTab',
    'stepTab',
    'addTab',
    'closeActiveTab',
    'pasteTabs',
]);

export function reducer(state: AppState, action: Action): AppState {
    const from = LEAVING_THE_TAB.has(action.type) ? withTheFieldSettled(state) : state;
    return keepThePickedWhole(withNothingHalfTypedIn(action, changed(from, action)));
}

/**
 * Keeps what stands half typed in a field before another tab comes to the front.
 *
 * Leaving a tab is leaving the field, so an entry lands on the tab it was typed in and comes to
 * exactly what pressing Enter would have made of it — it makes the field's own change. An entry the
 * field will not keep is thrown away, as it is on leaving the field any other way.
 */
function withTheFieldSettled(state: AppState): AppState {
    if (state.draft === null || state.draft.tabId !== state.activeTabId) return state;

    const { readTyped, keptBy } = FIELD_ENTRIES[state.draft.field];
    const kept = readTyped ? readTyped(state.draft.text) : state.draft.text;
    const settled: AppState = { ...state, draft: null };
    return kept === null ? settled : changed(settled, keptBy(kept));
}

/**
 * Clears what stands half typed in a field once that field is finished with.
 *
 * Only the field's own change settles it. Anything else the page does — a chord sounding, a run
 * moving to the next tab, a tab moved along the strip — leaves an entry standing where the reader
 * left it, and an entry belonging to another tab is that tab's to settle.
 */
const withNothingHalfTypedIn = (action: Action, state: AppState): AppState =>
    FINISHES_A_FIELD.has(action.type) && state.draft?.tabId === state.activeTabId
        ? { ...state, draft: null }
        : state;

/**
 * Keeps the picked-out tabs to tabs that are still open, and always among them the tab in front.
 *
 * Every change to the tabs runs through this, so no part of the reducer has to remember to mend the
 * picking after closing a tab or opening a project.
 */
export function keepThePickedWhole(state: AppState): AppState {
    const open = state.selectedTabIds.filter((id) => state.tabs.some((tab) => tab.id === id));
    if (!open.includes(state.activeTabId)) return { ...state, selectedTabIds: [state.activeTabId] };
    return open.length === state.selectedTabIds.length ? state : { ...state, selectedTabIds: open };
}

function changed(state: AppState, action: Action): AppState {
    switch (action.type) {
        case 'replaceState':
            return action.state;

        case 'addTab': {
            const added = twinOf(activeTabOf(state));
            const beside = state.tabs.findIndex((tab) => tab.id === state.activeTabId);
            const at = action.where === 'end' || beside < 0 ? state.tabs.length : beside + 1;
            const tabs = [...state.tabs];
            tabs.splice(at, 0, added);
            return {
                ...state,
                tabs,
                activeTabId: added.id,
                selectedTabIds: [added.id],
                openedTabId: added.id,
            };
        }

        case 'closeActiveTab': {
            if (state.tabs.length === 1) return state;
            const index = state.tabs.findIndex((tab) => tab.id === state.activeTabId);
            const tabs = state.tabs.filter((tab) => tab.id !== state.activeTabId);
            return { ...state, tabs, activeTabId: tabs[Math.min(index, tabs.length - 1)].id };
        }

        case 'selectTab': {
            if (!state.tabs.some((tab) => tab.id === action.id)) return state;

            // Widening onto a tab already picked out that is not in front drops it instead, the tab
            // in front staying where it is.
            if (action.add && action.id !== state.activeTabId && state.selectedTabIds.includes(action.id)) {
                return {
                    ...state,
                    selectedTabIds: state.selectedTabIds.filter((id) => id !== action.id),
                };
            }

            return {
                ...state,
                activeTabId: action.id,
                selectedTabIds: pickedAfter(state, action.id, action.add, action.through),
            };
        }

        case 'setTabColor': {
            const tabs = state.tabs.map((tab) =>
                state.selectedTabIds.includes(tab.id) && tab.colorSlot !== action.colorSlot
                    ? { ...tab, colorSlot: action.colorSlot }
                    : tab,
            );
            return tabs.some((tab, index) => tab !== state.tabs[index]) ? { ...state, tabs } : state;
        }

        case 'copySelectedTabs':
            return { ...state, copiedTabs: state.tabs.filter((tab) => state.selectedTabIds.includes(tab.id)) };

        case 'pasteTabs': {
            if (state.copiedTabs.length === 0) return state;

            let existing = state.tabs;
            const copies = state.copiedTabs.map((taken) => {
                const copy = { ...taken, id: freshTabId() };
                existing = [...existing, copy];
                return copy;
            });

            const after = state.tabs.reduce(
                (last, tab, index) => (state.selectedTabIds.includes(tab.id) ? index : last),
                state.tabs.length - 1,
            );
            const tabs = [...state.tabs];
            tabs.splice(after + 1, 0, ...copies);
            return {
                ...state,
                tabs,
                activeTabId: copies[0].id,
                selectedTabIds: copies.map((copy) => copy.id),
            };
        }

        case 'stepTab': {
            const index = state.tabs.findIndex((tab) => tab.id === state.activeTabId);
            const arrived = state.tabs[wrap(index + action.by, state.tabs.length)].id;
            return { ...state, activeTabId: arrived };
        }

        case 'moveActiveTab': {
            const index = state.tabs.findIndex((tab) => tab.id === state.activeTabId);
            return moveTab(state, index, wrap(index + action.by, state.tabs.length));
        }

        case 'moveTab': {
            const index = state.tabs.findIndex((tab) => tab.id === action.id);
            if (index < 0) return state;
            return moveTab(state, index, Math.max(0, Math.min(action.toIndex, state.tabs.length - 1)));
        }

        case 'setChordText':
            return keepInTheField(state, { chordText: action.chordText });

        case 'putChordInFields':
            // The chord is written at the pitch it sounded at, bend and all, so the bend has been
            // folded into the text and goes back to none in the same change.
            return keepInTheField(state, {
                chordText: action.chordText,
                bendCents: NO_BEND,
                ...(action.referenceText === null ? {} : { referenceText: action.referenceText }),
            });

        case 'setTabName':
            return patchTab(state, { name: action.name });

        case 'setBeats':
            return patchTab(state, { beats: action.beats });

        case 'setEnding':
            return patchTab(state, { ending: action.ending });

        case 'setNoteVolume':
            return patchActive(state, (tab) => {
                // A note the tab says nothing about already stands at the volume every note starts at.
                if ((tab.noteVolumes[action.note] ?? DEFAULT_NOTE_VOLUME) === action.volume) return tab;

                const noteVolumes = [...tab.noteVolumes];
                while (noteVolumes.length <= action.note) noteVolumes.push(DEFAULT_NOTE_VOLUME);
                noteVolumes[action.note] = action.volume;
                return { ...tab, noteVolumes };
            });

        case 'setChordVolume':
            return patchActive(state, (tab) =>
                tab.chordVolume === action.chordVolume
                    ? tab
                    : { ...tab, chordVolume: action.chordVolume },
            );

        case 'setBendCents':
            return patchTab(state, { bendCents: action.bendCents });

        case 'setReferenceText':
            return keepInTheField(state, { referenceText: action.referenceText });

        case 'setLowestNumberLimit':
            return patchTab(state, { lowestNumberLimit: action.lowestNumberLimit });

        case 'setLimitAtMost':
            return patchTab(state, { limitAtMost: action.limitAtMost });

        case 'setRatioSearchText':
            return patchTab(state, { ratioSearchText: action.ratioSearchText });

        case 'setToleranceCents':
            return patchTab(state, { toleranceCents: action.toleranceCents });

        case 'setAnchorNote':
            return patchTab(state, { anchorNote: action.anchorNote });

        case 'setDivisions':
            return patchTab(state, { divisions: action.divisions });

        case 'setSortColumn':
            return { ...state, sortColumn: action.sortColumn };

        case 'setLastPlayed':
            return patchTab(state, { lastPlayed: action.chord });

        case 'pickEnteredChord':
            return patchActive(state, (tab) => {
                if (action.index < 0 || action.index >= tab.enteredChords.length) return tab;
                const held = heldBy(tab.enteredChords[action.index]);
                if (holdsAlready(tab, held)) return tab;
                // Picking comes to what typing the same chord comes to: the entry picked moves to
                // the newest end, so nothing is added to the record.
                return withChordEntered({ ...tab, ...held }, state.concertPitchHz);
            });

        case 'togglePinned':
            return patchActive(state, (tab) => {
                const held = tab.pinnedChords.findIndex(
                    (pinned) =>
                        pinned !== null && sameChord(pinned, action.chord, state.concertPitchHz),
                );
                const pinnedChords = [...tab.pinnedChords];
                if (held >= 0) {
                    pinnedChords[held] = null;
                    return { ...tab, pinnedChords };
                }
                const free = pinnedChords.indexOf(null);
                if (free < 0) return tab;
                pinnedChords[free] = action.chord;
                return { ...tab, pinnedChords };
            });

        case 'setProjectName':
            return { ...state, projectName: action.projectName };

        case 'setPlayOnTabChange':
            return { ...state, playOnTabChange: action.playOnTabChange };

        case 'setSoundFollowsTheField':
            return { ...state, soundFollowsTheField: action.soundFollowsTheField };

        case 'setAnchorInBaseNoteField':
            return { ...state, anchorInBaseNoteField: action.anchorInBaseNoteField };

        case 'setDecimals':
            return {
                ...state,
                decimals: Math.max(FEWEST_DECIMALS, Math.min(action.decimals, MOST_DECIMALS)),
            };

        case 'setConcertPitch':
            return {
                ...state,
                concertPitchHz: Math.max(
                    LOWEST_CONCERT_PITCH_HZ,
                    Math.min(action.hz, HIGHEST_CONCERT_PITCH_HZ),
                ),
            };

        case 'setResultCount':
            return {
                ...state,
                resultCount: Math.max(FEWEST_RESULTS, Math.min(action.resultCount, MOST_RESULTS)),
            };

        case 'setListsTheNearestSemitoneChord':
            return {
                ...state,
                listsTheNearestSemitoneChord: action.listsTheNearestSemitoneChord,
            };

        case 'setListsTheNearestQuarterToneChord':
            return {
                ...state,
                listsTheNearestQuarterToneChord: action.listsTheNearestQuarterToneChord,
            };

        case 'setBeatsPerMinute':
            return {
                ...state,
                beatsPerMinute: Math.max(
                    SLOWEST_BEATS_PER_MINUTE,
                    Math.min(action.beatsPerMinute, FASTEST_BEATS_PER_MINUTE),
                ),
            };

        case 'visitTab':
            return state.tabs.some((tab) => tab.id === action.id)
                ? { ...state, activeTabId: action.id }
                : state;

        case 'setPlayerSettings':
            return { ...state, player: action.player };

        case 'typeInField':
            return {
                ...state,
                draft: { tabId: state.activeTabId, field: action.field, text: action.text },
            };

        case 'putFieldBack':
        case 'discardDraft':
            return holdsTheDraft(state, action.field) ? { ...state, draft: null } : state;

        case 'takeDraftFocus':
            return state.focusDraftField === null ? state : { ...state, focusDraftField: null };

        case 'takeOpenedFocus':
            return state.openedTabId === null ? state : { ...state, openedTabId: null };

        case 'showScreen':
            return { ...state, screen: action.screen };

        case 'addSoundCopiedFrom': {
            const added = soundBuiltFrom(
                action.name,
                withTheNoteItself(harmonicsCopiedFrom(action.from, state.sounds)),
            );
            return { ...state, sounds: [...state.sounds, added], editingSoundId: added.id };
        }

        case 'renameSound':
            return action.name.trim() === ''
                ? state
                : withSound(state, action.id, (sound) => ({ ...sound, name: action.name }));

        case 'editSound':
            return { ...state, editingSoundId: action.id };

        case 'deleteSound': {
            const at = state.sounds.findIndex((sound) => sound.id === action.id);
            if (at < 0) return state;
            const sounds = state.sounds.filter((sound) => sound.id !== action.id);
            return {
                ...state,
                sounds,
                player:
                    state.player.sound === action.id
                        ? { ...state.player, sound: DEFAULT_SOUND_NAME }
                        : state.player,
                editingSoundId:
                    state.editingSoundId === action.id
                        ? (sounds[Math.min(at, sounds.length - 1)]?.id ?? null)
                        : state.editingSoundId,
            };
        }

        case 'addHarmonic':
            return withSound(state, action.id, (sound) =>
                sound.harmonics.length >= MOST_HARMONICS || !(action.multiple > 0)
                    ? sound
                    : {
                          ...sound,
                          harmonics: [
                              ...sound.harmonics,
                              placed(action.multiple, action.decibels),
                          ],
                      },
            );

        case 'placeHarmonic':
            return withSound(state, action.id, (sound) => {
                if (!holdsAPlacedHarmonic(sound, action.at) || !(action.multiple > 0)) return sound;
                const harmonics = [...sound.harmonics];
                harmonics[action.at] = placed(action.multiple, action.decibels);
                return { ...sound, harmonics };
            });

        case 'deleteHarmonic':
            return withSound(state, action.id, (sound) =>
                !holdsAPlacedHarmonic(sound, action.at)
                    ? sound
                    : {
                          ...sound,
                          harmonics: sound.harmonics.filter((_placed, at) => at !== action.at),
                      },
            );

        case 'setWaveformWindowSeconds':
            return {
                ...state,
                waveformWindowSeconds: Math.max(
                    SHORTEST_WAVEFORM_WINDOW_SECONDS,
                    Math.min(action.seconds, LONGEST_WAVEFORM_WINDOW_SECONDS),
                ),
            };
    }
}

/**
 * Where the harmonic at the note itself stands in a sound, which is where every sound is built with
 * one.
 *
 * A sound keeps its harmonics in the order they were placed rather than rising by multiple, so a
 * harmonic dragged past another goes on being reached by the same place, and the one at the note
 * itself is reached by the place nothing is ever added before.
 */
export const FUNDAMENTAL_PLACE = 0;

/**
 * Whether a place in a sound is one of its harmonics and one the reader may move.
 *
 * The harmonic at the note itself is never among them: it is what every other harmonic is a multiple
 * of and what every level is read against, so it stands where it stands.
 */
const holdsAPlacedHarmonic = (sound: CustomSound, at: number): boolean =>
    at > FUNDAMENTAL_PLACE && at < sound.harmonics.length;

/** Harmonics led by the one at the note itself, at full level, whatever the copy they came from. */
const withTheNoteItself = (harmonics: Harmonic[]): Harmonic[] => [
    { multiple: FUNDAMENTAL_MULTIPLE, decibels: FULL_DECIBELS },
    ...harmonics
        .slice(1)
        .filter((harmonic) => harmonic.multiple > 0)
        .slice(0, MOST_HARMONICS - 1),
];

/** A harmonic standing where it was dragged to, held to a level within the span the axis offers. */
const placed = (multiple: number, decibels: number): Harmonic => ({
    multiple,
    decibels: Math.max(QUIETEST_DECIBELS, Math.min(decibels, FULL_DECIBELS)),
});

/** Changes one sound the project holds, leaving every other alone. */
function withSound(
    state: AppState,
    id: SoundId,
    change: (sound: CustomSound) => CustomSound,
): AppState {
    let changed = false;
    const sounds = state.sounds.map((sound) => {
        if (sound.id !== id) return sound;
        const next = change(sound);
        changed = next !== sound;
        return next;
    });
    return changed ? { ...state, sounds } : state;
}

/** Whether what stands half typed is this field's, on the tab in front. */
const holdsTheDraft = (state: AppState, field: FieldName): boolean =>
    state.draft !== null && state.draft.field === field && state.draft.tabId === state.activeTabId;

/** The notes a tab's chord comes to against the pitch it is written on, or null while it will not read. */
const notesOf = (tab: ChordTab, concertPitchHz: number): ParsedNote[] | null =>
    parseChordInput(
        tab.chordText,
        readFixedNoteExpression(tab.referenceText, concertPitchHz).hz,
        concertPitchHz,
    ).notes;

/**
 * Keeps a chord, or the pitch it is written against, and brings the rest of the tab into line.
 *
 * What the reader settles on is a chord they meant rather than one on the way to it, so it joins
 * the tab's record. The pinned chords carry their own pitches and are left where they are.
 */
const keepInTheField = (state: AppState, patch: Partial<ChordTab>): AppState =>
    patchActive(state, (tab) =>
        holdsAlready(tab, patch)
            ? tab
            : withChordEntered({ ...tab, ...patch }, state.concertPitchHz),
    );

/**
 * What a chord field and a base note holding this text come to as an entry of the chord history.
 *
 * Both halves are the written form the app writes, not the text that was typed, so the commas, the
 * stray colons and the small note letters a reader types are theirs alone and two spellings of one
 * chord on one pitch are one entry.
 */
export const enteredChordOf = (chordText: string, referenceText: string): EnteredChord => ({
    chordText: canonicalChordText(chordText),
    referenceText: canonicalChordText(referenceText),
});

/**
 * Makes the chord now in the field the newest of the tab's record, with the pitch it was written
 * against.
 *
 * The record holds each chord-and-pitch once: a chord settled on again moves to the newest end
 * rather than a second entry being added, so going back to an old chord costs the record nothing.
 * The pitch goes in beside the chord because the same chord means other notes against another
 * pitch. Only a chord that reads joins the record.
 */
function withChordEntered(tab: ChordTab, concertPitchHz: number): ChordTab {
    if (!notesOf(tab, concertPitchHz)) return tab;

    const entry = enteredChordOf(tab.chordText, tab.referenceText);

    // Settling again on the chord already at the newest end leaves the record as it stands.
    if (sameEntry(tab.enteredChords.at(-1), entry)) return tab;

    const olderEntries = tab.enteredChords.filter((recorded) => !sameEntry(recorded, entry));
    return { ...tab, enteredChords: [...olderEntries, entry].slice(-MOST_ENTERED_CHORDS) };
}

/**
 * Whether two entries are the same entry: the chord and the base note written the same.
 *
 * The chord history is a record of what the reader wrote, so it is what they wrote that tells two
 * entries apart. Chords that sound alike but were written differently are entries of their own.
 */
const sameEntry = (recorded: EnteredChord | undefined, entry: EnteredChord): boolean =>
    recorded !== undefined &&
    recorded.chordText === entry.chordText &&
    recorded.referenceText === entry.referenceText;

/** What the fields hold when a recorded chord is put back in front of the reader. */
const heldBy = (entry: EnteredChord) => ({
    chordText: entry.chordText,
    referenceText: entry.referenceText,
});

/**
 * Changes some fields of the tab in front, leaving every other tab alone.
 *
 * A patch every field of which the tab already holds hands the tab straight back, so that a page
 * asked for what it already shows is the same page rather than an equal one.
 */
const patchTab = (state: AppState, patch: Partial<ChordTab>): AppState =>
    patchActive(state, (tab) => (holdsAlready(tab, patch) ? tab : { ...tab, ...patch }));

const holdsAlready = (tab: ChordTab, patch: Partial<ChordTab>): boolean =>
    Object.entries(patch).every(([field, value]) => tab[field as keyof ChordTab] === value);

function patchActive(state: AppState, change: (tab: ChordTab) => ChordTab): AppState {
    let changed = false;
    const tabs = state.tabs.map((tab) => {
        if (tab.id !== state.activeTabId) return tab;
        const next = change(tab);
        changed = next !== tab;
        return next;
    });
    return changed ? { ...state, tabs } : state;
}

function moveTab(state: AppState, from: number, to: number): AppState {
    if (from < 0 || from === to) return state;
    const tabs = [...state.tabs];
    const [moved] = tabs.splice(from, 1);
    tabs.splice(to, 0, moved);
    return { ...state, tabs };
}
