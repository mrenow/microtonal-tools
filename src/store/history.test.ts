import { describe, expect, it } from 'vitest';
import {
    WHAT_UNDO_DOES_TO_EACH_FIELD,
    historyReducer,
    startingFrom,
    type History,
    type StoreAction,
} from './history';
import { FIELD_ENTRIES } from './fieldEntry';
import { activeTabOf, initialState } from './reducer';
import type { Action, AppState, FieldName } from './rememberedState';
import { MAJOR_TRIAD } from './statesUnderTest';

/**
 * Puts a history through a run of actions, well apart in time so that none of them burst together.
 *
 * A test about bursts hands the reducer its own times instead.
 */
let clock = 0;
const walk = (history: History, ...actions: StoreAction[]): History =>
    actions.reduce((held, action) => historyReducer(held, { action, at: (clock += 10_000) }), history);

const from = (...actions: StoreAction[]): History => walk(startingFrom(initialState()), ...actions);

const chordOf = (history: History) => activeTabOf(history.page).chordText;
const tabCount = (history: History) => history.page.tabs.length;

const typing = (chordText: string): Action => ({ type: 'setChordText', chordText });

describe('taking a change back', () => {
    it('puts the page back as it stood before the change', () => {
        const history = from(typing('0, 700'), typing('0, 400'));
        expect(chordOf(walk(history, { type: 'undo' }))).toBe('0, 700');
        expect(chordOf(walk(history, { type: 'undo' }, { type: 'undo' }))).toBe(
            '0, 435, 702, 1137',
        );
    });

    it('brings back a tab that was closed, with everything in it', () => {
        const opened = from({ type: 'addTab' }, typing('4:5:6'), { type: 'togglePinned', chord: '4:5:6' });
        const closed = walk(opened, { type: 'closeActiveTab' });
        const back = walk(closed, { type: 'undo' });

        expect(tabCount(closed)).toBe(1);
        expect(tabCount(back)).toBe(2);
        expect(activeTabOf(back.page).pinnedChords).toContain('4:5:6');
    });

    it('takes a twin away whole, pins and all, and puts the tab it came from in front', () => {
        const worked = from(typing('0, 386, 702'), { type: 'togglePinned', chord: MAJOR_TRIAD });
        const source = worked.page.tabs[0].id;
        const twinned = walk(worked, { type: 'addTab' });
        const back = walk(twinned, { type: 'undo' });

        expect(activeTabOf(twinned.page).pinnedChords).toContain(MAJOR_TRIAD);
        expect(tabCount(back)).toBe(1);
        expect(back.page.activeTabId).toBe(source);
    });

    it('asks for the caret nowhere once a tab opened is taken back or brought forward', () => {
        const twinned = from({ type: 'addTab' });
        expect(twinned.page.openedTabId).toBe(twinned.page.activeTabId);

        const back = walk(twinned, { type: 'undo' });
        expect(back.page.openedTabId).toBeNull();
        expect(walk(back, { type: 'redo' }).page.openedTabId).toBeNull();
    });

    it('brings the tab a change was made on to the front', () => {
        const two = from({ type: 'addTab' });
        const first = two.page.tabs[0].id;
        const edited = walk(two, { type: 'selectTab', id: first }, typing('0, 700'));
        const moved = walk(edited, { type: 'selectTab', id: two.page.tabs[1].id });

        expect(walk(moved, { type: 'undo' }).page.activeTabId).toBe(first);
    });

    it('holds still at either end', () => {
        const nothingBehind = from();
        expect(walk(nothingBehind, { type: 'undo' })).toBe(nothingBehind);

        const nothingAhead = from(typing('0, 700'));
        expect(walk(nothingAhead, { type: 'redo' })).toBe(nothingAhead);
    });

    it('drops what lay ahead once a fresh change is made', () => {
        const undone = from(typing('0, 700'), typing('0, 400'), { type: 'undo' });
        expect(undone.ahead).toHaveLength(1);
        expect(walk(undone, typing('0, 500')).ahead).toEqual([]);
    });

    it('records nothing for a page asked for what it already shows', () => {
        const history = from(typing('0, 700'));
        const again = walk(history, typing('0, 700'));
        expect(again.behind).toEqual(history.behind);
    });

    it('starts over on opening a project, which nothing recorded before it belongs to', () => {
        const opened = walk(from(typing('0, 700'), { type: 'undo' }), {
            type: 'replaceState',
            state: initialState(),
        });
        expect(opened.behind).toEqual([]);
        expect(opened.ahead).toEqual([]);
    });

    it('reaches nothing after a new project, the work it replaced being off the page for good', () => {
        const worked = from(typing('0, 700'), { type: 'addTab' }, typing('0, 400'));
        const fresh = walk(worked, { type: 'replaceState', state: initialState() });

        expect(fresh.behind).toEqual([]);
        expect(walk(fresh, { type: 'undo' })).toBe(fresh);
        expect(tabCount(fresh)).toBe(1);
    });
});

