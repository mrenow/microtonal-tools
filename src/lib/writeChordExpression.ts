/**
 * Writing a chord back out as the one text it is kept and shown as.
 *
 * Terms are parted by single spaces, a chord of whole numbers carries only the colons that part two
 * of its numbers, and every term keeps the spelling it was written in. Whatever this hands back
 * reads as the chord it was given.
 *
 * Bracketing before an `@` is settled by round trip rather than by restating the reading order: the
 * terms are printed bare, that text is read back in the anchored position, and brackets go on
 * exactly when what comes back is not what went in. So `400` is bracketed because `400@C4` reads as
 * a chord of one whole number, and three terms are bracketed because they are not one term at all —
 * two reasons, one mechanism, and the reader stays the only place the reading order is written down.
 */

import type {
    AnchoredNode,
    ChordNode,
    GroupNode,
    RatioChordNode,
    TermNode,
    TweakedNode,
    WholeNumberNode,
} from './chordGrammar';
import { readChord } from './readChordExpression';

/** A chord, or one term of one, as the text it is kept and shown as. */
export function writeChordExpression(node: ChordNode | TermNode): string {
    if (node.kind === 'chord') return node.terms.map(writeChordExpression).join(' ');
    if (node.kind === 'anchored') return writeAnchored(node);
    if (node.kind === 'ratioChord') return writeRatioChord(node);
    if (node.kind === 'group') {
        return `${node.divisions ?? ''}(${writeChordExpression(node.chord)})`;
    }
    if (node.kind === 'tweaked') {
        return `${writeChordExpression(node.pitch)}${node.offset.text}`;
    }
    return node.text;
}

/** Terms counted from a pitch, bracketed exactly when standing bare would read as something else. */
function writeAnchored(node: AnchoredNode): string {
    const terms = writeChordExpression(node.terms);
    const pitch = writeChordExpression(node.pitch);
    return `${readsBackAsTheSameTerms(node, terms, pitch) ? terms : `(${terms})`}@${pitch}`;
}

/**
 * Whether text standing before an `@` is read back as the terms it was printed from.
 *
 * A chord of whole numbers swallows a lone whole number, and several terms are no one term, so
 * either way what comes back is not what went in and brackets are what puts it back.
 */
function readsBackAsTheSameTerms(node: AnchoredNode, terms: string, pitch: string): boolean {
    const read = readChord(`${terms}@${pitch}`);
    if (typeof read === 'string' || read.terms.length !== 1) return false;
    const back = termsAndPitch(read.terms[0]);
    return back !== null && sameShape(back.terms, node.terms);
}

/**
 * The terms a term counts from a pitch, however the reader spells the two apart.
 *
 * A chord of whole numbers carries its pitch itself rather than standing before an `@`, so the two
 * spellings are one shape here. Null for a term counting from no pitch of its own.
 */
function termsAndPitch(term: TermNode): { terms: ChordNode; pitch: TermNode } | null {
    if (term.kind === 'anchored') return { terms: term.terms, pitch: term.pitch };
    if (term.kind === 'ratioChord' && term.pitch !== null) {
        return {
            terms: { kind: 'chord', terms: [{ ...term, pitch: null }] },
            pitch: term.pitch,
        };
    }
    return null;
}

/**
 * Whether two shapes are the same shape, however each of them was built.
 *
 * Brackets holding one term and naming no scale of their own are read as that term and count as it
 * here, since they say nothing beyond keeping it whole.
 */
function sameShape(one: ChordNode | TermNode, other: ChordNode | TermNode): boolean {
    const here = withoutIdleBrackets(one);
    const there = withoutIdleBrackets(other);
    if (here.kind !== there.kind) return false;

    if (here.kind === 'chord') {
        const terms = (there as ChordNode).terms;
        return (
            here.terms.length === terms.length &&
            here.terms.every((term, index) => sameShape(term, terms[index]))
        );
    }
    if (here.kind === 'anchored') {
        const anchored = there as AnchoredNode;
        return sameShape(here.terms, anchored.terms) && sameShape(here.pitch, anchored.pitch);
    }
    if (here.kind === 'group') {
        const group = there as GroupNode;
        return here.divisions === group.divisions && sameShape(here.chord, group.chord);
    }
    if (here.kind === 'ratioChord') {
        const chord = there as RatioChordNode;
        if (writeRatioChordNotes(here) !== writeRatioChordNotes(chord)) return false;
        if ((here.pitch === null) !== (chord.pitch === null)) return false;
        return here.pitch === null || sameShape(here.pitch, chord.pitch!);
    }
    if (here.kind === 'tweaked') {
        const tweaked = there as TweakedNode;
        return (
            here.offset.text === tweaked.offset.text && sameShape(here.pitch, tweaked.pitch)
        );
    }
    return here.text === (there as { text: string }).text;
}

/** A term with brackets that hold it alone and name no scale taken off. */
const withoutIdleBrackets = (node: ChordNode | TermNode): ChordNode | TermNode =>
    node.kind === 'group' && node.divisions === null && node.chord.terms.length === 1
        ? withoutIdleBrackets(node.chord.terms[0])
        : node;

/** A chord of whole numbers, each number carrying the offsets written on its end. */
const writeRatioChord = (node: RatioChordNode): string =>
    `${writeRatioChordNotes(node)}${
        node.pitch === null ? '' : `@${writeChordExpression(node.pitch)}`
    }`;

/** The whole numbers of a chord of whole numbers, apart from the pitch they stand on. */
const writeRatioChordNotes = (node: RatioChordNode): string =>
    node.numbers.map(writeWholeNumber).join(':');

const writeWholeNumber = (number: WholeNumberNode): string =>
    `${number.digits}${number.offsets.map((offset) => offset.text).join('')}`;
