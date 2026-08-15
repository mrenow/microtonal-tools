import { CENTS_PER_OCTAVE, centsToHz } from './cents';
import type {
    AnchoredNode,
    ChordNode,
    GroupNode,
    Offset,
    RatioChordNode,
    TermNode,
    TweakedNode,
    WholeNumberNode,
} from './chordGrammar';
import { parseChordInput, readChord, soundNotes } from './parseChordInput';
import { withoutExtraColons } from './readChordExpression';
import { stepsToCents } from './scaleFit';
import { noteRepresentation, pitchInHertz, pitchStandingOn } from './noteRepresentation';
import { writeChordExpression } from './writeChordExpression';
import { hertzAsWritten, writeHertz, writeOffsetCents } from './writeChordText';

/**
 * How a chord is written out in full, and what a chord written that way is made of.
 *
 * A chord written out in full names its pitches on its own, so nothing typed into a field can move
 * it and the chord field takes it back as the chord it stands for. It is kept exactly as it was
 * written and never converted, since that is how the reader conceives the chord and is what its
 * notes and its pitch are named from. Representations are written into saved projects, so the way
 * one reads is fixed.
 *
 * Whether a written form names its pitches on its own is settled by what it means: it is read
 * against two pitches far apart and must give the same frequencies both times. So a chain of
 * anchors ending in something absolute qualifies however deep it runs, and no pattern over the text
 * decides it.
 *
 * A written form is kept as written, so one holding a note name is read against the concert pitch
 * the project now stands at and moves with it, while one written in hertz stays where it is.
 *
 * A chord of no notes is a chord here like any other. It is written out as the empty chord text,
 * needing no pitch to be anchored to since it names none, the frequencies it names are none rather
 * than nothing, and it keys as the chord of no pitches.
 */

/** What a chord representation is made of. */
export type ChordRepresentationMeaning =
    /**
     * A chord of whole numbers, one per note, each note moved by its own offset in cents, standing
     * on the pitch its first whole number carries before any offset on that number. One offset per
     * note, zero for a note standing where its whole number puts it.
     */
    | { kind: 'ratio'; integers: number[]; offsetCents: number[]; baseHz: number }
    /** A chord on a scale that divides the octave evenly, standing on the pitch its steps count from. */
    | { kind: 'scale'; divisions: number; degrees: number[]; baseHz: number }
    /**
     * Any other chord naming its pitches on its own, held as it was written.
     *
     * The terms are the whole chord as it is written, except where the whole chord is one term
     * counted from a pitch, whose terms are what stands before that pitch with any brackets around
     * them taken off; the divisions are the number leading those brackets, and null where none lead
     * them.
     *
     * The chord of no notes is one of these: the empty chord text for its terms, and no frequencies.
     */
    | { kind: 'general'; terms: string; divisions: number | null; frequencies: number[] }
    /** Text naming no chord this app writes. */
    | { kind: 'other' };

/** A pitch given as a frequency, which reads as that frequency whatever else is around it. */
const HERTZ = /^(\d+(?:\.\d+)?)hz$/i;

/** A step of a scale, as a chord on a scale writes its degrees. */
const WHOLE_STEP = /^-?\d+$/;

/** No note of a chord of whole numbers moved from where its own whole number puts it. */
export const NO_OFFSETS: readonly number[] = [];

/**
 * Two pitches far apart to read a written form against.
 *
 * A written form naming its pitches on its own gives the same frequencies against both; one counting
 * from the base note gives different frequencies, there being no pitch the two readings share.
 */
const TRIAL_PITCHES = [100, 1000];

/** How far two readings of one written form may sit apart and still be the same pitch. */
const A_HAIR = 1e-9;

/**
 * A chord written the one way it is kept and shown, whatever way it was typed.
 *
 * A chord that reads is read and written back out, so it comes back parted by single spaces and
 * carrying only the colons that part two whole numbers: the commas and the edge colons a reader
 * types are theirs to type, and are not carried into what is recorded or read back to them. Text
 * still on its way to a chord is tidied of those same marks and otherwise left as it was written,
 * so what the field holds while a reader works is theirs.
 */
export const canonicalChordText = (typed: string): string => {
    const chord = readChord(typed);
    return typeof chord === 'string' ? tidiedText(typed) : writeChordExpression(chord);
};

