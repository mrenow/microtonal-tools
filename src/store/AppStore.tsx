import { useMemo, useReducer, type ReactNode } from 'react';
import { StoreContext } from './context';
import { initialState, reducer } from './reducer';

export function AppStore({ children }: { children: ReactNode }) {
    const [state, dispatch] = useReducer(reducer, undefined, initialState);
    const store = useMemo(() => ({ state, dispatch }), [state]);
    return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}
