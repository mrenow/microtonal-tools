import { useMemo } from 'react';
import { showingTo, type ShowNumber } from '../lib/showNumber';
import { useAppState } from '../store/useStore';

/** How this page writes a number, to the decimals the reader has set. */
export function useShowNumber(): ShowNumber {
    const { decimals } = useAppState();
    return useMemo(() => showingTo(decimals), [decimals]);
}