/** Text on its way to a chord, with the spacing and the edge colons tidied and nothing else moved. */
const tidiedText = (typed: string): string =>
    withoutExtraColons(
        typed.replace(/[,\s]+/g, ' ').replace(/\(\s+/g, '(').replace(/\s+\)/g, ')').trim(),
    );

/**
 * One list of a chord's notes turned so that the note it stands on leads, the rest keeping their own
 * ascending order behind it.
 *
 * The list is handed straight back where the chord stands on no note of yours, a chord placed by its
 * fit being written lowest note first.
 */
export const turnedToStandOn = <T>(perNote: readonly T[], anchorNote: number | null): T[] =>
    anchorNote === null
        ? [...perNote]
        : [perNote[anchorNote], ...perNote.filter((_, note) => note !== anchorNote)];

/**
 * A chord of whole numbers written out in full, on the pitch its first whole number stands on.
 *
 * The pitch is where that number stands before any offset on it, so an offset moves its own note
 * alone and the chord as a whole stays where the pitch puts it. Naming which note the chord stands
 * on turns that note's whole number to the front, `3:4:5:10` held on its top note being written
 * `10:3:4:5`, and every other number then reads as its fraction of that one.
 *
 * One whole number is written as the pitch it stands on, carrying whatever moves that number
 * carried: a chord of whole numbers needs a colon, and the pitch already says everything the lone
 * number said.
 */
export function ratioChordRepresentation(
    integers: number[],
    offsetCents: readonly number[],
    standsOn: string,
    anchorNote: number | null = null,
): string {
    const numbers = turnedToStandOn(
        integers.map((integer, note) => wholeNumberWritten(integer, offsetCents[note] ?? 0)),
        anchorNote,
    );
    const pitch = pitchStandingOn(standsOn);
    return writeChordExpression(
        numbers.length === 1
            ? numbers[0].offsets.reduce(pitchMovedBy, pitch)
            : { kind: 'ratioChord', numbers, pitch },
    );
}

/** A pitch with one more move hung on its end, the pitch held whole where it counts from another. */
export const pitchMovedBy = (pitch: TermNode, offset: Offset): TweakedNode => ({
    kind: 'tweaked',
    pitch:
        pitch.kind === 'anchored' || pitch.kind === 'ratioChord'
            ? { kind: 'group', divisions: null, chord: { kind: 'chord', terms: [pitch] } }
            : pitch,
    offset,
});

/** One whole number of a chord of whole numbers, with however far its own note stands from it. */
function wholeNumberWritten(integer: number, offsetCents: number): WholeNumberNode {
    const offset = writeOffsetCents(offsetCents);
    return {
        digits: String(integer),
        integer,
        offsets: offset === '' ? [] : [{ text: offset, value: Number(offset), inHertz: false }],
    };
}

/**
 * A chord on a scale written out in full, the steps leading and the pitch they are counted from
 * following.
 *
 * The pitch is taken as it was written, so a chord counted from the tab's base note is anchored to
 * that base note rather than to the frequency it reads as.
 */
export const scaleChordRepresentation = (
    divisions: number,
    degrees: number[],
    baseNote: string,
): string =>
    writeChordExpression({
        kind: 'anchored',
        terms: {
            kind: 'chord',
            terms: [
                {
                    kind: 'group',
                    divisions: String(divisions),
                    chord: {
                        kind: 'chord',
                        terms: degrees.map((degree) => ({
                            kind: 'step',
                            text: String(degree),
                            steps: degree,
                        })),
                    },
                },
            ],
        },
        pitch: pitchStandingOn(baseNote),
    });

/**
 * The chord field's own text written out in full, anchored to the base note as the reader wrote it,
 * or null while it has no written form.
 *
 * A chord already naming its pitches on its own is its own written form and is left alone. Every
 * other chord takes the base note as its anchor, the brackets being the printer's to decide.
 * Nothing is converted, so the terms and the anchor read back as they were typed. A field carrying
 * no term at all is the chord of no notes, written out as the empty chord text. Null for a field
 * holding text that will not read, and for a base note that does not name a pitch on its own, there
 * being no pitch to anchor the chord to.
 */
