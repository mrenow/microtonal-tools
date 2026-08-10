/**
 * Writing a chord back out as the one text it is kept and shown as.
 *
 * Terms are parted by single spaces, a chord of whole numbers carries only the colons that part two
 * of its numbers, and every term keeps the spelling it was written in. Whatever this hands back
 * reads as the chord it was given.
 *
 * Bracketing on either side of an `@` is settled by round trip rather than by restating the reading
 * order: the side in question is printed bare, that text is read back where it stands, and brackets
 * go on exactly when what comes back is not what went in. So three terms are bracketed because they
 * are not one term at all, while a pitch counting from another pitch stands bare — one mechanism,
 * and the reader stays the only place the reading order is written down.
 *
 * The pitch is settled first, with the terms held in brackets while it is tried, so nothing standing
 * before the `@` can take the split away from the pitch being asked about. Brackets holding a pitch
 * alone and naming no scale say nothing where one pitch is expected, so they come off before it is
 * tried and go back on only if the bare text reads as another pitch.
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

/** Terms counted from a pitch, each side bracketed exactly where standing bare reads as something else. */
function writeAnchored(node: AnchoredNode): string {
    const terms = writeChordExpression(
        node.terms.terms.length === 1
            ? withoutIdleBrackets(node.terms.terms[0])
            : node.terms,
    );
    const pitch = writePitchAfterAnAt(terms, node.pitch);
    return `${readsBackAsTheSameTerms(node, terms, pitch) ? terms : `(${terms})`}@${pitch}`;
}

/**
 * The pitch an `@` hands its terms, bracketed exactly where standing bare reads as another pitch.
 *
 * The terms are held in brackets while the pitch is tried, so the question is about the pitch alone
 * whatever stands before the `@`.
 */
function writePitchAfterAnAt(terms: string, pitch: TermNode): string {
    const bare = writeChordExpression(withoutIdleBrackets(pitch));
    return readsBackAsTheSamePitch(terms, bare, pitch) ? bare : `(${bare})`;
}

/** Whether text standing after an `@` is read back as the pitch it was printed from. */
function readsBackAsTheSamePitch(terms: string, bare: string, pitch: TermNode): boolean {
    const read = readChord(`(${terms})@${bare}`);
    if (typeof read === 'string' || read.terms.length !== 1) return false;
    const back = termsAndPitch(read.terms[0]);
    return back !== null && sameShape(back.pitch, pitch);
}

/**
 * Whether text standing before an `@` is read back as the terms it was printed from.
 *
 * Several terms are no one term, so what comes back is not what went in and brackets are what puts
 * it back.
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
    const here = one.kind === 'chord' ? one : withoutIdleBrackets(one);
    const there = other.kind === 'chord' ? other : withoutIdleBrackets(other);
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
export const withoutIdleBrackets = (term: TermNode): TermNode =>
    term.kind === 'group' && term.divisions === null && term.chord.terms.length === 1
        ? withoutIdleBrackets(term.chord.terms[0])
        : term;

/** A chord of whole numbers, each number carrying the offsets written on its end. */
function writeRatioChord(node: RatioChordNode): string {
    const notes = writeRatioChordNotes(node);
    return node.pitch === null ? notes : `${notes}@${writePitchAfterAnAt(notes, node.pitch)}`;
}

/** The whole numbers of a chord of whole numbers, apart from the pitch they stand on. */
const writeRatioChordNotes = (node: RatioChordNode): string =>
    node.numbers.map(writeWholeNumber).join(':');

const writeWholeNumber = (number: WholeNumberNode): string =>
    `${number.digits}${number.offsets.map((offset) => offset.text).join('')}`;
