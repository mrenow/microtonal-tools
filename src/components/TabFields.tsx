import { useShowNumber } from '../hooks/useShowNumber';
import { useDrafting } from '../hooks/useDrafting';
import { FIELD_ENTRIES } from '../store/fieldEntry';
import { TAB_ENDINGS, type TabEnding } from '../store/rememberedState';
import { useActiveTab, useDispatch } from '../store/useStore';
import { ChordBend } from './ChordBend';
import { CommittedInput } from './CommittedInput';

type TabFieldsProps = {
    /** Hertz the reference reads as, or null while it cannot be read. */
    referenceHz: number | null;
    /** Moves what is sounding onto the notes as a bend leaves them, so a bend is heard as it moves. */
    onBend: (bendCents: number) => void;
};

/** What each ending reads as in the picker. */
const ENDING_NAMES: Record<TabEnding, string> = {
    'glide out': 'Glide out',
    stop: 'Stop',
    staccato: 'Staccato',
};

/**
 * The fields belonging to this tab that are not the chord itself: the note its cents count from, how
 * many beats it lasts, how its chord ends, and how far it is bent.
 *
 * The base note and the beats stand on one line, the ending and the bend on the line beneath, so the
 * block stands beside the chord volume fader rather than under the chord field.
 */
export function TabFields({ referenceHz, onBend }: TabFieldsProps) {
    const tab = useActiveTab();
    const dispatch = useDispatch();
    const show = useShowNumber();

    const draftingThePitch = useDrafting('referencePitch');
    const draftingTheBeats = useDrafting('beats');

    return (
        <div className="tab-fields" data-testid="tab-fields">
            <div className="tab-fields__line">
                <label className="field field--reference">
                    <span className="field__label">
                        0 cents ={' '}
                        {referenceHz !== null && (
                            <span className="field__reading" data-testid="reference-reading">
                                {show.plain(referenceHz)} Hz
                            </span>
                        )}
                    </span>
                    <CommittedInput
                        value={tab.referenceText}
                        onCommit={(referenceText) => dispatch({ type: 'setReferenceText', referenceText })}
                        drafting={draftingThePitch}
                        placeholder="C4 or 261.63Hz"
                        spellCheck={false}
                        autoComplete="off"
                        data-testid="reference-pitch"
                    />
                </label>

                <label className="field field--beats">
                    <span className="field__label">Beats</span>
                    <CommittedInput
                        value={tab.beats}
                        readTyped={FIELD_ENTRIES.beats.readTyped}
                        drafting={draftingTheBeats}
                        onCommit={(beats) => dispatch({ type: 'setBeats', beats })}
                        placeholder="1 or 3/2"
                        spellCheck={false}
                        autoComplete="off"
                        data-testid="beats"
                    />
                </label>
            </div>

            <div className="tab-fields__line">
                <label className="field field--ending">
                    <span className="field__label">Ending</span>
                    <select
                        value={tab.ending}
                        onChange={(event) =>
                            dispatch({ type: 'setEnding', ending: event.target.value as TabEnding })
                        }
                        data-testid="ending"
                    >
                        {TAB_ENDINGS.map((ending) => (
                            <option key={ending} value={ending}>
                                {ENDING_NAMES[ending]}
                            </option>
                        ))}
                    </select>
                </label>

                <ChordBend onBend={onBend} />
            </div>
        </div>
    );
}
