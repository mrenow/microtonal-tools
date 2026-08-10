import {
    CENTS_PER_OCTAVE,
    centsPerStep,
    centsToHz,
    isAUsableFrequency,
    ratioToCents,
    WIDEST_USABLE_CENTS,
} from './cents';
import type { ChordNode, PitchNode, RatioChordNode, TermNode } from './chordGrammar';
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
    type NoteShape,
    type NoteWritten,
} from './noteRepresentation';
import { hzToMidi, midiToHz } from './pitchNames';
import { readChord } from './readChordExpression';
import { writeChordExpression } from './writeChordExpression';
import { writeHertz } from './writeChordText';

export { readChord } from './readChordExpression';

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

/** What a chord field is read against, beyond the pitch its bare steps are counted from. */
export type FieldReading = {
    /** The base note as the reader wrote it, which is the form a note landing on it is named by. */
    baseNote?: string;
    /** Cents every note is moved by once its own pitch has been worked out. */
    bendCents?: number;
};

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
    base: NoteShape;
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
    const term = baseNoteTerm(baseNote ?? '');
    const base: NoteShape = { representation: term, display: term };
    return {
        divisions: CENTS_PER_OCTAVE,
        baseCents: 0,
        base,
        plain: true,
        lift: (note) => (baseNote === null ? note : countedFrom(note, base, true, true)),
    };
}

/**
 * The base note as the shape a note landing on it is written in.
 *
 * Whatever the base note field holds is carried as it stands where this reader cannot account for
 * it, since a name built around it still has to say what the reader typed.
 */
function baseNoteTerm(baseNote: string): TermNode {
    const read = readChord(baseNote);
    return typeof read === 'string' || read.terms.length !== 1
        ? { kind: 'literal', text: baseNote }
        : read.terms[0];
}

/** The reading inside a bracketed group, on the scale the divisions leading it name. */
const insideGroup = (outer: Context, divisions: number, divisionsText: string | null): Context => ({
    divisions,
    baseCents: outer.baseCents,
    base: outer.base,
    plain: divisionsText === null && outer.plain,
    lift: (note) => outer.lift(divisionsText === null ? note : onTheScale(note, divisionsText)),
});

/** The reading of whatever stands before an `@`, counting from the pitch named after it. */
const countingFrom = (
    outer: Context,
    pitch: NoteShape,
    pitchCents: number,
    pitchIsTheReference: boolean,
): Context => ({
    divisions: outer.divisions,
    baseCents: pitchCents,
    base: pitch,
    plain: true,
    lift: (note) => countedFrom(note, pitch, true, pitchIsTheReference),
});

const NEEDS_REFERENCE = 'needs a reference pitch that reads';

const NOT_A_TERM = 'is not a step, a note, a frequency, or a ratio';

const OUTSIDE_ANY_USABLE_FREQUENCY = 'lands outside any usable frequency';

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
 * Where every note of a chord lands, in cents against the reference pitch, each carrying the written
 * form of the term that produced it — or the message naming where a note will not land.
 *
 * Every question answered here needs a pitch to count from: a name or a frequency read against no
 * reference pitch, a note pushed below any pitch at all, and a pitch after an `@` that turns out to
 * name more than one note. What shape a chord is written in was settled before this.
 *
 * The base note is the written form a note landing on the pitch bare steps are counted from carries,
 * and the form every relative note is anchored to.
 *
 * Every note name is read against the concert pitch, which is the pitch the note name A4 stands at,
 * while a pitch written in hertz sounds where it says it does whatever that pitch is.
 *
 * The bend moves every note once its own pitch has been worked out, so it reaches a note that names
 * its own pitch exactly as it reaches one counted from the base note, and each note is called by
 * where the bend leaves it.
 *
 * A note landing outside the span of pitches this app can work in is turned down, named as it was
 * written, and it is judged where the bend leaves it. So every note handed back stands on a pitch
 * that can be worked out from.
 */
