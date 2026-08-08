import { createContext, useContext } from 'react';
import { activeTabOf } from './reducer';
import type { StoreAction } from './history';
import type { AppState, ChordTab } from './rememberedState';

type Store = {
    state: AppState;
    dispatch: (action: StoreAction) => void;
    /** Whether there is a change to go back to, and one to come forward to. */
    changesEitherSide: { behind: boolean; ahead: boolean };
};

export const StoreContext = createContext<Store | null>(null);

function useStore(): Store {
    const store = useContext(StoreContext);
    if (!store) throw new Error('Wrap the tree in AppStore before reading it');
    return store;
}

export const useAppState = (): AppState => useStore().state;

export const useDispatch = (): ((action: StoreAction) => void) => useStore().dispatch;

export const useActiveTab = (): ChordTab => activeTabOf(useStore().state);

export const useChangesEitherSide = (): Store['changesEitherSide'] =>
    useStore().changesEitherSide;
