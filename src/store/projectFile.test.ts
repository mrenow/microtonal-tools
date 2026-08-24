import { describe, expect, it } from 'vitest';
import { centsToHz } from '../lib/cents';
import {
    frequenciesOfRepresentation as frequenciesOfRepresentationAgainst,
} from '../lib/chordRepresentation';
import { readFixedNoteExpression as readFixedNoteExpressionAgainst } from '../lib/noteExpression';
import { FORMAT_VERSION, PROJECT_FORMAT, readProject, writeProject } from './projectFile';
import type { AppState } from './rememberedState';
import { oneRatioChord as workedOn, withSoundsOfItsOwn } from './statesUnderTest';

/** What the note name A4 stands at while these tests read and write note names. */
const CONCERT_PITCH_HZ = 440;

const frequenciesOfRepresentation = (representation: string) =>
    frequenciesOfRepresentationAgainst(representation, CONCERT_PITCH_HZ);



const readFixedNoteExpression = (text: string) =>
    readFixedNoteExpressionAgainst(text, CONCERT_PITCH_HZ);


type JsonObject = Record<string, unknown>;

const written = (state = workedOn()): JsonObject => writeProject(state) as JsonObject;

/** The written project with one part swapped, as a file edited by hand might arrive. */
const withProject = (change: (project: JsonObject) => JsonObject): JsonObject => {
    const document = written();
    return { ...document, project: change(document.project as JsonObject) };
};

const withFirstTab = (patch: JsonObject): JsonObject =>
    withProject((project) => {
        const tabs = project.tabs as JsonObject[];
        return { ...project, tabs: [{ ...tabs[0], ...patch }] };
    });

describe('writing a project', () => {
    it('names the format and the version it was written under', () => {
        const document = written();
        expect(document.format).toBe(PROJECT_FORMAT);
        expect(document.version).toBe(FORMAT_VERSION);
    });

    it('stamps when it was written', () => {
        expect(String(written().savedAt)).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    });

    it('carries the name the project is kept under, beside the project itself', () => {
        expect(written().name).toBeNull();
        expect(written({ ...workedOn(), projectName: 'just triad' }).name).toBe('just triad');
    });

    it('holds each tab, what it searches with, its plot and its record', () => {
        const [tab] = (written().project as JsonObject).tabs as JsonObject[];
        expect(tab.chord).toEqual({ text: '4:5:6@440Hz', referencePitch: 'C4', bendCents: 0 });
        expect(tab.search).toEqual({
            lowestNumberLimit: 24,
            limitAtMost: null,
            holdsRatios: '',
            toleranceCents: 25,
            anchorNote: 0,
            divisions: null,
        });
        expect((tab.plot as JsonObject).pinnedChords).toContain('4:5:6@440Hz');
        expect(tab.playback).toEqual({ chordToSound: '4:5:6@440Hz', ending: 'glide out' });
        expect(tab.history).toEqual({
            entries: [
                { chord: '0 435 702 1137', referencePitch: 'C4' },
                { chord: '4:5:6@440Hz', referencePitch: 'C4' },
            ],
            at: 1,
        });
    });

    it('holds the settings shared by every tab', () => {
        const project = written().project as JsonObject;
        expect(project.playback).toEqual({
            volume: 0.45,
            waveform: 'triangle',
            glideMilliseconds: 0,
            staccatoPercent: 50,
            playOnTabChange: false,
            soundFollowsTheField: false,
            beatsPerMinute: 100,
        });
        expect(project.soundView).toEqual({ windowSeconds: 0.1 });
        expect(project.results).toEqual({
            sortColumn: 'deviation',
            decimals: 2,
            count: 40,
            anchorInBaseNoteField: false,
            listsTheNearestSemitoneChord: true,
            listsTheNearestQuarterToneChord: true,
        });
    });
});

