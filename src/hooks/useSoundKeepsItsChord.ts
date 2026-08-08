import { useEffect, useRef } from 'react';
import { audibleOnly } from '../lib/chordPlayer';
import { CHORD_WITH_NO_WRITTEN_FORM, YOUR_CHORD } from '../lib/chordRepresentation';
import { frequenciesOfChord, sameFrequencies } from '../lib/soundedChord';
import type { Player } from '../lib/usePlayer';

/**
 * Calls the sound your chord while the chord field in front of the reader holds what is sounding,
 * and a chord of its own once it does not.
 *
 * A chord of its own belongs to no field and no pin, and is called by the name kept for a chord
 * with no written form, no typed chord having a written form to be called by. A sound already
 * belonging to a chord written out in full keeps that name, whatever the field holds. A field
 * holding no chord that reads leaves the sound called what it was called, there being no other
 * chord for the field to hold.
 *
 * The name is worked out moment to moment rather than at one event, so a change taken back puts
 * the sound back in the field's hands. Nothing is started, stopped or retuned, so the same notes go
 * on sounding from the moment they started.
 */
export function useSoundKeepsItsChord(
    notes: number[] | null,
    referenceHz: number | null,
    player: Player,
) {
    const { sounding, soundingFrequencies } = player;
    const inTheFieldsHands = sounding === YOUR_CHORD || sounding === CHORD_WITH_NO_WRITTEN_FORM;
    const fieldFrequencies = audibleOnly(frequenciesOfChord(YOUR_CHORD, notes, referenceHz) ?? []);

    const wanted =
        inTheFieldsHands && fieldFrequencies.length > 0
            ? sameFrequencies(fieldFrequencies, soundingFrequencies)
                ? YOUR_CHORD
                : CHORD_WITH_NO_WRITTEN_FORM
            : sounding;

    // Read through a ref so the effect watches the name the sound should carry, and nothing else.
    const held = useRef(player);
    held.current = player;
    useEffect(() => {
        if (wanted !== null && wanted !== held.current.sounding) held.current.callSoundingBy(wanted);
    }, [wanted, sounding]);
}
