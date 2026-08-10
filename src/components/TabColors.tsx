import { TAB_COLORS, seriesColor } from '../lib/seriesColors';
import { useAppState, useDispatch } from '../store/useStore';

/** One swatch per colour the page has, each giving every picked-out tab that colour. */
export function TabColors({ onPicked }: { onPicked: () => void }) {
    const { tabs, selectedTabIds } = useAppState();
    const dispatch = useDispatch();

    const held = tabs.filter((tab) => selectedTabIds.includes(tab.id)).map((tab) => tab.colorSlot);
    const shared = held.every((slot) => slot % TAB_COLORS === held[0] % TAB_COLORS)
        ? held[0] % TAB_COLORS
        : -1;

    return (
        <div className="tab-colors" role="group" aria-label="Colour the picked-out tabs">
            {Array.from({ length: TAB_COLORS }, (_unused, slot) => (
                <button
                    key={slot}
                    type="button"
                    className={`tab-color${shared === slot ? ' tab-color--held' : ''}`}
                    style={{ background: seriesColor(slot) }}
                    aria-pressed={shared === slot}
                    aria-label={`Colour ${slot + 1}`}
                    title={`Colour ${slot + 1}`}
                    onClick={() => {
                        dispatch({ type: 'setTabColor', colorSlot: slot });
                        onPicked();
                    }}
                />
            ))}
        </div>
    );
}