export function soundNotes(
    chord: ChordNode,
    referenceHz: number | null,
    concertPitchHz: number,
    baseNote: string | null,
    bendCents = 0,
): ParsedNote[] | string {
    const read = soundChord(chord, referenceHz, concertPitchHz, startingContext(baseNote), null);
    if (typeof read === 'string') return read;

    const notes: ParsedNote[] = [];
    const landedOn = new Set<number>();
    for (const { cents, note } of read.notes) {
        if (landedOn.has(cents)) continue;
        landedOn.add(cents);
        const at = cents + bendCents;
        const written = finished(movedBy(note, bendCents));
        if (!landsOnAUsablePitch(at, referenceHz)) {
            return `"${written.display}" ${OUTSIDE_ANY_USABLE_FREQUENCY}`;
        }
        notes.push({ cents: at, written });
    }

    return notes;
}

/**
 * Whether a note stands on a pitch this app can work in.
 *
 * Read against no reference pitch at all, a note has no frequency to test, so what is held instead
 * is how far it stands from the reference — the widest that span of pitches allows, either way.
 */
const landsOnAUsablePitch = (cents: number, referenceHz: number | null): boolean =>
    referenceHz === null
        ? Math.abs(cents) <= WIDEST_USABLE_CENTS
        : isAUsableFrequency(centsToHz(cents, referenceHz));

/**
 * What a chord field comes to, reading the text into the shape it was written in and then sounding
 * that shape.
 *
 * A bracketed expression stands wherever one pitch stands: the pitch a group is anchored to, the
 * pitch a whole chord of whole numbers sits on, and the pitch an offset is hung on. It is read there
 * as it would be read as a term of its own, so `3(5)@(12(4))` counts steps of three to the octave
 * from the fourth step of twelve, and it must name one note.
 *
 * Two kinds of term are read against the note before them, or against the pitch their term counts
 * from when they come first: an offset behind a plus is measured from it, and a note name carrying no
 * octave takes the first note of that name above it. Any pitch may carry an offset on its end, a
 * whole chord's own whole numbers among them, where an offset moves its own note alone. Notes at the
 * same pitch collapse to one, so the note count may be lower than the number of terms typed.
 *
 * The base note is left unsaid where the reference pitch is its own name, written as hertz.
 *
 * Every note name is read against the concert pitch, which is the pitch the note name A4 stands at.
 *
 * Text carrying no term at all is a rest, so spaces or commas alone are as empty as nothing typed.
 *
 * Every note is moved by the bend once its own pitch has been worked out.
 */
export function parseChordInput(
    text: string,
    referenceHz: number | null,
    concertPitchHz: number,
    { baseNote, bendCents = 0 }: FieldReading = {},
): ChordInputParse {
    const chord = readChord(text);
    if (typeof chord === 'string') return { notes: null, error: chord, rest: false };
    if (chord.terms.length === 0) return { notes: null, error: null, rest: true };

    const anchor = baseNote ?? (referenceHz === null ? null : noteRepresentation(referenceHz));
    const notes = soundNotes(chord, referenceHz, concertPitchHz, anchor, bendCents);
    if (typeof notes === 'string') return { notes: null, error: notes, rest: false };

    return { notes, error: null, rest: false };
}

/** Sounds every term of one list, each measured in the given context. */
function soundChord(
    chord: ChordNode,
    referenceHz: number | null,
    concertPitchHz: number,
    context: Context,
    previous: ReadNote | null,
): Reading | string {
    const notes: ReadNote[] = [];
    let from = previous;

    for (const term of chord.terms) {
        const read = soundTerm(term, referenceHz, concertPitchHz, context, from);
        if (typeof read === 'string') return read;
        notes.push(...read.notes);
        from = read.previous ?? from;
    }

    return { notes, previous: from };
}

