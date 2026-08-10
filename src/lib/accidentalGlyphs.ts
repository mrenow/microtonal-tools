import { HALF_FLAT, HALF_SHARP, type AccidentalStyle } from './pitchNames';

/** A code point no font assigns, so its width is whatever the missing-glyph box measures. */
const UNASSIGNED = '\u{E000}';

/**
 * Whether the browser can draw a glyph rather than a missing-glyph box.
 *
 * Compares the glyph's drawn width against a code point known to have no glyph; equal widths mean
 * both came out as the same box.
 */
function canRenderGlyph(glyph: string): boolean {
    const context = document.createElement('canvas').getContext('2d');
    if (!context) return false;

    context.font = '32px sans-serif';
    const missingWidth = context.measureText(UNASSIGNED).width;
    const glyphWidth = context.measureText(glyph).width;
    return glyphWidth > 0 && Math.abs(glyphWidth - missingWidth) > 0.01;
}

/** What the fonts on this page were found to draw, kept once it has been asked. */
let styleThisBrowserDraws: AccidentalStyle | null = null;

/**
 * Which spelling of note names this browser can show.
 *
 * The quarter-tone symbols sit in a Unicode block many system fonts skip, so a font that cannot
 * draw them gets the letters you would type instead of a row of boxes.
 *
 * The answer is worked out on the first call and held, the fonts a page has not changing while it is
 * open, so every name on the page is spelled the one way.
 */
export function supportedAccidentalStyle(): AccidentalStyle {
    styleThisBrowserDraws ??=
        canRenderGlyph(HALF_SHARP) && canRenderGlyph(HALF_FLAT) ? 'symbol' : 'typed';
    return styleThisBrowserDraws;
}
