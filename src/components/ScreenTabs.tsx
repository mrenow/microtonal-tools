import type { Screen } from '../store/rememberedState';
import { useAppState, useDispatch } from '../store/useStore';

/** The two screens, in the order they stand above the Sound Bar. */
const SCREENS: { screen: Screen; name: string }[] = [
    { screen: 'chords', name: 'Chords' },
    { screen: 'sounds', name: 'Sounds' },
];

/**
 * Which of the page's two screens is in front, and how the reader moves between them.
 *
 * These are drawn as the chord tabs are drawn and say which is in front as a page does, so the
 * shortcuts that walk the chord tabs and copy them never reach one of these.
 */
export function ScreenTabs() {
    const { screen } = useAppState();
    const dispatch = useDispatch();

    return (
        <nav className="screen-tabs" aria-label="Screens" data-testid="screen-tabs">
            {SCREENS.map(({ screen: which, name }) => {
                const inFront = which === screen;
                return (
                    <button
                        key={which}
                        type="button"
                        className={`tab screen-tab${inFront ? ' tab--active' : ''}`}
                        aria-current={inFront ? 'page' : undefined}
                        onClick={() => dispatch({ type: 'showScreen', screen: which })}
                        data-testid={`screen-tab-${which}`}
                    >
                        {name}
                    </button>
                );
            })}
        </nav>
    );
}
