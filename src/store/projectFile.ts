import { canonicalBeats, DEFAULT_BEATS } from '../lib/beats';
import {
    canonicalChordText,
    NO_OFFSETS,
    pitchMovedBy,
    ratioChordRepresentation,
    readChordRepresentation,
    scaleChordRepresentation,
} from '../lib/chordRepresentation';
import type { ChordNode, Offset, TermNode } from '../lib/chordGrammar';
import { readChord } from '../lib/readChordExpression';
import { withoutIdleBrackets, writeChordExpression } from '../lib/writeChordExpression';
import { noteRepresentation } from '../lib/noteRepresentation';
import { YOUR_CHORD } from '../lib/soundedChord';
import { fitRatioChord } from '../lib/findChordRatios';
import { parseChordInput } from '../lib/parseChordInput';
import { readFixedNoteExpression } from '../lib/noteExpression';
import { MAX_PINNED } from '../lib/seriesColors';
import {
    DEFAULT_CHORD_VOLUME,
    DEFAULT_PLAYER_SETTINGS,
    LONGEST_GLIDE_MS,
    LONGEST_STACCATO_PERCENT,
    NO_GLIDE_MS,
    SHORTEST_STACCATO_PERCENT,
} from '../lib/chordPlayer';
import {
    FULL_DECIBELS,
    FUNDAMENTAL_MULTIPLE,
    MOST_HARMONICS,
    QUIETEST_DECIBELS,
    namesASound,
    type CustomSound,
    type Harmonic,
} from '../lib/customSound';
import {
    DEFAULT_ANCHOR_NOTE,
    DEFAULT_BEATS_PER_MINUTE,
    NO_BEND,
    NO_RATIO_SEARCH,
    DEFAULT_CONCERT_PITCH_HZ,
    DEFAULT_DECIMALS,
    DEFAULT_RESULT_COUNT,
    HIGHEST_CONCERT_PITCH_HZ,
    LOWEST_CONCERT_PITCH_HZ,
    FEWEST_DECIMALS,
    FEWEST_RESULTS,
    MOST_DECIMALS,
    MOST_RESULTS,
    FASTEST_BEATS_PER_MINUTE,
    SLOWEST_BEATS_PER_MINUTE,
    LONGEST_WAVEFORM_WINDOW_SECONDS,
    SHORTEST_WAVEFORM_WINDOW_SECONDS,
} from './reducer';
import { LISTS_THE_NEAREST_GRID_CHORDS } from './reducer';
import { wouldKeep } from './fieldEntry';
import { TAB_ENDINGS } from './rememberedState';
import type {
    AppState,
    ChordTab,
    EnteredChord,
    FieldName,
    Screen,
    SortColumn,
    TabEnding,
} from './rememberedState';

/**
 * Name every saved project carries, so a file from somewhere else is turned down rather than read
 * as a project.
 */
export const PROJECT_FORMAT = 'microtonal-tools/chord-ratio-finder';

/**
 * Shape the app writes today.
 *
 * A saved project written under an earlier number is carried forward one step at a time; a project
 * written under a later number is left alone, since only the version that wrote it knows its shape.
 * FORMAT.md states the shape of every version and what each step does.
 */
export const FORMAT_VERSION = 33;

/**
 * The highest lowest number limit a saved project is carried forward holding.
 *
 * A limit written while the box bounded every whole number of a chord says nothing about how high
 * its lowest note was meant to climb, so version 24 brings every saved limit down to this. It is a
 * one-time correction of a meaning change, not a bound the box enforces: the box goes on taking any
 * whole number from 1 to 512, and what the reader raises it to afterwards is kept.
 */
export const HIGHEST_LOWEST_NUMBER_LIMIT_CARRIED_FORWARD = 24;

type JsonObject = Record<string, unknown>;

