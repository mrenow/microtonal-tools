import { createContext, useContext } from 'react';
import { activeTabOf } from './reducer';
import type { Action, AppState, ChordTab } from './rememberedState';

type Store = { state: AppState; dispatch: (action: Action) => void };

export const StoreContext = createContext<Store | null>(null);

function useStore(): Store {
    const store = useContext(StoreContext);
    if (!store) throw new Error('Wrap the tree in AppStore before reading it');
    return store;
}

export const useAppState = (): AppState => useStore().state;

export const useDispatch = (): ((action: Action) => void) => useStore().dispatch;

/** The tab in front, whose settings every control on the page edits. */
export const useActiveTab = (): ChordTab => activeTabOf(useStore().state);