describe('what the history is left alone by', () => {
    const settling: StoreAction[] = [
        { type: 'setDecimals', decimals: 5 },
        { type: 'setConcertPitch', hz: 432 },
        { type: 'setSortColumn', sortColumn: 'cycle' },
        { type: 'setBeatsPerMinute', beatsPerMinute: 140 },
        { type: 'setSoundFollowsTheField', soundFollowsTheField: true },
        { type: 'setAnchorInBaseNoteField', anchorInBaseNoteField: true },
        {
            type: 'setListsTheNearestSemitoneChord',
            listsTheNearestSemitoneChord: false,
        },
    ];

    it.each(settling)('records nothing for $type', (action) => {
        const history = from(typing('0, 700'));
        expect(walk(history, action).behind).toEqual(history.behind);
    });

    it('leaves a setting where the reader put it, going back and coming forward alike', () => {
        const edited = from(typing('0, 700'), typing('0, 400'));
        const set = walk(edited, { type: 'setDecimals', decimals: 5 });

        expect(walk(set, { type: 'undo' }).page.decimals).toBe(5);
        expect(walk(set, { type: 'undo' }, { type: 'redo' }).page.decimals).toBe(5);
    });

    it('leaves the chords the table is headed by where the reader put them, both ways', () => {
        const edited = from(typing('0, 700'), typing('0, 400'));
        const set = walk(edited, {
            type: 'setListsTheNearestQuarterToneChord',
            listsTheNearestQuarterToneChord: false,
        });

        expect(walk(set, { type: 'undo' }).page.listsTheNearestQuarterToneChord).toBe(false);
        expect(
            walk(set, { type: 'undo' }, { type: 'redo' }).page.listsTheNearestQuarterToneChord,
        ).toBe(false);
    });

    it('leaves the concert pitch where the reader put it, going back and coming forward alike', () => {
        const edited = from(typing('0, 700'), typing('0, 400'));
        const set = walk(edited, { type: 'setConcertPitch', hz: 432 });

        expect(walk(set, { type: 'undo' }).page.concertPitchHz).toBe(432);
        expect(walk(set, { type: 'undo' }, { type: 'redo' }).page.concertPitchHz).toBe(432);
    });

    it('runs a burst on through a change to the concert pitch', () => {
        const halfTyped = (text: string): Action => ({ type: 'typeInField', field: 'chord', text });
        const carried = historyReducer(
            historyReducer(
                historyReducer(from(), { action: halfTyped('0, 4'), at: 0 }),
                { action: { type: 'setConcertPitch', hz: 432 }, at: 60 },
            ),
            { action: halfTyped('0, 40'), at: 120 },
        );

        expect(carried.behind).toHaveLength(1);
        expect(carried.page.concertPitchHz).toBe(432);
    });

    it('leaves the anchor note in the base note field where the reader put it, both ways', () => {
        const edited = from(typing('0, 700'), typing('0, 400'));
        const set = walk(edited, {
            type: 'setAnchorInBaseNoteField',
            anchorInBaseNoteField: true,
        });

        expect(walk(set, { type: 'undo' }).page.anchorInBaseNoteField).toBe(true);
        expect(
            walk(set, { type: 'undo' }, { type: 'redo' }).page.anchorInBaseNoteField,
        ).toBe(true);
    });

    it('puts both fields back with one press where a chord was put into them', () => {
        const edited = from(typing('0, 700'));
        const put = walk(edited, {
            type: 'putChordInFields',
            chordText: '6:4:5',
            referenceText: '(700)@C4',
        });
        const back = walk(put, { type: 'undo' });

        expect(back.page.tabs[0].chordText).toBe('0, 700');
        expect(back.page.tabs[0].referenceText).toBe('C4');
    });

    it('leaves the sound following the chord field where the reader put it, both ways', () => {
        const edited = from(typing('0, 700'), typing('0, 400'));
        const set = walk(edited, { type: 'setSoundFollowsTheField', soundFollowsTheField: true });

        expect(walk(set, { type: 'undo' }).page.soundFollowsTheField).toBe(true);
        expect(walk(set, { type: 'undo' }, { type: 'redo' }).page.soundFollowsTheField).toBe(true);
    });

    it('leaves how long a slide takes where the reader put it, both ways', () => {
        const edited = from(typing('0, 700'), typing('0, 400'));
        const set = walk(edited, {
            type: 'setPlayerSettings',
            player: { ...initialState().player, glideMilliseconds: 200 },
        });

        expect(walk(set, { type: 'undo' }).page.player.glideMilliseconds).toBe(200);
        expect(
            walk(set, { type: 'undo' }, { type: 'redo' }).page.player.glideMilliseconds,
        ).toBe(200);
    });

    it("leaves the staccato share where the reader put it, both ways", () => {
        const edited = from(typing('0, 700'), typing('0, 400'));
        const set = walk(edited, {
            type: 'setPlayerSettings',
            player: { ...initialState().player, staccatoPercent: 25 },
        });

        expect(walk(set, { type: 'undo' }).page.player.staccatoPercent).toBe(25);
        expect(walk(set, { type: 'undo' }, { type: 'redo' }).page.player.staccatoPercent).toBe(25);
    });

    it('leaves the picking where the reader put it', () => {
        const two = from({ type: 'addTab' }, typing('0, 700'));
        const both = walk(two, { type: 'selectTab', id: two.page.tabs[0].id, add: true });
        const taken = walk(both, { type: 'undo' });

        expect(taken.page.selectedTabIds).toEqual(both.page.selectedTabIds);
    });
});

describe("how a tab's chord ends", () => {
    it("takes back how a tab's chord ends, that being part of the tab it stands on", () => {
        const edited = from(typing('0, 700'));
        const struck = walk(edited, { type: 'setEnding', ending: 'stop' });

        expect(struck.page.tabs[0].ending).toBe('stop');
        expect(walk(struck, { type: 'undo' }).page.tabs[0].ending).toBe('glide out');
        expect(walk(struck, { type: 'undo' }, { type: 'redo' }).page.tabs[0].ending).toBe('stop');
    });

    it('takes back a tab turned to staccato', () => {
        const edited = from(typing('0, 700'));
        const short = walk(edited, { type: 'setEnding', ending: 'staccato' });

        expect(short.page.tabs[0].ending).toBe('staccato');
        expect(walk(short, { type: 'undo' }).page.tabs[0].ending).toBe('glide out');
    });

});

describe('every field of the page is spoken for', () => {
    it('names each one exactly once', () => {
        const named = [
            ...WHAT_UNDO_DOES_TO_EACH_FIELD.work,
            ...WHAT_UNDO_DOES_TO_EACH_FIELD.settings,
            ...WHAT_UNDO_DOES_TO_EACH_FIELD.settledByARestore,
        ];
        expect([...named].sort()).toEqual(Object.keys(initialState()).sort());
        expect(new Set(named).size).toBe(named.length);
    });

    it('takes back the work and no more', () => {
        const takenBack = walk(from(typing('0, 700')), { type: 'undo' });
        const settings = WHAT_UNDO_DOES_TO_EACH_FIELD.settings as (keyof AppState)[];
        for (const field of settings) {
            expect(takenBack.page[field]).toEqual(initialState()[field]);
        }
    });
});