/** Turns a project of one version into the next, keyed by the version it reads. */
const MIGRATIONS: Record<number, (document: JsonObject) => JsonObject> = {
    // Version 1 held the tab fields flat, under the names the app's own state used.
    1: (document) => ({
        ...document,
        version: 2,
        project: fromFlatProject(asRecord(document.project) ?? {}),
    }),
    // Version 2 held no name, projects not being kept by name until version 3.
    2: (document) => ({ ...document, version: 3, name: null }),
    // Version 4 recorded chords as text alone, so each one is taken to have been written against the
    // pitch its tab holds now.
    4: (document) => ({
        ...document,
        version: 5,
        project: withEachTab(document.project, (tab) => {
            const history = asRecord(tab.history) ?? {};
            const entries = Array.isArray(history.entries) ? history.entries : [];
            const referencePitch = asRecord(tab.chord)?.referencePitch;
            return {
                ...tab,
                history: {
                    ...history,
                    entries: entries.map((chord) => ({ chord, referencePitch })),
                },
            };
        }),
    }),
    // Version 5 ranked each tab by a column of its own, and ranked by the largest whole number
    // where the page now ranks by complexity. The tab in front hands its column to the whole page.
    5: (document) => ({
        ...document,
        version: 6,
        project: {
            ...withEachTab(document.project, (tab) => {
                const { sortColumn: _handedUp, ...search } = asRecord(tab.search) ?? {};
                return { ...tab, search };
            }),
            results: { sortColumn: columnInFront(document.project) },
        },
    }),
    // Version 6 named a tab only after the chord in it, and held every tab for one beat.
    6: (document) => ({
        ...document,
        version: 7,
        project: withEachTab(document.project, (tab) => ({ ...tab, name: null, beats: DEFAULT_BEATS })),
    }),
    // Version 7 played no tabs in turn, so it kept no speed to play them at.
    7: (document) => ({
        ...document,
        version: 8,
        project: withPlayback(document.project, { beatsPerMinute: DEFAULT_BEATS_PER_MINUTE }),
    }),
    // Version 8 held a tab's beats as a number, which rounded a count typed as a fraction; it gave
    // every note of a chord one volume, and showed every number to as many decimals as it had.
    8: (document) => ({
        ...document,
        version: 9,
        project: {
            ...withEachTab(document.project, (tab) => ({
                ...tab,
                beats: isFiniteNumber(tab.beats) ? String(tab.beats) : DEFAULT_BEATS,
                volumes: [],
            })),
            results: {
                ...(asRecord(asRecord(document.project)?.results) ?? {}),
                decimals: DEFAULT_DECIMALS,
            },
        },
    }),
    // Version 9 ranked the chords that fit by two columns; a tenth-version project may name two
    // more, so it carries a version of its own rather than being read by a release that knows two.
    9: (document) => ({ ...document, version: 10 }),
    // Version 10 held a pinned chord, and the chord a tab sounds, as whole numbers or scale steps
    // alone, which took their pitch from the tab's own fields. Each is written out in full instead,
    // on the pitch it was drawn at, so nothing typed can move it again.
    10: (document) => ({
        ...document,
        version: 11,
        project: withEachTab(document.project, withChordsWrittenOutInFull),
    }),
    // Version 11 left the sound where a chord started, however the fields moved under it, so a
    // project carried forward from it does not follow the chord field.
    11: (document) => ({
        ...document,
        version: 12,
        project: withPlayback(document.project, { soundFollowsTheField: false }),
    }),
    // Version 12 gave a tab no volume of its own, the note volumes settling how loud its chord
    // was. Every tab carried forward stands halfway, where it sounds exactly as it did.
    12: (document) => ({
        ...document,
        version: 13,
        project: withEachTab(document.project, (tab) => ({
            ...tab,
            chordVolume: DEFAULT_CHORD_VOLUME,
        })),
    }),
    // Version 13 put a bracketed group's pitch before its terms, `19@G3(0 6 11)`. The terms lead and
    // the pitch follows now, so every chord saved in the old spelling is turned around.
    13: (document) => ({
        ...document,
        version: 14,
        project: withEachTab(document.project, withTermsBeforeThePitch),
    }),
    // Version 14 gave a tab's note volumes lowest note first. They run in the order the chord's
    // terms are written now, and are carried through as they stand rather than re-ordered, so a
    // chord typed out of pitch order has its volumes land on other notes.
    14: (document) => ({ ...document, version: 15 }),
    // Version 15 read a base note written as a plain number as a frequency in hertz. A base note
    // carries its unit now, so every such number gains one — the tab's own base note, and the base
    // note each chord history entry was written against — and reads as the pitch it always did.
    15: (document) => ({
        ...document,
        version: 16,
        project: withEachTab(document.project, withEveryBaseNoteCarryingItsUnit),
    }),
    // Version 16 ranked by how far a chord missed on the whole and by the largest prime it reached,
    // and it bounded every whole number of a chord rather than the one under its lowest note. Both
    // rankings are gone, so a project held by either opens ranked by how far a chord misses at its
    // worst; the limit carries its value across, bounding the lowest whole number now; and how many
    // chords are kept becomes the reader's, opening at the usual forty.
    16: (document) => ({
        ...document,
        version: 17,
        project: {
            ...withEachTab(document.project, withTheLowestNumberBounded),
            results: withRankingThatSurvives(asRecord(asRecord(document.project)?.results)),
        },
    }),
    // Version 17 let every ratio chord slide to where it fitted best. A tab holds its answers on one
    // note of its chord now, and opens on the first note as a fresh tab does, so a project carried
    // forward finds the chords that agree with it about that note. The pitch a chord stands on stays
    // in the chord text until the reader asks for it in the base note field.
    17: (document) => ({
        ...document,
        version: 18,
        project: {
            ...withEachTab(document.project, (tab) => ({
                ...tab,
                search: { ...(asRecord(tab.search) ?? {}), anchorNote: DEFAULT_ANCHOR_NOTE },
            })),
            results: {
                ...(asRecord(asRecord(document.project)?.results) ?? {}),
                anchorInBaseNoteField: false,
            },
        },
    }),
    // Version 18 gave a tab no bend of its own, every chord standing exactly where its own terms
    // put it. A tab carried forward opens unbent, where it sounds exactly as it did.
    18: (document) => ({
        ...document,
        version: 19,
        project: withEachTab(document.project, (tab) => ({
            ...tab,
            chord: { ...(asRecord(tab.chord) ?? {}), bendCents: NO_BEND },
        })),
    }),
    // Version 19 slid between no chords, every chord starting with an attack of its own. A project
    // carried forward opens with no slide at all, where it sounds exactly as it did, and with every
    // tab ready to slide in once the reader asks for a slide.
    19: (document) => ({
        ...document,
        version: 20,
        project: {
            ...withEachTab(document.project, (tab) => ({
                ...tab,
                playback: { ...(asRecord(tab.playback) ?? {}), glidesIn: true },
            })),
            playback: {
                ...(asRecord(asRecord(document.project)?.playback) ?? {}),
                glideMilliseconds: NO_GLIDE_MS,
            },
        },
    }),
    // Version 20 knew four sounds and no more. A project naming one of the five added since must
    // not be read by a release that would find no such sound, so it carries a version of its own.
    20: (document) => ({ ...document, version: 21 }),
    // Version 21 read every note name against A4 at 440 Hz, that being the only pitch it could
    // stand at. A project carried forward stands at 440 Hz, where every name reads as it always
    // did and nothing saved before this sounds different.
    21: (document) => ({
        ...document,
        version: 22,
        project: {
            ...(asRecord(document.project) ?? {}),
            tuning: { concertPitchHz: DEFAULT_CONCERT_PITCH_HZ },
        },
    }),
    // Version 22 spelled no chord in letters. A project carried forward is spelled on the
    // twelve-tone grid, which is where a project made today opens.
    22: (document) => ({
        ...document,
        version: 23,
        project: {
            ...(asRecord(document.project) ?? {}),
            results: {
                ...(asRecord(asRecord(document.project)?.results) ?? {}),
                nearestNames: SPELLING_VERSION_23_TABS_TAKE,
            },
        },
    }),
    // Version 23 carried a limit written when it bounded every whole number of a chord across
    // untouched, so a project meaning "no whole number above 512" opened letting its lowest note
    // climb to 512. Every tab's limit comes down to at most 24, once; a tab holding 24 or less
    // opens on the number it held.
    23: (document) => ({
        ...document,
        version: 24,
        project: withEachTab(document.project, withTheLowestNumberLimitBroughtDown),
    }),
    // Version 24 read a lone whole number standing on a pitch as a chord of that one number, which
    // sounded the pitch itself; such a number is a step of the scale in force now, so text saying
    // `1@261.625565Hz` would sound a cent above where it always sounded. Every saved chord and base
    // note holding one is written as the pitch it stood on, so a project opens on its own pitches.
    24: (document) => ({
        ...document,
        version: 25,
        project: withEachTab(document.project, withoutAnyOneNumberChord),
    }),
    // Version 25 wrote a chord history entry's chord as it read when it was entered and the pitch
    // beside it as it was typed, so one chord on one pitch could sit in the record twice in two
    // spellings — `c4 e4 g4` beside `C4 E4 G4`, or one chord entered on a base note typed `c4` and
    // again on one typed `C4`. Both halves of every entry are written the one way the app writes
    // them, and the twins that come of it are collapsed.
    25: (document) => ({
        ...document,
        version: 26,
        project: withEachTab(document.project, withEveryEntryWritten),
    }),
    // Version 26 turned no chord away for its limit, there being no box to say one in, so every tab
    // carried forward opens with that box empty and finds exactly what it always found.
    26: (document) => ({
        ...document,
        version: 27,
        project: withEachTab(document.project, (tab) => ({
            ...tab,
            search: { ...(asRecord(tab.search) ?? {}), limitAtMost: null },
        })),
    }),
    // Version 27 reached the chords of the nearest semitones and quarter tones by dividing the
    // octave in twelve or in twenty-four, and spelled the answers in letters in a column. Both
    // chords now head the table on being asked for, so a project carried forward asks for both, and
    // every tab that held 12 or 24 divisions is emptied rather than listing those pitches twice. A
    // tab holding divisions no box would keep is left exactly as it stands, so the reader still
    // turns that project down.
    27: (document) => ({
        ...document,
        version: 28,
        project: {
            ...withEachTab(document.project, withTheDivisionsTheGridChordsSupersede),
            results: withoutTheSpellingColumn(asRecord(asRecord(document.project)?.results)),
        },
    }),
    // Version 28 searched for no ratios, there being no box to name any in, so every tab carried
    // forward opens with that box empty and finds exactly what it always found.
    28: (document) => ({
        ...document,
        version: 29,
        project: withEachTab(document.project, (tab) => ({
            ...tab,
            search: { ...(asRecord(tab.search) ?? {}), holdsRatios: NO_RATIO_SEARCH },
        })),
    }),
    // Version 29 let the reader set how long a chord took to fade out. Every chord fades out over
    // the one length the player uses now, so the saved length is dropped and nothing else moves.
    29: (document) => ({
        ...document,
        version: 30,
        project: withoutTheFadeLength(document.project),
    }),
    // Version 30 had each tab say whether its own chord slid in from whatever was sounding before
    // it. A tab now says how its own chord ends instead, so each tab carried forward ends as the
    // tab after it began: a tab whose successor was struck fresh ends with a stop, every other tab
    // glides out, and the last tab, having nothing after it, glides out. A run through the tabs
    // sounds exactly as it did.
    30: (document) => ({
        ...document,
        version: 31,
        project: withEveryEndingTakenFromTheTabAfter(document.project),
    }),
    // Version 31 held every staccato tab's chord for the whole of its hold, there being no staccato
    // ending to set and no share to set it by. A project carried forward opens with the share
    // halfway, every tab keeping the ending it holds, so it sounds exactly as it did: no tab ends
    // with staccato until the reader says so.
    31: (document) => ({
        ...document,
        version: 32,
        project: withPlayback(document.project, {
            staccatoPercent: DEFAULT_PLAYER_SETTINGS.staccatoPercent,
        }),
    }),
    // Version 32 offered the nine sounds the app carries and no way to build another, so a project
    // carried forward from it holds no sound of its own, is editing none, and opens on the chords.
    // It keeps the sound it named, so it sounds exactly as it did.
    32: (document) => ({
        ...document,
        version: 33,
        project: {
            ...(asRecord(document.project) ?? {}),
            sounds: { sounds: [], editing: null, screen: 'chords' },
        },
    }),
    // Version 3 knew no scale, so a tab carried forward from it takes the twelve every tab held at
    // the time, which a later step then reads as a tab that never chose twelve.
    3: (document) => ({
        ...document,
        version: 4,
        project: withEachTab(document.project, (tab) => ({
            ...tab,
            search: { ...(asRecord(tab.search) ?? {}), divisions: DIVISIONS_VERSION_3_TABS_TAKE },
        })),
    }),
};

