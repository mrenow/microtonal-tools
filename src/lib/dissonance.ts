/*
 * How rough partials sound together, after Plomp & Levelt 1965, "Tonal Consonance and Critical
 * Bandwidth", The Journal of the Acoustical Society of America 38(4), 548-560.
 *
 * Ported line for line from the Dissonance algorithm of Essentia, Copyright (C) 2006-2021 Music
 * Technology Group - Universitat Pompeu Fabra, which is free software under the GNU Affero General
 * Public License version 3 or, at your option, any later version. The three Bark helpers here come
 * from `essentiamath.h` of the same Essentia release - the Traunmuller Bark scale and the Zwicker
 * critical bandwidth - and are covered by the same licence. This file, and the program it is part
 * of, carry that licence too; a copy stands in LICENSE at the root of this repository.
 *
 * This program is distributed in the hope that it will be useful, but WITHOUT ANY WARRANTY; without
 * even the implied warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 */

/** Where a frequency stands on the Bark scale, on which equal distances are equally far apart to the ear. */
export const hzToBark = (hz: number): number => {
    let bark = (26.81 * hz) / (1960 + hz) - 0.53;
    if (bark < 2) bark += 0.15 * (2 - bark);
    if (bark > 20.1) bark += 0.22 * (bark - 20.1);
    return bark;
};

/** The frequency standing at a place on the Bark scale. */
export const barkToHz = (bark: number): number => {
    let z = bark;
    if (z < 2) z = (z - 0.3) / 0.85;
    if (z > 20.1) z = (z + 4.422) / 1.22;
    return (1960 * (z + 0.53)) / (26.28 - z);
};

/** How wide the ear's band is, in hertz, around a place on the Bark scale. */
export const barkCriticalBandwidth = (bark: number): number =>
    52548 / (bark * bark - 52.56 * bark + 690.39);

/** The A-weighting factor at a frequency, from cross-spectrum.com's audio weighting. */
export const aWeighting = (hz: number): number =>
    // 1.25893 = 2 dB
    (1.25893 * 12200 * 12200 * (hz * hz * hz * hz)) /
    ((hz * hz + 20.6 * 20.6) *
        (hz * hz + 12200 * 12200) *
        Math.sqrt(hz * hz + 107.7 * 107.7) *
        Math.sqrt(hz * hz + 737.9 * 737.9));

/** How rough two partials are, given how many critical bandwidths apart they stand: the fitted fifth-order polynomial. */
export const plompLevelt = (bandwidthsApart: number): number => {
    const df = bandwidthsApart;
    if (df < 0) return 1;
    if (df > 1.18) return 1;
    const res =
        -6.58977878 * df * df * df * df * df +
        28.58224226 * df * df * df * df +
        -47.36739986 * df * df * df +
        35.70679761 * df * df +
        -10.36526344 * df +
        1.00026609;
    if (res < 0) return 0;
    if (res > 1) return 1;
    return res;
};

/** How smooth two partials are together, from how far apart they stand in the narrower of their two bands. */
const consonance = (f1: number, f2: number): number => {
    const cbw = Math.min(
        barkCriticalBandwidth(hzToBark(f1)),
        barkCriticalBandwidth(hzToBark(f2)),
    );
    return plompLevelt(Math.abs(f2 - f1) / cbw);
};

/**
 * How rough these partials are together, from 0 to 0.5.
 *
 * Frequencies rise, and each intensity is its partial's squared amplitude.
 */
export const dissonanceOf = (frequencies: number[], intensities: number[]): number => {
    const size = frequencies.length;
    if (intensities.length !== size) return 0;

    // The A-weighting factor belongs on the amplitudes, and these are already the squared
    // amplitudes, so the factor goes on twice.
    const loudness = intensities.map((intensity, i) => {
        const aWeightingFactor = aWeighting(frequencies[i]);
        return intensity * aWeightingFactor * aWeightingFactor;
    });
    const totalLoudness = loudness.reduce((sum, one) => sum + one, 0);
    if (totalLoudness === 0) return 0;

    let totalDissonance = 0;
    for (let p1 = 0; p1 < size; p1++) {
        if (frequencies[p1] > 50) {
            const barkFreq = hzToBark(frequencies[p1]);
            const startF = barkToHz(barkFreq - 1.18);
            const endF = barkToHz(barkFreq + 1.18);
            let p2 = 0;
            let peakDissonance = 0;
            while (p2 < size && frequencies[p2] < startF && frequencies[p2] < 50) p2++;
            while (p2 < size && frequencies[p2] < endF && frequencies[p2] < 10000) {
                const d = 1 - consonance(frequencies[p1], frequencies[p2]);
                // Two partials are as rough one way round as the other, which is why both of their
                // loudnesses weigh the pair.
                if (d > 0) peakDissonance += (d * (loudness[p2] + loudness[p1])) / totalLoudness;
                p2++;
            }
            const partialLoudness = loudness[p1] / totalLoudness;
            if (peakDissonance > partialLoudness) peakDissonance = partialLoudness;
            totalDissonance += peakDissonance;
        }
    }
    // Each partial of a pair counts the pair once, so the two counts come to twice the roughness.
    return totalDissonance / 2;
};