export function chordRepresentationOf(
    chordText: string,
    baseNoteText: string,
    concertPitchHz: number,
): string | null {
    const chord = readChord(chordText);
    if (typeof chord === 'string') return null;
    if (chord.terms.length === 0) return '';

    const terms = writeChordExpression(chord);
    if (fixedFrequenciesOf(terms, concertPitchHz)) return terms;

    const anchor = baseNoteAnchor(baseNoteText, concertPitchHz);
    if (anchor === null) return null;

    const baseHz = fixedPitchOf(anchor, concertPitchHz);
    if (baseHz === null || !parseChordInput(terms, baseHz, concertPitchHz).notes) return null;

    const pitch = onlyTerm(readChord(anchor));
    if (pitch === null) return null;

    return writeChordExpression({ kind: 'anchored', terms: chord, pitch });
}

/** What the chord field and the base note field are given when a chord is put back into them. */
export type ChordInTheFields = {
    chordText: string;
    /** What the base note field is given, or null for a chord that leaves that field alone. */
    baseNoteText: string | null;
};

/**
 * What the two fields take when a chord written out in full is put back into them.
 *
 * The pitch the chord stands on comes off the chord text where it says what the base note already
 * says, so a chord standing on a C4 tab's own base note reads plainly as `4:5:6`. Where the reader
 * has asked for it, that pitch goes into the base note field instead and the chord text is left
 * bare, which sounds the same pitches since a bare chord is read against the base note. Otherwise
 * the chord goes in exactly as it is written and the base note field is left alone.
 */
export function chordInTheFields(
    representation: string,
    baseNoteText: string,
    anchorInBaseNoteField: boolean,
    concertPitchHz: number,
): ChordInTheFields {
    const parted = termsAndTheirPitch(representation);
    if (parted === null) return { chordText: representation, baseNoteText: null };

    const standsOn = fixedPitchOf(parted.pitch, concertPitchHz);
    if (standsOn !== null && standsOn === fixedPitchOf(baseNoteText.trim(), concertPitchHz)) {
        return { chordText: parted.terms, baseNoteText: null };
    }

    return anchorInBaseNoteField
        ? { chordText: parted.terms, baseNoteText: parted.pitch }
        : { chordText: representation, baseNoteText: null };
}

/**
 * A chord written out in full parted into its terms and the pitch they stand on, or null for one
 * standing on no pitch of its own.
 */
function termsAndTheirPitch(representation: string): { terms: string; pitch: string } | null {
    const only = onlyTerm(readChord(representation));
    if (only === null) return null;

    if (only.kind === 'anchored') {
        return {
            terms: writeChordExpression(withoutTheBracketsHoldingThemTogether(only.terms)),
            pitch: writeChordExpression(withoutIdleBrackets(only.pitch)),
        };
    }
    if (only.kind === 'ratioChord' && only.pitch !== null) {
        return {
            terms: writeChordExpression({ ...only, pitch: null }),
            pitch: writeChordExpression(withoutIdleBrackets(only.pitch)),
        };
    }
    return null;
}

/**
 * The terms an anchor held, standing as a chord of their own.
 *
 * Brackets naming no scale of their own were there to keep the terms whole before the `@`, so with
 * the anchor gone they say nothing.
 */
function withoutTheBracketsHoldingThemTogether(terms: ChordNode): ChordNode {
    const only = onlyTerm(terms);
    return only !== null && only.kind === 'group' && only.divisions === null ? only.chord : terms;
}

/** A term with brackets that hold it alone and name no scale taken off. */
const withoutIdleBrackets = (term: TermNode): TermNode =>
    term.kind === 'group' && term.divisions === null && term.chord.terms.length === 1
        ? withoutIdleBrackets(term.chord.terms[0])
        : term;

/**
 * The base note as a chord is anchored to it and as a note landing on it is named, or null for a
 * base note naming no pitch of its own.
 *
 * The base note goes in exactly as it was written, a base note being a fixed note expression and so
 * already naming its pitch on its own.
 */
export function baseNoteAnchor(baseNoteText: string, concertPitchHz: number): string | null {
    const baseNote = baseNoteText.trim();
    return fixedPitchOf(baseNote, concertPitchHz) === null ? null : baseNote;
}

