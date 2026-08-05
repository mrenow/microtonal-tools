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
 * The angle comes from when the sound actually played, not from its place in the stretch on screen.
 * The stretch on screen slides forward continuously, so measuring from its start would turn the
 * whole figure a little every frame; measuring from output time holds a repeating sound still.
 */
export function angleAtTime(seconds: number, baseHz: number): number {
    const cycles = seconds * baseHz;
    return (cycles - Math.floor(cycles)) * TURN;
}

/** When a sample in a stretch played, given when the newest one did. */
export const sampleTime = (
    index: number,
    count: number,
    sampleRate: number,
    endTime: number,
): number => endTime - (count - 1 - index) / sampleRate;

/** Seconds of trail that fade away, so the sound just played leads the older turns behind it. */
export const TRAIL_FADE_SECONDS = 0.05;

/**
 * How visible a moment of sound is, by how long ago it played.
 *
 * The newest sound is drawn in full and the oldest fades out, over a trail no longer than the
 * stretch on screen.
 */
export function trailAlpha(
    ageSeconds: number,
    windowSeconds: number,
    fadeSeconds: number = TRAIL_FADE_SECONDS,
): number {
    const fade = Math.min(fadeSeconds, windowSeconds);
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