/** The project as it is written out, ready for storage or a file. */
export function writeProject(state: AppState): JsonObject {
    return {
        format: PROJECT_FORMAT,
        version: FORMAT_VERSION,
        savedAt: new Date().toISOString(),
        name: state.projectName,
        project: {
            activeTabId: state.activeTabId,
            tabs: state.tabs.map(writeTab),
            playback: {
                volume: state.player.volume,
                waveform: state.player.sound,
                glideMilliseconds: state.player.glideMilliseconds,
                staccatoPercent: state.player.staccatoPercent,
                playOnTabChange: state.playOnTabChange,
                soundFollowsTheField: state.soundFollowsTheField,
                beatsPerMinute: state.beatsPerMinute,
            },
            sounds: {
                sounds: state.sounds.map(writeSound),
                editing: state.editingSoundId,
                screen: state.screen,
            },
            soundView: { windowSeconds: state.waveformWindowSeconds },
            tuning: { concertPitchHz: state.concertPitchHz },
            results: {
                sortColumn: state.sortColumn,
                decimals: state.decimals,
                count: state.resultCount,
                anchorInBaseNoteField: state.anchorInBaseNoteField,
                listsTheNearestSemitoneChord: state.listsTheNearestSemitoneChord,
                listsTheNearestQuarterToneChord: state.listsTheNearestQuarterToneChord,
            },
        },
    };
}

/**
 * Reads a saved project back, whatever version it was written under.
 *
 * Null when the text is not a project of this app, when it was written under a version this build
 * does not know, or when any field is missing or of another type — a project is read whole or not at
 * all, so a half-read project can never replace the work in front of the reader.
 */
export function readProject(value: unknown): AppState | null {
    const document = asRecord(value);
    if (!document || document.format !== PROJECT_FORMAT) return null;
    if (typeof document.version !== 'number' || !Number.isInteger(document.version)) return null;
    if (document.version < 1 || document.version > FORMAT_VERSION) return null;

    let carried = document;
    while ((carried.version as number) < FORMAT_VERSION) {
        const step = MIGRATIONS[carried.version as number];
        if (!step) return null;
        carried = step(carried);
    }

    if (carried.name !== null && typeof carried.name !== 'string') return null;

    const state = readState(carried.project);
    return state && { ...state, projectName: carried.name };
}

function writeTab(tab: ChordTab) {
    return {
        id: tab.id,
        name: tab.name,
        beats: tab.beats,
        volumes: tab.noteVolumes,
        chordVolume: tab.chordVolume,
        colorSlot: tab.colorSlot,
        chord: {
            text: tab.chordText,
            referencePitch: tab.referenceText,
            bendCents: tab.bendCents,
        },
        search: {
            lowestNumberLimit: tab.lowestNumberLimit,
            limitAtMost: tab.limitAtMost,
            holdsRatios: tab.ratioSearchText,
            toleranceCents: tab.toleranceCents,
            anchorNote: tab.anchorNote,
            divisions: tab.divisions,
        },
        plot: { pinnedChords: tab.pinnedChords },
        playback: { chordToSound: tab.lastPlayed, ending: tab.ending },
        history: {
            entries: tab.enteredChords.map((recorded) => ({
                chord: recorded.chordText,
                referencePitch: recorded.referenceText,
            })),
            // Written for an older release, which refuses a project with no position in the
            // record. Nothing reads it back: the fields say which entry they are showing.
            at: Math.max(0, tab.enteredChords.length - 1),
        },
    };
}