/** What a chord representation is made of, or other for text naming no chord this app writes. */
export function readChordRepresentation(
    representation: string,
    concertPitchHz: number,
): ChordRepresentationMeaning {
    const written = canonicalChordText(representation);
    const chord = readChord(written);
    if (typeof chord === 'string') return { kind: 'other' };

    const only = onlyTerm(chord);
    const anchored = only !== null && only.kind === 'anchored' ? only : null;
    const group = anchored === null ? null : theGroupItAnchors(anchored);

    if (anchored !== null && group !== null && group.divisions !== null) {
        const divisions = Number(group.divisions);
        const degrees = wholeSteps(group.chord);
        const baseHz = fixedPitchOf(writeChordExpression(anchored.pitch), concertPitchHz);
        // A scale of 1200 is what plain cent values already count on, so such a chord stands on no
        // scale worth naming and is read as any other chord is.
        if (degrees !== null && divisions !== CENTS_PER_OCTAVE && baseHz !== null) {
            return { kind: 'scale', divisions, degrees, baseHz };
        }
    }

    if (only !== null && only.kind === 'ratioChord' && only.pitch !== null) {
        const baseHz = fixedPitchOf(writeChordExpression(only.pitch), concertPitchHz);
        // An offset in hertz is not what a chord written out in full carries, its offsets having
        // been folded into cents, so such a chord is read as any other chord is.
        if (baseHz !== null && everyOffsetIsInCents(only)) {
            return {
                kind: 'ratio',
                integers: only.numbers.map((number) => number.integer),
                offsetCents: only.numbers.map(offsetCentsOf),
                baseHz,
            };
        }
    }

    const frequencies = fixedFrequenciesOf(written, concertPitchHz);
    if (frequencies) {
        return {
            kind: 'general',
            terms:
                group !== null
                    ? writeChordExpression(group.chord)
                    : anchored !== null
                      ? writeChordExpression(anchored.terms)
                      : written,
            divisions: group?.divisions == null ? null : Number(group.divisions),
            frequencies,
        };
    }

    return { kind: 'other' };
}

/** The one term a chord holds, or null for a chord of any other number of terms. */
const onlyTerm = (chord: ChordNode | string): TermNode | null =>
    typeof chord === 'string' || chord.terms.length !== 1 ? null : chord.terms[0];

/** The bracketed run of terms a chord is anchored to a pitch by, or null where it anchors anything else. */
function theGroupItAnchors(anchored: AnchoredNode): GroupNode | null {
    const inner = onlyTerm(anchored.terms);
    return inner !== null && inner.kind === 'group' ? inner : null;
}

/** The degrees of a chord on a scale, or null where any term of it is not a plain whole step. */
function wholeSteps(chord: ChordNode): number[] | null {
    const degrees: number[] = [];
    for (const term of chord.terms) {
        if (term.kind !== 'step' || !WHOLE_STEP.test(term.text)) return null;
        degrees.push(term.steps);
    }
    return degrees.length > 0 ? degrees : null;
}

/** Whether every note of a chord of whole numbers is moved in cents rather than in hertz. */
const everyOffsetIsInCents = (chord: RatioChordNode): boolean =>
    chord.numbers.every((number) => number.offsets.every((offset) => !offset.inHertz));

/** How far one note of a chord of whole numbers stands from where its own whole number puts it. */
const offsetCentsOf = (number: RatioChordNode['numbers'][number]): number =>
    number.offsets.reduce((total, offset) => total + offset.value, 0);

/**
 * Where a chord representation's own notes sound, or null for one that stands for no notes of its
 * own.
 *
 * The pitch comes from the representation itself, so no field of the tab is read and none of them
 * can move it.
 */
export function frequenciesOfRepresentation(
    representation: string,
    concertPitchHz: number,
): number[] | null {
    const chord = readChordRepresentation(representation, concertPitchHz);

    if (chord.kind === 'ratio') {
        return chord.integers.map((integer, index) =>
            centsToHz(chord.offsetCents[index], (chord.baseHz * integer) / chord.integers[0]),
        );
    }
    if (chord.kind === 'scale') {
        return chord.degrees.map((degree) =>
            centsToHz(stepsToCents(degree, chord.divisions), chord.baseHz),
        );
    }
    if (chord.kind === 'general') return chord.frequencies;
    return null;
}

