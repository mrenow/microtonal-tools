import { useEffect, useRef } from 'react';
import { useAppState } from '../store/useStore';

/**
 * Sounds a tab's own chord as the reader arrives at it, while that is what the page is set to do.
 *
 * Arriving is the only trigger: editing the chord you arrived at does not play it again.
 */
export function useArrivalSound(whenArriving: boolean, soundTabInFront: () => void) {
    const { activeTabId } = useAppState();

    // Read through a ref so the effect watches which tab is in front and nothing else.
    const onArrival = useRef({ whenArriving, soundTabInFront });
    onArrival.current = { whenArriving, soundTabInFront };

    const tabPlayedFrom = useRef(activeTabId);
    useEffect(() => {
        if (tabPlayedFrom.current === activeTabId) return;
        tabPlayedFrom.current = activeTabId;

        if (onArrival.current.whenArriving) onArrival.current.soundTabInFront();
    }, [activeTabId]);
}