function writeSound(sound: CustomSound) {
    return {
        id: sound.id,
        name: sound.name,
        harmonics: sound.harmonics.map((harmonic) => ({
            multiple: harmonic.multiple,
            decibels: harmonic.decibels,
        })),
    };
}

/** A chord on a scale as version 10 named one, apart from any pitch: `19edo:0,6,11`. */
const SCALE_CHORD_OF_VERSION_10 = /^(\d+(?:\.\d+)?)edo:(-?\d+(?:,-?\d+)*)$/;

/**
 * One tab's pinned chords and the chord it sounds, each written out in full on the pitch it was
 * drawn at.
 *
 * A chord already written out in full is left as it is, as is the stand-in for the chord field. A
 * chord whose pitch cannot be worked out — the tab's own base note not reading — is let go, there
 * being no pitch to write it on.
 */
function withChordsWrittenOutInFull(tab: JsonObject): JsonObject {
    const chord = asRecord(tab.chord) ?? {};
    const referenceHz =
        typeof chord.referencePitch === 'string'
            ? readFixedNoteExpression(withItsUnit(chord.referencePitch), DEFAULT_CONCERT_PITCH_HZ).hz
            : null;
    const notes =
        typeof chord.text === 'string' && referenceHz !== null
            ? (parseChordInput(chord.text, referenceHz, DEFAULT_CONCERT_PITCH_HZ).notes?.map(
                  (note) => note.cents,
              ) ?? null)
            : null;

    const writtenOut = (held: unknown): string | null => {
        if (typeof held !== 'string') return null;
        const known = readChordRepresentation(held, DEFAULT_CONCERT_PITCH_HZ).kind !== 'other';
        if (held === YOUR_CHORD || known) return held;
        return onItsOwnPitch(held, notes, referenceHz);
    };

    const plot = asRecord(tab.plot) ?? {};
    const playback = asRecord(tab.playback) ?? {};
    return {
        ...tab,
        plot: {
            ...plot,
            pinnedChords: Array.isArray(plot.pinnedChords)
                ? plot.pinnedChords.map(writtenOut)
                : plot.pinnedChords,
        },
        playback: { ...playback, chordToSound: writtenOut(playback.chordToSound) },
    };
}

/**
 * A version 10 chord written out in full, on the pitch the tab drew it at.
 *
 * A chord of whole numbers was drawn where it best fitted the tab's own chord, so that is the pitch
 * it keeps; one the tab's chord never had a place for stands on the tab's base note, which is where
 * a chord of whole numbers stands when no notes are given for it.
 */
function onItsOwnPitch(
    written: string,
    notes: number[] | null,
    referenceHz: number | null,
): string | null {
    if (referenceHz === null) return null;

    const onAScale = SCALE_CHORD_OF_VERSION_10.exec(written);
    if (onAScale) {
        const divisions = Number(onAScale[1]);
        const degrees = onAScale[2].split(',').map(Number);
        return divisions > 0
            ? scaleChordRepresentation(divisions, degrees, noteRepresentation(referenceHz))
            : null;
    }

    const integers = written.split(':').map(Number);
    if (!integers.every((integer) => Number.isInteger(integer) && integer > 0)) return null;

    const fitted =
        notes && notes.length === integers.length
            ? fitRatioChord(notes, integers, referenceHz, null)
            : null;
    return ratioChordRepresentation(
        integers,
        NO_OFFSETS,
        noteRepresentation(fitted ? fitted.fundamentalHz * integers[0] : referenceHz),
    );
}

/**
 * One tab's search settings with the whole-number limit renamed to the one it now bounds.
 *
 * The value carries across untouched: the span is the same and every saved number is one the field
 * still keeps. What the limit means is what changed, and that is what makes this a step rather than
 * a rename.
 */
function withTheLowestNumberBounded(tab: JsonObject): JsonObject {
    const search = asRecord(tab.search) ?? {};
    const { integerLimit, ...rest } = search;
    return { ...tab, search: { ...rest, lowestNumberLimit: integerLimit } };
}

/**
 * One tab's search settings with its lowest number limit brought down to no more than the ceiling.
 *
 * A limit the box itself would refuse — missing, not a number, or outside the span the box offers —
 * is left exactly as it stands, so the reader's own field check still turns that project down: a
 * step must not turn a value that should be refused into an acceptable one.
 */
function withTheLowestNumberLimitBroughtDown(tab: JsonObject): JsonObject {
    const search = asRecord(tab.search) ?? {};
    const held = search.lowestNumberLimit;
    if (!isKeptByItsField('lowestNumberLimit', held)) return tab;
    return {
        ...tab,
        search: {
            ...search,
            lowestNumberLimit: Math.min(held, HIGHEST_LOWEST_NUMBER_LIMIT_CARRIED_FORWARD),
        },
    };
}

/**
 * The grid a project carried forward into version 23 was spelled in letters on.
 *
 * The spelling was dropped again later, so the number stands here as the release that wrote the step
 * wrote it rather than being read off anything the app holds today.
 */
const SPELLING_VERSION_23_TABS_TAKE = 12;

/**
 * Divisions of the octave a tab carried forward from version 3 takes.
 *
 * Every tab divided its octave in twelve at the time, so the number is written here rather than read
 * off what a tab opens with today: what an old step does is settled by the release that wrote it.
 */
const DIVISIONS_VERSION_3_TABS_TAKE = 12;

/**
 * Divisions of the octave the chords of the nearest semitones and quarter tones stand in place of.
 *
 * These two were how a reader reached those chords, so a tab holding either is emptied and reaches
 * them by the checkboxes instead.
 */
const DIVISIONS_THE_GRID_CHORDS_SUPERSEDE = [12, 24];

/** A tab with the divisions the nearest-grid chords supersede emptied, and every other kept. */
function withTheDivisionsTheGridChordsSupersede(tab: JsonObject): JsonObject {
    const search = asRecord(tab.search) ?? {};
    const held = search.divisions;
    if (!isFiniteNumber(held) || !DIVISIONS_THE_GRID_CHORDS_SUPERSEDE.includes(held)) return tab;
    return { ...tab, search: { ...search, divisions: null } };
}

/** A project's results settings asking for both nearest-grid chords, with the spelling dropped. */
function withoutTheSpellingColumn(results: JsonObject | null): JsonObject {
    const { nearestNames: _spelledInLetters, ...kept } = results ?? {};
    return {
        ...kept,
        listsTheNearestSemitoneChord: LISTS_THE_NEAREST_GRID_CHORDS,
        listsTheNearestQuarterToneChord: LISTS_THE_NEAREST_GRID_CHORDS,
    };
}

/** Rankings version 16 offered that no longer rank, each carried forward to the one that stayed. */
const RANKINGS_THAT_WENT = ['rms', 'limit'];