describe('a run of changes walked back and forward again', () => {
    /** One number after another from a seed, so a run that fails can be run again. */
    const numbersFrom = (seed: number) => {
        let held = seed;
        return () => (held = (held * 1103515245 + 12345) % 2147483648) / 2147483648;
    };

    const POOL = (page: AppState): StoreAction[] => [
        typing('0, 700'),
        typing('0, 386, 702'),
        typing('4:5:6'),
        { type: 'typeInField', field: 'chord', text: '0, 5' },
        { type: 'typeInField', field: 'beats', text: '3' },
        { type: 'setReferenceText', referenceText: 'A4' },
        { type: 'setReferenceText', referenceText: 'C4' },
        { type: 'addTab' },
        { type: 'closeActiveTab' },
        { type: 'togglePinned', chord: '4:5:6' },
        { type: 'setTabColor', colorSlot: 3 },
        { type: 'setTabName', name: 'a name' },
        { type: 'moveActiveTab', by: 1 },
        { type: 'setLowestNumberLimit', lowestNumberLimit: 32 },
        { type: 'setNoteVolume', note: 0, volume: 0.8 },
        { type: 'setChordVolume', chordVolume: 0.8 },
        // Recording nothing themselves, these are what a run has to survive between changes.
        { type: 'selectTab', id: page.tabs[0].id },
        { type: 'visitTab', id: page.tabs[0].id },
        { type: 'moveActiveTab', by: 1 },
        { type: 'putFieldBack', field: 'chord' },
        { type: 'setLastPlayed', chord: '4:5:6' },
        { type: 'setDecimals', decimals: 4 },
        { type: 'copySelectedTabs' },
    ];

    /** The part of the page the round trip is about, as one string to compare. */
    const workOf = (history: History) =>
        JSON.stringify({
            tabs: history.page.tabs,
            activeTabId: history.page.activeTabId,
            draft: history.page.draft,
        });

    for (const seed of [1, 2, 3, 5, 8, 13, 21, 34]) {
        it(`comes back to the same work, run ${seed}`, () => {
            const next = numbersFrom(seed);
            const run: StoreAction[] = [];
            let history = startingFrom(initialState());

            for (let step = 0; step < 40; step += 1) {
                const pool = POOL(history.page);
                const action = pool[Math.floor(next() * pool.length)];
                run.push(action);
                history = historyReducer(history, { action, at: (clock += 10_000) });

                // A draft is only ever shown against the tab it was typed in, so one belonging to
                // another tab could never be seen, taken back, or kept.
                const { draft, tabs } = history.page;
                if (draft) {
                    expect(tabs.some((tab) => tab.id === draft.tabId), JSON.stringify(run)).toBe(true);
                }
            }

            const before = workOf(history);
            const depth = history.behind.length;
            expect(depth).toBeGreaterThan(5);

            for (let presses = 1; presses <= depth; presses += 1) {
                let walked = history;
                for (let back = 0; back < presses; back += 1)
                    walked = walk(walked, { type: 'undo' });
                for (let forward = 0; forward < presses; forward += 1)
                    walked = walk(walked, { type: 'redo' });

                expect(workOf(walked), `${presses} back and forward again over ${JSON.stringify(run)}`).toBe(before);
            }
        });
    }
});

describe('how far back the history reaches', () => {
    const MANY = 260;

    const worked = () =>
        from(...Array.from({ length: MANY }, (_unused, at) => typing(`0, ${at + 1}`)));

    it('drops the oldest changes past its limit', () => {
        expect(worked().behind).toHaveLength(200);
    });

    it('loses nothing to a press of undo answered by a press of redo', () => {
        const history = worked();
        const tapped = walk(history, { type: 'undo' }, { type: 'redo' });

        expect(tapped.behind).toHaveLength(history.behind.length);
        expect(tapped.behind[0]).toEqual(history.behind[0]);
    });
});

describe('a run of changes close together in time', () => {
    const dragging = (...at: number[]): History =>
        at.reduce(
            (held, moment, step) =>
                historyReducer(held, {
                    action: { type: 'setNoteVolume', note: 0, volume: 0.1 * (step + 1) },
                    at: moment,
                }),
            from(),
        );

    const behind = (history: History) => history.behind.length;

    it('makes one change of a drag with no pause in it', () => {
        expect(behind(dragging(0, 100, 200, 300, 400))).toBe(1);
    });

    it('parts at a pause, so letting go and dragging again is two', () => {
        expect(behind(dragging(0, 100, 200, 900, 1000))).toBe(2);
    });

    it('goes back to where the drag began, in one press', () => {
        const dragged = dragging(0, 100, 200, 300);
        const back = walk(dragged, { type: 'undo' });
        expect(back.page.tabs[0].noteVolumes).toEqual([]);
        expect(dragged.page.tabs[0].noteVolumes).toEqual([0.4]);
    });

    it('keeps one note apart from another, and one tab apart from another', () => {
        const twoNotes = historyReducer(
            historyReducer(from(), { action: { type: 'setNoteVolume', note: 0, volume: 0.2 }, at: 0 }),
            { action: { type: 'setNoteVolume', note: 1, volume: 0.2 }, at: 100 },
        );
        expect(behind(twoNotes)).toBe(2);
    });

    it('runs on through what records nothing of its own', () => {
        const interrupted = historyReducer(
            historyReducer(
                historyReducer(from(), {
                    action: { type: 'setNoteVolume', note: 0, volume: 0.2 },
                    at: 0,
                }),
                { action: { type: 'setSortColumn', sortColumn: 'cycle' }, at: 100 },
            ),
            { action: { type: 'setNoteVolume', note: 0, volume: 0.3 }, at: 200 },
        );
        expect(behind(interrupted)).toBe(1);
    });

    it('starts afresh after a change of another kind', () => {
        const parted = historyReducer(
            historyReducer(
                historyReducer(from(), {
                    action: { type: 'setNoteVolume', note: 0, volume: 0.2 },
                    at: 0,
                }),
                { action: typing('0, 700'), at: 100 },
            ),
            { action: { type: 'setNoteVolume', note: 0, volume: 0.3 }, at: 200 },
        );
        expect(behind(parted)).toBe(3);
    });
});