describe('reading a project back', () => {
    it('opens a saved project at the output volume it holds, not at the one a new project takes', () => {
        const state = workedOn();
        const saved = { ...state, player: { ...state.player, volume: 0.6 } };
        expect(readProject(writeProject(saved))?.player.volume).toBe(0.6);
    });

    it('gives back the project that was written', () => {
        const state = workedOn();
        expect(readProject(writeProject(state))).toEqual(state);
    });

    it('opens every tab wearing the colour it wore, a tab holding which colour and not the colour', () => {
        const state = workedOn();
        const wearingEach = {
            ...state,
            tabs: [0, 1, 2, 3, 4, 5].map((colorSlot, index) => ({
                ...state.tabs[0],
                id: `tab-${index}`,
                colorSlot,
            })),
            activeTabId: 'tab-0',
        };

        expect(readProject(writeProject(wearingEach))?.tabs.map((tab) => tab.colorSlot)).toEqual([
            0, 1, 2, 3, 4, 5,
        ]);
    });

    it('carries back how long a slide takes and how each tab\'s chord ends', () => {
        const state = workedOn();
        const sliding = {
            ...state,
            player: { ...state.player, glideMilliseconds: 250 },
            tabs: [{ ...state.tabs[0], ending: 'stop' as const }],
        };
        const carried = readProject(writeProject(sliding));
        expect(carried?.player.glideMilliseconds).toBe(250);
        expect(carried?.tabs[0].ending).toBe('stop');
    });

    it("carries back the staccato share and a tab that ends with staccato", () => {
        const state = workedOn();
        const short = {
            ...state,
            player: { ...state.player, staccatoPercent: 25 },
            tabs: [{ ...state.tabs[0], ending: 'staccato' as const }],
        };
        const carried = readProject(writeProject(short));

        expect(carried?.player.staccatoPercent).toBe(25);
        expect(carried?.tabs[0].ending).toBe('staccato');
    });

    it('reads a project back on the sound it names, added sounds and all', () => {
        const state = workedOn();
        const onOrgan = { ...state, player: { ...state.player, sound: 'organ' as const } };
        expect(readProject(writeProject(onOrgan))?.player.sound).toBe('organ');
    });

    it('carries a tab back at the chord volume it was left at', () => {
        const state = workedOn();
        const quiet = { ...state, tabs: [{ ...state.tabs[0], chordVolume: 0.2 }] };
        expect(readProject(writeProject(quiet))?.tabs[0].chordVolume).toBe(0.2);
    });

    it('opens a tab held for no beats at that count', () => {
        expect(readProject(withFirstTab({ beats: '0' }))?.tabs[0].beats).toBe('0');
    });

    it('refuses a tab held for a count its own beats field would turn down', () => {
        expect(readProject(withFirstTab({ beats: '1/128' }))).toBeNull();
        expect(readProject(withFirstTab({ beats: '65' }))).toBeNull();
    });

    it('asks for the caret nowhere, a project opened being no tab opened', () => {
        const asking = { ...workedOn(), openedTabId: 'a tab' };
        expect(readProject(writeProject(asking))?.openedTabId).toBeNull();
    });

    it('gives back the name it was written under', () => {
        const state = { ...workedOn(), projectName: 'just triad' };
        expect(readProject(writeProject(state))?.projectName).toBe('just triad');
    });

    it('refuses a name that is not text', () => {
        expect(readProject({ ...written(), name: 42 })).toBeNull();
    });

    it('turns down anything that is not a project of this app', () => {
        expect(readProject(null)).toBeNull();
        expect(readProject('a project')).toBeNull();
        expect(readProject([])).toBeNull();
        expect(readProject({ version: FORMAT_VERSION, project: {} })).toBeNull();
        expect(readProject({ ...written(), format: 'some other tool' })).toBeNull();
    });

    it('leaves a project written under a later version alone', () => {
        expect(readProject({ ...written(), version: FORMAT_VERSION + 1 })).toBeNull();
    });

    it('turns down a version no release ever wrote', () => {
        expect(readProject({ ...written(), version: 0 })).toBeNull();
        expect(readProject({ ...written(), version: 1.5 })).toBeNull();
    });

    it('keeps the concert pitch with the project, so it opens where it was written', () => {
        const at415 = { ...workedOn(), concertPitchHz: 415 };
        expect(readProject(written(at415))?.concertPitchHz).toBe(415);
    });

    it('turns down a project holding a concert pitch outside the span the field keeps', () => {
        const outside = (concertPitchHz: number) =>
            withProject((project) => ({ ...project, tuning: { concertPitchHz } }));
        expect(readProject(outside(43))).toBeNull();
        expect(readProject(outside(4400))).toBeNull();
        expect(readProject(withProject(({ tuning: _none, ...rest }) => rest))).toBeNull();
    });

    it('keeps which chords the results table is headed by', () => {
        const askingForOne = {
            ...workedOn(),
            listsTheNearestSemitoneChord: false,
            listsTheNearestQuarterToneChord: true,
        };
        const opened = readProject(written(askingForOne));

        expect(opened?.listsTheNearestSemitoneChord).toBe(false);
        expect(opened?.listsTheNearestQuarterToneChord).toBe(true);
    });

    it('turns down a project whose nearest-chord settings are not answers of yes or no', () => {
        const headedBy = (listsTheNearestSemitoneChord: unknown) =>
            withProject((project) => ({
                ...project,
                results: {
                    ...(project.results as JsonObject),
                    listsTheNearestSemitoneChord,
                },
            }));
        expect(readProject(headedBy('yes'))).toBeNull();
        expect(readProject(headedBy(12))).toBeNull();
        expect(readProject(headedBy(undefined))).toBeNull();
    });

    it('keeps a pinned rest and a rest as the chord a tab sounds on arrival', () => {
        const resting = {
            ...workedOn(),
            tabs: [
                {
                    ...workedOn().tabs[0],
                    pinnedChords: ['', ...Array.from({ length: 5 }, () => null)],
                    lastPlayed: '',
                },
            ],
        };
        const document = written(resting);
        expect(document.version).toBe(FORMAT_VERSION);

        const opened = readProject(document);
        expect(opened?.tabs[0].pinnedChords[0]).toBe('');
        expect(opened?.tabs[0].pinnedChords[1]).toBeNull();
        expect(opened?.tabs[0].lastPlayed).toBe('');
    });

    it('keeps how finely each tab divides its octave, and that it divides it not at all', () => {
        const onNineteen = {
            ...workedOn(),
            tabs: [{ ...workedOn().tabs[0], divisions: 19 }],
        };
        expect(readProject(written(onNineteen))?.tabs[0].divisions).toBe(19);
        expect(readProject(written(workedOn()))?.tabs[0].divisions).toBeNull();
    });

    it('refuses a project with no tabs', () => {
        expect(readProject(withProject((project) => ({ ...project, tabs: [] })))).toBeNull();
    });

    it.each([
        ['no chord', { chord: undefined }],
        ['a chord that is not text', { chord: { text: 42, referencePitch: 'C4' } }],
        ['no reference pitch', { chord: { text: '0' } }],
        ['an integer limit that is not a number', { search: { integerLimit: 'lots' } }],
        ['a scale of no divisions', { search: { integerLimit: 64, toleranceCents: 25, divisions: 0 } }],
        [
            'an integer limit wider than the field would keep',
            { search: { integerLimit: 1000, toleranceCents: 25, divisions: 12 } },
        ],
        [
            'a tolerance below nothing',
            { search: { integerLimit: 64, toleranceCents: -1, divisions: 12 } },
        ],
        [
            'a scale of part of a division',
            { search: { integerLimit: 64, toleranceCents: 25, divisions: 12.5 } },
        ],
        ['a record that is not a list of chords', { history: { entries: [1, 2], at: 0 } }],
        [
            'a recorded chord with no pitch behind it',
            { history: { entries: [{ chord: '4:5:6' }], at: 0 } },
        ],
        ['the wrong number of plot colours', { plot: { pinnedChords: [null, null] } }],
        ['a colour slot below zero', { colorSlot: -1 }],
        ['a chord to sound that is not text', { playback: { chordToSound: 7 } }],
        ['a chord volume above full', { chordVolume: 1.2 }],
        ['a chord volume below silence', { chordVolume: -0.1 }],
        ['no chord volume at all', { chordVolume: undefined }],
        ['a bend past ten cents', { chord: { text: '0', referencePitch: 'C4', bendCents: 10.5 } }],
        ['a bend below ten cents down', { chord: { text: '0', referencePitch: 'C4', bendCents: -11 } }],
        ['a bend finer than a tenth', { chord: { text: '0', referencePitch: 'C4', bendCents: 1.25 } }],
        ['a bend that is not a number', { chord: { text: '0', referencePitch: 'C4', bendCents: 'up' } }],
        ['no bend at all', { chord: { text: '0', referencePitch: 'C4' } }],
        ['an ending that names neither way a chord ends', { playback: { chordToSound: null, ending: 'fade' } }],
        ['no ending at all', { playback: { chordToSound: null } }],
    ])('refuses a tab with %s', (_reason, patch) => {
        expect(readProject(withFirstTab(patch as JsonObject))).toBeNull();
    });

    it.each([
        ['a volume outside its range', { volume: 4 }],
        ['a sound this release does not offer', { waveform: 'trumpet' }],
        ['no setting for playing on arrival', { playOnTabChange: undefined }],
        ['a setting for following the chord field that is not yes or no', { soundFollowsTheField: 'yes' }],
        ['a slide longer than half a second', { glideMilliseconds: 900 }],
        ['a slide shorter than none at all', { glideMilliseconds: -10 }],
        ['no slide length at all', { glideMilliseconds: undefined }],
        ['a staccato share of nothing at all', { staccatoPercent: 0 }],
        ['a staccato share of the whole hold', { staccatoPercent: 100 }],
        ['a staccato share written as text', { staccatoPercent: '50' }],
        ['no staccato share at all', { staccatoPercent: undefined }],
    ])('refuses shared settings with %s', (_reason, patch) => {
        const document = withProject((project) => ({
            ...project,
            playback: { ...(project.playback as JsonObject), ...patch },
        }));
        expect(readProject(document)).toBeNull();
    });

    it('refuses an unknown column to rank the chords that fit by', () => {
        const document = withProject((project) => ({ ...project, results: { sortColumn: 'fundamental' } }));
        expect(readProject(document)).toBeNull();
    });

    it.each([
        ['longer than can be drawn', 9],
        ['shorter than anything', 0],
        ['not a number', 'a moment'],
    ])('refuses a stretch of sound %s', (_reason, windowSeconds) => {
        expect(
            readProject(withProject((project) => ({ ...project, soundView: { windowSeconds } }))),
        ).toBeNull();
    });

    it('puts the first tab in front when the saved one is gone', () => {
        const document = withProject((project) => ({ ...project, activeTabId: 'a tab that closed' }));
        const tabs = (document.project as JsonObject).tabs as JsonObject[];
        expect(readProject(document)?.activeTabId).toBe(tabs[0].id);
    });

    it('reads a record whose saved position lies past the chords it holds', () => {
        const document = withFirstTab({
            history: {
                entries: [
                    { chord: 'a', referencePitch: 'C4' },
                    { chord: 'b', referencePitch: 'C4' },
                ],
                at: 9,
            },
        });
        expect(readProject(document)?.tabs[0].enteredChords).toHaveLength(2);
    });

    it('reads a chord history written with the same chord twice back as it was written', () => {
        const document = withFirstTab({
            history: {
                entries: [
                    { chord: '4:5:6', referencePitch: 'C4' },
                    { chord: '0 700', referencePitch: 'C4' },
                    { chord: '4:5:6', referencePitch: 'C4' },
                ],
                at: 2,
            },
        });
        expect(readProject(document)?.tabs[0].enteredChords).toEqual([
            { chordText: '4:5:6', referenceText: 'C4' },
            { chordText: '0 700', referenceText: 'C4' },
            { chordText: '4:5:6', referenceText: 'C4' },
        ]);
    });
});