/** The notes one term stands for, in written order. */
function soundTerm(
    term: TermNode,
    referenceHz: number | null,
    concertPitchHz: number,
    context: Context,
    previous: ReadNote | null,
): Reading | string {
    if (term.kind === 'ratioChord') {
        return soundRatioChord(term, referenceHz, concertPitchHz, context, previous);
    }

    if (term.kind === 'anchored') {
        const pitch = soundAsOnePitch(term.pitch, referenceHz, concertPitchHz, context, previous);
        if (typeof pitch === 'string') return pitch;
        const written = shapeOf(pitch.note);
        return soundChord(
            term.terms,
            referenceHz,
            concertPitchHz,
            countingFrom(context, written, pitch.cents, namesTheReference(pitch.cents, referenceHz)),
            null,
        );
    }

    if (term.kind === 'group') {
        // Terms inside start from the group's own pitch, not from the note before the group.
        const divisions = term.divisions === null ? context.divisions : Number(term.divisions);
        return soundChord(
            term.chord,
            referenceHz,
            concertPitchHz,
            insideGroup(context, divisions, term.divisions),
            null,
        );
    }

    const pitch = soundPitch(term, referenceHz, concertPitchHz, context, previous);
    if (typeof pitch === 'string') return pitch;
    const note = { cents: pitch.cents, note: context.lift(pitch.note) };
    return { notes: [note], previous: note };
}

/**
 * One term read as the single pitch it must name, or the message naming why it is no single pitch.
 *
 * Terms of that pitch landing together count as one note, as they do anywhere else, so the pitch is
 * turned down only when what is left is more than one note.
 */
function soundAsOnePitch(
    term: TermNode,
    referenceHz: number | null,
    concertPitchHz: number,
    context: Context,
    previous: ReadNote | null,
): ReadNote | string {
    const read = soundTerm(term, referenceHz, concertPitchHz, context, previous);
    if (typeof read === 'string') return read;
    if (new Set(read.notes.map((note) => note.cents)).size !== 1) {
        return `"${writeChordExpression(term)}" names more than one note`;
    }
    return read.notes[0];
}

/**
 * Sounds a whole chord of whole numbers, one note per number, each note then moved by the offsets
 * that number carries.
 *
 * Each note is named as its fraction of the first whole number, anchored where the chord stands, and
 * the first whole number is named by that pitch itself. The pitch the chord sits on is where its
 * first whole number stands before any offset on it, so an offset moves its own note alone and the
 * chord as a whole stays where its pitch puts it. The note the term after the chord is measured from
 * is its last note as that note sounds, offsets included.
 */