describe('dragging a chord volume', () => {
    const dragging = (...at: number[]): History =>
        at.reduce(
            (held, moment, step) =>
                historyReducer(held, {
                    action: { type: 'setChordVolume', chordVolume: 0.1 * (step + 1) },
                    at: moment,
                }),
            from(),
        );

    const behind = (history: History) => history.behind.length;

    it('makes one change of a drag with no pause in it', () => {
        expect(behind(dragging(0, 100, 200, 300, 400))).toBe(1);
    });

    it('parts at a pause, so letting go and dragging again is two', () => {
        expect(behind(dragging(0, 100, 200, 900, 1000))).toBe(2);
    });

    it('goes back to where the drag began, in one press', () => {
        const dragged = dragging(0, 100, 200, 300);
        expect(activeTabOf(dragged.page).chordVolume).toBeCloseTo(0.4, 9);
        expect(activeTabOf(walk(dragged, { type: 'undo' }).page).chordVolume).toBe(0.5);
    });

    it('stands apart from a note volume dragged at the same moment', () => {
        const both = historyReducer(
            historyReducer(from(), { action: { type: 'setChordVolume', chordVolume: 0.2 }, at: 0 }),
            { action: { type: 'setNoteVolume', note: 0, volume: 0.2 }, at: 100 },
        );
        expect(behind(both)).toBe(2);
    });

    it('stands apart from the chord volume of another tab', () => {
        const twoTabs = historyReducer(
            historyReducer(
                historyReducer(from(), {
                    action: { type: 'setChordVolume', chordVolume: 0.2 },
                    at: 0,
                }),
                { action: { type: 'addTab' }, at: 100 },
            ),
            { action: { type: 'setChordVolume', chordVolume: 0.3 }, at: 200 },
        );
        expect(behind(twoTabs)).toBe(3);
    });
});

describe('dragging a bend', () => {
    const dragging = (...at: number[]): History =>
        at.reduce(
            (held, moment, step) =>
                historyReducer(held, {
                    action: { type: 'setBendCents', bendCents: step + 1 },
                    at: moment,
                }),
            from(),
        );

    const behind = (history: History) => history.behind.length;

    it('makes one change of a drag with no pause in it', () => {
        expect(behind(dragging(0, 100, 200, 300, 400))).toBe(1);
    });

    it('parts at a pause, so letting go and dragging again is two', () => {
        expect(behind(dragging(0, 100, 200, 900, 1000))).toBe(2);
    });

    it('goes back to where the drag began, in one press', () => {
        const dragged = dragging(0, 100, 200, 300);
        expect(activeTabOf(dragged.page).bendCents).toBe(4);
        expect(activeTabOf(walk(dragged, { type: 'undo' }).page).bendCents).toBe(0);
    });

    it('stands apart from the bend of another tab', () => {
        const twoTabs = historyReducer(
            historyReducer(
                historyReducer(from(), { action: { type: 'setBendCents', bendCents: 2 }, at: 0 }),
                { action: { type: 'addTab' }, at: 100 },
            ),
            { action: { type: 'setBendCents', bendCents: 3 }, at: 200 },
        );
        expect(behind(twoTabs)).toBe(3);
    });

    it('takes the chord and the bend back together when a chord is put in the fields', () => {
        const put = from(
            { type: 'setBendCents', bendCents: 7 },
            { type: 'putChordInFields', chordText: '4:5:6@263.2798Hz', referenceText: null },
        );
        const back = walk(put, { type: 'undo' });

        expect(activeTabOf(back.page).bendCents).toBe(7);
        expect(activeTabOf(back.page).chordText).toBe('0, 435, 702, 1137');
    });
});

describe('typing that has not been kept yet', () => {
    const keystroke = (text: string): StoreAction => ({ type: 'typeInField', field: 'chord', text });

    const typedAt = (...at: number[]): History =>
        at.reduce(
            (held, moment, step) =>
                historyReducer(held, { action: keystroke('4:5:6'.slice(0, step + 1)), at: moment }),
            from(),
        );

    const draftOf = (history: History) => history.page.draft?.text ?? null;

    it('makes one change of a run of keystrokes with no pause in it', () => {
        const typed = typedAt(0, 60, 120, 180, 240);
        expect(typed.behind).toHaveLength(1);
        expect(draftOf(walk(typed, { type: 'undo' }))).toBeNull();
    });

    it('parts at a pause, so one press goes back to what stood before the pause', () => {
        const typed = typedAt(0, 60, 120, 1000, 1060);
        expect(typed.behind).toHaveLength(2);
        expect(draftOf(walk(typed, { type: 'undo' }))).toBe('4:5');
    });

    it('is one change to type a chord and keep it, not two', () => {
        const typed = typedAt(0, 60, 120, 180, 240);
        const kept = historyReducer(typed, { action: typing('4:5:6'), at: 4000 });

        expect(kept.behind).toHaveLength(1);
        expect(activeTabOf(kept.page).chordText).toBe('4:5:6');
        expect(draftOf(kept)).toBeNull();

        const back = walk(kept, { type: 'undo' });
        expect(activeTabOf(back.page).chordText).toBe('0, 435, 702, 1137');
        expect(draftOf(back)).toBeNull();
    });

    it('is a change of its own to put a chord in the field from a button', () => {
        const typed = typedAt(0, 60, 120, 180, 240);
        const settled = historyReducer(typed, { action: typing('4:5:6'), at: 4000 });
        const fromAButton = historyReducer(settled, { action: typing('0, 700'), at: 4100 });

        expect(fromAButton.behind).toHaveLength(2);
    });

    it('is one change to retype what a field already holds, the entry being put back', () => {
        const typed = typedAt(0, 60, 120, 180, 240);
        const putBack = historyReducer(typed, { action: { type: 'putFieldBack', field: 'chord' }, at: 4000 });

        expect(putBack.behind).toHaveLength(1);
        expect(draftOf(putBack)).toBeNull();
        expect(draftOf(walk(putBack, { type: 'undo' }))).toBeNull();
    });

    it('brings back what was thrown away by Escape', () => {
        const typed = typedAt(0, 60, 120);
        const escaped = historyReducer(typed, { action: { type: 'discardDraft', field: 'chord' }, at: 200 });

        expect(draftOf(escaped)).toBeNull();
        expect(draftOf(walk(escaped, { type: 'undo' }))).toBe('4:5');
    });

    it('does not let typing resumed after an Escape join the throwing away', () => {
        const escaped = historyReducer(typedAt(0, 60, 120), {
            action: { type: 'discardDraft', field: 'chord' },
            at: 200,
        });
        const again = historyReducer(escaped, { action: keystroke('0'), at: 260 });

        expect(again.behind).toHaveLength(escaped.behind.length + 1);
    });

    it('leaves a half-typed chord standing while the tabs play and a chord sounds', () => {
        const typed = typedAt(0, 60, 120);
        const playing = walk(
            typed,
            { type: 'setLastPlayed', chord: '4:5:6' },
            { type: 'visitTab', id: typed.page.tabs[0].id },
        );
        expect(draftOf(playing)).toBe('4:5');
    });

    it('asks the field for the caret when a change taken back puts a draft back in it', () => {
        const typed = typedAt(0, 60, 120);
        const settled = historyReducer(typed, { action: typing('9, 9'), at: 4000 });

        expect(settled.page.focusDraftField).toBeNull();
        expect(walk(settled, { type: 'undo' }).page.focusDraftField).toBeNull();

        const paused = historyReducer(typed, { action: keystroke('4:5:6'), at: 4000 });
        expect(walk(paused, { type: 'undo' }).page.focusDraftField).toBe('chord');
    });
});

