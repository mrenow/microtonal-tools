import { CENTS_PER_OCTAVE, centsPerStep, centsToHz, ratioToCents } from './cents';
import { hzToMidi, midiToHz, noteNameSemitones, noteNameToHz } from './pitchNames';

export type ChordInputParse = { notes: number[]; error: null } | { notes: null; error: string };

/**
 * What a plain number means and where it is measured from.
 *
 * A plain number is a step of a scale that divides the octave; the reading starts on the scale of
 * 1200 divisions, which is what makes a plain number a cent value by default. A bracketed group
 * hands its terms a scale and a pitch of their own.
 */
type Context = {
    /** Steps the octave is divided into, so one step spans 1200 divided by this. */
    divisions: number;
    /** Cents against the reference pitch that a step of zero lands on. */
    baseCents: number;
};

const DEFAULT_CONTEXT: Context = { divisions: CENTS_PER_OCTAVE, baseCents: 0 };

/** A group of terms carrying a scale, a pitch to count from, or both: `19@G3(0, 4, 9)`. */
const GROUP = /^(\d+(?:\.\d+)?)?(?:@([^()]+))?\((.*)\)$/s;

/** A term carrying a frequency in hertz, as in `440Hz`. */
const HERTZ = /^(\d+(?:\.\d+)?)hz$/i;

/**
 * A term measured from the note before it, as in `+34.23`, `+-400`, or `+-12Hz`.
 *
 * The leading plus says the value is a step from that note. A step downwards carries its own minus
 * behind that plus, since a plain `-50` names a pitch of its own instead.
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

/**
 * A term carrying a whole chord of whole numbers, with an optional pitch to sit on.
 *
 * A single whole number is a chord only when a pitch follows it, as `1@209.300452Hz`; on its own it
 * stays a step of the scale in force.
 */
const RATIO_CHORD = /^(\d+(?::\d+)*)(?:@(.+))?$/;

const NEEDS_REFERENCE = 'needs a reference pitch that reads';

/** Keeps a note off the pitch it is measured up from, where equal pitches would otherwise meet. */
const A_HAIR = 1e-9;

/** Cents one step of the scale in force spans. */
const stepCents = (context: Context): number => centsPerStep(context.divisions);

/** Where a run of terms left off, so the term after it can be measured from that note. */
type Reading = { cents: number[]; previous: number | null };

/**
 * Reads a chord written as a list of terms into ascending notes, in cents against the reference
 * pitch.
 *
 * A term is a plain number of steps, a note name, a frequency in hertz, an interval as a ratio, a
 * whole chord of whole numbers separated by colons, or a bracketed group of any of those. Steps are
 * cents until a group says otherwise: `19@G3(0, 4, 9)` reads its terms as steps of nineteen to the
 * octave counted from G3, and a plain list of cent values is the same thing written
 * `1200@<reference>(…)`.
 *
 * Two kinds of term are read against the note before them, or against the pitch their group counts
 * from when they come first: an offset behind a plus is measured from it, and a note name carrying no
 * octave takes the first note of that name above it. Any pitch may carry an offset on its end. Notes
 * at the same pitch collapse to one, so the note count may be lower than the number of terms typed.
 */
export function parseChordInput(text: string, referenceHz: number | null): ChordInputParse {
    const read = readTerms(text, referenceHz, DEFAULT_CONTEXT, null);
    if (typeof read === 'string') return { notes: null, error: read };

    if (read.cents.length === 0) {
        return { notes: null, error: 'Type a chord, e.g. 0, 386.3, 702 or 4:5:6 or C4, E4, G4' };
    }

    return { notes: [...new Set(read.cents)].sort((a, b) => a - b), error: null };
}

/** Reads every term of one list, each measured in the given context. */
function readTerms(
    text: string,
    referenceHz: number | null,
    context: Context,
    previous: number | null,
): Reading | string {
    const terms = splitTerms(text);
    if (typeof terms === 'string') return terms;

    const cents: number[] = [];
    let from = previous;

    for (const term of terms) {
        const read = readTerm(term, referenceHz, context, from);
        if (typeof read === 'string') return read;
        cents.push(...read.cents);
        from = read.previous ?? from;
    }

    return { cents, previous: from };
}

/**
 * Splits a list into its terms, leaving a bracketed group whole.
 *
 * Terms are parted by commas or spaces, which a group may hold as many of as it likes.
 */
function splitTerms(text: string): string[] | string {
    const terms: string[] = [];
    let depth = 0;
    let current = '';

    for (const character of text) {
        if (character === '(') depth++;
        if (character === ')') {
            depth--;
            if (depth < 0) return 'A bracket closes before one opens';
        }

        if (depth === 0 && (character === ',' || /\s/.test(character))) {
            if (current.length > 0) terms.push(current);
            current = '';
        } else {
            current += character;
        }
    }

    if (depth !== 0) return 'A bracket opens and never closes';
    if (current.length > 0) terms.push(current);
    return terms;
}

