/**
 * Reading chord text into the shape it was written in.
 *
 * Everything settled here is settled about the text alone — which shape each term takes, and what
 * each of them is a term of. Where a note lands needs a pitch to count from and is settled by
 * sounding the tree instead, so the messages raised here are the ones naming a shape that is no
 * chord.
 *
 * The order the shapes are tried in is the one statement of the rule that a term carrying a colon is
 * a chord of whole numbers before it is anything else, which is what keeps `4:5:6@C4` a chord of
 * whole numbers rather than three terms counted from C4. Nothing else in the app states that rule;
 * whatever writes a chord out asks this reader.
 */

import type {
    ChordNode,
    GroupNode,
    Offset,
    PitchNode,
    RatioChordNode,
    TermNode,
    WholeNumberNode,
} from './chordGrammar';
import { noteNameMidi, noteNameSemitones, withCapitalLetter } from './pitchNames';

/** A group of terms carrying a scale of its own, the divisions leading the brackets: `19(0, 4, 9)`. */
const GROUP = /^(\d+(?:\.\d+)?)?\((.*)\)$/s;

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
 * A term carrying a whole chord of whole numbers, with an optional term to sit on.
 *
 * Each whole number may carry offsets on its end, as `4:5+13.686:6` does.
 *
 * A colon is what makes a chord of whole numbers: a whole number carrying none is a step of the
 * scale in force, wherever it stands and whatever follows it.
 */
const RATIO_CHORD = new RegExp(
    String.raw`^(${WHOLE_NUMBER_WITH_OFFSETS}(?::${WHOLE_NUMBER_WITH_OFFSETS})*)(?:@(.+))?$`,
    'i',
);

/** Every offset on one whole number of a ratio chord, taken one at a time. */
const EACH_OFFSET = new RegExp(OFFSET_ON_A_WHOLE_NUMBER, 'gi');

/** An offset given in hertz of the pitch it moves from, rather than in steps. */
const IN_HERTZ = /hz$/i;

/** The whole number one note of a ratio chord is written as, before any offset on its end. */
const LEADING_DIGITS = /^\d+/;

/** A term holding colons and nothing else, which stands for no chord and no pitch. */
const COLONS_ALONE = /^:+$/;

const NOT_A_TERM = 'is not a step, a note, a frequency, or a ratio';

/**
 * The shape a chord was written in, or the message naming why the text is no chord.
 *
 * A term is a plain number of steps, a note name, a frequency in hertz, an interval as a ratio, a
 * whole chord of whole numbers separated by colons, or a bracketed group of any of those. Any term
 * may name the pitch it counts from after an `@`, the terms leading and the pitch following. A
 * bracketed expression stands wherever one pitch stands, to any depth.
 *
 * Text carrying no term at all comes back as a chord of no terms, which is a rest.
 */