/** A project's results settings with a ranking that no longer ranks carried to deviation. */
function withRankingThatSurvives(results: JsonObject | null): JsonObject {
    const held = results ?? {};
    const written = held.sortColumn;
    return {
        ...held,
        sortColumn:
            typeof written === 'string' && RANKINGS_THAT_WENT.includes(written)
                ? 'deviation'
                : written,
        count: DEFAULT_RESULT_COUNT,
    };
}

/** A base note written as a plain number, which releases up to version 15 read as hertz. */
const BASE_NOTE_OF_NO_UNIT = /^\s*(\d+(?:\.\d+)?)\s*$/;

/**
 * A base note as a release reading a plain number as hertz would have read it.
 *
 * Anything else is carried through exactly as it stands, text that named no pitch then naming none
 * now.
 */
function withItsUnit(baseNote: string): string {
    const plainNumber = BASE_NOTE_OF_NO_UNIT.exec(baseNote);
    return plainNumber ? `${plainNumber[1]}Hz` : baseNote;
}

/**
 * One tab with every base note it holds carrying its unit: the tab's own, and the one each chord
 * history entry was written against.
 */
function withEveryBaseNoteCarryingItsUnit(tab: JsonObject): JsonObject {
    const united = (held: unknown): unknown => (typeof held === 'string' ? withItsUnit(held) : held);

    const chord = asRecord(tab.chord) ?? {};
    const history = asRecord(tab.history) ?? {};
    const entries = Array.isArray(history.entries) ? history.entries : null;

    return {
        ...tab,
        chord: { ...chord, referencePitch: united(chord.referencePitch) },
        history: entries
            ? {
                  ...history,
                  entries: entries.map((entry) => {
                      const recorded = asRecord(entry);
                      return recorded
                          ? { ...recorded, referencePitch: united(recorded.referencePitch) }
                          : entry;
                  }),
              }
            : history,
    };
}

/** A group's pitch as version 13 wrote it, standing before the brackets: `19@G3(`, `@C4(`. */
const PITCH_BEFORE_THE_TERMS = /(\d+(?:\.\d+)?)?@([^()\s,]+)$/;

/**
 * One tab's chords with every bracketed group turned around, the terms leading and the pitch
 * following.
 *
 * Every place a group can be saved is carried: the chords pinned, the chord the tab sounds, its
 * chord field, and every chord history entry. The turning works on the text itself, so a group
 * inside a group is turned round too.
 */
function withTermsBeforeThePitch(tab: JsonObject): JsonObject {
    const turned = (held: unknown): unknown =>
        typeof held === 'string' ? withTermsFirst(held) : held;

    const chord = asRecord(tab.chord) ?? {};
    const plot = asRecord(tab.plot) ?? {};
    const playback = asRecord(tab.playback) ?? {};
    const history = asRecord(tab.history) ?? {};
    const entries = Array.isArray(history.entries) ? history.entries : null;

    return {
        ...tab,
        chord: { ...chord, text: turned(chord.text) },
        plot: {
            ...plot,
            pinnedChords: Array.isArray(plot.pinnedChords)
                ? plot.pinnedChords.map(turned)
                : plot.pinnedChords,
        },
        playback: { ...playback, chordToSound: turned(playback.chordToSound) },
        history: entries
            ? {
                  ...history,
                  entries: entries.map((entry) => {
                      const recorded = asRecord(entry);
                      return recorded ? { ...recorded, chord: turned(recorded.chord) } : entry;
                  }),
              }
            : history,
    };
}

/**
 * One tab's chords and base notes with every lone whole number standing on a pitch written as that
 * pitch.
 *
 * Every place such text can be saved is carried: the tab's chord field and its base note, the chords
 * pinned, the chord the tab sounds, and every chord history entry with the base note it was written
 * against.
 */
function withoutAnyOneNumberChord(tab: JsonObject): JsonObject {
    const carried = (held: unknown): unknown =>
        typeof held === 'string' ? onThePitchItStoodOn(held) : held;

    const chord = asRecord(tab.chord) ?? {};
    const plot = asRecord(tab.plot) ?? {};
    const playback = asRecord(tab.playback) ?? {};
    const history = asRecord(tab.history) ?? {};
    const entries = Array.isArray(history.entries) ? history.entries : null;

    return {
        ...tab,
        chord: {
            ...chord,
            text: carried(chord.text),
            referencePitch: carried(chord.referencePitch),
        },
        plot: {
            ...plot,
            pinnedChords: Array.isArray(plot.pinnedChords)
                ? plot.pinnedChords.map(carried)
                : plot.pinnedChords,
        },
        playback: { ...playback, chordToSound: carried(playback.chordToSound) },
        history: entries
            ? {
                  ...history,
                  entries: entries.map((entry) => {
                      const recorded = asRecord(entry);
                      return recorded
                          ? {
                                ...recorded,
                                chord: carried(recorded.chord),
                                referencePitch: carried(recorded.referencePitch),
                            }
                          : entry;
                  }),
              }
            : history,
    };
}

/**
 * One tab's chord history with both halves of every entry written the one way, each chord-and-pitch
 * left once, in the newest of the places its spellings held.
 *
 * Every entry is read and written back, so an entry names the pitches it always named; only the
 * spelling moves. Anything the entry carries besides the chord and the pitch is left as it stands.
 */
function withEveryEntryWritten(tab: JsonObject): JsonObject {
    const history = asRecord(tab.history) ?? {};
    if (!Array.isArray(history.entries)) return tab;

    const written = history.entries.map((entry) => {
        const recorded = asRecord(entry);
        if (!recorded) return entry;
        return {
            ...recorded,
            chord: asWritten(recorded.chord),
            referencePitch: asWritten(recorded.referencePitch),
        };
    });

    // Read newest first so that of two entries come to one, the newer place is the one kept.
    const seen = new Set<string>();
    const kept: unknown[] = [];
    for (const entry of [...written].reverse()) {
        const recorded = asRecord(entry);
        const spelling = recorded
            ? JSON.stringify([recorded.chord, recorded.referencePitch])
            : JSON.stringify(entry);
        if (seen.has(spelling)) continue;
        seen.add(spelling);
        kept.unshift(entry);
    }

    return {
        ...tab,
        history: { ...history, entries: kept, at: Math.max(0, kept.length - 1) },
    };
}

/** Chord or pitch text written the one way the app writes it, or left as it stands where it reads to no chord. */
const asWritten = (held: unknown): unknown =>
    typeof held === 'string' ? canonicalChordText(held) : held;

/** A whole number as a chord of one number was written, before any move hung on its end. */
const PLAIN_DIGITS = /^\d+$/;

/**
 * Chord text with every lone whole number standing on a pitch written as that pitch, at every depth.
 *
 * Text holding no such number is handed back exactly as it stands, as is text that reads to no
 * chord, so this rewrites the one shape whose pitches would otherwise move and nothing else.
 */
