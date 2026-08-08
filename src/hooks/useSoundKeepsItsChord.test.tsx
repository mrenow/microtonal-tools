import { act, render } from '@testing-library/react';
import { useReducer, type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { CHORD_WITH_NO_WRITTEN_FORM, YOUR_CHORD } from '../lib/soundedChord';
import { parseChordInput as parseChordInputAgainst } from '../lib/parseChordInput';
import {
    chordRepresentationOf as chordRepresentationOfAgainst,
    frequenciesOfRepresentation as frequenciesOfRepresentationAgainst,
} from '../lib/chordRepresentation';
import { readFixedNoteExpression as readFixedNoteExpressionAgainst } from '../lib/noteExpression';
import type { Player } from '../lib/usePlayer';
import { historyReducer, stamping, startingFrom, type StoreAction } from '../store/history';
import { initialState } from '../store/reducer';
import type { Action } from '../store/rememberedState';
import { MAJOR_TRIAD, apply, storeHolding } from '../store/statesUnderTest';
import { StoreContext, useActiveTab } from '../store/useStore';
import { useSoundKeepsItsChord } from './useSoundKeepsItsChord';
import type { FieldReading } from '../lib/parseChordInput';

/** What the note name A4 stands at while these tests read and write note names. */
const CONCERT_PITCH_HZ = 440;

const frequenciesOfRepresentation = (representation: string) =>
    frequenciesOfRepresentationAgainst(representation, CONCERT_PITCH_HZ);



const chordRepresentationOf = (chordText: string, baseNoteText: string) =>
    chordRepresentationOfAgainst(chordText, baseNoteText, CONCERT_PITCH_HZ);
const parseChordInput = (text: string, referenceHz: number | null, reading?: FieldReading) =>
    parseChordInputAgainst(text, referenceHz, CONCERT_PITCH_HZ, reading);
const readFixedNoteExpression = (text: string) =>
    readFixedNoteExpressionAgainst(text, CONCERT_PITCH_HZ);


/** What the stand-in player was asked to sound, in place of the Web Audio graph. */
type Sounded = { chord: string; frequencies: number[] };

function playerUnderTest(): Player & { sounded: Sounded[] } {
    const player = {
        sounded: [] as Sounded[],
        sounding: null as string | null,
        soundingFrequencies: [] as number[],
        play: (chord: string, frequencies: number[]) => {
            player.sounded.push({ chord, frequencies });
            player.sounding = chord;
            player.soundingFrequencies = frequencies;
        },
        callSoundingBy: (chord: string) => {
            if (player.sounding !== null) player.sounding = chord;
        },
        stop: () => {
            player.sounding = null;
            player.soundingFrequencies = [];
        },
        soundAtVolumes: () => {},
        soundAtFrequencies: () => false,
        soundNote: () => {},
        readWaveform: () => null,
    };
    return player;
}

/** A page whose fields can be committed into, with what the sound is called followed as it moves. */
function pageWith(...actions: Action[]) {
    return pageWriting(chordRepresentationOf, ...actions);
}

/** The same page, with the written form of the chord in the field given by the test. */
function pageWriting(
    writtenForm: (chordText: string, referenceText: string) => string | null,
    ...actions: Action[]
) {
    const player = playerUnderTest();
    let dispatchTo: (action: StoreAction) => void = () => {};
    // The page draws again whenever the player is asked for something, as it does where what is
    // sounding is held by the page itself.
    let drawAgain: () => void = () => {};

    let lastPlayed: string | null = null;

    function Keeping() {
        const tab = useActiveTab();
        lastPlayed = tab.lastPlayed;
        const referenceHz = readFixedNoteExpression(tab.referenceText).hz;
        const notes = parseChordInput(tab.chordText, referenceHz).notes?.map((note) => note.cents) ?? null;
        useSoundKeepsItsChord(
            notes,
            referenceHz,
            writtenForm(tab.chordText, tab.referenceText),
            player,
        );
        return null;
    }

    function Page({ children }: { children: ReactNode }) {
        const [history, stamp] = useReducer(historyReducer, undefined, () =>
            startingFrom(apply(initialState(), ...actions)),
        );
        const [, drawnAgain] = useReducer((times: number) => times + 1, 0);
        drawAgain = drawnAgain;
        const dispatch = stamping(stamp);
        dispatchTo = dispatch;
        return (
            <StoreContext.Provider value={storeHolding(history, dispatch)}>
                {children}
            </StoreContext.Provider>
        );
    }

    render(
        <Page>
            <Keeping />
        </Page>,
    );

    return {
        player,
        /** What the tab in front will sound on arrival. */
        lastPlayed: () => lastPlayed,
        act: (action: StoreAction) => act(() => dispatchTo(action)),
        /** Starts a chord under the name it is played by, as pressing a play control does. */
        start: (chord: string, frequencies: number[]) =>
            act(() => {
                player.play(chord, frequencies);
                drawAgain();
            }),
    };
}

const yourTriad: Action = { type: 'setChordText', chordText: '0, 400, 700' };

/** 0, 400, 700 cents above C4. */
const YOUR_TRIAD_HZ = [261.6255653005986, 329.6275569128699, 391.99543598174927];
/** 0, 386, 702 cents above C4. */
const RETUNED_HZ = [261.6255653005986, 326.97270111135157, 392.4485485448408];

describe('what the sound is called as the chord field moves', () => {
    it('calls what is sounding by its written form once the field is kept off it', () => {
        const page = pageWith(yourTriad);
        page.start(YOUR_CHORD, YOUR_TRIAD_HZ);
        page.act({ type: 'setChordText', chordText: '0, 386, 702' });

        expect(page.player.sounding).toBe('(0 400 700)@C4');
    });

    it('writes it down at the pitches it is sounding, so it reads back to them', () => {
        const page = pageWith(yourTriad);
        page.start(YOUR_CHORD, YOUR_TRIAD_HZ);
        page.act({ type: 'setChordText', chordText: '0, 386, 702' });

        const written = frequenciesOfRepresentation(page.player.sounding ?? '') ?? [];
        expect(written.map((hz) => Math.round(hz * 1e5))).toEqual(
            YOUR_TRIAD_HZ.map((hz) => Math.round(hz * 1e5)),
        );
    });

    it('keeps the marker, and writes nothing down, where the field chord has no written form', () => {
        const page = pageWriting(() => null, yourTriad);
        page.start(YOUR_CHORD, YOUR_TRIAD_HZ);
        page.act({ type: 'setChordText', chordText: '0, 386, 702' });

        expect(page.player.sounding).toBe(CHORD_WITH_NO_WRITTEN_FORM);
    });

    it('sounds nothing as the sound changes hands', () => {
        const page = pageWith(yourTriad);
        page.start(YOUR_CHORD, YOUR_TRIAD_HZ);
        page.act({ type: 'setChordText', chordText: '0, 386, 702' });

        expect(page.player.sounded.length).toBe(1);
        expect(page.player.soundingFrequencies).toEqual(YOUR_TRIAD_HZ);
    });

    it('calls the sound your chord again once the field comes back to it', () => {
        const page = pageWith(yourTriad);
        page.start(YOUR_CHORD, YOUR_TRIAD_HZ);
        page.act({ type: 'setChordText', chordText: '0, 386, 702' });
        page.act({ type: 'undo' });

        expect(page.player.sounding).toBe(YOUR_CHORD);
        expect(page.player.sounded.length).toBe(1);
    });

    it('calls what is sounding by its written form once the base note is kept', () => {
        const page = pageWith(yourTriad);
        page.start(YOUR_CHORD, YOUR_TRIAD_HZ);
        page.act({ type: 'setReferenceText', referenceText: 'A4' });

        expect(page.player.sounding).toBe('(0 400 700)@C4');
    });

    it('leaves the sound called what it was called while the field holds no chord that reads', () => {
        const page = pageWith(yourTriad);
        page.start(YOUR_CHORD, YOUR_TRIAD_HZ);
        page.act({ type: 'setChordText', chordText: '0, 40x, 700' });

        expect(page.player.sounding).toBe(YOUR_CHORD);
    });

    it('leaves nothing sounding alone', () => {
        const page = pageWith(yourTriad);
        page.act({ type: 'setChordText', chordText: '0, 386, 702' });

        expect(page.player.sounding).toBe(null);
        expect(page.player.sounded).toEqual([]);
    });

    it('calls what is sounding by its written form on coming to a tab holding another chord', () => {
        const page = pageWith(yourTriad, { type: 'addTab' }, {
            type: 'setChordText',
            chordText: '0, 386, 702',
        });
        page.start(YOUR_CHORD, RETUNED_HZ);
        page.act({ type: 'stepTab', by: -1 });

        expect(page.player.sounding).toBe('(0 386 702)@C4');
    });

    it('never remembers a chord of its own as what the tab sounds on arrival', () => {
        const page = pageWith(yourTriad, { type: 'setLastPlayed', chord: YOUR_CHORD });
        page.start(YOUR_CHORD, YOUR_TRIAD_HZ);
        page.act({ type: 'setChordText', chordText: '0, 386, 702' });

        expect(page.player.sounding).toBe('(0 400 700)@C4');
        expect(page.lastPlayed()).toBe(YOUR_CHORD);
    });

    it('leaves a chord written out in full called by its own name however the field moves', () => {
        const page = pageWith(yourTriad);
        page.start(MAJOR_TRIAD, [261.625565, 327.031956, 392.438348]);
        page.act({ type: 'setChordText', chordText: '0, 386, 702' });

        expect(page.player.sounding).toBe(MAJOR_TRIAD);
    });
});
