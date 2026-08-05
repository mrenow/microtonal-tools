import { noteNameToHz } from './pitchNames';

export type ReferencePitchParse = { hz: number; error: null } | { hz: null; error: string };

const LOWEST_HZ = 1e-3;
const HIGHEST_HZ = 1e6;

/**
 * Reads the reference pitch from either a frequency in hertz or a note name.
 *
 * The chord being matched is unaffected by the tuning note names carry, since only this one pitch
 * is named.
 */
export function parseReferencePitch(text: string): ReferencePitchParse {
    const trimmed = text.trim();
    if (trimmed.length === 0) return { hz: null, error: 'Give a frequency in Hz or a note like C4' };

    const asNumber = Number(trimmed);
    if (Number.isFinite(asNumber)) return checkRange(asNumber, trimmed);

    const named = noteNameToHz(trimmed);
    if (named === null) {
        return { hz: null, error: `"${trimmed}" is not a frequency in Hz or a note like C4` };
    }

    return checkRange(named, trimmed);
}

function checkRange(hz: number, source: string): ReferencePitchParse {
    if (hz < LOWEST_HZ || hz > HIGHEST_HZ) {
        return { hz: null, error: `"${source}" lands outside any usable frequency` };
    }
    return { hz, error: null };
}
