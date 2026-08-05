import { centsToHz, ratioToCents } from './cents';
import { hzToMidi, midiToHz, noteNameSemitones, noteNameToHz } from './pitchNames';

export type ChordInputParse = { notes: number[]; error: null } | { notes: null; error: string };

/** A term carrying a frequency in hertz, as in `440Hz`. */
const HERTZ = /^(\d+(?:\.\d+)?)hz$/i;

/**
 * A term measured from the note before it, as in `+34.23`, `+-400`, or `+-12Hz`.
 *
 * The leading plus says the value is a step from that note. A step downwards carries its own minus
 * behind that plus, since a plain `-50` names the pitch 50 cents below the reference instead.
 */
const FROM_PREVIOUS = /^\+([+-]?\d+(?:\.\d+)?)(hz)?$/i;

/**
 * A pitch with an offset hung on the end, as in `G#z3+40` or `Fb-3.0hz`.
 *
 * The pitch is taken as long as possible, so only the last offset is split off here and a pitch
 * carrying several is read one offset at a time.
 */
const TWEAKED = /^(.+)([+-]\d+(?:\.\d+)?)(hz)?$/i;

/** A term carrying one interval as a ratio of whole numbers, as in `5/4`. */
const RATIO = /^(\d+)\/(\d+)$/;

/** A term carrying a whole chord of whole numbers, with an optional pitch to sit on. */
const RATIO_CHORD = /^(\d+(?::\d+)+)(?:@(.+))?$/;

const NEEDS_REFERENCE = 'needs a reference pitch that reads';

/** Keeps a note off the pitch it is measured up from, where equal pitches would otherwise meet. */
const A_HAIR = 1e-9;

/**
 * Reads a chord written as a list of terms into ascending notes, in cents against the reference
 * pitch.
 *
 * A term is a cent value, a note name, a frequency in hertz, an interval as a ratio, or a whole
 * chord of whole numbers separated by colons. A ratio chord carries several notes and may name the
 * pitch its lowest note sits on after an `@`; without one that note sits at 0 cents. Any pitch may
 * carry an offset in cents or hertz on its end, as `G#z3+40` and `Fb-3.0hz` do.
 *
 * Two kinds of term are read against the note before them, or against the reference pitch when they
 * come first: an offset behind a plus, as `+40` and `+-3hz` are, is measured from it, and a note name
 * carrying no octave takes the first note of that name above it. Terms are separated by commas or
 * spaces and carry no spaces of their own. Notes at the same pitch collapse to one, so the note count
 * may be lower than the number of terms typed.
 */
export function parseChordInput(text: string, referenceHz: number | null): ChordInputParse {
    const terms = text.split(/[,\s]+/).filter((term) => term.length > 0);

    if (terms.length === 0) {
        return { notes: null, error: 'Type a chord, e.g. 0, 386.3, 702 or 4:5:6 or C4, E4, G4' };
    }

    const cents: number[] = [];
    /** Where the term just read left off, which the next term may be measured against. */
    let previous: number | null = null;

    for (const term of terms) {
        const read = readTerm(term, referenceHz, previous);
        if (typeof read === 'string') return { notes: null, error: read };
        cents.push(...read);
        previous = read[read.length - 1] ?? previous;
    }

    return { notes: [...new Set(cents)].sort((a, b) => a - b), error: null };
}

/** Cents one term stands for, one value per note it carries, or the message naming what it is not. */
function readTerm(
    term: string,
    referenceHz: number | null,
    previous: number | null,
): number[] | string {
    const chord = RATIO_CHORD.exec(term);
    if (!chord) {
        const pitch = readPitch(term, referenceHz, previous);
        return typeof pitch === 'string' ? pitch : [pitch];
    }

    const integers = chord[1].split(':').map(Number);
    if (integers.some((integer) => integer < 1)) {
        return `"${term}" needs whole numbers above zero`;
    }

    const anchor = chord[2] === undefined ? 0 : readPitch(chord[2], referenceHz, previous);
    if (typeof anchor === 'string') return anchor;

    const lowest = integers[0];
    return integers.map((integer) => anchor + ratioToCents(integer / lowest));
}

/** Cents one pitch term stands for, or the message naming what it is not. */
function readPitch(
    term: string,
    referenceHz: number | null,
    previous: number | null,
): number | string {
    const from = previous ?? 0;

    const signed = FROM_PREVIOUS.exec(term);
    if (signed) return shiftedFrom(from, Number(signed[1]), Boolean(signed[2]), term, referenceHz);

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

    const semitones = noteNameSemitones(term);
    if (semitones !== null) {
        if (referenceHz === null) return `"${term}" ${NEEDS_REFERENCE}`;
        return centsOfNoteAbove(semitones, previous, referenceHz);
    }

    // A pitch with an offset hung on the end, read as that pitch and then the offset.
    const tweaked = TWEAKED.exec(term);
    if (tweaked) {
        const base = readPitch(tweaked[1], referenceHz, previous);
        if (typeof base === 'string') return base;
        return shiftedFrom(base, Number(tweaked[2]), Boolean(tweaked[3]), term, referenceHz);
    }

    return `"${term}" is not a cent value, a note, a frequency, or a ratio`;
}

/** A pitch moved by an offset given in cents, or in hertz of the pitch it moves from. */
function shiftedFrom(
    cents: number,
    offset: number,
    inHertz: boolean,
    term: string,
    referenceHz: number | null,
): number | string {
    if (!inHertz) return cents + offset;

    if (referenceHz === null) return `"${term}" ${NEEDS_REFERENCE}`;
    const hz = centsToHz(cents, referenceHz) + offset;
    if (hz <= 0) return `"${term}" lands below any pitch`;
    return ratioToCents(hz / referenceHz);
}

/**
 * Cents of the first note of a given name above a pitch.
 *
 * A name that comes first in the chord may sit on the reference pitch itself; after that the note
 * has to rise, so a name repeated climbs an octave each time rather than standing still.
 */
function centsOfNoteAbove(
    semitones: number,
    previous: number | null,
    referenceHz: number,
): number {
    const from = hzToMidi(centsToHz(previous ?? 0, referenceHz));
    const lowest = previous === null ? from - A_HAIR : from + A_HAIR;
    const octave = Math.ceil((lowest - semitones - 12) / 12);
    return ratioToCents(midiToHz(12 * (octave + 1) + semitones) / referenceHz);
}