describe('the pitch a chord is written against, half typed', () => {
    const keystroke = (field: 'chord' | 'referencePitch', text: string): StoreAction => ({
        type: 'typeInField',
        field,
        text,
    });

    it('is taken back a burst at a time, as the chord field is', () => {
        const typed = historyReducer(
            historyReducer(from(), { action: keystroke('referencePitch', 'A'), at: 0 }),
            { action: keystroke('referencePitch', 'A4'), at: 60 },
        );
        expect(typed.behind).toHaveLength(1);
        expect(walk(typed, { type: 'undo' }).page.draft).toBeNull();
    });

    it('is a burst of its own, apart from the chord field beside it', () => {
        const both = historyReducer(
            historyReducer(from(), { action: keystroke('chord', '4'), at: 0 }),
            { action: keystroke('referencePitch', 'A'), at: 60 },
        );
        expect(both.behind).toHaveLength(2);
    });

    it('joins the pitch it led to, so typing one and keeping it is one change', () => {
        const typed = historyReducer(
            historyReducer(from(), { action: keystroke('referencePitch', 'A'), at: 0 }),
            { action: keystroke('referencePitch', 'A4'), at: 60 },
        );
        const kept = historyReducer(typed, {
            action: { type: 'setReferenceText', referenceText: 'A4' },
            at: 4000,
        });

        expect(kept.behind).toHaveLength(1);
        expect(activeTabOf(kept.page).referenceText).toBe('A4');
        expect(activeTabOf(walk(kept, { type: 'undo' }).page).referenceText).toBe('C4');
    });
});

describe('an entry the reader has finished with', () => {
    it('ends the run, so typing straight on afterwards is a change of its own', () => {
        const typed = historyReducer(from(), {
            action: { type: 'typeInField', field: 'chord', text: '0, 7' },
            at: 0,
        });
        const kept = historyReducer(typed, { action: typing('0, 7'), at: 60 });
        const typedAgain = historyReducer(kept, {
            action: { type: 'typeInField', field: 'chord', text: '0, 4' },
            at: 120,
        });

        expect(kept.behind).toHaveLength(1);
        expect(typedAgain.behind).toHaveLength(2);
    });
});

describe('a field the history cannot see', () => {
    const typeIn = (field: FieldName, text: string): StoreAction => ({
        type: 'typeInField',
        field,
        text,
    });

    /**
     * Every field standing for part of the work hands its draft to the page.
     *
     * A field left holding its own goes on showing what was typed after a change is taken back, and
     * keeps it on the way out — landing a change the reader never asked for at that moment, and
     * putting what lay ahead out of reach.
     */
    it.each([
        ['beats', { type: 'setBeats', beats: '7' }],
        ['lowestNumberLimit', { type: 'setLowestNumberLimit', lowestNumberLimit: 9 }],
        ['divisions', { type: 'setDivisions', divisions: 19 }],
        ['toleranceCents', { type: 'setToleranceCents', toleranceCents: 9 }],
        ['ratioSearch', { type: 'setRatioSearchText', ratioSearchText: '3:4' }],
    ] as [FieldName, Action][])('takes back typing in %s rather than the change before it', (field, keeping) => {
        const edited = from(typing('0, 700'));
        const halfTyped = historyReducer(edited, { action: typeIn(field, '7'), at: 0 });
        const takenBack = walk(halfTyped, { type: 'undo' });

        // The typing goes, and the chord entered before it stays.
        expect(takenBack.page.draft).toBeNull();
        expect(chordOf(takenBack)).toBe('0, 700');

        // Nothing is left over to be kept on the way out, so what lies ahead stays reachable.
        const leftAlone = historyReducer(takenBack, { action: keeping, at: 60 });
        expect(chordOf(walk(leftAlone, { type: 'redo' }))).toBe('0, 700');
    });
});

