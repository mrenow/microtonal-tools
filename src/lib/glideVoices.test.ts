import { describe, expect, it } from 'vitest';
import { pairByNearestPitch } from './glideVoices';

/** C4, E4, G4 and the neighbours the tests slide them to. */
const C4 = 261.625565;
const E4 = 329.62755;
const G4 = 391.995436;

describe('pairing the notes sounding with the notes arriving', () => {
    it('pairs two chords of the same size note for note where none of them crosses', () => {
        const pairing = pairByNearestPitch([C4, E4, G4], [C4 * 1.06, E4 * 1.06, G4 * 1.06]);
        expect(pairing.slidesTo).toEqual([0, 1, 2]);
        expect(pairing.reachedBy).toEqual([0, 1, 2]);
    });

    it('leaves the outer notes standing when a note arrives between them', () => {
        const pairing = pairByNearestPitch([C4, G4], [C4, E4, G4]);
        expect(pairing.slidesTo).toEqual([0, 2]);
        expect(pairing.reachedBy).toEqual([0, null, 1]);
    });

    it('leaves the outer notes standing and the middle one with nowhere to go', () => {
        const pairing = pairByNearestPitch([C4, E4, G4], [C4, G4]);
        expect(pairing.slidesTo).toEqual([0, null, 1]);
        expect(pairing.reachedBy).toEqual([0, 2]);
    });

    it('lets voices cross where the nearest pair asks for it', () => {
        // 0 and 100 cents above C4 arriving on -50 and +30: the lower note is nearest to +30, so it
        // is taken first and the upper note falls past it to -50.
        const sounding = [C4, C4 * Math.pow(2, 100 / 1200)];
        const arriving = [C4 * Math.pow(2, -50 / 1200), C4 * Math.pow(2, 30 / 1200)];
        const pairing = pairByNearestPitch(sounding, arriving);
        expect(pairing.slidesTo).toEqual([1, 0]);
        expect(pairing.reachedBy).toEqual([1, 0]);
    });

    it('settles two pairs the same distance apart on the lower arriving pitch', () => {
        // One note sounding, exactly between two arriving pitches an octave apart.
        const pairing = pairByNearestPitch([C4 * 2], [C4, C4 * 4]);
        expect(pairing.slidesTo).toEqual([0]);
        expect(pairing.reachedBy).toEqual([0, null]);
    });

    it('leaves every arriving note but the nearest with nothing behind it', () => {
        const pairing = pairByNearestPitch([C4], [C4, E4, G4]);
        expect(pairing.slidesTo).toEqual([0]);
        expect(pairing.reachedBy).toEqual([0, null, null]);
    });

    it('leaves every sounding note but the nearest with nowhere to go', () => {
        const pairing = pairByNearestPitch([C4, E4, G4], [E4]);
        expect(pairing.slidesTo).toEqual([null, 0, null]);
        expect(pairing.reachedBy).toEqual([1]);
    });

    it('has every arriving note come in from nowhere when nothing is sounding', () => {
        const pairing = pairByNearestPitch([], [C4, E4]);
        expect(pairing.slidesTo).toEqual([]);
        expect(pairing.reachedBy).toEqual([null, null]);
    });

    it('has every sounding note fade out when nothing arrives', () => {
        const pairing = pairByNearestPitch([C4, E4], []);
        expect(pairing.slidesTo).toEqual([null, null]);
        expect(pairing.reachedBy).toEqual([]);
    });

    it('moves nothing where the chord arriving is the chord already sounding', () => {
        const pairing = pairByNearestPitch([C4, E4, G4], [C4, E4, G4]);
        expect(pairing.slidesTo).toEqual([0, 1, 2]);
    });
});