describe('carrying an older project forward', () => {
    /** Version 32 offered the nine sounds the app carries and no way for a project to build another. */
    const versionThirtyTwo = (state: AppState = workedOn()): JsonObject => {
        const document = written(state);
        const { sounds: _nineOnOffer, ...project } = document.project as JsonObject;
        return { ...document, version: 32, project };
    };

    it('opens a version 32 project holding no sound of its own, on the chords, sounding as it did', () => {
        const state = workedOn();
        const carried = readProject(versionThirtyTwo(state));

        expect(carried?.sounds).toEqual([]);
        expect(carried?.editingSoundId).toBeNull();
        expect(carried?.screen).toBe('chords');
        expect(carried?.player.sound).toBe(state.player.sound);
        expect(carried).toEqual(state);
    });

    /** Version 31 held every staccato tab for its whole hold, there being no share to cut it by. */
    const versionThirtyOne = (state: AppState = workedOn()): JsonObject => {
        const document = versionThirtyTwo(state);
        const project = document.project as JsonObject;
        const { staccatoPercent: _heardThroughout, ...playback } = project.playback as JsonObject;
        return { ...document, version: 31, project: { ...project, playback } };
    };

    it('opens a version 31 project halfway, every tab keeping the ending it holds', () => {
        const state = workedOn();
        const carried = readProject(versionThirtyOne(state));

        expect(carried?.player.staccatoPercent).toBe(50);
        expect(carried?.tabs.map((tab) => tab.ending)).toEqual(state.tabs.map((tab) => tab.ending));
        expect(carried).toEqual({
            ...state,
            player: { ...state.player, staccatoPercent: 50 },
        });
    });

    /** Version 30 had each tab say whether its own chord slid in from whatever was sounding. */
    const versionThirty = (state: AppState = workedOn(), ...slidIn: unknown[]): JsonObject => {
        const document = versionThirtyOne(state);
        const project = document.project as JsonObject;
        return {
            ...document,
            version: 30,
            project: {
                ...project,
                tabs: (project.tabs as JsonObject[]).map((tab, at) => {
                    const { ending: _saidNothingOfEndings, ...playback } = tab.playback as JsonObject;
                    return { ...tab, playback: { ...playback, glidesIn: slidIn[at] ?? true } };
                }),
            },
        };
    };

    /** A version 30 project of as many tabs as there are glide-in choices, in the order given. */
    const versionThirtyHolding = (...slidIn: unknown[]): JsonObject => {
        const document = versionThirty(workedOn(), ...slidIn);
        const project = document.project as JsonObject;
        const [tab] = project.tabs as JsonObject[];
        return {
            ...document,
            project: {
                ...project,
                tabs: slidIn.map((glidesIn, at) => ({
                    ...tab,
                    id: `tab-${at}`,
                    playback: { ...(tab.playback as JsonObject), glidesIn },
                })),
                activeTabId: 'tab-0',
            },
        };
    };

    it('opens a version 30 project with each tab ending as the tab after it began', () => {
        const carried = readProject(versionThirtyHolding(true, false, true));
        expect(carried?.tabs.map((tab) => tab.ending)).toEqual(['stop', 'glide out', 'glide out']);
    });

    it('opens a version 30 project of one tab gliding out, nothing following it', () => {
        expect(readProject(versionThirtyHolding(false))?.tabs[0].ending).toBe('glide out');
        expect(readProject(versionThirtyHolding(true))?.tabs[0].ending).toBe('glide out');
    });

    it('turns down a version 30 tab whose glide-in choice is neither yes nor no', () => {
        expect(readProject(versionThirtyHolding('yes'))).toBeNull();
        expect(readProject(versionThirtyHolding(true, undefined))).toBeNull();
    });

    /**
     * Version 24 read a lone whole number standing on a pitch as a chord of that one number, which
     * sounded the pitch itself; such a number is a step of the scale in force now.
     */
    const versionTwentyFour = (tab: JsonObject): JsonObject => {
        const document = versionThirty();
        const project = document.project as JsonObject;
        const [first] = project.tabs as JsonObject[];
        return {
            ...document,
            version: 24,
            project: { ...project, tabs: [{ ...first, ...tab }] },
        };
    };

    const firstTabOf = (document: JsonObject) => readProject(document)?.tabs[0];

    /** The pinned chords as a plot holds them, every slot the plot has room for written out. */
    const pinning = (...chords: string[]) => ({
        pinnedChords: [...chords, ...Array(6 - chords.length).fill(null)],
    });

    it('writes every lone whole number standing on a pitch as the pitch it stood on', () => {
        const tab = firstTabOf(
            versionTwentyFour({
                chord: { text: '1+10@C4', referencePitch: '1@440Hz', bendCents: 0 },
                plot: pinning('1@(1/2@C4)', '4:5:6@(1@440Hz)'),
                playback: { chordToSound: '1@261.625565Hz', glidesIn: false },
                history: {
                    entries: [{ chord: '1@(1/2@C4)', referencePitch: '1@440Hz' }],
                    at: 0,
                },
            }),
        );

        expect(tab?.chordText).toBe('C4+10');
        expect(tab?.referenceText).toBe('440Hz');
        expect(tab?.pinnedChords.slice(0, 2)).toEqual(['1/2@C4', '4:5:6@440Hz']);
        expect(tab?.lastPlayed).toBe('261.625565Hz');
        expect(tab?.enteredChords).toEqual([{ chordText: '1/2@C4', referenceText: '440Hz' }]);
    });

    it('opens such a pin on the pitch it was always drawn at', () => {
        const tab = firstTabOf(versionTwentyFour({ plot: pinning('1@(1/2@C4)') }));

        expect(frequenciesOfRepresentation(tab!.pinnedChords[0]!)).toEqual([
            expect.closeTo(readFixedNoteExpression('C4').hz! / 2, 4),
        ]);
    });

    it('carries a chord of whole numbers and a bracketed whole number through untouched', () => {
        const kept = ['4:5:6@440Hz', '(1)@440Hz', '19(0 6 11)@G3', '11+10:16:24+30@300'];
        const tab = firstTabOf(versionTwentyFour({ plot: pinning(...kept) }));

        expect(tab?.pinnedChords.slice(0, kept.length)).toEqual(kept);
    });

    it('leaves a project written at the new version exactly as it stands', () => {
        const document = written();
        const project = document.project as JsonObject;
        const [first] = project.tabs as JsonObject[];
        const held = {
            ...document,
            project: { ...project, tabs: [{ ...first, plot: pinning('1@440Hz') }] },
        };

        expect(firstTabOf(held)?.pinnedChords[0]).toBe('1@440Hz');
    });

    /**
     * Version 27 reached the chords of the nearest semitones and quarter tones by dividing the
     * octave in twelve or in twenty-four, and spelled the answers in letters in a column.
     */
    const versionTwentySevenDividing = (...divisions: unknown[]): JsonObject => {
        const document = written(workedOn());
        const project = document.project as JsonObject;
        const [tab] = project.tabs as JsonObject[];
        return {
            ...document,
            version: 27,
            project: {
                ...project,
                tabs: divisions.map((held, at) => ({
                    ...tab,
                    id: `tab-${at}`,
                    search: { ...(tab.search as JsonObject), divisions: held },
                })),
                activeTabId: 'tab-0',
                results: { ...(project.results as JsonObject), nearestNames: 24 },
            },
        };
    };

    const divisionsOf = (document: JsonObject) =>
        readProject(document)?.tabs.map((tab) => tab.divisions);

    it('empties every version 27 tab that divided its octave in twelve or twenty-four', () => {
        expect(divisionsOf(versionTwentySevenDividing(12, 24))).toEqual([null, null]);
    });

    it('opens a version 27 tab on any other divisions it held', () => {
        expect(divisionsOf(versionTwentySevenDividing(19, 31, null))).toEqual([19, 31, null]);
    });

    it('opens a version 27 project asking for both chords, with the spelling dropped', () => {
        const opened = readProject(versionTwentySevenDividing(19));

        expect(opened?.listsTheNearestSemitoneChord).toBe(true);
        expect(opened?.listsTheNearestQuarterToneChord).toBe(true);
        expect(opened).not.toHaveProperty('nearestNames');
    });

    it('turns down a version 27 project whose divisions no box would keep', () => {
        for (const held of [0, 1201, 19.5, '19', true]) {
            expect(readProject(versionTwentySevenDividing(held))).toBeNull();
        }
    });

    it('opens a version 29 project with its fade length dropped and all else untouched', () => {
        // Version 29 let the reader set how long a chord took to fade out. Whatever length a project
        // held, and whether or not that length even read as one, nothing of it is kept.
        const today = written();
        const project = today.project as JsonObject;

        for (const decaySeconds of [2, 0, null, undefined, 'long']) {
            const fadingOver = {
                ...today,
                version: 29,
                project: { ...project, playback: { ...(project.playback as JsonObject), decaySeconds } },
            };

            expect(readProject(fadingOver)).toEqual(readProject(today));
        }
    });

    /**
     * Version 28 searched for no ratios, there being no box to name any in, so every tab of a project
     * written under it opens with that box empty.
     */
    const versionTwentyEightHolding = (...held: unknown[]): JsonObject => {
        const document = written(workedOn());
        const project = document.project as JsonObject;
        const [tab] = project.tabs as JsonObject[];
        return {
            ...document,
            version: 28,
            project: {
                ...project,
                tabs: held.map((holdsRatios, at) => ({
                    ...tab,
                    id: `tab-${at}`,
                    search: { ...(tab.search as JsonObject), holdsRatios },
                })),
                activeTabId: 'tab-0',
            },
        };
    };

    const ratioSearchesOf = (document: JsonObject) =>
        readProject(document)?.tabs.map((tab) => tab.ratioSearchText);

    it('opens a version 28 project with every tab searching for no ratio', () => {
        // Whatever stood under that key before it meant anything is written over.
        expect(ratioSearchesOf(versionTwentyEightHolding(undefined, '3:4', 7))).toEqual([
            '',
            '',
            '',
        ]);
    });

    it('opens a project written since the box on the ratios it holds', () => {
        expect(
            ratioSearchesOf({
                ...versionTwentyEightHolding('3:4, 6:5', ''),
                version: FORMAT_VERSION,
            }),
        ).toEqual(['3:4, 6:5', '']);
    });

    it('turns down a project whose saved ratio search is not a run of text', () => {
        for (const held of [7, null, ['3:4'], true, undefined]) {
            expect(
                readProject({ ...versionTwentyEightHolding(held), version: FORMAT_VERSION }),
            ).toBeNull();
        }
    });

    /**
     * Version 26 turned no chord away for its limit, there being no box to say one in, so every tab
     * of a project written under it opens with that box empty.
     */
    const versionTwentySixHolding = (...limits: unknown[]): JsonObject => {
        const document = written(workedOn());
        const project = document.project as JsonObject;
        const [tab] = project.tabs as JsonObject[];
        return {
            ...document,
            version: 26,
            project: {
                ...project,
                tabs: limits.map((limitAtMost, at) => ({
                    ...tab,
                    id: `tab-${at}`,
                    search: { ...(tab.search as JsonObject), limitAtMost },
                })),
                activeTabId: 'tab-0',
            },
        };
    };

    const highestLimitsOf = (document: JsonObject) =>
        readProject(document)?.tabs.map((tab) => tab.limitAtMost);

    it('opens a version 26 project with every tab turning no chord away for its limit', () => {
        // Whatever stood under that key before it meant anything is written over.
        expect(highestLimitsOf(versionTwentySixHolding(undefined, 7, 'nonsense'))).toEqual([
            null,
            null,
            null,
        ]);
    });

    it('opens a project written since the box on the limit it holds', () => {
        expect(
            highestLimitsOf({ ...versionTwentySixHolding(7, null), version: FORMAT_VERSION }),
        ).toEqual([7, null]);
    });

    it('turns down a project whose saved highest limit is not one the box would keep', () => {
        for (const held of [0, 1, 513, 7.5, '7', true]) {
            expect(
                readProject({ ...versionTwentySixHolding(held), version: FORMAT_VERSION }),
            ).toBeNull();
        }
    });

    /**
     * Version 25 wrote a chord history entry's chord as it read when it was entered and the pitch
     * beside it as it was typed, so one chord on one pitch could sit in the record twice.
     */
    const versionTwentyFiveHolding = (
        entries: { chord: string; referencePitch: string }[],
    ): JsonObject => {
        const document = written();
        const project = document.project as JsonObject;
        const [first] = project.tabs as JsonObject[];
        return {
            ...document,
            version: 25,
            project: {
                ...project,
                tabs: [{ ...first, history: { entries, at: entries.length - 1 } }],
                activeTabId: first.id,
            },
        };
    };

    it('opens a chord history saved before this rule with both halves of every entry written', () => {
        const tab = firstTabOf(
            versionTwentyFiveHolding([
                { chord: 'c4, e4, g4', referencePitch: 'c4' },
                { chord: '0 700', referencePitch: 'C4' },
                { chord: 'C4 E4 G4', referencePitch: 'C4' },
                { chord: '4:5:6', referencePitch: 'c4' },
            ]),
        );

        // The twins collapse onto the newer of their two places, and every entry names the pitches
        // it always named.
        expect(tab?.enteredChords).toEqual([
            { chordText: '0 700', referenceText: 'C4' },
            { chordText: 'C4 E4 G4', referenceText: 'C4' },
            { chordText: '4:5:6', referenceText: 'C4' },
        ]);
    });

    it('opens an entry that was a chord of one whole number on the pitch it always named', () => {
        const holding = versionTwentyFiveHolding([
            { chord: '1@261.625565Hz', referencePitch: 'c4' },
        ]);
        const tab = firstTabOf({ ...holding, version: 24 });

        // The step rewriting meaning runs first, so the entry comes to the pitch it stood on rather
        // than a cent above it, and this step raises the letter of the base note beside it.
        expect(tab?.enteredChords).toEqual([
            { chordText: '261.625565Hz', referenceText: 'C4' },
        ]);
    });

    it('leaves a chord history already written the one way exactly as it stands', () => {
        const entries = [
            { chord: 'C4 E4 G4', referencePitch: 'C4' },
            { chord: '4:5:6', referencePitch: '440Hz' },
        ];
        expect(firstTabOf(versionTwentyFiveHolding(entries))?.enteredChords).toEqual([
            { chordText: 'C4 E4 G4', referenceText: 'C4' },
            { chordText: '4:5:6', referenceText: '440Hz' },
        ]);
    });

    it('leaves a chord history written at the new version holding the same chord twice', () => {
        const document = written();
        const project = document.project as JsonObject;
        const [first] = project.tabs as JsonObject[];
        const held = {
            ...document,
            project: {
                ...project,
                tabs: [
                    {
                        ...first,
                        history: {
                            entries: [
                                { chord: 'c4 e4 g4', referencePitch: 'C4' },
                                { chord: 'C4 E4 G4', referencePitch: 'C4' },
                            ],
                            at: 1,
                        },
                    },
                ],
                activeTabId: first.id,
            },
        };

        expect(firstTabOf(held)?.enteredChords).toEqual([
            { chordText: 'c4 e4 g4', referenceText: 'C4' },
            { chordText: 'C4 E4 G4', referenceText: 'C4' },
        ]);
    });

    /**
     * Version 23 held a lowest number limit written while the box bounded every whole number of a
     * chord, so the number itself says nothing about how high the lowest note was meant to climb.
     */
    const versionTwentyThree = (state: AppState): JsonObject => ({
        ...versionThirty(state),
        version: 23,
    });

    /** A version 23 project whose tabs hold the limits given, in the order they are given. */
    const versionTwentyThreeHolding = (...limits: unknown[]): JsonObject => {
        const document = versionTwentyThree(workedOn());
        const project = document.project as JsonObject;
        const [tab] = project.tabs as JsonObject[];
        return {
            ...document,
            project: {
                ...project,
                tabs: limits.map((lowestNumberLimit, at) => ({
                    ...tab,
                    id: `tab-${at}`,
                    search: { ...(tab.search as JsonObject), lowestNumberLimit },
                })),
                activeTabId: 'tab-0',
            },
        };
    };

    const limitsOf = (document: JsonObject) =>
        readProject(document)?.tabs.map((tab) => tab.lowestNumberLimit);

    it('opens a version 23 project with every tab at a lowest number limit of 24 or less', () => {
        expect(limitsOf(versionTwentyThreeHolding(512, 64))).toEqual([24, 24]);
    });

    it('opens a version 23 tab on the limit it held where that was 24 or less', () => {
        expect(limitsOf(versionTwentyThreeHolding(12, 24, 1))).toEqual([12, 24, 1]);
    });

    it('writes the brought-down limit back, so raising the box again is kept across visits', () => {
        const opened = readProject(versionTwentyThreeHolding(512));
        expect(opened?.tabs[0].lowestNumberLimit).toBe(24);

        const raised = { ...opened!, tabs: [{ ...opened!.tabs[0], lowestNumberLimit: 64 }] };
        expect(readProject(writeProject(raised))?.tabs[0].lowestNumberLimit).toBe(64);
    });

    it('turns down a project whose saved limit is not one the box would keep', () => {
        expect(readProject(versionTwentyThreeHolding(null))).toBeNull();
        expect(readProject(versionTwentyThreeHolding(1000))).toBeNull();
        expect(readProject(versionTwentyThreeHolding(0))).toBeNull();
    });

    /** Version 22 spelled no chord that fits in letters, so it kept no grid to spell them on. */
    const versionTwentyTwo = (state: AppState): JsonObject => {
        const document: JsonObject = { ...versionTwentyThree(state), version: 22 };
        const project = document.project as JsonObject;
        const { nearestNames: _spelledNothing, ...results } = project.results as JsonObject;
        return { ...document, project: { ...project, results } };
    };

    it('opens a version 22 project asking for both chords of the nearest named pitches', () => {
        const state = workedOn();
        const opened = readProject(versionTwentyTwo(state));

        expect(opened?.listsTheNearestSemitoneChord).toBe(true);
        expect(opened?.listsTheNearestQuarterToneChord).toBe(true);
        expect(opened).toEqual(state);
    });

    /** Version 21 read every note name against A4 at 440 Hz, that being the only pitch it stood at. */
    const versionTwentyOne = (state: AppState): JsonObject => {
        const document: JsonObject = { ...versionTwentyTwo(state), version: 21 };
        const project = document.project as JsonObject;
        const { tuning: _alwaysFourForty, ...rest } = project;
        return { ...document, project: rest };
    };

    it('opens a version 21 project with A4 at 440 Hz, where every name reads as it did', () => {
        const state = { ...workedOn(), concertPitchHz: 440 };
        expect(readProject(versionTwentyOne(state))).toEqual(state);
    });

    /** Version 20 offered four sounds, so a project of it names one of those four. */
    const versionTwenty = (state: AppState): JsonObject => ({
        ...versionTwentyOne(state),
        version: 20,
    });

    it('opens a version 20 project on the sound it named', () => {
        const state = workedOn();
        const carried = readProject(versionTwenty(state));
        expect(carried?.player.sound).toBe(state.player.sound);
        expect(carried).toEqual(state);
    });

    /** Version 19 slid between no chords, every chord starting with an attack of its own. */
    const versionNineteen = (state: AppState): JsonObject => {
        const document = versionTwenty(state);
        const project = document.project as JsonObject;
        const { glideMilliseconds: _struckThroughout, ...playback } = project.playback as JsonObject;
        return {
            ...document,
            version: 19,
            project: {
                ...project,
                playback,
                tabs: (project.tabs as JsonObject[]).map((tab) => {
                    const { glidesIn: _neverAsked, ...tabPlayback } = tab.playback as JsonObject;
                    return { ...tab, playback: tabPlayback };
                }),
            },
        };
    };

    it('opens a version 19 project with no slide at all and every tab gliding out', () => {
        const carried = readProject(versionNineteen(workedOn()));
        expect(carried?.player.glideMilliseconds).toBe(0);
        expect(carried?.tabs.map((tab) => tab.ending)).toEqual(
            workedOn().tabs.map(() => 'glide out'),
        );
    });

    /** Version 18 bent no chord, every tab sounding its chord exactly where its terms put it. */
    const versionEighteen = (state: AppState): JsonObject => {
        const document = versionNineteen(state);
        const project = document.project as JsonObject;
        return {
            ...document,
            version: 18,
            project: {
                ...project,
                tabs: (project.tabs as JsonObject[]).map((tab) => {
                    const { bendCents: _unbent, ...chord } = tab.chord as JsonObject;
                    return { ...tab, chord };
                }),
            },
        };
    };

    it('opens a version 18 project with every tab unbent', () => {
        const carried = readProject(versionEighteen(workedOn()));
        expect(carried?.tabs.map((tab) => tab.bendCents)).toEqual(workedOn().tabs.map(() => 0));
    });

    /** Version 17 let every ratio chord slide, so no tab named a note to hold its answers on. */
    const versionSeventeen = (state: AppState): JsonObject => {
        const document = versionEighteen(state);
        const project = document.project as JsonObject;
        const { anchorInBaseNoteField: _neverAsked, ...results } = project.results as JsonObject;
        return {
            ...document,
            version: 17,
            project: {
                ...project,
                results,
                tabs: (project.tabs as JsonObject[]).map((tab) => {
                    const { anchorNote: _slid, ...search } = tab.search as JsonObject;
                    return { ...tab, search };
                }),
            },
        };
    };

    it('opens a version 17 project on the first note of each tab, with the setting off', () => {
        const carried = readProject(versionSeventeen(workedOn()));
        expect(carried?.tabs.map((tab) => tab.anchorNote)).toEqual([0]);
        expect(carried?.anchorInBaseNoteField).toBe(false);
    });

    /**
     * Version 16 ranked by RMS or by limit, bounded every whole number of a chord, and showed the
     * same forty results to everybody.
     */
    const versionSixteen = (state: AppState, sortColumn?: string): JsonObject => {
        const document = versionSeventeen(state);
        const project = document.project as JsonObject;
        const { count: _everybodysForty, ...results } = project.results as JsonObject;
        return {
            ...document,
            version: 16,
            project: {
                ...project,
                results: { ...results, sortColumn: sortColumn ?? results.sortColumn },
                tabs: (project.tabs as JsonObject[]).map((tab) => {
                    const { lowestNumberLimit, ...search } = tab.search as JsonObject;
                    return { ...tab, search: { ...search, integerLimit: lowestNumberLimit } };
                }),
            },
        };
    };

    it('reads a version 16 project ranked by a column that no longer ranks as ranked by deviation', () => {
        expect(readProject(versionSixteen(workedOn(), 'rms'))?.sortColumn).toBe('deviation');
        expect(readProject(versionSixteen(workedOn(), 'limit'))?.sortColumn).toBe('deviation');
        expect(readProject(versionSixteen(workedOn(), 'complexity'))?.sortColumn).toBe('complexity');
    });

    it('reads a version 16 project showing the usual forty results, with its limit brought down', () => {
        const state = workedOn();
        const boundedEverywhere: AppState = {
            ...state,
            tabs: [{ ...state.tabs[0], lowestNumberLimit: 512 }],
        };
        const carried = readProject(versionSixteen(boundedEverywhere));
        expect(carried?.resultCount).toBe(40);
        expect(carried?.tabs[0].lowestNumberLimit).toBe(24);
    });

    it('reads a project ranked by cycle back as ranked by it', () => {
        const byCycle: AppState = { ...workedOn(), sortColumn: 'cycle' };
        expect(readProject(writeProject(byCycle))?.sortColumn).toBe('cycle');
    });

    /** Version 15 read a base note written as a plain number as a frequency in hertz. */
    const versionFifteen = (state: AppState): JsonObject => ({
        ...versionSixteen(state),
        version: 15,
    });

    it('reads a version 15 project, giving a base note written as a plain number its unit', () => {
        const document = versionFifteen(workedOn());
        const project = document.project as JsonObject;
        const [tab] = project.tabs as JsonObject[];
        const carried = readProject({
            ...document,
            project: {
                ...project,
                tabs: [
                    {
                        ...tab,
                        chord: { ...(tab.chord as JsonObject), referencePitch: '261.63' },
                        history: {
                            entries: [
                                { chord: '0 400 700', referencePitch: '261.63' },
                                { chord: '4:5:6', referencePitch: 'C4' },
                            ],
                            at: 1,
                        },
                    },
                ],
            },
        });

        expect(carried?.tabs[0].referenceText).toBe('261.63Hz');
        expect(readFixedNoteExpression('261.63Hz').hz).toBe(261.63);
        expect(carried?.tabs[0].enteredChords).toEqual([
            { chordText: '0 400 700', referenceText: '261.63Hz' },
            { chordText: '4:5:6', referenceText: 'C4' },
        ]);
    });

    /** Version 14 gave a tab's note volumes lowest note first rather than in the written order. */
    const versionFourteen = (state: AppState): JsonObject => ({
        ...versionFifteen(state),
        version: 14,
    });

    it('reads a version 14 project, leaving its note volumes exactly where they stand', () => {
        const document = versionFourteen(workedOn());
        const project = document.project as JsonObject;
        const [tab] = project.tabs as JsonObject[];
        const carried = readProject({
            ...document,
            project: { ...project, tabs: [{ ...tab, volumes: [0.2, 0.8, 0.4] }] },
        });

        expect(carried?.tabs[0].noteVolumes).toEqual([0.2, 0.8, 0.4]);
    });

    /** Version 13 put a bracketed group's pitch before its terms, `19@G3(0 6 11)`. */
    const versionThirteen = (state: AppState): JsonObject => ({
        ...versionFourteen(state),
        version: 13,
    });

    it('reads a version 13 project, turning every group round to its terms first', () => {
        const document = versionThirteen(workedOn());
        const project = document.project as JsonObject;
        const [tab] = project.tabs as JsonObject[];
        const carried = readProject({
            ...document,
            project: {
                ...project,
                tabs: [
                    {
                        ...tab,
                        chord: { text: '19@G3(0 6 11)', referencePitch: 'C4' },
                        plot: {
                            pinnedChords: [
                                '19@261.625565Hz(0 6 11)',
                                '0, 12@C4(3), 19@G3(0, 4)',
                                null,
                                null,
                                null,
                                null,
                            ],
                        },
                        playback: { chordToSound: '12@440Hz(-12 0)' },
                        history: {
                            entries: [{ chord: '19@G3(0 6 11)', referencePitch: 'C4' }],
                            at: 0,
                        },
                    },
                ],
            },
        });
        const [turned] = carried?.tabs ?? [];

        expect(turned.chordText).toBe('19(0 6 11)@G3');
        expect(turned.pinnedChords[0]).toBe('19(0 6 11)@261.625565Hz');
        expect(turned.pinnedChords[1]).toBe('0, 12(3)@C4, 19(0, 4)@G3');
        expect(turned.lastPlayed).toBe('12(-12 0)@440Hz');
        expect(turned.enteredChords[0].chordText).toBe('19(0 6 11)@G3');
    });

    it('carries a version 13 chord forward to the same frequencies it sounded at', () => {
        const sounding = frequenciesOfRepresentation('19(0 6 11)@261.625565Hz')!;
        [0, 6, 11].forEach((degree, note) => {
            expect(sounding[note]).toBeCloseTo(centsToHz((degree * 1200) / 19, 261.625565), 6);
        });
    });

    /** Version 12 gave a tab no volume of its own, its note volumes settling how loud it sounded. */
    const versionTwelve = (state: AppState): JsonObject => {
        const document = versionThirteen(state);
        const project = document.project as JsonObject;
        return {
            ...document,
            version: 12,
            project: {
                ...project,
                tabs: (project.tabs as JsonObject[]).map((tab) => {
                    const { chordVolume: _added, ...rest } = tab;
                    return rest;
                }),
            },
        };
    };

    it('reads a version 12 project, standing every tab halfway, where it sounds as it did', () => {
        const carried = readProject(versionTwelve(workedOn()));
        expect(carried?.tabs.map((tab) => tab.chordVolume)).toEqual([0.5]);
    });

    /** Version 11 left the sound where a chord started, so it kept no setting for following the field. */
    const versionEleven = (state: AppState): JsonObject => {
        const document = versionTwelve(state);
        const project = document.project as JsonObject;
        const { soundFollowsTheField: _added, ...playback } = project.playback as JsonObject;
        return { ...document, version: 11, project: { ...project, playback } };
    };

    it('reads a version 11 project, leaving its sound where a chord starts', () => {
        const following = { ...workedOn(), soundFollowsTheField: true };
        expect(readProject(versionEleven(following))?.soundFollowsTheField).toBe(false);
    });

    /** Version 10 held a pinned chord as whole numbers or scale steps, with no pitch of its own. */
    const versionTen = (state: AppState): JsonObject => ({ ...versionEleven(state), version: 10 });

    it('reads a version 10 project, holding every chord written out in full as it stands', () => {
        const state = workedOn();
        const carried = readProject(versionTen(state));
        expect(carried?.tabs[0].pinnedChords).toEqual(state.tabs[0].pinnedChords);
        expect(carried?.tabs[0].lastPlayed).toBe(state.tabs[0].lastPlayed);
    });

    it('reads a version 10 pinned chord at the pitch its tab drew it at', () => {
        const document = withVersionTenChords(
            { text: '0, 400, 700', referencePitch: 'C4' },
            ['4:5:6', '19edo:0,6,11'],
            '4:5:6',
        );
        const [tab] = readProject(document)?.tabs ?? [];

        // 4:5:6 slid 5.87 cents up to fit the tempered triad, that being the slide making its
        // worst miss smallest, and is kept where it was drawn.
        expect(tab.pinnedChords[0]).toBe('4:5:6@262.513489Hz');
        expect(tab.pinnedChords[1]).toBe('19(0 6 11)@261.625565Hz');
        expect(tab.lastPlayed).toBe('4:5:6@262.513489Hz');
    });

    it('reads a version 10 pinned chord its tab never drew, standing it on the base note', () => {
        const document = withVersionTenChords(
            { text: '0, 400', referencePitch: 'C4' },
            ['4:5:6'],
            'your chord',
        );
        const [tab] = readProject(document)?.tabs ?? [];

        expect(tab.pinnedChords[0]).toBe('4:5:6@261.625565Hz');
        expect(tab.lastPlayed).toBe('your chord');
    });

    /** A version 10 project whose first tab holds these chords, as version 10 wrote them. */
    const withVersionTenChords = (
        chord: JsonObject,
        pinnedChords: string[],
        chordToSound: string,
    ): JsonObject => {
        const document = versionTen(workedOn());
        const project = document.project as JsonObject;
        const [tab] = project.tabs as JsonObject[];
        return {
            ...document,
            project: {
                ...project,
                tabs: [
                    {
                        ...tab,
                        chord,
                        plot: {
                            pinnedChords: [
                                ...pinnedChords,
                                ...Array.from({ length: 6 - pinnedChords.length }, () => null),
                            ],
                        },
                        playback: { chordToSound },
                    },
                ],
            },
        };
    };

    /** Version 9 ranked the chords that fit by RMS or by complexity, and by nothing else. */
    const versionNine = (state: AppState): JsonObject => ({ ...versionTen(state), version: 9 });

    it('reads a version 9 project, keeping the column it was ranked by', () => {
        const byComplexity: AppState = { ...workedOn(), sortColumn: 'complexity' };
        expect(readProject(versionNine(byComplexity))?.sortColumn).toBe('complexity');
    });

    /** Version 8 counted beats as a number, gave a chord one volume, and rounded nothing. */
    const versionEight = (state: AppState): JsonObject => {
        const document = versionNine(state);
        const project = document.project as JsonObject;
        const { decimals: _asWritten, ...results } = project.results as JsonObject;
        return {
            ...document,
            version: 8,
            project: {
                ...project,
                results,
                tabs: (project.tabs as JsonObject[]).map((tab) => {
                    const { volumes: _oneVolume, ...rest } = tab;
                    return { ...rest, beats: Number(tab.beats) };
                }),
            },
        };
    };

    it('reads a version 8 project, counting its beats as text and giving each note its own volume', () => {
        const carried = readProject(versionEight(workedOn()));
        expect(carried?.decimals).toBe(2);
        expect(carried?.tabs[0].beats).toBe('1');
        expect(carried?.tabs[0].noteVolumes).toEqual([]);
    });

    /** Version 7 played no tabs in turn, so it kept no speed to play them at. */
    const versionSeven = (state: AppState): JsonObject => {
        const document = versionEight(state);
        const project = document.project as JsonObject;
        const { beatsPerMinute: _unpaced, ...playback } = project.playback as JsonObject;
        return { ...document, version: 7, project: { ...project, playback } };
    };

    it('reads a version 7 project, playing its tabs at the usual speed', () => {
        expect(readProject(versionSeven(workedOn()))?.beatsPerMinute).toBe(100);
    });

    /** Version 6 named a tab only after its chord, and held every tab for the same one beat. */
    const versionSix = (state: AppState): JsonObject => {
        const document = versionSeven(state);
        return {
            ...document,
            version: 6,
            project: {
                ...(document.project as JsonObject),
                tabs: ((document.project as JsonObject).tabs as JsonObject[]).map((tab) => {
                    const { name: _unnamed, beats: _untimed, ...rest } = tab;
                    return rest;
                }),
            },
        };
    };

    it('reads a version 6 project, naming each tab after its chord and holding it one beat', () => {
        const [tab] = readProject(versionSix(workedOn()))?.tabs ?? [];
        expect(tab.name).toBeNull();
        expect(tab.beats).toBe('1');
    });

    /** Version 5 gave each tab its own column to rank by, one of them the largest whole number. */
    const versionFive = (state: AppState): JsonObject => {
        const document = versionSix(state);
        const { results, ...project } = document.project as JsonObject;
        const written5 =
            (results as JsonObject).sortColumn === 'complexity' ? 'largestInteger' : 'rms';
        return {
            ...document,
            version: 5,
            project: {
                ...project,
                tabs: (project.tabs as JsonObject[]).map((tab) => ({
                    ...tab,
                    search: { ...(tab.search as JsonObject), sortColumn: written5 },
                })),
            },
        };
    };

    it('reads a version 5 project, ranking the page by the column its tab in front was ranked by', () => {
        const byComplexity: AppState = { ...workedOn(), sortColumn: 'complexity' };
        expect(readProject(versionFive(byComplexity))?.sortColumn).toBe('complexity');
        expect(readProject(versionFive(workedOn()))?.sortColumn).toBe('deviation');
    });

    /** Version 4 recorded a chord as text alone, with no pitch beside it. */
    const versionFour = (state: AppState): JsonObject => {
        const document = versionFive(state);
        return { ...document, version: 4, project: withChordsAsText(document.project as JsonObject) };
    };

    /** Version 3 held everything version 4 did but the scale each tab is played on. */
    const versionThree = (state: AppState): JsonObject => {
        const document = versionFour(state);
        return {
            ...document,
            version: 3,
            project: withoutDivisions(document.project as JsonObject),
        };
    };

    const withChordsAsText = (project: JsonObject): JsonObject => ({
        ...project,
        tabs: (project.tabs as JsonObject[]).map((tab) => {
            const history = tab.history as { entries: { chord: string }[]; at: number };
            return {
                ...tab,
                history: { ...history, entries: history.entries.map((entry) => entry.chord) },
            };
        }),
    });

    /** What a project of an older version comes back as, each tab given what it never held. */
    const carriedForward = (state: AppState): AppState => ({
        ...state,
        tabs: state.tabs.map((tab) => ({
            ...tab,
            // The twelve such a tab was given is what a later step empties, those divisions being
            // how a reader used to reach the chord of the nearest semitones.
            divisions: null,
            bendCents: 0,
            enteredChords: tab.enteredChords.map((entry) => ({
                chordText: entry.chordText,
                referenceText: tab.referenceText,
            })),
        })),
    });

    it('reads a version 4 project, taking each chord to have been written against its own pitch', () => {
        const state = workedOn();
        const carried = readProject(versionFour(state));
        expect(carried?.tabs[0].enteredChords).toEqual(
            state.tabs[0].enteredChords.map((entry) => ({
                chordText: entry.chordText,
                referenceText: state.tabs[0].referenceText,
            })),
        );
    });

    /** Version 2 grouped the tab fields as they are grouped now, and held no name. */
    const versionTwo = (state: AppState): JsonObject => {
        const { name: _ignored, ...withoutName } = versionThree(state);
        return { ...withoutName, version: 2 };
    };

    const withoutDivisions = (project: JsonObject): JsonObject => ({
        ...project,
        tabs: (project.tabs as JsonObject[]).map((tab) => {
            const { divisions: _dropped, ...search } = tab.search as JsonObject;
            return { ...tab, search };
        }),
    });

    it('reads a version 3 project, giving each tab the usual twelve divisions', () => {
        const state = workedOn();
        expect(readProject(versionThree(state))).toEqual(carriedForward(state));
    });

    it('reads a version 2 project as the same work, under no name', () => {
        const state = { ...workedOn(), projectName: null };
        expect(readProject(versionTwo(state))).toEqual(carriedForward(state));
    });

    /** Version 1 held every tab field flat, under the names the app's own state used. */
    const versionOne = (state: AppState): JsonObject => ({
        format: PROJECT_FORMAT,
        version: 1,
        project: {
            tabs: state.tabs.map((tab) => ({
                ...tab,
                // Version 1 bounded every whole number of a chord, and called that field its own.
                integerLimit: tab.lowestNumberLimit,
                history: tab.enteredChords.map((entry) => entry.chordText),
                historyIndex: tab.enteredChords.length - 1,
            })),
            activeTabId: state.activeTabId,
            playOnTabChange: state.playOnTabChange,
            // Version 1 kept the sound under the word the format still uses for it.
            player: { ...state.player, waveform: state.player.sound },
            waveformWindowSeconds: state.waveformWindowSeconds,
        },
    });

    it('reads a version 1 project as the same work', () => {
        const state = workedOn();
        expect(readProject(versionOne(state))).toEqual(carriedForward(state));
    });

    it('keeps what each tab searches with, its plot, and its record', () => {
        const state = workedOn();
        const carried = readProject(versionOne(state));
        expect(carried?.tabs[0].lowestNumberLimit).toBe(state.tabs[0].lowestNumberLimit);
        expect(carried?.tabs[0].pinnedChords).toEqual(state.tabs[0].pinnedChords);
        expect(carried?.tabs[0].enteredChords).toEqual(carriedForward(state).tabs[0].enteredChords);
        expect(carried?.tabs[0].lastPlayed).toBe(state.tabs[0].lastPlayed);
    });
});