describe('a field half typed into when another tab comes to the front', () => {
    const typeIn = (field: FieldName, text: string): StoreAction => ({
        type: 'typeInField',
        field,
        text,
    });

    const twoTabs = () => {
        const opened = from(typing('0, 700'), { type: 'addTab' }, typing('4:5:6'));
        return { history: opened, tabs: opened.page.tabs.map((tab) => tab.id) };
    };

    it('lands on the tab it was typed in, not the one arrived at', () => {
        const { history, tabs } = twoTabs();
        const halfTyped = walk(history, typeIn('chord', '9, 9, 9'));
        const moved = walk(halfTyped, { type: 'selectTab', id: tabs[0] });

        expect(moved.page.tabs[1].chordText).toBe('9, 9, 9');
        expect(moved.page.tabs[0].chordText).toBe('0, 700');
        expect(moved.page.draft).toBeNull();
    });

    it('leaves nothing standing to be kept against the tab arrived at', () => {
        const { history, tabs } = twoTabs();
        const moved = walk(
            history,
            typeIn('chord', '9, 9, 9'),
            { type: 'selectTab', id: tabs[0] },
            typing('9, 9, 9'),
        );

        // Keeping it again on the tab arrived at is the reader's own doing, not the draft's.
        expect(moved.page.tabs[1].chordText).toBe('9, 9, 9');
    });

    it('throws away an entry the field would not have kept', () => {
        const { history, tabs } = twoTabs();
        const moved = walk(history, typeIn('beats', 'not a count'), {
            type: 'selectTab',
            id: tabs[0],
        });

        expect(moved.page.tabs[1].beats).toBe('1');
        expect(moved.page.draft).toBeNull();
    });

    it('reads a number field the same way its own control would', () => {
        const { history, tabs } = twoTabs();
        const moved = walk(history, typeIn('lowestNumberLimit', '0096'), {
            type: 'selectTab',
            id: tabs[0],
        });

        expect(moved.page.tabs[1].lowestNumberLimit).toBe(96);
    });

    it('is taken back along with the typing, in one press', () => {
        const { history, tabs } = twoTabs();
        const moved = walk(history, typeIn('chord', '9, 9, 9'), { type: 'selectTab', id: tabs[0] });
        const back = walk(moved, { type: 'undo' });

        expect(back.page.tabs[1].chordText).toBe('4:5:6');
        expect(back.page.draft).toBeNull();
    });

    it('ends the run, so typing on the tab arrived at is a change of its own', () => {
        const { history, tabs } = twoTabs();
        const moved = historyReducer(
            historyReducer(history, { action: typeIn('chord', '9'), at: 0 }),
            { action: { type: 'selectTab', id: tabs[0] }, at: 60 },
        );
        const typedThere = historyReducer(moved, { action: typeIn('chord', '8'), at: 120 });

        expect(typedThere.behind).toHaveLength(moved.behind.length + 1);
    });

    it('is settled by every way the reader leaves the tab', () => {
        const theReaderLeaves: StoreAction[] = [
            { type: 'stepTab', by: -1 },
            { type: 'addTab' },
            { type: 'closeActiveTab' },
        ];

        for (const move of theReaderLeaves) {
            const { history } = twoTabs();
            const moved = walk(history, typeIn('chord', '9, 9, 9'), move);
            expect(moved.page.draft, `after ${move.type}`).toBeNull();
        }
    });

    it('waits for its own tab rather than being kept on a beat of a run', () => {
        const { history, tabs } = twoTabs();
        const halfTyped = walk(history, typeIn('chord', '9, 9'));
        const aBeatOn = walk(halfTyped, { type: 'visitTab', id: tabs[0] });

        // Still standing, and still belonging to the tab it was typed in.
        expect(aBeatOn.page.draft).toEqual({ tabId: tabs[1], field: 'chord', text: '9, 9' });
        expect(aBeatOn.page.tabs[1].chordText).toBe('4:5:6');
    });
});

describe('a draft waiting on the tab it was typed in', () => {
    const typeIn = (field: FieldName, text: string): StoreAction => ({
        type: 'typeInField',
        field,
        text,
    });

    /** Two tabs, the reader typing on the second, then a run moving to the first. */
    const parked = () => {
        const opened = from(typing('0, 700'), { type: 'addTab' }, typing('4:5:6'));
        const tabs = opened.page.tabs.map((tab) => tab.id);
        return { tabs, history: walk(opened, typeIn('chord', '9, 9'), { type: 'visitTab', id: tabs[0] }) };
    };

    it('is left standing by a field on the tab in front being put back', () => {
        const { history, tabs } = parked();
        const blurred = walk(history, { type: 'putFieldBack', field: 'chord' });
        expect(blurred.page.draft).toEqual({ tabId: tabs[1], field: 'chord', text: '9, 9' });
    });

    it('is left standing by Escape in a field on the tab in front', () => {
        const { history, tabs } = parked();
        const escaped = walk(history, { type: 'discardDraft', field: 'chord' });
        expect(escaped.page.draft).toEqual({ tabId: tabs[1], field: 'chord', text: '9, 9' });
    });

    it('is left standing by a change made on the tab in front', () => {
        const { history, tabs } = parked();
        const elsewhere = walk(history, { type: 'togglePinned', chord: '4:5:6' });
        expect(elsewhere.page.draft).toEqual({ tabId: tabs[1], field: 'chord', text: '9, 9' });
    });

    it('is left standing by the reader moving between other tabs', () => {
        const { history, tabs } = parked();
        const opened = walk(history, { type: 'addTab' });
        const moved = walk(opened, { type: 'selectTab', id: tabs[0] });
        expect(moved.page.draft).toEqual({ tabId: tabs[1], field: 'chord', text: '9, 9' });
    });

    it('is there again on coming back to its own tab, and is kept on leaving it', () => {
        const { history, tabs } = parked();
        const back = walk(history, { type: 'selectTab', id: tabs[1] });
        expect(back.page.draft).toEqual({ tabId: tabs[1], field: 'chord', text: '9, 9' });

        const awayAgain = walk(back, { type: 'selectTab', id: tabs[0] });
        expect(awayAgain.page.tabs[1].chordText).toBe('9, 9');
        expect(awayAgain.page.draft).toBeNull();
    });
});

