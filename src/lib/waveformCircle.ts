/**
 * Where a sample of sound sits when the last stretch of it is wrapped around a circle.
 *
 * One full turn takes exactly one cycle of the base note, so a partial that is a whole multiple of
 * the base note lands on itself every turn and holds still, while anything else drifts round.
 */

const TURN = Math.PI * 2;

/** Turns the circle makes over a stretch of sound at one frequency. */
export const turnsOver = (seconds: number, baseHz: number): number => seconds * baseHz;

/**
 * Turns the circle makes over a stretch of sound whose frequency slides evenly in cents.
 *
 * It comes to the steady count when the two frequencies are equal, and lies between the counts the
 * two frequencies would each give on their own otherwise.
 */
export function turnsWhileSliding(
    seconds: number,
    fromHz: number,
    toHz: number,
    slideSeconds: number,
): number {
    if (slideSeconds <= 0 || fromHz <= 0 || toHz <= 0) return turnsOver(seconds, toHz);

    const ratio = toHz / fromHz;
    const growth = Math.log(ratio);
    // An even slide in cents is an even growth in frequency, whose turns add up in closed form. A
    // slide covering no distance would divide by nothing, and is the steady count.
    if (Math.abs(growth) < 1e-12) return turnsOver(seconds, fromHz);
    return ((fromHz * slideSeconds) / growth) * (Math.pow(ratio, seconds / slideSeconds) - 1);
}

/**
 * A stretch the lowest note holds or slides across, with the turns it had made before the stretch.
 *
 * A stretch arriving where it began is a note standing still; one arriving later is a note sliding
 * evenly in cents between the two pitches, and it holds the pitch it arrives at from then on.
 */
export type PitchStretch = {
    /** Output time the stretch begins. */
    from: number;
    /** Output time the note arrives, which is `from` for a note standing still. */
    to: number;
    fromHz: number;
    toHz: number;
    /** Turns the note had already made when the stretch began. */
    turnsAtStart: number;
};

/**
 * Turns the lowest note has made by a moment of sound, counted across every stretch it has run.
 *
 * A moment older than the first stretch is counted backwards at the pitch that stretch opened on,
 * so the trail behind a sound just started is drawn as though it had been sounding all along.
 */
export function turnsThrough(stretches: PitchStretch[], at: number): number {
    const first = stretches[0];
    if (!first) return 0;
    if (at < first.from) return first.turnsAtStart + turnsOver(at - first.from, first.fromHz);

    let reached = first;
    for (const stretch of stretches) {
        if (stretch.from <= at) reached = stretch;
    }

    const slideSeconds = reached.to - reached.from;
    const sliding = Math.min(at - reached.from, slideSeconds);
    const holding = Math.max(0, at - reached.to);
    return (
        reached.turnsAtStart +
        turnsWhileSliding(sliding, reached.fromHz, reached.toHz, slideSeconds) +
        turnsOver(holding, reached.toHz)
    );
}

/**
 * Angle a count of turns stands at, in radians from the top going clockwise.
 *
 * A whole turn comes back to the top, so a sound repeating at the lowest note's own rate holds
 * still while anything else drifts round.
 */
export function angleAtTurns(turns: number): number {
    const round = turns - Math.floor(turns);
    return round * TURN;
}

/** When a sample in a stretch played, given when the newest one did. */
export const sampleTime = (
    index: number,
    count: number,
    sampleRate: number,
    endTime: number,
): number => endTime - (count - 1 - index) / sampleRate;

/**
 * Share of the stretch on screen given over to the fading trail.
 *
 * A share rather than a fixed length, so the trail stays in proportion however much sound is drawn.
 */
const TRAIL_FADE_FRACTION = 0.5;

/**
 * How visible a moment of sound is, by how long ago it played.
 *
 * The newer part of the stretch is drawn in full and the older part fades evenly away to nothing,
 * leaving a trail behind the sound just played.
 */
export function trailAlpha(
    ageSeconds: number,
    windowSeconds: number,
    fadeFraction: number = TRAIL_FADE_FRACTION,
): number {
    const fade = windowSeconds * fadeFraction;
    if (fade <= 0) return 1;

    const solidFor = windowSeconds - fade;
    if (ageSeconds <= solidFor) return 1;

    return Math.max(0, Math.min(1, 1 - (ageSeconds - solidFor) / fade));
}

/** Loudest squared amplitude in a stretch of sound, which sets what the outer edge means. */
export function peakSquared(samples: Float32Array): number {
    let peak = 0;
    for (const amplitude of samples) {
        const squared = amplitude * amplitude;
        if (squared > peak) peak = squared;
    }
    return peak;
}

/**
 * How far out a sample is drawn, from 0 at the inner edge to 1 at the outer.
 *
 * Squared amplitude against the loudest in the same stretch, so the shape stays legible whatever
 * the volume is set to. Silence sits on the inner edge.
 */
export function radiusFraction(amplitude: number, peak: number): number {
    if (peak <= 0) return 0;
    return Math.min(1, (amplitude * amplitude) / peak);
}