function onThePitchItStoodOn(text: string): string {
    const chord = readChord(text);
    if (typeof chord === 'string') return text;
    const carried = withoutOneNumberChordsInAChord(chord);
    return carried === null ? text : writeChordExpression(carried);
}

/** A chord with every one-number chord written as its pitch, or null for one holding none. */
function withoutOneNumberChordsInAChord(chord: ChordNode): ChordNode | null {
    const carried = chord.terms.map(withoutOneNumberChords);
    return carried.some((term) => term !== null)
        ? { ...chord, terms: carried.map((term, at) => term ?? chord.terms[at]) }
        : null;
}

/** A term with every one-number chord written as its pitch, or null for one holding none. */
function withoutOneNumberChords(term: TermNode): TermNode | null {
    if (term.kind === 'anchored') {
        const pitch = withoutOneNumberChords(term.pitch) ?? term.pitch;
        const terms = withoutOneNumberChordsInAChord(term.terms) ?? term.terms;
        const moves = theWholeNumberItStoodOn(terms);
        if (moves !== null) return moves.reduce(pitchMovedBy, withoutIdleBrackets(pitch));
        return pitch === term.pitch && terms === term.terms ? null : { ...term, terms, pitch };
    }
    if (term.kind === 'ratioChord') {
        const pitch = term.pitch === null ? null : withoutOneNumberChords(term.pitch);
        return pitch === null ? null : { ...term, pitch };
    }
    if (term.kind === 'group') {
        const chord = withoutOneNumberChordsInAChord(term.chord);
        return chord === null ? null : { ...term, chord };
    }
    if (term.kind === 'tweaked') {
        const pitch = withoutOneNumberChords(term.pitch);
        return pitch === null || pitch.kind === 'anchored' || pitch.kind === 'ratioChord'
            ? null
            : { ...term, pitch };
    }
    return null;
}

/**
 * The moves hung on a lone whole number standing before an `@`, or null for terms of any other
 * shape.
 *
 * A release reading such a number as a chord of that one number sounded it on the pitch itself,
 * with the moves on its end reaching the one note it named, so the pitch carrying those same moves
 * is the note that release sounded. Empty for a number carrying no move at all.
 */
function theWholeNumberItStoodOn(terms: ChordNode): Offset[] | null {
    if (terms.terms.length !== 1) return null;

    const moves: Offset[] = [];
    let term = terms.terms[0];
    while (term.kind === 'tweaked') {
        moves.unshift(term.offset);
        term = term.pitch;
    }
    return term.kind === 'step' && PLAIN_DIGITS.test(term.text) ? moves : null;
}

/** Chord text with every bracketed group's pitch moved behind its terms, however deep it sits. */
function withTermsFirst(text: string): string {
    let written = '';
    let at = 0;

    while (at < text.length) {
        const open = text.indexOf('(', at);
        const close = open < 0 ? -1 : matchingBracket(text, open);
        if (close < 0) return written + text.slice(at);

        const before = text.slice(at, open);
        const inside = withTermsFirst(text.slice(open + 1, close));
        const pitch = PITCH_BEFORE_THE_TERMS.exec(before);

        written += pitch
            ? `${before.slice(0, pitch.index)}${pitch[1] ?? ''}(${inside})@${pitch[2]}`
            : `${before}(${inside})`;
        at = close + 1;
    }

    return written;
}

/** Where the bracket opened at the given place closes, or -1 for one that never closes. */
function matchingBracket(text: string, open: number): number {
    let depth = 0;
    for (let at = open; at < text.length; at++) {
        if (text[at] === '(') depth++;
        if (text[at] === ')' && --depth === 0) return at;
    }
    return -1;
}

/** Adds to a project's shared playback settings, for a step that gives them a new field. */
function withPlayback(project: unknown, added: JsonObject): JsonObject {
    const held = asRecord(project) ?? {};
    return { ...held, playback: { ...(asRecord(held.playback) ?? {}), ...added } };
}

/** A project's shared playback settings with the fade length taken out. */
function withoutTheFadeLength(project: unknown): JsonObject {
    const held = asRecord(project) ?? {};
    const { decaySeconds: _dropped, ...playback } = asRecord(held.playback) ?? {};
    return { ...held, playback };
}

/**
 * A project whose tabs each end as the tab after them began, the last tab gliding out.
 *
 * A tab that said neither yes nor no to sliding in is left with no ending at all, so a project
 * holding one is turned down on being read back rather than quietly corrected.
 */
function withEveryEndingTakenFromTheTabAfter(project: unknown): JsonObject {
    const held = asRecord(project) ?? {};
    const tabs = Array.isArray(held.tabs) ? held.tabs : [];
    const slidIn = tabs.map((tab) => asRecord(asRecord(tab)?.playback)?.glidesIn);

    return {
        ...held,
        tabs: tabs.map((entry, at) => {
            const tab = asRecord(entry) ?? {};
            const { glidesIn: _replaced, ...playback } = asRecord(tab.playback) ?? {};
            if (typeof slidIn[at] !== 'boolean') return { ...tab, playback };

            const ending = slidIn[at + 1] === false ? 'stop' : 'glide out';
            return { ...tab, playback: { ...playback, ending } };
        }),
    };
}

/** Puts every tab of a project through one change, for a step that touches each of them. */
function withEachTab(project: unknown, change: (tab: JsonObject) => JsonObject): JsonObject {
    const held = asRecord(project) ?? {};
    const tabs = Array.isArray(held.tabs) ? held.tabs : [];
    return { ...held, tabs: tabs.map((tab) => change(asRecord(tab) ?? {})) };
}

/** The version 1 project, whose tab fields sat flat under the app's own field names. */
function fromFlatProject(project: JsonObject): JsonObject {
    const tabs = Array.isArray(project.tabs) ? project.tabs : [];
    return {
        activeTabId: project.activeTabId,
        tabs: tabs.map((entry) => {
            const tab = asRecord(entry) ?? {};
            return {
                id: tab.id,
                colorSlot: tab.colorSlot,
                chord: { text: tab.chordText, referencePitch: tab.referenceText },
                search: {
                    integerLimit: tab.integerLimit,
                    toleranceCents: tab.toleranceCents,
                    sortColumn: tab.sortColumn,
                },
                plot: { pinnedChords: tab.pinnedChords },
                // Version 1 had no chord to sound on arrival, so a migrated tab sounds its own chord.
                playback: { chordToSound: tab.lastPlayed ?? null },
                history: { entries: tab.history, at: tab.historyIndex },
            };
        }),
        playback: {
            volume: asRecord(project.player)?.volume,
            waveform: asRecord(project.player)?.waveform,
            decaySeconds: asRecord(project.player)?.decaySeconds,
            playOnTabChange: project.playOnTabChange,
        },
        soundView: { windowSeconds: project.waveformWindowSeconds },
    };
}

