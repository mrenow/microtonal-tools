import { CENTS_PER_OCTAVE, centsPerStep, centsToHz, ratioToCents } from './cents';
import { hzToMidi, midiToHz, noteNameSemitones, noteNameToHz } from './pitchNames';

/**
 * What a chord field comes to: the notes it names, a rest, or the problem naming why it will not
 * read.
 *
 * A rest is a field with nothing written in it, which is a deliberate silence rather than a problem
 * and so carries no message.
 */
export type ChordInputParse =
    | { notes: number[]; error: null; rest: false }
    | { notes: null; error: null; rest: true }
    | { notes: null; error: string; rest: false };

/**
 * What a plain number means and where it is measured from.
 *
 * A plain number is a step of a scale that divides the octave; the reading starts on the scale of
 * 1200 divisions, which is what makes a plain number a cent value by default. A bracketed group
 * hands its terms a scale of their own, and a pitch named after an `@` hands them a pitch to count
 * from.
 */
type Context = {
    /** Steps the octave is divided into, so one step spans 1200 divided by this. */
    divisions: number;
    /** Cents against the reference pitch that a step of zero lands on. */
    baseCents: number;
};

const DEFAULT_CONTEXT: Context = { divisions: CENTS_PER_OCTAVE, baseCents: 0 };

/** A group of terms carrying a scale of its own, the divisions leading the brackets: `19(0, 4, 9)`. */
const GROUP = /^(\d+(?:\.\d+)?)?\((.*)\)$/s;

/**
 * The scale and the terms of a group, for a term whose brackets open once and close at its end.
 *
 * Null for a term of any other shape, two bracket runs standing side by side among them, so such a
 * term is named back by the words for a term that is none of the things a term may be.
 */
function oneBracketRun(term: string): { divisions: string | undefined; inside: string } | null {
    const group = GROUP.exec(term);
    if (group === null) return null;

    let depth = 0;
    for (const character of group[2]) {
        if (character === '(') depth++;
        else if (character === ')') {
            depth--;
            if (depth < 0) return null;
        }
    }

    return depth === 0 ? { divisions: group[1], inside: group[2] } : null;
}

/** The spelling that put the pitch before the terms, which is now written the other way round. */
const PITCH_BEFORE_THE_TERMS = /^(\d+(?:\.\d+)?)?@([^()]+)\((.*)\)$/s;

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

/** An offset hung on a whole number of a ratio chord, in steps or in hertz: `+13.686`, `-2hz`. */
const OFFSET_ON_A_WHOLE_NUMBER = String.raw`[+-]\d+(?:\.\d+)?(?:hz)?`;

/** One note of a ratio chord: a whole number carrying as many offsets as are written on its end. */
const WHOLE_NUMBER_WITH_OFFSETS = String.raw`\d+(?:${OFFSET_ON_A_WHOLE_NUMBER})*`;

/**
 * A term carrying a whole chord of whole numbers, with an optional pitch to sit on.
 *
 * Each whole number may carry offsets on its end, as `4:5+13.686:6` does.
 *
 * A single whole number is a chord only when a pitch follows it, as `1@209.300452Hz`; on its own,
 * with or without offsets, it stays a step of the scale in force.
 */
const RATIO_CHORD = new RegExp(
    String.raw`^(${WHOLE_NUMBER_WITH_OFFSETS}(?::${WHOLE_NUMBER_WITH_OFFSETS})*)(?:@(.+))?$`,
    'i',
);

/** A term that a whole chord of whole numbers would swallow whole, as `400` and `12+5` are. */
const ONE_WHOLE_NUMBER = new RegExp(String.raw`^${WHOLE_NUMBER_WITH_OFFSETS}$`, 'i');

/**
 * Whether a term standing before an `@` would read as a chord of one whole number sitting on that
 * pitch, rather than as a step counted from it.
 *
 * `400@C4` is C4, so a term of that shape needs brackets to be counted from the pitch instead.
 */
export const readsAsOneWholeNumber = (term: string): boolean => ONE_WHOLE_NUMBER.test(term);

/** Every offset on one whole number of a ratio chord, taken one at a time. */
const EACH_OFFSET = new RegExp(OFFSET_ON_A_WHOLE_NUMBER, 'gi');

/** An offset given in hertz of the pitch it moves from, rather than in steps. */
const IN_HERTZ = /hz$/i;