export function readChord(text: string): ChordNode | string {
    const terms = splitTerms(text);
    if (typeof terms === 'string') return terms;

    const read: TermNode[] = [];
    for (const term of terms) {
        const node = readTerm(term);
        if (typeof node === 'string') return node;
        read.push(node);
    }

    return { kind: 'chord', terms: read };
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

/**
 * Where a term names the pitch it counts from, so the terms before the `@` and the pitch after it
 * can be read apart. Null for a term naming no pitch of its own.
 *
 * The first `@` outside brackets is the one that counts, so a pitch carrying an `@` of its own is
 * left whole for the reading of that pitch.
 */
function splitAtTheAnchor(term: string): { terms: string; anchor: string } | null {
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

/** The shape one term takes, or the message naming what it is not. */
function readTerm(typed: string): TermNode | string {
    if (COLONS_ALONE.test(typed)) return `"${typed}" ${NOT_A_TERM}`;
    const term = withoutExtraColons(typed);

    const turnedAround = PITCH_BEFORE_THE_TERMS.exec(term);
    if (turnedAround) {
        const [, divisions, pitch, inside] = turnedAround;
        return `"${term}" is now written "${divisions ?? ''}(${inside})@${pitch}"`;
    }

    const chord = RATIO_CHORD.exec(term);
    if (chord && chord[1].includes(':')) {
        return readRatioChord(chord[1], chord[2], term);
    }

    // Everything before the `@` is read as it would be read on its own, counting from the pitch
    // after it, whatever kind of term either side turns out to be. The pitch is read first, so a
    // pitch that is no term is named back before anything leading it is looked at.
    const anchored = splitAtTheAnchor(term);
    if (anchored) {
        const pitch = readTerm(anchored.anchor);
        if (typeof pitch === 'string') return pitch;
        const terms = readTerm(anchored.terms);
        if (typeof terms === 'string') return terms;
        return { kind: 'anchored', terms: { kind: 'chord', terms: [terms] }, pitch };
    }

    const group = oneBracketRun(term);
    if (group !== null) return readGroup(group, term);

    return readPitch(term);
}

/** Reads a chord of whole numbers, each number carrying the offsets written on its end. */
function readRatioChord(
    notes: string,
    anchorText: string | undefined,
    term: string,
): RatioChordNode | string {
    const numbers: WholeNumberNode[] = [];
    for (const written of notes.split(':')) {
        const integer = Number.parseInt(written, 10);
        if (integer < 1) return `"${term}" needs whole numbers above zero`;
        numbers.push({
            digits: LEADING_DIGITS.exec(written)?.[0] ?? written,
            integer,
            offsets: (written.match(EACH_OFFSET) ?? []).map(offsetOf),
        });
    }

    if (anchorText === undefined) return { kind: 'ratioChord', numbers, pitch: null };

    // What follows the `@` is read as the term it is, as it is after every other `@`. Whether it
    // comes to one note is settled where the tree is sounded.
    const pitch = readTerm(anchorText);
    return typeof pitch === 'string' ? pitch : { kind: 'ratioChord', numbers, pitch };
}

/** One offset as it is written, and how far it moves. */
const offsetOf = (text: string): Offset => ({
    text,
    value: Number.parseFloat(text),
    inHertz: IN_HERTZ.test(text),
});

/** Reads a bracketed group, whose terms are measured on a scale of its own. */
function readGroup(
    group: { divisions: string | undefined; inside: string },
    term: string,
): GroupNode | string {
    const { divisions, inside } = group;
    if (divisions !== undefined && !(Number(divisions) > 0)) {
        return `"${term}" divides the octave into nothing`;
    }

    const chord = readChord(inside);
    if (typeof chord === 'string') return chord;
    if (chord.terms.length === 0) return `"${term}" holds no notes`;
    return { kind: 'group', divisions: divisions ?? null, chord };
}

/**
 * The shape one pitch term takes, or the message naming what it is not.
 *
 * A bracketed expression stands wherever one pitch stands, and is read as the term it is — free to
 * name a pitch of its own to any depth. Whether it comes to one note is settled where the tree is
 * sounded, that being a question about pitches rather than about shape.
 */
function readPitch(term: string): PitchNode | string {
    const bracketed = oneBracketRun(term);
    if (bracketed !== null) return readGroup(bracketed, term);

    const signed = FROM_PREVIOUS.exec(term);
    if (signed) {
        return {
            kind: 'fromPrevious',
            text: term,
            value: Number(signed[1]),
            inHertz: Boolean(signed[2]),
        };
    }

    const steps = Number(term);
    if (Number.isFinite(steps)) return { kind: 'step', text: term, steps };

    const ratio = RATIO.exec(term);
    if (ratio) {
        const top = Number(ratio[1]);
        const bottom = Number(ratio[2]);
        if (top === 0 || bottom === 0) return `"${term}" is not an interval`;
        return { kind: 'ratio', text: term, top, bottom };
    }

    const hertz = HERTZ.exec(term);
    if (hertz) {
        const hz = Number(hertz[1]);
        if (hz <= 0) return `"${term}" is not a frequency`;
        return { kind: 'hertz', text: term, hz };
    }

    // A name is kept with its letter as a capital, so every name written from here carries one and
    // the text a name is printed as is the text it reads back as.
    const named = noteNameMidi(term);
    if (named !== null) return { kind: 'noteName', text: withCapitalLetter(term), midi: named };

    const semitones = noteNameSemitones(term);
    if (semitones !== null) {
        return { kind: 'noteClass', text: withCapitalLetter(term), semitones };
    }

    // A pitch with an offset hung on the end, read as that pitch and then the offset.
    const tweaked = TWEAKED.exec(term);
    if (tweaked) {
        const pitch = readPitch(tweaked[1]);
        if (typeof pitch === 'string') return pitch;
        return { kind: 'tweaked', pitch, offset: offsetOf(term.slice(tweaked[1].length)) };
    }

    return `"${term}" ${NOT_A_TERM}`;
}
