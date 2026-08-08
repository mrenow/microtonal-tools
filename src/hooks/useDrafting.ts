import type { Drafting } from '../components/CommittedInput';
import type { FieldName } from '../store/rememberedState';
import { useAppState, useDispatch } from '../store/useStore';

/**
 * Hands a field's half-typed text to the page, so that taking a change back reaches it.
 *
 * Every field standing for part of the work needs this. A field left holding its own draft goes on
 * showing what was typed after a change is taken back, and then keeps it on the way out — landing a
 * change the reader never asked for at that moment, and putting what lay ahead out of reach.
 */
export function useDrafting(field: FieldName): Drafting {
    const { draft, focusDraftField, activeTabId } = useAppState();
    const dispatch = useDispatch();

    // A draft belonging to another tab is that tab's to show, so this field holds what it kept.
    const standingHere = draft?.field === field && draft.tabId === activeTabId;

    return {
        text: standingHere ? draft.text : null,
        onType: (text) => dispatch({ type: 'typeInField', field, text }),
        onPutBack: () => dispatch({ type: 'putFieldBack', field }),
        onDiscard: () => dispatch({ type: 'discardDraft', field }),
        wanted: focusDraftField === field && standingHere,
        onTakeFocus: () => dispatch({ type: 'takeDraftFocus' }),
    };
}