/**
 * Frequencies a written form names on its own, or null for text naming its pitches only against a
 * base note.
 *
 * Read against two pitches far apart: the same frequencies both times means the text names those
 * frequencies wherever it is read, and different frequencies mean it counts from the base note.
 * Text carrying no term at all names no frequencies, which stands on its own wherever it is read.
 *
 * This stays a question about what the text means and never becomes a walk over the shape it was
 * written in. The sentence that an expression stands on its own exactly when its chain of anchors
 * ends in something absolute is a consequence of the rule rather than the rule itself, and settling
 * it by shape is how a pinned chord starts drifting when the base note moves.
 */
export function fixedFrequenciesOf(text: string, concertPitchHz: number): number[] | null {
    const chord = readChord(text);
    if (typeof chord === 'string') return null;
    if (chord.terms.length === 0) return [];

    const here = soundedAt(chord, TRIAL_PITCHES[0], concertPitchHz);
    const there = soundedAt(chord, TRIAL_PITCHES[1], concertPitchHz);
    if (here === null || there === null) return null;
    if (here.length !== there.length) return null;
    return here.every((hz, note) => Math.abs(hz - there[note]) <= hz * A_HAIR)
        ? here.map(hertzAsWritten)
        : null;
}

/** The pitch one written form names on its own, in hertz, or null for text naming no single pitch. */
export function fixedPitchOf(text: string, concertPitchHz: number): number | null {
    const hertz = HERTZ.exec(text.trim());
    if (hertz) {
        const hz = Number(hertz[1]);
        return hz > 0 ? hz : null;
    }

    const frequencies = fixedFrequenciesOf(text, concertPitchHz);
    return frequencies && frequencies.length === 1 ? frequencies[0] : null;
}

/** Where a chord's notes sound against one reference pitch. */
function soundedAt(
    chord: ChordNode,
    referenceHz: number,
    concertPitchHz: number,
): number[] | null {
    const notes = soundNotes(chord, referenceHz, concertPitchHz, noteRepresentation(referenceHz));
    return typeof notes === 'string' ? null : notes.map((note) => centsToHz(note.cents, referenceHz));
}

/**
 * The pitches a chord names, as one text, so two chords naming the same pitches come to the same
 * key however differently they are written.
 *
 * Each pitch is written as hertz the one way hertz is written, lowest first, and a pitch named twice
 * counts once.
 */
export const pitchKey = (frequencies: number[]): string =>
    [...new Set(frequencies.map(writeHertz))].sort((a, b) => Number(a) - Number(b)).join(' ');

/**
 * The pitches a chord representation names, or null for text naming no chord written out in full.
 *
 * The written form is read the one way any chord text is read, so two forms naming the same pitches
 * come to the same key whichever kind of chord each of them is. The pitch it is anchored to is taken
 * to the decimals a pitch is written to before the terms are counted from it, so `@C4` and
 * `@261.625565Hz` — the app's own two spellings of one pitch — count from exactly the same place.
 */
export function keyOfChordRepresentation(
    representation: string,
    concertPitchHz: number,
): string | null {
    const frequencies = fixedFrequenciesOf(
        withTheAnchorAsAPitch(canonicalChordText(representation), concertPitchHz),
        concertPitchHz,
    );
    return frequencies ? pitchKey(frequencies) : null;
}

/** A written form with the pitch it is anchored to written as that pitch, in hertz. */
function withTheAnchorAsAPitch(representation: string, concertPitchHz: number): string {
    const only = onlyTerm(readChord(representation));
    if (only === null) return representation;

    if (only.kind === 'anchored') {
        const pitch = fixedPitchOf(writeChordExpression(only.pitch), concertPitchHz);
        return pitch === null
            ? representation
            : writeChordExpression({ ...only, pitch: pitchInHertz(pitch) });
    }

    if (only.kind === 'ratioChord' && only.pitch !== null) {
        const pitch = fixedPitchOf(writeChordExpression(only.pitch), concertPitchHz);
        return pitch === null
            ? representation
            : writeChordExpression({ ...only, pitch: pitchInHertz(pitch) });
    }

    return representation;
}
