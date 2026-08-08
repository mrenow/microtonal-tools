import { ratioToCents } from './cents';

/**
 * Which note already sounding slides to which note arriving.
 *
 * Every note is named by its place in its own chord, so a chord's notes are answered for in the
 * order they sound.
 */
export type GlidePairing = {
    /** The arriving note each sounding note slides to, or null for a note with nowhere to go. */
    slidesTo: (number | null)[];
    /** The sounding note each arriving note is reached by, or null for a note with nothing behind it. */
    reachedBy: (number | null)[];
};

/** One way a note already sounding could be paired with a note arriving. */
type Pair = { sounding: number; arriving: number; cents: number; arrivingHz: number };

/**
 * Pairs the notes already sounding with the notes arriving, by nearest pitch.
 *
 * The nearest pair is taken first and each note is taken once, so voices may cross where crossing is
 * what the nearest pairing asks for: least distance for one note rather than least distance overall.
 * Two pairs the same distance apart are settled by the lower arriving pitch, and then by the places
 * the two notes stand in their chords, so the same two chords always pair the same way.
 */
export function pairByNearestPitch(soundingHz: number[], arrivingHz: number[]): GlidePairing {
    const pairs: Pair[] = [];
    soundingHz.forEach((from, sounding) => {
        arrivingHz.forEach((to, arriving) => {
            pairs.push({
                sounding,
                arriving,
                cents: Math.abs(ratioToCents(to / from)),
                arrivingHz: to,
            });
        });
    });

    pairs.sort(
        (one, other) =>
            one.cents - other.cents ||
            one.arrivingHz - other.arrivingHz ||
            one.arriving - other.arriving ||
            one.sounding - other.sounding,
    );

    const slidesTo: (number | null)[] = soundingHz.map(() => null);
    const reachedBy: (number | null)[] = arrivingHz.map(() => null);
    for (const pair of pairs) {
        if (slidesTo[pair.sounding] !== null || reachedBy[pair.arriving] !== null) continue;
        slidesTo[pair.sounding] = pair.arriving;
        reachedBy[pair.arriving] = pair.sounding;
    }
    return { slidesTo, reachedBy };
}
