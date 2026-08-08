import { CENTS_PER_OCTAVE, centsPerStep, centsToHz, ratioToCents } from './cents';
import {
    asAFraction,
    asAlready,
    asAPitchOfItsOwn,
    asTheChordsOwnPitch,
    asTyped,
    countedFrom,
    finished,
    movedBy,
    noteRepresentation,
    onTheScale,
    withTheOctaveItLandedIn,
    type NoteDraft,
    type NoteWritten,
} from './noteRepresentation';
import { hzToMidi, midiToHz, noteNameSemitones, noteNameToHz } from './pitchNames';
import { writeHertz } from './writeChordText';

/** One note a chord field comes to: where it lands, and how it is written down. */
export type ParsedNote = {
    /** Cents against the reference pitch. */
    cents: number;
    /** The note written from the term that produced it, in full and as it is drawn. */
    written: NoteWritten;
};

/**
 * What a chord field comes to: the notes it names, a rest, or the problem naming why it will not
 * read.
 *
 * The notes stand in the order the chord's terms are written, two terms landing on one pitch
 * counting as the one note they are and keeping the place and the name of the earlier term.
 *
 * A rest is a field with nothing written in it, which is a deliberate silence rather than a problem
 * and so carries no message.
 */
export type ChordInputParse =
    | { notes: ParsedNote[]; error: null; rest: false }
    | { notes: null; error: null; rest: true }
    | { notes: null; error: string; rest: false };

/** Cents of every note of a chord, in the order the chord's terms are written. */
export const centsOfNotes = (notes: ParsedNote[]): number[] => notes.map((note) => note.cents);

/** The notes of a chord lowest first, which is the order the search and the scale fit read them in. */
export const notesInPitchOrder = (notes: ParsedNote[]): ParsedNote[] =>
    [...notes].sort((one, other) => one.cents - other.cents);

/**
 * What a plain number means, where it is measured from, and how a term read here is written down.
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
    /** The pitch a step of zero lands on, written so it names that pitch on its own. */
    base: NoteWritten;
    /**
     * Whether a term read here is written down as it stands, no scale or pitch needing restoring
     * around it, so a step of zero is named by the pitch it counts from.
     */
    plain: boolean;
    /** Restores the scale and the pitch around a term read here, so it names one pitch on its own. */
    lift: (note: NoteDraft) => NoteDraft;
};

/**
 * The reading a chord field starts from, counting cents from the tab's base note.
 *
 * The base note is written as the reader wrote it, since that is the form a note landing on it
 * carries. A field read against no pitch at all names its notes only against whatever base note is
 * in force, there being no pitch to anchor them to.
 */
function startingContext(baseNote: string | null): Context {
    const base: NoteWritten = { representation: baseNote ?? '', display: baseNote ?? '' };
    return {
        divisions: CENTS_PER_OCTAVE,
        baseCents: 0,
        base,
        plain: true,
        lift: (note) => (baseNote === null ? note : countedFrom(note, base, true, true)),
    };
}

/** The reading inside a bracketed group, on the scale the divisions leading it name. */
const insideGroup = (
    outer: Context,
    divisions: number,
    divisionsText: string | undefined,
): Context => ({
    divisions,
    baseCents: outer.baseCents,
    base: outer.base,
    plain: divisionsText === undefined && outer.plain,
    lift: (note) =>
        outer.lift(divisionsText === undefined ? note : onTheScale(note, divisionsText)),
});

/** The reading of whatever stands before an `@`, counting from the pitch named after it. */
const countingFrom = (
    outer: Context,
    pitch: NoteWritten,
    pitchCents: number,
    pitchIsTheReference: boolean,
): Context => ({
    divisions: outer.divisions,
    baseCents: pitchCents,
    base: pitch,
    plain: true,
    lift: (note) => countedFrom(note, pitch, true, pitchIsTheReference),
});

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

/** Whether a pitch is the one bare steps are counted from, to the decimals a pitch is written to. */
const namesTheReference = (cents: number, referenceHz: number | null): boolean =>
    referenceHz === null
        ? cents === 0
        : writeHertz(centsToHz(cents, referenceHz)) === writeHertz(referenceHz);

/** One note as it was read: where it lands, and how it is written before its offsets are folded in. */
type ReadNote = { cents: number; note: NoteDraft };

/** Where a run of terms left off, so the term after it can be measured from that note. */
type Reading = { notes: ReadNote[]; previous: ReadNote | null };

