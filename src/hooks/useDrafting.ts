import type { Drafting } from '../components/CommittedInput';
import type { FieldName } from '../store/rememberedState';
import { useAppState, useDispatch } from '../store/useStore';

/** Hands a field's half-typed text to the page, so that taking a change back reaches it. */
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
