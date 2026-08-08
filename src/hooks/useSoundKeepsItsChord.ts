import { useEffect, useRef } from 'react';
import { audibleOnly } from '../lib/chordPlayer';
import {
    CHORD_WITH_NO_WRITTEN_FORM,
    frequenciesOfChord,
    sameFrequencies,
    YOUR_CHORD,
} from '../lib/soundedChord';
import type { Player } from '../lib/usePlayer';
import { useAppState } from '../store/useStore';

/**
 * Calls the sound your chord while the chord field in front of the reader holds what is sounding,
 * and the written form of the chord it is sounding once it does not.
 *
 * A chord of its own belongs to no field and no pin, and is called by the chord the field held while
 * the sound was still the field's, which is what makes it a chord that can be put on the plot. Where
 * that chord has no written form the sound is called by the name kept for one, and is nowhere to be
 * reached. A sound already belonging to a chord it was played by keeps that name, whatever the field
 * holds. A field holding no chord that reads leaves the sound called what it was called, there being
 * no other chord for the field to hold.
 *
 * The name is worked out moment to moment rather than at one event, so a change taken back puts the
 * sound back in the field's hands. Nothing is started, stopped or retuned, so the same notes go on
 * sounding from the moment they started.
 */
export function useSoundKeepsItsChord(
    notes: number[] | null,
    referenceHz: number | null,
    yourChordRepresentation: string | null,
    player: Player,
) {
    const { sounding, soundingFrequencies } = player;
    const { concertPitchHz } = useAppState();

    // The name this page gave the sound when the field let go of it, so a field coming back to those
    // pitches takes the sound back rather than leaving it standing on its own.
    const givenWhenTheFieldLetGo = useRef<string | null>(null);
    // The chord the field held while the sound was still the field's, which is what the sound is
    // called from the moment the field moves off it.
    const heldWhileItWasTheFields = useRef<string | null>(null);

    const inTheFieldsHands =
        sounding === YOUR_CHORD ||
        sounding === CHORD_WITH_NO_WRITTEN_FORM ||
        (sounding !== null && sounding === givenWhenTheFieldLetGo.current);

    const fieldFrequencies = audibleOnly(
        frequenciesOfChord(YOUR_CHORD, notes, referenceHz, concertPitchHz) ?? [],
    );
    const theFieldHoldsIt =
        fieldFrequencies.length > 0 && sameFrequencies(fieldFrequencies, soundingFrequencies);

    if (sounding === YOUR_CHORD && theFieldHoldsIt) {
        heldWhileItWasTheFields.current = yourChordRepresentation;
    }

    const wanted =
        inTheFieldsHands && fieldFrequencies.length > 0
            ? theFieldHoldsIt
                ? YOUR_CHORD
                : (heldWhileItWasTheFields.current ?? CHORD_WITH_NO_WRITTEN_FORM)
            : sounding;

    // Read through a ref so the effect watches the name the sound should carry, and nothing else.
    const held = useRef(player);
    held.current = player;
    useEffect(() => {
        if (wanted === null || wanted === held.current.sounding) return;
        held.current.callSoundingBy(wanted);
        givenWhenTheFieldLetGo.current = wanted === YOUR_CHORD ? null : wanted;
    }, [wanted, sounding]);
}