/**
 * Reads a chord written as a list of terms into notes, in cents against the reference pitch, each
 * carrying the written form of the term that produced it.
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
 * The base note is the written form a note landing on the pitch bare steps are counted from carries,
 * and the form every relative note is anchored to. Left unsaid, it is that pitch written as hertz.
 *
 * Text carrying no term at all is a rest, so spaces or commas alone are as empty as nothing typed.
 */
export function parseChordInput(
    text: string,
    referenceHz: number | null,
    baseNote?: string,
): ChordInputParse {
    const anchor = baseNote ?? (referenceHz === null ? null : noteRepresentation(referenceHz));
    const read = readTerms(text, referenceHz, startingContext(anchor), null);
    if (typeof read === 'string') return { notes: null, error: read, rest: false };

    if (read.notes.length === 0) return { notes: null, error: null, rest: true };

    const notes: ParsedNote[] = [];
    const landedOn = new Set<number>();
    for (const { cents, note } of read.notes) {
        if (landedOn.has(cents)) continue;
        landedOn.add(cents);
        notes.push({ cents, written: finished(note) });
    }

    return { notes, error: null, rest: false };
}

/** Reads every term of one list, each measured in the given context. */
function readTerms(
    text: string,
    referenceHz: number | null,
    context: Context,
    previous: ReadNote | null,
): Reading | string {
    const terms = splitTerms(text);
    if (typeof terms === 'string') return terms;

    const notes: ReadNote[] = [];
    let from = previous;

    for (const term of terms) {
        const read = readTerm(term, referenceHz, context, from);
        if (typeof read === 'string') return read;
        notes.push(...read.notes);
        from = read.previous ?? from;
    }

    return { notes, previous: from };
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

/** The notes one term stands for, in written order, or the message naming what it is not. */
function readTerm(
    typed: string,
    referenceHz: number | null,
    context: Context,
    previous: ReadNote | null,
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
        const written = finished(pitch.note);
        return readTerm(
            anchored.terms,
            referenceHz,
            countingFrom(
                context,
                written,
                pitch.cents,
                namesTheReference(pitch.cents, referenceHz),
            ),
            null,
        );
    }

    const group = oneBracketRun(term);
    if (group !== null) return readGroup(group, term, referenceHz, context);

    const pitch = readPitch(term, referenceHz, context, previous);
    if (typeof pitch === 'string') return pitch;
    const note = { cents: pitch.cents, note: context.lift(pitch.note) };
    return { notes: [note], previous: note };
}

/**
 * One pitch written as a whole term, where it lands and how it is written, or the message naming
 * why it is no single pitch.
 *
 * Terms of that pitch landing together count as one note, as they do anywhere else, so the pitch is
 * named only when what is left is more than one note.
 */
function readAnchor(
    term: string,
    referenceHz: number | null,
    context: Context,
    previous: ReadNote | null,
): ReadNote | string {
    const read = readTerm(term, referenceHz, context, previous);
    if (typeof read === 'string') return read;
    if (new Set(read.notes.map((note) => note.cents)).size !== 1) {
        return `"${term}" names more than one note`;
    }
    return read.notes[0];
}

/**
 * Reads a whole chord of whole numbers, one note per number, each note then moved by the offsets
 * that number carries.
 *
 * Each note is named as its fraction of the first whole number, anchored where the chord stands, and
 * the first whole number is named by that pitch itself. The pitch the chord sits on is where its
 * first whole number stands before any offset on it, so an offset moves its own note alone and the
 * chord as a whole stays where its pitch puts it. The note the term after the chord is measured from
 * is its last note as that note sounds, offsets included.
 */
function readRatioChord(
    notes: string,
    anchorText: string | undefined,
    term: string,
    referenceHz: number | null,
    context: Context,
    previous: ReadNote | null,
): Reading | string {
    const written = notes.split(':');
    const integers = written.map((note) => Number.parseInt(note, 10));
    if (integers.some((integer) => integer < 1)) {
        return `"${term}" needs whole numbers above zero`;
    }

    // The pitch is written as it stands here rather than lifted out, so a chord counted from a step
    // of its own group names its notes against that step.
    const stands =
        anchorText === undefined
            ? { cents: context.baseCents, note: standingOnTheBase(context) }
            : readPitch(anchorText, referenceHz, context, previous);
    if (typeof stands === 'string') return stands;

    const anchor = stands.note.written;
    const anchorStandsAlone = stands.note.standsAlone;
    const anchorIsTheReference = namesTheReference(stands.cents, referenceHz);

    const lowest = integers[0];
    const read: ReadNote[] = [];

    for (const [index, note] of written.entries()) {
        let at = stands.cents + ratioToCents(integers[index] / lowest);
        let drafted =
            index === 0
                ? asTheChordsOwnPitch(anchor, anchorStandsAlone)
                : countedFrom(
                      asAFraction(integers[index], lowest),
                      anchor,
                      anchorStandsAlone,
                      anchorIsTheReference,
                  );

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
            drafted = movedBy(drafted, moved - at);
            at = moved;
        }

        read.push({ cents: at, note: context.lift(drafted) });
    }

    return { notes: read, previous: read[read.length - 1] };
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
    const read = readTerms(
        inside,
        referenceHz,
        insideGroup(context, divisions, divisionsText),
        null,
    );
    if (typeof read === 'string') return read;
    if (read.notes.length === 0) return `"${term}" holds no notes`;
    return read;
}