describe('leaving a tab and pressing Enter come to the same thing', () => {
    const twoTabs = () => {
        const opened = from(typing('0, 700'), { type: 'addTab' }, typing('4:5:6'));
        return { history: opened, tabs: opened.page.tabs.map((tab) => tab.id) };
    };

    /** Every field, entered by finishing with it and by walking away from it. */
    const entering: [FieldName, string][] = [
        ['chord', '0, 400'],
        ['referencePitch', 'A4'],
        ['beats', '3/2'],
        ['lowestNumberLimit', '0096'],
        ['divisions', '19'],
        ['toleranceCents', '5'],
        ['ratioSearch', '3:4, 6:5'],
    ];

    it.each(entering)('leaves the tab holding the same thing for %s', (field, text) => {
        const { history, tabs } = twoTabs();
        const halfTyped = walk(history, { type: 'typeInField', field, text });

        const byEnter = walk(halfTyped, FIELD_ENTRIES[field].keptBy(
            FIELD_ENTRIES[field].readTyped ? (FIELD_ENTRIES[field].readTyped(text) as string) : text,
        ));
        const byLeaving = walk(halfTyped, { type: 'selectTab', id: tabs[0] });

        expect(byLeaving.page.tabs[1]).toEqual(byEnter.page.tabs[1]);
    });
});

describe('what leaves an entry standing where the reader left it', () => {
    const halfTyped = () => walk(from(typing('0, 700')), { type: 'typeInField', field: 'chord', text: '9, 9' });

    const leaveItStanding: StoreAction[] = [
        // Moving a tab along the strip is not leaving the field the caret is in.
        { type: 'moveActiveTab', by: 1 },
        { type: 'setLastPlayed', chord: '4:5:6' },
        { type: 'copySelectedTabs' },
        { type: 'setDecimals', decimals: 4 },
    ];

    it.each(leaveItStanding)('leaves it standing through $type', (action) => {
        expect(walk(halfTyped(), action).page.draft?.text).toBe('9, 9');
    });

    it('is cleared by the field it stands in being finished with', () => {
        expect(walk(halfTyped(), typing('9, 9')).page.draft).toBeNull();
    });
});

describe('taking back a chord picked out of the chord history', () => {
    const chordsOf = (history: History) =>
        activeTabOf(history.page).enteredChords.map((entry) => entry.chordText);

    it('puts back both the fields and the order the history stood in', () => {
        const entered = from(typing('0 700'), typing('4:5:6'), typing('0 500'));
        const picked = walk(entered, { type: 'pickEnteredChord', index: 1 });

        expect(chordOf(picked)).toBe('0 700');
        expect(chordsOf(picked)).toEqual([
            ...chordsOf(entered).filter((chord) => chord !== '0 700'),
            '0 700',
        ]);

        const back = walk(picked, { type: 'undo' });
        expect(chordOf(back)).toBe('0 500');
        expect(chordsOf(back)).toEqual(chordsOf(entered));

        const forward = walk(back, { type: 'redo' });
        expect(chordOf(forward)).toBe('0 700');
        expect(chordsOf(forward)).toEqual(chordsOf(picked));
    });
});

describe('picking the chord the fields already show', () => {
    it('records no change, so Ctrl+Z never appears to do nothing', () => {
        // Written the one way every chord is recorded, so the record ends on what the fields hold.
        const entered = from(typing('0 700'), typing('4:5:6'));
        const picked = walk(entered, {
            type: 'pickEnteredChord',
            index: activeTabOf(entered.page).enteredChords.length - 1,
        });

        expect(picked.behind).toEqual(entered.behind);
    });

    it('still records one for a chord written another way, which the fields do take', () => {
        const entered = from(typing('0 700'), typing('0, 400'));
        const picked = walk(entered, {
            type: 'pickEnteredChord',
            index: activeTabOf(entered.page).enteredChords.length - 1,
        });

        expect(activeTabOf(picked.page).chordText).toBe('0 400');
        expect(picked.behind).toHaveLength(entered.behind.length + 1);
    });
});

describe('the caret a change taken back asks for', () => {
    it('is asked of no field while the entry restored waits on another tab', () => {
        const opened = from(typing('0, 700'), { type: 'addTab' }, typing('4:5:6'));
        const tabs = opened.page.tabs.map((tab) => tab.id);

        // Typed on the second tab, then a run moves to the first, then a change is made there.
        const parked = walk(
            opened,
            { type: 'typeInField', field: 'chord', text: '9, 9' },
            { type: 'visitTab', id: tabs[0] },
            { type: 'togglePinned', chord: '4:5:6' },
        );
        const back = walk(parked, { type: 'undo' });

        expect(back.page.draft?.tabId).toBe(tabs[1]);
        expect(back.page.activeTabId).toBe(tabs[0]);
        expect(back.page.focusDraftField).toBeNull();
    });
});

describe('chords pinned to the plot', () => {
    /** A three-note chord with one chord of whole numbers pinned against it. */
    const pinned = () =>
        from(typing('0, 386, 702'), { type: 'togglePinned', chord: MAJOR_TRIAD });

    it('stay through every edit to the fields, and go when the pinning is taken back', () => {
        const held = pinned();
        expect(activeTabOf(held.page).pinnedChords).toContain(MAJOR_TRIAD);

        const edited = walk(
            held,
            typing('0, 386, 702, 1200'),
            { type: 'setReferenceText', referenceText: 'A4' },
        );
        expect(activeTabOf(edited.page).pinnedChords).toContain(MAJOR_TRIAD);

        const unpinned = walk(edited, { type: 'togglePinned', chord: MAJOR_TRIAD });
        expect(activeTabOf(unpinned.page).pinnedChords).not.toContain(MAJOR_TRIAD);
        expect(activeTabOf(walk(unpinned, { type: 'undo' }).page).pinnedChords).toContain(
            MAJOR_TRIAD,
        );
    });

    it('stay where they are while the edit around them is taken back', () => {
        const edited = walk(pinned(), typing('0, 386, 702, 1200'));
        const back = walk(edited, { type: 'undo' });

        expect(activeTabOf(back.page).chordText).toBe('0, 386, 702');
        expect(activeTabOf(back.page).pinnedChords).toContain(MAJOR_TRIAD);
    });
});

