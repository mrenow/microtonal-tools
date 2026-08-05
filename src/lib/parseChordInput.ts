import { ratioToCents } from './cents';
import { noteNameToHz } from './pitchNames';

export type ChordInputParse = { notes: number[]; error: null } | { notes: null; error: string };

/** A term carrying a frequency in hertz, as in `440Hz`. */
const HERTZ = /^(\d+(?:\.\d+)?)hz$/i;

/** A term carrying one interval as a ratio of whole numbers, as in `5/4`. */
const RATIO = /^(\d+)\/(\d+)$/;

/** A term carrying a whole chord of whole numbers, with an optional pitch to sit on. */
const RATIO_CHORD = /^(\d+(?::\d+)+)(?:@(.+))?$/;

const NEEDS_REFERENCE = 'needs a reference pitch that reads';

/**
 * Reads a chord written as a list of terms into ascending notes, in cents against the reference
 * pitch.
 *
 * A term is a cent value, a note name, a frequency in hertz, an interval as a ratio, or a whole
 * chord of whole numbers separated by colons. A ratio chord carries several notes and may name the
 * pitch its lowest note sits on after an `@`; without one that note sits at 0 cents. Terms are
 * separated by commas or spaces and carry no spaces of their own. Notes at the same pitch collapse
 * to one, so the note count may be lower than the number of terms typed.
 */
export function parseChordInput(text: string, referenceHz: number | null): ChordInputParse {
    const terms = text.split(/[,\s]+/).filter((term) => term.length > 0);

    if (terms.length === 0) {
        return { notes: null, error: 'Type a chord, e.g. 0, 386.3, 702 or 4:5:6 or C4, E4, G4' };
    }

    const cents: number[] = [];
    for (const term of terms) {
        const read = readTerm(term, referenceHz);
        if (typeof read === 'string') return { notes: null, error: read };
        cents.push(...read);
    }

    return { notes: [...new Set(cents)].sort((a, b) => a - b), error: null };
}

/** Cents one term stands for, one value per note it carries, or the message naming what it is not. */
function readTerm(term: string, referenceHz: number | null): number[] | string {
    const chord = RATIO_CHORD.exec(term);
    if (!chord) {
        const pitch = readPitch(term, referenceHz);
        return typeof pitch === 'string' ? pitch : [pitch];
    }

    const integers = chord[1].split(':').map(Number);
    if (integers.some((integer) => integer < 1)) {
        return `"${term}" needs whole numbers above zero`;
    }

    const anchor = chord[2] === undefined ? 0 : readPitch(chord[2], referenceHz);
    if (typeof anchor === 'string') return anchor;

    const lowest = integers[0];
    return integers.map((integer) => anchor + ratioToCents(integer / lowest));
}

/** Cents one pitch term stands for, or the message naming what it is not. */
function readPitch(term: string, referenceHz: number | null): number | string {
    const asCents = Number(term);
    if (Number.isFinite(asCents)) return asCents;

    const ratio = RATIO.exec(term);
    if (ratio) {
        const top = Number(ratio[1]);
        const bottom = Number(ratio[2]);
        if (top === 0 || bottom === 0) return `"${term}" is not an interval`;
        return ratioToCents(top / bottom);
    }

    const hertz = HERTZ.exec(term);
    if (hertz) {
        const hz = Number(hertz[1]);
        if (hz <= 0) return `"${term}" is not a frequency`;
        if (referenceHz === null) return `"${term}" ${NEEDS_REFERENCE}`;
        return ratioToCents(hz / referenceHz);
    }

    const named = noteNameToHz(term);
    if (named !== null) {
        if (referenceHz === null) return `"${term}" ${NEEDS_REFERENCE}`;
        return ratioToCents(named / referenceHz);
    }

    return `"${term}" is not a cent value, a note, a frequency, or a ratio`;
}
