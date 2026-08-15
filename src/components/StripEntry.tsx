import type { ChordInTheStrip, PinRefused } from '../hooks/useChordsThatFit';
import { REST } from '../lib/drawnChord';
import { MAX_PINNED, seriesColor } from '../lib/seriesColors';
import { PlayButton } from './PlayButton';
import { PutInFieldButton } from './PutInFieldButton';

type StripEntryProps = {
    entry: ChordInTheStrip;
    /** A chord or a note written down, as it is drawn against this tab's own base note. */
    drawn: (written: string) => string;
    onPlay: (chord: string, frequencies: number[]) => void;
    /** Puts a chord on the plot on the first free colour. */
    onPin: (chord: string) => void;
    /** Takes a chord's pin away, which takes it off the plot unless a slot still holds it. */
    onUnpin: (chord: string) => void;
    /** Puts a chord's own notes in the chord field. */
    onPutInField: (text: string) => void;
};

/** Why what a chord is written as cannot be pressed, which its hover says instead. */
const PIN_REFUSED_SAYS: Record<PinRefused, string> = {
    plotFull: `the plot holds ${MAX_PINNED}; take one off to add another`,
    noWrittenForm: 'this chord has no written form, so it cannot be put on the plot',
};

/**
 * One chord in the strip above the plot: its play control, its key, what it is written as, the
 * control that puts its notes in the chord field, and the control that takes its pin away.
 *
 * The key says why the chord is shown — the pin's colour, the upright bar of the chord in the field,
 * or the dashed key of a chord nothing on the plot holds. The control at the end says what a press
 * would leave behind: a × where only the pin holds the chord, a minus where a slot holds it as well,
 * and nothing at all where no pin holds it. Pressing what the chord is written as only ever puts it
 * on the plot.
 *
 * An entry naming no notes is a chord with no notes, so it is drawn as the rest and its play control
 * carries the rest symbol.
 */
export function StripEntry({
    entry,
    drawn,
    onPlay,
    onPin,
    onUnpin,
    onPutInField,
}: StripEntryProps) {
    const { representation, chord, held, pinSlot, pinRefused } = entry;

    // A chord with no notes is written as nothing at all, so it is called by the name it carries
    // wherever this entry would otherwise quote its notes or its written form.
    const noNotes = entry.frequencies.length === 0;
    const name = noNotes
        ? REST
        : entry.name.kind === 'chord'
          ? drawn(entry.name.written)
          : entry.name.notes.map((note) => drawn(note.display)).join(' ');
    const written = noNotes
        ? REST
        : entry.name.kind === 'chord'
          ? entry.name.written
          : entry.name.notes.map((note) => note.representation).join(' ');

    // The chord of no notes is written as nothing at all, so the pin control names it instead.
    const quotedForPinning = noNotes ? REST : representation;

    const pinned = pinSlot >= 0;
    const canPin = !pinned && pinRefused === null && representation !== null;
    // A slot goes on holding the chord after its pin is taken away, so the press leaves it where it
    // stands rather than taking it off the plot.
    const aSlotHoldsIt = held.inTheField || held.soundedOnArrival || held.nowSounding;
    const takingThePinAwaySays = aSlotHoldsIt
        ? `Take ${name} off its colour, leaving it in the strip`
        : `Take ${name} off the plot`;

    return (
        <li className={`strip__item${held.soundedOnArrival ? ' strip__item--selected' : ''}`}>
            <PlayButton
                chord={name}
                sounding={held.nowSounding}
                rest={noNotes}
                onToggle={() => onPlay(entry.soundsAs, entry.frequencies)}
            />
            {pinned ? (
                <span className="strip__key" style={{ background: seriesColor(pinSlot) }} />
            ) : held.inTheField ? (
                <span className="strip__key strip__key--yours" />
            ) : (
                <span className="strip__key strip__key--off-plot" />
            )}
            {canPin ? (
                <button
                    type="button"
                    className="strip__notation strip__notation--pinnable"
                    aria-label={`Pin ${quotedForPinning} to the plot`}
                    title={`Pin ${quotedForPinning} to the plot`}
                    onClick={() => onPin(representation)}
                >
                    {name}
                </button>
            ) : (
                <span
                    className="strip__notation"
                    title={pinRefused === null ? written : `${written} — ${PIN_REFUSED_SAYS[pinRefused]}`}
                >
                    {name}
                </span>
            )}
            {chord !== null && !held.inTheField && (
                <PutInFieldButton chord={chord} name={name} onPutInField={onPutInField} />
            )}
            {pinned && chord !== null && (
                <button
                    type="button"
                    className={`strip__unpin${aSlotHoldsIt ? ' strip__unpin--minus' : ''}`}
                    aria-label={takingThePinAwaySays}
                    title={takingThePinAwaySays}
                    onClick={() => onUnpin(chord.representation)}
                >
                    {aSlotHoldsIt ? '−' : '×'}
                </button>
            )}
        </li>
    );
}