describe('the chord a tab sounds on arrival', () => {
    it('is a change of its own that can be taken back', () => {
        const played = from(typing('0, 386, 702'), { type: 'setLastPlayed', chord: MAJOR_TRIAD });
        expect(activeTabOf(played.page).lastPlayed).toBe(MAJOR_TRIAD);

        const back = walk(played, { type: 'undo' });
        expect(activeTabOf(back.page).lastPlayed).toBeNull();
        expect(activeTabOf(walk(back, { type: 'redo' }).page).lastPlayed).toBe(MAJOR_TRIAD);
    });

    it('puts back what the tab played before when a press on the rest is taken back', () => {
        const rested = from(
            typing('0, 386, 702'),
            { type: 'setLastPlayed', chord: MAJOR_TRIAD },
            { type: 'setLastPlayed', chord: 'your chord' },
        );
        expect(activeTabOf(rested.page).lastPlayed).toBe('your chord');

        const back = walk(rested, { type: 'undo' });
        expect(activeTabOf(back.page).lastPlayed).toBe(MAJOR_TRIAD);
        expect(activeTabOf(walk(back, { type: 'redo' }).page).lastPlayed).toBe('your chord');
    });

    it('leaves the pinned chords alone when it is taken back', () => {
        const played = from(
            typing('0, 386, 702'),
            { type: 'togglePinned', chord: MAJOR_TRIAD },
            { type: 'setLastPlayed', chord: '9:11:13@440Hz' },
        );
        const back = walk(played, { type: 'undo' });

        expect(activeTabOf(back.page).pinnedChords).toContain(MAJOR_TRIAD);
        expect(activeTabOf(back.page).lastPlayed).toBeNull();
    });
});

describe('a sound the reader built', () => {
    /** A history whose page holds one sound of its own, and one harmonic beyond the note itself. */
    const holdingAHarmonic = (): History => {
        const built = from({ type: 'addSoundCopiedFrom', from: 'sine', name: 'mine' });
        return walk(built, {
            type: 'addHarmonic',
            id: built.page.sounds[0].id,
            multiple: 2,
            decibels: -6,
        });
    };

    const soundOf = (history: History) => history.page.sounds[0];
    const idOf = (history: History) => soundOf(history).id;

    const dragging = (history: History, at: number, ...moments: number[]): History =>
        moments.reduce(
            (held, moment, step) =>
                historyReducer(held, {
                    action: {
                        type: 'placeHarmonic',
                        id: idOf(history),
                        at,
                        multiple: 2 + step * 0.1,
                        decibels: -6,
                    },
                    at: moment,
                }),
            history,
        );

    it('takes back a sound added, the sounds being part of the project as the tabs are', () => {
        const built = from({ type: 'addSoundCopiedFrom', from: 'sine', name: 'mine' });
        expect(built.page.sounds).toHaveLength(1);
        expect(walk(built, { type: 'undo' }).page.sounds).toEqual([]);
        expect(walk(built, { type: 'undo' }, { type: 'redo' }).page.sounds).toHaveLength(1);
    });

    it('takes back a harmonic placed', () => {
        const placed = holdingAHarmonic();
        expect(soundOf(placed).harmonics).toHaveLength(2);
        expect(soundOf(walk(placed, { type: 'undo' })).harmonics).toHaveLength(1);
    });

    it('makes one change of one drag of one harmonic', () => {
        const placed = holdingAHarmonic();
        expect(dragging(placed, 1, 0, 100, 200, 300).behind).toHaveLength(
            placed.behind.length + 1,
        );
    });

    it('makes two changes of two drags, parted by letting go', () => {
        const placed = holdingAHarmonic();
        expect(dragging(placed, 1, 0, 100, 900, 1000).behind).toHaveLength(
            placed.behind.length + 2,
        );
    });

    it('goes back to where a drag began, in one press', () => {
        const placed = holdingAHarmonic();
        const dragged = dragging(placed, 1, 0, 100, 200);

        expect(soundOf(dragged).harmonics[1].multiple).toBeCloseTo(2.2, 6);
        expect(soundOf(walk(dragged, { type: 'undo' })).harmonics[1].multiple).toBe(2);
    });

    it('keeps one harmonic apart from another', () => {
        const placed = holdingAHarmonic();
        const two = walk(placed, {
            type: 'addHarmonic',
            id: idOf(placed),
            multiple: 3,
            decibels: -6,
        });
        const dragged = historyReducer(dragging(two, 1, 0, 100), {
            action: { type: 'placeHarmonic', id: idOf(two), at: 2, multiple: 4, decibels: -6 },
            at: 200,
        });

        expect(dragged.behind).toHaveLength(two.behind.length + 2);
    });

    it('makes one change of a name typed in one run', () => {
        const built = holdingAHarmonic();
        const typed = [1, 2, 3].reduce(
            (held, step) =>
                historyReducer(held, {
                    action: { type: 'renameSound', id: idOf(built), name: 'ree'.slice(0, step) },
                    at: step * 100,
                }),
            built,
        );

        expect(typed.behind).toHaveLength(built.behind.length + 1);
        expect(soundOf(typed).name).toBe('ree');
    });

    it('leaves the screen in front where the reader put it, going back and forward alike', () => {
        const placed = holdingAHarmonic();
        const shown = walk(placed, { type: 'showScreen', screen: 'sounds' });
        const dragged = dragging(shown, 1, 0, 100);

        expect(shown.behind).toHaveLength(placed.behind.length);
        expect(walk(dragged, { type: 'undo' }).page.screen).toBe('sounds');
        expect(walk(dragged, { type: 'undo' }, { type: 'redo' }).page.screen).toBe('sounds');
    });

    it('leaves the sound being edited where the reader put it, going back and forward alike', () => {
        const placed = holdingAHarmonic();
        const closed = walk(placed, { type: 'editSound', id: null });
        const dragged = dragging(closed, 1, 0, 100);

        expect(closed.behind).toHaveLength(placed.behind.length);
        expect(walk(dragged, { type: 'undo' }).page.editingSoundId).toBeNull();
        expect(walk(dragged, { type: 'undo' }, { type: 'redo' }).page.editingSoundId).toBeNull();
    });
});