/** The column the tab in front was ranked by, read as the column the whole page now uses. */
function columnInFront(project: unknown): string {
    const held = asRecord(project) ?? {};
    const tabs = Array.isArray(held.tabs) ? held.tabs : [];
    const inFront = tabs.find((tab) => asRecord(tab)?.id === held.activeTabId) ?? tabs[0];
    const written = asRecord(asRecord(inFront)?.search)?.sortColumn;
    return written === 'largestInteger' ? 'complexity' : 'rms';
}

const asRecord = (value: unknown): JsonObject | null =>
    typeof value === 'object' && value !== null && !Array.isArray(value)
        ? (value as JsonObject)
        : null;

/** Every column the chords that fit may be ranked by, as the format writes them. */
const SORT_COLUMNS: SortColumn[] = ['deviation', 'complexity', 'cycle'];

const isSortColumn = (value: unknown): value is SortColumn =>
    SORT_COLUMNS.includes(value as SortColumn);

/** Whether a saved ending names one of the ways a tab's chord may end. */
const isTabEnding = (value: unknown): value is TabEnding =>
    TAB_ENDINGS.includes(value as TabEnding);

/** Whether a saved spelling grid is one of the two on offer, or no spelling at all. */
/** Whether a saved anchor note names a place in a chord, or no note at all. */
const isAnchorNote = (value: unknown): value is number | null =>
    value === null || (isFiniteNumber(value) && Number.isInteger(value) && value >= 0);

/** Whether a saved number is one its own field would keep, so a project cannot hold what typing cannot. */
/**
 * How finely a saved tab divides its octave: not at all, or a number the box itself would keep.
 */
const isDivisions = (value: unknown): value is number | null =>
    value === null || isKeptByItsField('divisions', value);

/**
 * The highest limit a saved tab bounds its ratio chords by: nothing at all, or a number the box
 * itself would keep.
 */
const isLimitAtMost = (value: unknown): value is number | null =>
    value === null || isKeptByItsField('limitAtMost', value);

const isKeptByItsField = (field: FieldName, value: unknown): value is number =>
    isFiniteNumber(value) && wouldKeep(field, value);

const isFiniteNumber = (value: unknown): value is number =>
    typeof value === 'number' && Number.isFinite(value);

/** One volume per note the chord had when it was saved, each between silent and full. */
const isVolumes = (value: unknown): value is number[] =>
    Array.isArray(value) && value.every((volume) => isFiniteNumber(volume) && volume >= 0 && volume <= 1);

/** Chords as a saved project writes them, in the words the format uses for them. */
type WrittenChord = { chord: string; referencePitch: string };

const isWrittenChords = (value: unknown): value is WrittenChord[] =>
    Array.isArray(value) &&
    value.every((entry) => {
        const recorded = asRecord(entry);
        return (
            recorded !== null &&
            typeof recorded.chord === 'string' &&
            typeof recorded.referencePitch === 'string'
        );
    });

const readEnteredChord = (written: WrittenChord): EnteredChord => ({
    chordText: written.chord,
    referenceText: written.referencePitch,
});

function readState(value: unknown): AppState | null {
    const project = asRecord(value);
    if (!project) return null;

    if (!Array.isArray(project.tabs)) return null;
    const tabs: ChordTab[] = [];
    for (const entry of project.tabs) {
        const tab = readTab(entry);
        if (!tab) return null;
        tabs.push(tab);
    }
    if (tabs.length === 0) return null;

    // The sounds are read first: a project may name one of its own as the sound it plays, so what
    // it holds has to be known before the sound it names can be checked against them.
    const sounds = readSounds(project.sounds);
    if (!sounds) return null;

    const playback = asRecord(project.playback);
    if (!playback) return null;
    if (!isFiniteNumber(playback.volume) || playback.volume < 0 || playback.volume > 1) return null;
    if (
        !isFiniteNumber(playback.glideMilliseconds) ||
        playback.glideMilliseconds < NO_GLIDE_MS ||
        playback.glideMilliseconds > LONGEST_GLIDE_MS
    ) {
        return null;
    }
    if (
        !isFiniteNumber(playback.staccatoPercent) ||
        playback.staccatoPercent < SHORTEST_STACCATO_PERCENT ||
        playback.staccatoPercent > LONGEST_STACCATO_PERCENT
    ) {
        return null;
    }
    if (!namesASound(playback.waveform, sounds.sounds)) return null;
    if (typeof playback.playOnTabChange !== 'boolean') return null;
    if (typeof playback.soundFollowsTheField !== 'boolean') return null;
    if (
        !isFiniteNumber(playback.beatsPerMinute) ||
        playback.beatsPerMinute < SLOWEST_BEATS_PER_MINUTE ||
        playback.beatsPerMinute > FASTEST_BEATS_PER_MINUTE
    ) {
        return null;
    }

    const results = asRecord(project.results);
    if (!results || !isSortColumn(results.sortColumn)) return null;
    if (typeof results.anchorInBaseNoteField !== 'boolean') return null;
    if (
        !isFiniteNumber(results.decimals) ||
        !Number.isInteger(results.decimals) ||
        results.decimals < FEWEST_DECIMALS ||
        results.decimals > MOST_DECIMALS
    ) {
        return null;
    }
    if (
        !isFiniteNumber(results.count) ||
        !Number.isInteger(results.count) ||
        results.count < FEWEST_RESULTS ||
        results.count > MOST_RESULTS
    ) {
        return null;
    }

    if (
        typeof results.listsTheNearestSemitoneChord !== 'boolean' ||
        typeof results.listsTheNearestQuarterToneChord !== 'boolean'
    ) {
        return null;
    }

    const tuning = asRecord(project.tuning);
    if (
        !tuning ||
        !isFiniteNumber(tuning.concertPitchHz) ||
        tuning.concertPitchHz < LOWEST_CONCERT_PITCH_HZ ||
        tuning.concertPitchHz > HIGHEST_CONCERT_PITCH_HZ
    ) {
        return null;
    }

    const soundView = asRecord(project.soundView);
    if (
        !soundView ||
        !isFiniteNumber(soundView.windowSeconds) ||
        soundView.windowSeconds < SHORTEST_WAVEFORM_WINDOW_SECONDS ||
        soundView.windowSeconds > LONGEST_WAVEFORM_WINDOW_SECONDS
    ) {
        return null;
    }

    // A tab in front that is no longer among the tabs is repaired rather than thrown away.
    const activeTabId =
        typeof project.activeTabId === 'string' && tabs.some((tab) => tab.id === project.activeTabId)
            ? project.activeTabId
            : tabs[0].id;

    return {
        tabs,
        activeTabId,
        // What is picked out, what was taken to be pasted, and a chord half typed belong to the
        // visit rather than to a saved project. A half-typed chord coming back would be a puzzle.
        selectedTabIds: [activeTabId],
        copiedTabs: [],
        draft: null,
        focusDraftField: null,
        openedTabId: null,
        // The name belongs to the document, not to the project inside it.
        projectName: null,
        sortColumn: results.sortColumn,
        decimals: results.decimals,
        concertPitchHz: tuning.concertPitchHz,
        resultCount: results.count,
        anchorInBaseNoteField: results.anchorInBaseNoteField,
        listsTheNearestSemitoneChord: results.listsTheNearestSemitoneChord,
        listsTheNearestQuarterToneChord: results.listsTheNearestQuarterToneChord,
        playOnTabChange: playback.playOnTabChange,
        soundFollowsTheField: playback.soundFollowsTheField,
        beatsPerMinute: playback.beatsPerMinute,
        player: {
            volume: playback.volume,
            sound: playback.waveform,
            glideMilliseconds: playback.glideMilliseconds,
            staccatoPercent: playback.staccatoPercent,
        },
        waveformWindowSeconds: soundView.windowSeconds,
        sounds: sounds.sounds,
        editingSoundId: sounds.editing,
        screen: sounds.screen,
    };
}