describe('the sounds a project holds', () => {
    /** The written project with the sounds it holds swapped, as a file edited by hand might arrive. */
    const holdingSounds = (sounds: unknown, rest: JsonObject = {}): JsonObject =>
        withProject((project) => ({
            ...project,
            sounds: { ...(project.sounds as JsonObject), sounds, ...rest },
        }));

    /** One sound as the format writes it, its harmonics beginning at the note itself. */
    const soundOf = (...harmonics: JsonObject[]): JsonObject => ({
        id: 'sound-1',
        name: 'mine',
        harmonics: [{ multiple: 1, decibels: 0 }, ...harmonics],
    });

    it('writes each sound with the harmonics it was built from, the one open, and the screen', () => {
        const state = withSoundsOfItsOwn();
        const project = written(state).project as JsonObject;
        const held = project.sounds as JsonObject;
        const [first] = held.sounds as JsonObject[];

        expect((held.sounds as JsonObject[]).map((sound) => sound.name)).toEqual([
            'My organ',
            'My organ again',
        ]);
        expect((first.harmonics as JsonObject[])[0]).toEqual({ multiple: 1, decibels: 0 });
        expect(held.editing).toBe(state.sounds[1].id);
        expect(held.screen).toBe('chords');
    });

    it('gives back a project holding two sounds exactly as it was written', () => {
        const state = withSoundsOfItsOwn();
        expect(readProject(writeProject(state))).toEqual(state);
    });

    it('gives back a project playing a sound of its own', () => {
        const state = withSoundsOfItsOwn();
        const playing = { ...state, player: { ...state.player, sound: state.sounds[1].id } };
        expect(readProject(writeProject(playing))?.player.sound).toBe(state.sounds[1].id);
    });

    it('gives back a project open on the Sounds screen, editing the sound it left open', () => {
        const state = { ...withSoundsOfItsOwn(), screen: 'sounds' as const };
        const carried = readProject(writeProject(state));
        expect(carried?.screen).toBe('sounds');
        expect(carried?.editingSoundId).toBe(state.editingSoundId);
    });

    it('turns down a sound holding no harmonic at the note itself', () => {
        expect(
            readProject(
                holdingSounds([{ id: 'sound-1', name: 'mine', harmonics: [{ multiple: 2, decibels: 0 }] }]),
            ),
        ).toBeNull();
        expect(
            readProject(holdingSounds([{ id: 'sound-1', name: 'mine', harmonics: [] }])),
        ).toBeNull();
    });

    it('turns down a harmonic at a level outside the span the axis offers', () => {
        for (const decibels of [1, -61, '0', null]) {
            expect(readProject(holdingSounds([soundOf({ multiple: 2, decibels })]))).toBeNull();
        }
    });

    it('turns down a harmonic at a multiple that is not a positive number', () => {
        for (const multiple of [0, -2, '2', null]) {
            expect(readProject(holdingSounds([soundOf({ multiple, decibels: -6 })]))).toBeNull();
        }
    });

    it('turns down a sound holding more harmonics than one sound may', () => {
        const tooMany = Array.from({ length: 64 }, (_unused, at) => ({
            multiple: at + 2,
            decibels: -6,
        }));
        expect(readProject(holdingSounds([soundOf(...tooMany)]))).toBeNull();
        expect(readProject(holdingSounds([soundOf(...tooMany.slice(0, 63))]))).not.toBeNull();
    });

    it('turns down a sound whose name or id is not text', () => {
        expect(
            readProject(holdingSounds([{ ...soundOf(), name: 7 }])),
        ).toBeNull();
        expect(readProject(holdingSounds([{ ...soundOf(), id: null }]))).toBeNull();
    });

    it('turns down a screen that is neither the chords nor the sounds', () => {
        for (const screen of ['plot', null, 'Chords']) {
            expect(readProject(holdingSounds([soundOf()], { screen }))).toBeNull();
        }
    });

    it('turns down a project editing a sound it does not hold, and takes one editing none', () => {
        expect(readProject(holdingSounds([soundOf()], { editing: 'sound-2' }))).toBeNull();
        expect(readProject(holdingSounds([soundOf()], { editing: null }))).not.toBeNull();
        expect(readProject(holdingSounds([soundOf()], { editing: 'sound-1' }))).not.toBeNull();
    });

    it('turns down a project naming neither a built-in sound nor a sound it holds', () => {
        const naming = (waveform: unknown): JsonObject =>
            withProject((project) => ({
                ...project,
                sounds: { sounds: [soundOf()], editing: null, screen: 'chords' },
                playback: { ...(project.playback as JsonObject), waveform },
            }));

        expect(readProject(naming('sound-2'))).toBeNull();
        expect(readProject(naming('bagpipe'))).toBeNull();
        expect(readProject(naming('sound-1'))?.player.sound).toBe('sound-1');
        expect(readProject(naming('organ'))?.player.sound).toBe('organ');
    });
});