function soundRatioChord(
    chord: RatioChordNode,
    referenceHz: number | null,
    concertPitchHz: number,
    context: Context,
    previous: ReadNote | null,
): Reading | string {
    const term = writeChordExpression(chord);

    // The pitch is written as it stands here rather than lifted out, so a chord counted from a step
    // of its own group names its notes against that step.
    const stands =
        chord.pitch === null
            ? { cents: context.baseCents, note: standingOnTheBase(context) }
            : soundPitch(chord.pitch, referenceHz, concertPitchHz, context, previous);
    if (typeof stands === 'string') return stands;

    const anchor = shapeOf(stands.note);
    const anchorStandsAlone = stands.note.standsAlone;
    const anchorIsTheReference = namesTheReference(stands.cents, referenceHz);

    const lowest = chord.numbers[0].integer;
    const read: ReadNote[] = [];

    for (const [index, number] of chord.numbers.entries()) {
        let at = stands.cents + ratioToCents(number.integer / lowest);
        let drafted =
            index === 0
                ? asTheChordsOwnPitch(anchor, anchorStandsAlone)
                : countedFrom(
                      asAFraction(number.integer, lowest),
                      anchor,
                      anchorStandsAlone,
                      anchorIsTheReference,
                  );

        for (const offset of number.offsets) {
            const moved = shiftedFrom(
                at,
                offset.value,
                offset.inHertz,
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

/**
 * Where one pitch term lands and how it is written, or the message naming why it lands nowhere.
 *
 * The written form stands as the term does here, so it still counts from the scale and the pitch
 * around it; restoring those is the caller's to do.
 */
function soundPitch(
    pitch: PitchNode,
    referenceHz: number | null,
    concertPitchHz: number,
    context: Context,
    previous: ReadNote | null,
): ReadNote | string {
    if (pitch.kind === 'group') {
        return soundAsOnePitch(pitch, referenceHz, concertPitchHz, context, previous);
    }

    const from = previous ?? { cents: context.baseCents, note: standingOnTheBase(context) };

    if (pitch.kind === 'fromPrevious') {
        const moved = shiftedFrom(
            from.cents,
            pitch.value,
            pitch.inHertz,
            pitch.text,
            context,
            referenceHz,
        );
        if (typeof moved === 'string') return moved;
        return { cents: moved, note: movedBy(asAlready(from.note), moved - from.cents) };
    }

    if (pitch.kind === 'step') {
        // A step of zero lands on the pitch the terms around it are counted from, and there is no
        // shorter way to say that than the pitch's own written form.
        const note = pitch.steps === 0 && context.plain ? standingOnTheBase(context) : asTyped(pitch);
        return { cents: context.baseCents + pitch.steps * stepCents(context), note };
    }

    if (pitch.kind === 'ratio') {
        return {
            cents: context.baseCents + ratioToCents(pitch.top / pitch.bottom),
            note: asTyped(pitch),
        };
    }

    if (pitch.kind === 'hertz') {
        if (referenceHz === null) return `"${pitch.text}" ${NEEDS_REFERENCE}`;
        return { cents: ratioToCents(pitch.hz / referenceHz), note: asAPitchOfItsOwn(pitch) };
    }

    if (pitch.kind === 'noteName') {
        if (referenceHz === null) return `"${pitch.text}" ${NEEDS_REFERENCE}`;
        const hz = midiToHz(pitch.midi, concertPitchHz);
        return { cents: ratioToCents(hz / referenceHz), note: asAPitchOfItsOwn(pitch) };
    }

    if (pitch.kind === 'noteClass') {
        if (referenceHz === null) return `"${pitch.text}" ${NEEDS_REFERENCE}`;
        const midi = midiOfNoteAbove(
            pitch.semitones,
            previous?.cents ?? context.baseCents,
            referenceHz,
            concertPitchHz,
            previous === null,
        );
        return {
            cents: ratioToCents(midiToHz(midi, concertPitchHz) / referenceHz),
            note: asAPitchOfItsOwn({
                kind: 'noteName',
                text: withTheOctaveItLandedIn(pitch.text, pitch.semitones, midi),
                midi,
            }),
        };
    }

    if (pitch.kind === 'tweaked') {
        const base = soundPitch(pitch.pitch, referenceHz, concertPitchHz, context, previous);
        if (typeof base === 'string') return base;
        const moved = shiftedFrom(
            base.cents,
            pitch.offset.value,
            pitch.offset.inHertz,
            writeChordExpression(pitch),
            context,
            referenceHz,
        );
        if (typeof moved === 'string') return moved;
        return { cents: moved, note: movedBy(base.note, moved - base.cents) };
    }

    return `"${pitch.text}" ${NOT_A_TERM}`;
}

/** A note standing exactly on the pitch the terms around it are counted from. */
const standingOnTheBase = (context: Context): NoteDraft =>
    asAPitchOfItsOwn(context.base.representation, context.base.display);

/** The two written shapes a note has reached, for a pitch other terms are about to count from. */
const shapeOf = (note: NoteDraft): NoteShape => note.written;

/**
 * A pitch moved by an offset given in steps of the context, or in hertz of the pitch it moves from.
 *
 * An offset in hertz is measured from a frequency there has to be one of, so a pitch that has run
 * past what a number can hold is named back rather than carried on with; it stays past it however
 * far the offset moves.
 */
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
    const from = centsToHz(cents, referenceHz);
    if (!Number.isFinite(from)) return `"${term}" ${OUTSIDE_ANY_USABLE_FREQUENCY}`;
    const hz = from + offset;
    if (hz <= 0) return `"${term}" lands below any pitch`;
    return ratioToCents(hz / referenceHz);
}

/**
 * Where the first note of a given name above a pitch stands in the semitone numbering.
 *
 * A name that comes first may sit on the pitch it is counted from; after that the note has to rise,
 * so a name repeated climbs an octave each time rather than standing still.
 */
function midiOfNoteAbove(
    semitones: number,
    fromCents: number,
    referenceHz: number,
    concertPitchHz: number,
    mayStay: boolean,
): number {
    const from = hzToMidi(centsToHz(fromCents, referenceHz), concertPitchHz);
    const lowest = mayStay ? from - A_HAIR : from + A_HAIR;
    const octave = Math.ceil((lowest - semitones - 12) / 12);
    return 12 * (octave + 1) + semitones;
}