/** Cents one term stands for, one value per note it carries, or the message naming what it is not. */
function readTerm(
    term: string,
    referenceHz: number | null,
    context: Context,
    previous: number | null,
): Reading | string {
    const group = GROUP.exec(term);
    if (group) return readGroup(group, term, referenceHz, context, previous);

    const chord = RATIO_CHORD.exec(term);
    if (chord && (chord[1].includes(':') || chord[2] !== undefined)) {
        const integers = chord[1].split(':').map(Number);
        if (integers.some((integer) => integer < 1)) {
            return `"${term}" needs whole numbers above zero`;
        }

        const anchor =
            chord[2] === undefined
                ? context.baseCents
                : readPitch(chord[2], referenceHz, context, previous);
        if (typeof anchor === 'string') return anchor;

        const lowest = integers[0];
        const cents = integers.map((integer) => anchor + ratioToCents(integer / lowest));
        return { cents, previous: cents[cents.length - 1] };
    }

    const pitch = readPitch(term, referenceHz, context, previous);
    return typeof pitch === 'string' ? pitch : { cents: [pitch], previous: pitch };
}

/** Reads a bracketed group, whose terms are measured on a scale and pitch of their own. */
function readGroup(
    group: RegExpExecArray,
    term: string,
    referenceHz: number | null,
    context: Context,
    previous: number | null,
): Reading | string {
    const [, divisionsText, baseText, inside] = group;

    const divisions = divisionsText === undefined ? context.divisions : Number(divisionsText);
    if (!(divisions > 0)) return `"${term}" divides the octave into nothing`;

    // The pitch the group counts from is itself read in the context around the group.
    const baseCents =
        baseText === undefined ? context.baseCents : readPitch(baseText, referenceHz, context, previous);
    if (typeof baseCents === 'string') return baseCents;

    // Terms inside start from the group's own pitch, not from the note before the group.
    const read = readTerms(inside, referenceHz, { divisions, baseCents }, null);
    if (typeof read === 'string') return read;
    if (read.cents.length === 0) return `"${term}" holds no notes`;
    return read;
}

/** Cents one pitch term stands for, or the message naming what it is not. */
function readPitch(
    term: string,
    referenceHz: number | null,
    context: Context,
    previous: number | null,
): number | string {
    const from = previous ?? context.baseCents;

    const signed = FROM_PREVIOUS.exec(term);
    if (signed) {
        return shiftedFrom(from, Number(signed[1]), Boolean(signed[2]), term, context, referenceHz);
    }

    const steps = Number(term);
    if (Number.isFinite(steps)) return context.baseCents + steps * stepCents(context);

    const ratio = RATIO.exec(term);
    if (ratio) {
        const top = Number(ratio[1]);
        const bottom = Number(ratio[2]);
        if (top === 0 || bottom === 0) return `"${term}" is not an interval`;
        return context.baseCents + ratioToCents(top / bottom);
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
        return centsOfNoteAbove(semitones, previous ?? context.baseCents, referenceHz, previous === null);
    }

    // A pitch with an offset hung on the end, read as that pitch and then the offset.
    const tweaked = TWEAKED.exec(term);
    if (tweaked) {
        const base = readPitch(tweaked[1], referenceHz, context, previous);
        if (typeof base === 'string') return base;
        return shiftedFrom(base, Number(tweaked[2]), Boolean(tweaked[3]), term, context, referenceHz);
    }

    return `"${term}" is not a step, a note, a frequency, or a ratio`;
}

/** A pitch moved by an offset given in steps of the context, or in hertz of the pitch it moves from. */
function shiftedFrom(
    cents: number,
    offset: number,
    inHertz: boolean,
    term: string,
    context: Context,
    referenceHz: number | null,
): number | string {
    if (!inHertz) return cents + offset * stepCents(context);

    if (referenceHz === null) return `"${term}" ${NEEDS_REFERENCE}`;
    const hz = centsToHz(cents, referenceHz) + offset;
    if (hz <= 0) return `"${term}" lands below any pitch`;
    return ratioToCents(hz / referenceHz);
}

/**
 * Cents of the first note of a given name above a pitch.
 *
 * A name that comes first may sit on the pitch it is counted from; after that the note has to rise,
 * so a name repeated climbs an octave each time rather than standing still.
 */
function centsOfNoteAbove(
    semitones: number,
    fromCents: number,
    referenceHz: number,
    mayStay: boolean,
): number {
    const from = hzToMidi(centsToHz(fromCents, referenceHz));
    const lowest = mayStay ? from - A_HAIR : from + A_HAIR;
    const octave = Math.ceil((lowest - semitones - 12) / 12);
    return ratioToCents(midiToHz(12 * (octave + 1) + semitones) / referenceHz);
}
