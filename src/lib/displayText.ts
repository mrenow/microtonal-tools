/**
 * How a chord or a note that is written down is drawn on the page.
 *
 * What the page keeps, keys, compares, and hands back to a field is the representation, in full.
 * What it draws is shortened twice over: every number is written to at most the decimals the reader
 * has set, and an anchor already standing on the reference pitch is left off, a chord written with
 * no anchor standing on the reference pitch anyway.
 *
 * Nothing is padded, which is where this parts company with a loose number: a loose number reads as
 * a quantity and pads to the decimals set, while a chord has to go on reading as a chord, so `4:5:6`
 * is `4:5:6` at every setting and a number that rounds away keeps the sign it was written with.
 */

import { sameNote } from './canonicalChord';
import type { ChordNode, TermNode } from './chordGrammar';
import type { DrawnChord } from './drawnChord';
import { noteRepresentation } from './noteRepresentation';
import { readChord } from './readChordExpression';
import { writeChordExpression } from './writeChordExpression';

/** How this page draws a chord and a note, both to the same decimals. */
export type ShowChord = {
    /**
     * A chord or a note written down, as it is drawn against the pitch bare steps are counted from.
     * That pitch is null where the page has none, and then every anchor is drawn.
     */
    written: (written: string, referenceHz: number | null) => string;
    /** A chord as it reads on one line, its own notes shortened and its scale beside them. */
    name: (chord: Pick<DrawnChord, 'steps' | 'scale'>, referenceHz: number | null) => string;
};

export const showingChordsTo = (decimals: number): ShowChord => {
    const written = (text: string, referenceHz: number | null) =>
        toAtMostDecimals(withoutAnAnchorOnTheReference(text, referenceHz), decimals);
    return {
        written,
        name: (chord, referenceHz) =>
            chord.scale === null
                ? written(chord.steps, referenceHz)
                : `${written(chord.steps, referenceHz)} ${chord.scale}`,
    };
};

/** A number written out with a decimal point, which is the only part of a chord's text to shorten. */
const A_NUMBER_CARRYING_DECIMALS = /\d+\.\d+/g;

/** Every number written to at most the decimals shown, leaving whole numbers as they are. */
const toAtMostDecimals = (text: string, decimals: number): string =>
    text.replace(A_NUMBER_CARRYING_DECIMALS, (number) =>
        withoutTrailingZeros(Number(number).toFixed(decimals)),
    );

const withoutTrailingZeros = (written: string): string =>
    written.includes('.') ? written.replace(/0+$/, '').replace(/\.$/, '') : written;

/**
 * Text with an anchor that stands on the reference pitch taken off, term by term.
 *
 * Whether an anchor stands there is a question about pitch rather than about how it is written, so a
 * reference pitch typed as a name and one typed as a frequency drop the same anchors. Text this
 * reader cannot account for is left as it stands, there being no anchor it can point at.
 */
function withoutAnAnchorOnTheReference(text: string, referenceHz: number | null): string {
    if (referenceHz === null) return text;

    const chord = readChord(text);
    if (typeof chord === 'string') return text;

    const reference = noteRepresentation(referenceHz);
    const standsOnTheReference = (anchor: TermNode) =>
        sameNote(writeChordExpression(anchor), reference, referenceHz);
    const terms = chord.terms.flatMap((term) => countedFromTheReference(term, standsOnTheReference));
    return writeChordExpression({ kind: 'chord', terms });
}

/**
 * One term with an anchor standing on the reference pitch taken off, and left whole otherwise.
 *
 * A chord of one whole number is a step of the scale once its pitch is gone, so its pitch is the
 * one thing saying where it stands and is never dropped.
 */
function countedFromTheReference(
    term: TermNode,
    standsOnTheReference: (anchor: TermNode) => boolean,
): TermNode[] {
    if (term.kind === 'anchored' && standsOnTheReference(term.pitch)) {
        return withoutTheBracketsHoldingThemTogether(term.terms);
    }
    if (
        term.kind === 'ratioChord' &&
        term.pitch !== null &&
        term.numbers.length > 1 &&
        standsOnTheReference(term.pitch)
    ) {
        return [{ ...term, pitch: null }];
    }
    return [term];
}

/**
 * The terms an anchor held, standing as terms of the chord around them.
 *
 * Brackets that named no scale of their own were there to keep the terms whole before the `@`, so
 * with the anchor gone they say nothing and the terms stand where the anchor stood.
 */
function withoutTheBracketsHoldingThemTogether(terms: ChordNode): TermNode[] {
    const only = terms.terms.length === 1 ? terms.terms[0] : null;
    return only !== null && only.kind === 'group' && only.divisions === null
        ? only.chord.terms
        : terms.terms;
}
