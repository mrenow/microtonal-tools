import { useEffect, useRef, useState } from 'react';
import { centsToRatio } from '../lib/cents';
import { FIXED_FUNDAMENTAL_HZ } from '../lib/dissonanceCurve';
import { readNoteExpression } from '../lib/noteExpression';
import { useShowNumber } from '../hooks/useShowNumber';
import { CommittedInput } from './CommittedInput';

type HarmonicLabelProps = {
    /** Where the harmonic stands, as a multiple of the note. */
    multiple: number;
    /** True while this harmonic is the one picked out, which is what puts the caret here. */
    pickedOut: boolean;
    /** True for the harmonic at the note itself, which stands where it is and is read, not typed. */
    fixed?: boolean;
    /** What pitch the note name A4 stands at, which what is typed is read against. */
    concertPitchHz: number;
    /** Where the reader has asked this harmonic to stand, as a multiple of the note. */
    onMoveTo: (multiple: number) => void;
    /** The label taking the caret, which is the reader picking this harmonic out. */
    onTakeCaret: () => void;
};

/**
 * Where one harmonic stands, written under its stem and typed into to move it.
 *
 * A position is written in the same grammar the chord field takes, read against the note itself, so
 * `5/4` and `300` both name the same place a chord term would. Text that names no single position
 * leaves the harmonic where it is, as does the label's own reading of where it already stands.
 *
 * The multiple is read back to the decimals the reader has set, and given in full while the label
 * holds the caret, so a position typed exactly is never coarsened by being read back.
 */
export function HarmonicLabel({
    multiple,
    pickedOut,
    fixed = false,
    concertPitchHz,
    onMoveTo,
    onTakeCaret,
}: HarmonicLabelProps) {
    const show = useShowNumber();
    const [holdsTheCaret, setHoldsTheCaret] = useState(false);
    const field = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (pickedOut) field.current?.focus();
    }, [pickedOut]);

    if (fixed) {
        return (
            <span className="harmonic-label harmonic-label--fixed">{show.plain(multiple)}</span>
        );
    }

    /**
     * The multiple a written position names, or null for text that leaves the harmonic where it is.
     *
     * Text naming no single position leaves it, and so does the label's own reading of where the
     * harmonic already stands: the label writes a multiple and reads a bare number as cents, so
     * what it wrote is never read back as a position. That way a reader who puts the caret in a
     * label and leaves again moves nothing.
     */
    const positionTyped = (typed: string): string | null => {
        const written = typed.trim();
        if (written === String(multiple) || written === show.plain(multiple)) return null;
        const landed = readNoteExpression(written, FIXED_FUNDAMENTAL_HZ, concertPitchHz);
        return landed.error === null ? String(centsToRatio(landed.cents)) : null;
    };

    return (
        <span
            className="harmonic-label"
            onFocus={() => {
                setHoldsTheCaret(true);
                onTakeCaret();
            }}
            onBlur={() => setHoldsTheCaret(false)}
        >
            <CommittedInput
                ref={field}
                className="harmonic-label__field"
                value={holdsTheCaret ? String(multiple) : show.plain(multiple)}
                readTyped={positionTyped}
                onCommit={(kept) => onMoveTo(Number(kept))}
                aria-label={`Where the harmonic at ${show.plain(multiple)}× stands`}
            />
        </span>
    );
}
