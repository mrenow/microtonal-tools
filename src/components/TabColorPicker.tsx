import { MAX_PINNED, seriesColor } from '../lib/seriesColors';
import { useAppState, useDispatch } from '../store/useStore';

/** Gives every picked-out tab the same colour, one swatch per colour the page has. */
export function TabColorPicker() {
    const { tabs, selectedTabIds } = useAppState();
    const dispatch = useDispatch();

    const held = tabs.filter((tab) => selectedTabIds.includes(tab.id)).map((tab) => tab.colorSlot);
    const shared = held.every((slot) => slot % MAX_PINNED === held[0] % MAX_PINNED)
        ? held[0] % MAX_PINNED
        : -1;

    return (
        <div className="field field--tab-color">
            <span className="field__label">Tab colour</span>
            <div className="tab-colors" role="group" aria-label="Colour the picked-out tabs">
                {Array.from({ length: MAX_PINNED }, (_unused, slot) => (
                    <button
                        key={slot}
                        type="button"
                        className={`tab-color${shared === slot ? ' tab-color--held' : ''}`}
                        style={{ background: seriesColor(slot) }}
                        aria-pressed={shared === slot}
                        aria-label={`Colour ${slot + 1}`}
                        title={`Colour ${slot + 1}`}
                        onClick={() => dispatch({ type: 'setTabColor', colorSlot: slot })}
                    />
                ))}
            </div>
        </div>
    );
}
