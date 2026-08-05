/**
 * Where a sample of sound sits when the last stretch of it is wrapped around a circle.
 *
 * One full turn takes exactly one cycle of the base note, so a partial that is a whole multiple of
 * the base note lands on itself every turn and holds still, while anything else drifts round.
 */

const TURN = Math.PI * 2;

/** Turns the circle makes over a stretch of sound. */
export const turnsOver = (seconds: number, baseHz: number): number => seconds * baseHz;

/**
 * Angle a moment of sound is drawn at, in radians from the top going clockwise.
 *
 * Measured from when the chord began playing, so the sound starts at the top every time and a
 * repeating sound holds still. The stretch on screen slides forward continuously, so measuring
 * from that stretch's own start would instead turn the whole figure a little every frame.
 */
export function angleSincePlay(secondsSinceStart: number, baseHz: number): number {
    const cycles = secondsSinceStart * baseHz;
    const turns = cycles - Math.floor(cycles);
    return turns * TURN;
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
export const TRAIL_FADE_FRACTION = 0.5;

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