const NEEDS_REFERENCE = 'needs a reference pitch that reads';

const NOT_A_TERM = 'is not a step, a note, a frequency, or a ratio';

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
 * whole chord of whole numbers separated by colons, or a bracketed group of any of those. Any term
 * may name the pitch it counts from after an `@`, the terms leading and the pitch following:
 * `19(0, 4, 9)@G3` reads its terms as steps of nineteen to the octave counted from G3, and `5/4@440Hz`
 * is a just third above 440 Hz. Whatever stands before the `@` is read as it would be read on its
 * own, and the pitch after it is read as any other pitch is, so a pitch counted from something else
 * anchors a term in its turn. Steps are cents until a group says otherwise, and a plain list of cent
 * values is `1200(…)@<reference>` with nothing changed.
 *
 * A bracketed expression stands wherever one pitch stands: the pitch a group is anchored to, the
 * pitch a whole chord of whole numbers sits on, and the pitch an offset is hung on. It is read there
 * as it would be read as a term of its own, so `3(5)@(12(4))` counts steps of three to the octave
 * from the fourth step of twelve, and it must name one note.
 *
 * Two kinds of term are read against the note before them, or against the pitch their term counts
 * from when they come first: an offset behind a plus is measured from it, and a note name carrying no
 * octave takes the first note of that name above it. Any pitch may carry an offset on its end, a
 * whole chord's own whole numbers among them, where an offset moves its own note alone. Colons that
 * part no two whole numbers are read and tidied away. Notes at the same pitch collapse to one, so the
 * note count may be lower than the number of terms typed.
 *
 * Text carrying no term at all is a rest, so spaces or commas alone are as empty as nothing typed.
 */