/**
 * Where one pitch term lands and how it is written, or the message naming what it is not.
 *
 * The written form stands as the term does here, so it still counts from the scale and the pitch
 * around it; restoring those is the caller's to do.
 *
 * A bracketed expression stands wherever one pitch stands, and is read as the term it is — on the
 * scale around it, counting from the pitch around it, and free to name a pitch of its own to any
 * depth. It is turned down when what it names is more than one note.
 */
function readPitch(
    term: string,
    referenceHz: number | null,
    context: Context,
    previous: ReadNote | null,
): ReadNote | string {
    if (oneBracketRun(term) !== null) return readAnchor(term, referenceHz, context, previous);

    const from = previous ?? { cents: context.baseCents, note: standingOnTheBase(context) };

    const signed = FROM_PREVIOUS.exec(term);
    if (signed) {
        const moved = shiftedFrom(
            from.cents,
            Number(signed[1]),
            Boolean(signed[2]),
            term,
            context,
            referenceHz,
        );
        if (typeof moved === 'string') return moved;
        return { cents: moved, note: movedBy(asAlready(from.note), moved - from.cents) };
    }

    const steps = Number(term);
    if (Number.isFinite(steps)) {
        // A step of zero lands on the pitch the terms around it are counted from, and there is no
        // shorter way to say that than the pitch's own written form.
        const note = steps === 0 && context.plain ? standingOnTheBase(context) : asTyped(term);
        return { cents: context.baseCents + steps * stepCents(context), note };
    }

    const ratio = RATIO.exec(term);
    if (ratio) {
        const top = Number(ratio[1]);
        const bottom = Number(ratio[2]);
        if (top === 0 || bottom === 0) return `"${term}" is not an interval`;
        return { cents: context.baseCents + ratioToCents(top / bottom), note: asTyped(term) };
    }

    const hertz = HERTZ.exec(term);
    if (hertz) {
        const hz = Number(hertz[1]);
        if (hz <= 0) return `"${term}" is not a frequency`;
        if (referenceHz === null) return `"${term}" ${NEEDS_REFERENCE}`;
        return { cents: ratioToCents(hz / referenceHz), note: asAPitchOfItsOwn(term) };
    }

    const named = noteNameToHz(term);
    if (named !== null) {
        if (referenceHz === null) return `"${term}" ${NEEDS_REFERENCE}`;
        return { cents: ratioToCents(named / referenceHz), note: asAPitchOfItsOwn(term) };
    }

    const semitones = noteNameSemitones(term);
    if (semitones !== null) {
        if (referenceHz === null) return `"${term}" ${NEEDS_REFERENCE}`;
        const cents = centsOfNoteAbove(
            semitones,
            previous?.cents ?? context.baseCents,
            referenceHz,
            previous === null,
        );
        return {
            cents,
            note: asAPitchOfItsOwn(
                withTheOctaveItLandedIn(term, semitones, centsToHz(cents, referenceHz)),
            ),
        };
    }

    // A pitch with an offset hung on the end, read as that pitch and then the offset.
    const tweaked = TWEAKED.exec(term);
    if (tweaked) {
        const base = readPitch(tweaked[1], referenceHz, context, previous);
        if (typeof base === 'string') return base;
        const moved = shiftedFrom(
            base.cents,
            Number(tweaked[2]),
            Boolean(tweaked[3]),
            term,
            context,
            referenceHz,
        );
        if (typeof moved === 'string') return moved;
        return { cents: moved, note: movedBy(base.note, moved - base.cents) };
    }

    return `"${term}" ${NOT_A_TERM}`;
}

/** A note standing exactly on the pitch the terms around it are counted from. */
const standingOnTheBase = (context: Context): NoteDraft =>
    asAPitchOfItsOwn(context.base.representation, context.base.display);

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