/** Every screen the page may open on, as the format writes them. */
const SCREENS: Screen[] = ['chords', 'sounds'];

const isScreen = (value: unknown): value is Screen => SCREENS.includes(value as Screen);

/** What a project holds of the sounds it was built with: the sounds, the one open, and the screen. */
type SoundsHeld = { sounds: CustomSound[]; editing: string | null; screen: Screen };

/**
 * The sounds a project holds, or null where any of them is one no reader could have built.
 *
 * A sound is turned down for a level outside the span the axis offers, a multiple that is not a
 * positive number, more harmonics than one sound may hold, or harmonics that do not begin at the
 * note itself. The sound left open must be one the project holds, since the Sounds screen has
 * nothing else to draw.
 */
function readSounds(value: unknown): SoundsHeld | null {
    const held = asRecord(value);
    if (!held || !Array.isArray(held.sounds)) return null;

    const sounds: CustomSound[] = [];
    for (const entry of held.sounds) {
        const sound = readSound(entry);
        if (!sound) return null;
        sounds.push(sound);
    }

    if (!isScreen(held.screen)) return null;
    if (held.editing !== null && typeof held.editing !== 'string') return null;
    if (held.editing !== null && !sounds.some((sound) => sound.id === held.editing)) return null;

    return { sounds, editing: held.editing, screen: held.screen };
}

function readSound(value: unknown): CustomSound | null {
    const sound = asRecord(value);
    if (!sound) return null;
    if (typeof sound.id !== 'string' || sound.id.length === 0) return null;
    if (typeof sound.name !== 'string') return null;
    if (!Array.isArray(sound.harmonics)) return null;
    if (sound.harmonics.length === 0 || sound.harmonics.length > MOST_HARMONICS) return null;

    const harmonics: Harmonic[] = [];
    for (const entry of sound.harmonics) {
        const harmonic = readHarmonic(entry);
        if (!harmonic) return null;
        harmonics.push(harmonic);
    }
    if (harmonics[0].multiple !== FUNDAMENTAL_MULTIPLE) return null;

    return { id: sound.id, name: sound.name, harmonics };
}

function readHarmonic(value: unknown): Harmonic | null {
    const harmonic = asRecord(value);
    if (!harmonic) return null;
    if (!isFiniteNumber(harmonic.multiple) || harmonic.multiple <= 0) return null;
    if (
        !isFiniteNumber(harmonic.decibels) ||
        harmonic.decibels < QUIETEST_DECIBELS ||
        harmonic.decibels > FULL_DECIBELS
    ) {
        return null;
    }
    return { multiple: harmonic.multiple, decibels: harmonic.decibels };
}

function readTab(value: unknown): ChordTab | null {
    const tab = asRecord(value);
    if (!tab) return null;
    if (typeof tab.id !== 'string' || tab.id.length === 0) return null;
    if (!isFiniteNumber(tab.colorSlot) || tab.colorSlot < 0) return null;
    if (tab.name !== null && typeof tab.name !== 'string') return null;
    if (typeof tab.beats !== 'string' || canonicalBeats(tab.beats) === null) return null;
    if (!isVolumes(tab.volumes)) return null;
    if (!isFiniteNumber(tab.chordVolume) || tab.chordVolume < 0 || tab.chordVolume > 1) return null;

    const chord = asRecord(tab.chord);
    if (
        !chord ||
        typeof chord.text !== 'string' ||
        typeof chord.referencePitch !== 'string' ||
        !isKeptByItsField('bend', chord.bendCents)
    ) {
        return null;
    }

    const search = asRecord(tab.search);
    if (
        !search ||
        !isKeptByItsField('lowestNumberLimit', search.lowestNumberLimit) ||
        !isLimitAtMost(search.limitAtMost) ||
        typeof search.holdsRatios !== 'string' ||
        !isKeptByItsField('toleranceCents', search.toleranceCents) ||
        !isDivisions(search.divisions) ||
        !isAnchorNote(search.anchorNote)
    ) {
        return null;
    }

    const plot = asRecord(tab.plot);
    if (
        !plot ||
        !Array.isArray(plot.pinnedChords) ||
        plot.pinnedChords.length !== MAX_PINNED ||
        !plot.pinnedChords.every((pinned) => pinned === null || typeof pinned === 'string')
    ) {
        return null;
    }

    const playback = asRecord(tab.playback);
    if (
        !playback ||
        (playback.chordToSound !== null && typeof playback.chordToSound !== 'string') ||
        !isTabEnding(playback.ending)
    ) {
        return null;
    }

    const entered = asRecord(tab.history);
    if (!entered || !isWrittenChords(entered.entries) || !isFiniteNumber(entered.at)) return null;

    return {
        id: tab.id,
        name: tab.name,
        beats: tab.beats,
        noteVolumes: tab.volumes,
        chordVolume: tab.chordVolume,
        chordText: chord.text,
        referenceText: chord.referencePitch,
        bendCents: chord.bendCents,
        lowestNumberLimit: search.lowestNumberLimit,
        limitAtMost: search.limitAtMost,
        ratioSearchText: search.holdsRatios,
        toleranceCents: search.toleranceCents,
        anchorNote: search.anchorNote,
        divisions: search.divisions,
        pinnedChords: plot.pinnedChords as (string | null)[],
        lastPlayed: playback.chordToSound,
        ending: playback.ending,
        enteredChords: entered.entries.map(readEnteredChord),
        colorSlot: tab.colorSlot,
    };
}
