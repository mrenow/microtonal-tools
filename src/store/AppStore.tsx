import { useEffect, useMemo, useReducer, useRef, type ReactNode } from 'react';
import { historyReducer, stamping, startingFrom } from './history';
import { StoreContext } from './useStore';
import { loadState, saveState } from './persistence';
import { saveProject } from './projectLibrary';
import { initialState } from './reducer';
import type { AppState } from './rememberedState';

/** Quiet time after a change before the state is written, so typing does not save on every letter. */
const SAVE_PAUSE_MS = 400;

/**
 * Writes the work on the page, and writes it into its project as well once it has a name.
 *
 * The work on the page is kept whether or not it has been named, so nothing is lost by reloading;
 * naming it means the same work is also kept where it can be opened again after other projects.
 */
function keep(state: AppState): void {
    saveState(state);
    if (state.projectName) saveProject(state.projectName, state);
}

export function AppStore({ children }: { children: ReactNode }) {
    const [history, stamp] = useReducer(historyReducer, undefined, () =>
        startingFrom(loadState() ?? initialState()),
    );
    const dispatch = useMemo(() => stamping(stamp), [stamp]);
    const state = history.page;
    const behind = history.behind.length > 0;
    const ahead = history.ahead.length > 0;
    const store = useMemo(
        () => ({ state, dispatch, changesEitherSide: { behind, ahead } }),
        [state, dispatch, behind, ahead],
    );

    const latestState = useRef(state);
    latestState.current = state;

    useEffect(() => {
        const timer = setTimeout(() => keep(state), SAVE_PAUSE_MS);
        return () => clearTimeout(timer);
    }, [state]);

    // A page closing mid-pause would otherwise lose the last few edits.
    useEffect(() => {
        const flush = () => keep(latestState.current);
        window.addEventListener('pagehide', flush);
        return () => {
            window.removeEventListener('pagehide', flush);
            flush();
        };
    }, []);

    return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}
