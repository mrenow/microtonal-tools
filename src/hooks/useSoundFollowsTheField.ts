import { useEffect, useRef } from 'react';
import { audibleOnly } from '../lib/chordPlayer';
import {
    frequenciesOfChord,
    sameFrequencies,
    sameSoundedChord,
    YOUR_CHORD,
} from '../lib/soundedChord';
import type { Player } from '../lib/usePlayer';
import { useActiveTab, useAppState, useDispatch } from '../store/useStore';
import type { StartChord } from './useStartChord';

/** What the tab in front should sound, and whether the chord field is standing in for its chord. */
type WantedSound = {
    /** The audible frequencies, empty for nothing to sound. */
    frequencies: number[];
    /** True where the sounding chord could not be worked out and the chord field takes its place. */
    givesWayToTheField: boolean;
};

/**
 * Plays the chord now sounding again whenever what it sounds at has moved.
 *
 * The chord that is sounding stays the chord that is sounding, so one carrying its own pitch is
 * heard to stand still; only the chord pointing at the chord field moves as the field moves. A
 * sounding chord that can no longer be worked out gives way to the chord in the field, which the
 * tab then remembers as what it sounds. A field holding no chord that reads leaves the sound as it
 * is.
 *
 * A chord played again takes over from what was sounding as any other chord does, so it slides in
 * where the tab in front glides in and a slide is set to take some time at all. It is played as a
 * sample, so it sounds until something stops it whatever the tab's ending says.
 *
 * Nothing is started and nothing is stopped: with the setting off, or with nothing sounding, every
 * change is silent, and a chord chosen by hand is left to sound once. A change that already moved
 * the sound onto the notes it wanted, as a bend does, is silent too, there being nothing left to
 * follow. A change that is followed is the reader reaching for the output by hand, so it stops a
 * run through the tabs and leaves the chord just played sounding.
 *
 * The concert pitch moving is followed whether or not the setting is on, and leaves a run through
 * the tabs to step on in the new tuning: it retunes what is already there rather than changing what
 * is played, so there is nothing for the reader to have edited. A sounding chord written in hertz
 * sounds the same frequencies at every concert pitch and so is left alone, as anything else standing
 * where it is wanted is.
 */
export function useSoundFollowsTheField(
    notes: number[] | null,
    referenceHz: number | null,
    player: Player,
    startChord: StartChord,
    stopTheRun: () => void,
) {
    const { soundFollowsTheField, concertPitchHz } = useAppState();
    const tab = useActiveTab();
    const dispatch = useDispatch();

    const chord = tab.lastPlayed ?? YOUR_CHORD;
    const wanted = whatTheTabShouldSound(chord, notes, referenceHz, concertPitchHz);

    // Read through a ref so the effect watches the frequencies and the tab, and nothing else.
    const held = useRef({
        chord,
        wanted,
        tab,
        player,
        startChord,
        soundFollowsTheField,
        concertPitchHz,
        stopTheRun,
        dispatch,
    });
    held.current = {
        chord,
        wanted,
        tab,
        player,
        startChord,
        soundFollowsTheField,
        concertPitchHz,
        stopTheRun,
        dispatch,
    };

    // What this tab last wanted, rather than what is sounding: a chord started before the setting
    // was turned on is something else again, and comparing against it would move a sound the reader
    // never edited. The chord is held beside its pitches, so a chord chosen by hand is taken as
    // where the sound now stands rather than struck a second time.
    const lastWanted = useRef<{
        tabId: string;
        chord: string;
        frequencies: number[] | null;
        concertPitchHz: number;
    }>({
        tabId: tab.id,
        chord,
        frequencies: wanted?.frequencies ?? null,
        concertPitchHz,
    });

    // Arriving at another tab changes every one of these readings without an edit behind it, so
    // what that tab wants is taken as where the sound now stands and a run steps on untouched.
    const watching = `${tab.id}\n${chord}\n${concertPitchHz}\n${
        wanted ? wanted.frequencies.join(' ') : ''
    }`;

    useEffect(() => {
        const now = held.current;
        if (!now.wanted) return;

        const was = lastWanted.current;
        lastWanted.current = {
            tabId: now.tab.id,
            chord: now.chord,
            frequencies: now.wanted.frequencies,
            concertPitchHz: now.concertPitchHz,
        };
        if (
            was.tabId !== now.tab.id ||
            !sameSoundedChord(was.chord, now.chord, now.concertPitchHz) ||
            !was.frequencies
        ) {
            return;
        }
        if (sameFrequencies(was.frequencies, now.wanted.frequencies)) return;

        // The concert pitch retunes what is already sounding rather than changing what is played,
        // so it is followed with the setting off and leaves a run through the tabs alone.
        const retuned = was.concertPitchHz !== now.concertPitchHz;
        if (!(retuned || now.soundFollowsTheField) || now.player.sounding === null) return;
        // A chord already standing at these frequencies has been moved onto them as the change was
        // made, so striking it again would only cost it its attack.
        if (sameFrequencies(now.player.soundingFrequencies, now.wanted.frequencies)) return;

        if (!retuned) now.stopTheRun();
        const sounded = now.wanted.givesWayToTheField ? YOUR_CHORD : now.chord;
        now.startChord.start(sounded, now.wanted.frequencies, 'as a sample');
        if (now.wanted.givesWayToTheField) {
            now.dispatch({ type: 'setLastPlayed', chord: YOUR_CHORD });
        }
    }, [watching]);
}

/** Where a tab's chord sounds now, or null while there is nothing for it to sound. */
function whatTheTabShouldSound(
    chord: string,
    notes: number[] | null,
    referenceHz: number | null,
    concertPitchHz: number,
): WantedSound | null {
    const own = heard(frequenciesOfChord(chord, notes, referenceHz, concertPitchHz), false);
    if (own || chord === YOUR_CHORD) return own;

    return heard(frequenciesOfChord(YOUR_CHORD, notes, referenceHz, concertPitchHz), true);
}

const heard = (frequencies: number[] | null, givesWayToTheField: boolean): WantedSound | null => {
    const audible = frequencies ? audibleOnly(frequencies) : [];
    return audible.length > 0 ? { frequencies: audible, givesWayToTheField } : null;
};