export function parseChordInput(text: string, referenceHz: number | null): ChordInputParse {
    const read = readTerms(text, referenceHz, DEFAULT_CONTEXT, null);
    if (typeof read === 'string') return { notes: null, error: read, rest: false };

    if (read.cents.length === 0) return { notes: null, error: null, rest: true };

    return { notes: [...new Set(read.cents)].sort((a, b) => a - b), error: null, rest: false };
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

/** Whether a chord's text holds one term, a bracketed group counting as one however much it holds. */
export function isOneTerm(text: string): boolean {
    const terms = splitTerms(text);
    return typeof terms !== 'string' && terms.length === 1;
}

/** A term holding colons and nothing else, which stands for no chord and no pitch. */
const COLONS_ALONE = /^:+$/;

/**
 * Text with the colons that part no two whole numbers gone, term by term.
 *
 * A colon leading a ratio chord, closing it, standing immediately before its `@`, or doubled inside
 * it parts nothing, so a chord half typed reads as the chord it is on its way to. The colons a reader
 * types at the edges are theirs to type, as their commas are. A term of colons alone is left as it is,
 * so it can be named back to the reader as the term it was typed as.
 */
export const withoutExtraColons = (text: string): string =>
    text
        .replace(/:{2,}/g, ':')
        .replace(/(^|[\s(]):(?=[^\s)@])/g, '$1')
        .replace(/(?<=[^\s(]):(?=[\s)@]|$)/g, '');

/**
 * Where a term names the pitch it counts from, so the terms before the `@` and the pitch after it
 * can be read apart. Null for a term naming no pitch of its own.
 *
 * The first `@` outside brackets is the one that counts, so a pitch carrying an `@` of its own is
 * left whole for the reading of that pitch.
 */
export function splitAtTheAnchor(term: string): { terms: string; anchor: string } | null {
    let depth = 0;

    for (const [index, character] of [...term].entries()) {
        if (character === '(') depth++;
        else if (character === ')') depth--;
        else if (character === '@' && depth === 0 && index > 0 && index < term.length - 1) {
            return { terms: term.slice(0, index), anchor: term.slice(index + 1) };
        }
    }

    return null;
}

/** Cents one term stands for, one value per note it carries, or the message naming what it is not. */
function readTerm(
    typed: string,
    referenceHz: number | null,
    context: Context,
    previous: number | null,
): Reading | string {
    if (COLONS_ALONE.test(typed)) return `"${typed}" ${NOT_A_TERM}`;
    const term = withoutExtraColons(typed);

    const turnedAround = PITCH_BEFORE_THE_TERMS.exec(term);
    if (turnedAround) {
        const [, divisions, pitch, inside] = turnedAround;
        return `"${term}" is now written "${divisions ?? ''}(${inside})@${pitch}"`;
    }

    const chord = RATIO_CHORD.exec(term);
    if (chord && (chord[1].includes(':') || chord[2] !== undefined)) {
        return readRatioChord(chord[1], chord[2], term, referenceHz, context, previous);
    }

    // Everything before the `@` is read as it would be read on its own, counting from the pitch
    // after it and from no note before it, whatever kind of term either side turns out to be.
    const anchored = splitAtTheAnchor(term);
    if (anchored) {
        const pitch = readAnchor(anchored.anchor, referenceHz, context, previous);
        if (typeof pitch === 'string') return pitch;
        return readTerm(anchored.terms, referenceHz, { ...context, baseCents: pitch }, null);
    }

    const group = oneBracketRun(term);
    if (group !== null) return readGroup(group, term, referenceHz, context);

    const pitch = readPitch(term, referenceHz, context, previous);
    return typeof pitch === 'string' ? pitch : { cents: [pitch], previous: pitch };
}

/**
 * Cents one pitch written as a whole term stands on, or the message naming why it is no single
 * pitch.
 *
 * Terms of that pitch landing together count as one note, as they do anywhere else, so the pitch is
 * named only when what is left is more than one note.
 */
function readAnchor(
    term: string,
    referenceHz: number | null,
    context: Context,
    previous: number | null,
): number | string {
    const read = readTerm(term, referenceHz, context, previous);
    if (typeof read === 'string') return read;
    if (new Set(read.cents).size !== 1) return `"${term}" names more than one note`;
    return read.cents[0];
}

/**
 * Reads a whole chord of whole numbers, one note per number, each note then moved by the offsets
 * that number carries.
 *
 * The pitch the chord sits on is where its first whole number stands before any offset on it, so an
 * offset moves its own note alone and the chord as a whole stays where its pitch puts it. The note
 * the term after the chord is measured from is its last note as that note sounds, offsets included.
 */
function readRatioChord(
    notes: string,
    anchorText: string | undefined,
    term: string,
    referenceHz: number | null,
    context: Context,
    previous: number | null,
): Reading | string {
    const written = notes.split(':');
    const integers = written.map((note) => Number.parseInt(note, 10));
    if (integers.some((integer) => integer < 1)) {
        return `"${term}" needs whole numbers above zero`;
    }

    const anchor =
        anchorText === undefined
            ? context.baseCents
            : readPitch(anchorText, referenceHz, context, previous);
    if (typeof anchor === 'string') return anchor;

    const lowest = integers[0];
    const cents: number[] = [];

    for (const [index, note] of written.entries()) {
        let at = anchor + ratioToCents(integers[index] / lowest);

        for (const offset of note.match(EACH_OFFSET) ?? []) {
            const moved = shiftedFrom(
                at,
                Number.parseFloat(offset),
                IN_HERTZ.test(offset),
                term,
                context,
                referenceHz,
            );
            if (typeof moved === 'string') return moved;
            at = moved;
        }

        cents.push(at);
    }

    return { cents, previous: cents[cents.length - 1] };
}

/** Reads a bracketed group, whose terms are measured on a scale of its own. */
function readGroup(
    group: { divisions: string | undefined; inside: string },
    term: string,
    referenceHz: number | null,
    context: Context,
): Reading | string {
    const { divisions: divisionsText, inside } = group;

    const divisions = divisionsText === undefined ? context.divisions : Number(divisionsText);
    if (!(divisions > 0)) return `"${term}" divides the octave into nothing`;

    // Terms inside start from the group's own pitch, not from the note before the group.
    const read = readTerms(inside, referenceHz, { divisions, baseCents: context.baseCents }, null);
    if (typeof read === 'string') return read;
    if (read.cents.length === 0) return `"${term}" holds no notes`;
    return read;
}

/**
 * Cents one pitch term stands for, or the message naming what it is not.
 *
 * A bracketed expression stands wherever one pitch stands, and is read as the term it is — on the
 * scale around it, counting from the pitch around it, and free to name a pitch of its own to any
 * depth. It is turned down when what it names is more than one note.
 */
function readPitch(
    term: string,
    referenceHz: number | null,
    context: Context,
    previous: number | null,
): number | string {
    if (oneBracketRun(term) !== null) return readAnchor(term, referenceHz, context, previous);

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

    return `"${term}" ${NOT_A_TERM}`;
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
