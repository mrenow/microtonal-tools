import { describe, expect, it } from 'vitest';
import { centsToHz } from './cents';
import { fixedFrequenciesOf } from './chordRepresentation';
import { nearestGridChord } from './nearestGridChord';
import { midiToHz } from './pitchNames';

const CONCERT_PITCH_HZ = 440;
const C4_HZ = midiToHz(60, CONCERT_PITCH_HZ);

/** The chord `0, 435, 702, 1137` standing on C4, in hertz. */
const supermajorSeventh = [0, 435, 702, 1137].map((cents) => centsToHz(cents, C4_HZ));

const named = (frequencies: number[], grid: 12 | 24) =>
    nearestGridChord(frequencies, grid, CONCERT_PITCH_HZ);

describe('the chord nearest a chord on the grid the note names stand on', () => {
    it('names one pitch of the grid per note', () => {
        expect(named(supermajorSeventh, 12)?.representation).toBe('C4 E4 G4 B4');
        expect(named(supermajorSeventh, 24)?.representation).toBe('C4 E𝄲4 G4 B𝄲4');
    });

    it('says how far each name stands from the note it was taken from', () => {
        expect(named(supermajorSeventh, 12)?.missedCents.map(Math.round)).toEqual([0, -35, -2, -37]);
        expect(named(supermajorSeventh, 24)?.missedCents.map(Math.round)).toEqual([0, 15, -2, 13]);
    });

    it('stands on the concert pitch rather than on the notes it names', () => {
        const thirteenCentsSharp = supermajorSeventh.map((hz) => centsToHz(13, hz));

        expect(named(thirteenCentsSharp, 12)?.representation).toBe('C4 E4 G4 C5');
    });

    it('moves with the concert pitch, the names being read against it', () => {
        expect(nearestGridChord([432], 12, 440)?.representation).toBe('A4');
        expect(nearestGridChord([432], 12, 415)?.representation).toBe('A♯4');
    });

    it('writes the quarter tones in the letters you would type where a font asks for them', () => {
        expect(named(supermajorSeventh, 24)?.representation).toBe('C4 E𝄲4 G4 B𝄲4');
        expect(nearestGridChord(supermajorSeventh, 24, CONCERT_PITCH_HZ, 'typed')?.representation).toBe(
            'C4 Ez4 G4 Bz4',
        );
    });

    it('reads back to the pitches it names', () => {
        const chord = named(supermajorSeventh, 12);

        expect(fixedFrequenciesOf(chord!.representation, CONCERT_PITCH_HZ)).toEqual([
            261.625565, 329.627557, 391.995436, 493.883301,
        ]);
    });

    it('names one pitch twice where two notes take one name, saying how far each note stands', () => {
        const closeTogether = [0, 30].map((cents) => centsToHz(cents, C4_HZ));
        const chord = named(closeTogether, 12);

        expect(chord?.representation).toBe('C4 C4');
        expect(chord?.missedCents.map(Math.round)).toEqual([0, -30]);
    });

    it('names nothing where a note stands below the lowest octave a name is written for', () => {
        expect(named([8], 12)).toBeNull();
        expect(named([8], 24)).toBeNull();
        expect(named([16.4], 12)?.representation).toBe('C0');
    });

    it('names nothing where the pitch nearest a note stands outside the pitches the app works in', () => {
        expect(named([999_999], 12)).toBeNull();
        expect(named([900_000], 12)?.representation).toBe('A15');
    });

    it('names nothing for a chord of no notes', () => {
        expect(named([], 12)).toBeNull();
    });
});
