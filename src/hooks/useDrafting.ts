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
    const { draft, focusDraftField } = useAppState();
    const dispatch = useDispatch();

    return {
        text: draft?.field === field ? draft.text : null,
        onType: (text) => dispatch({ type: 'typeInField', field, text }),
        onPutBack: () => dispatch({ type: 'putFieldBack' }),
        onDiscard: () => dispatch({ type: 'discardDraft' }),
        wanted: focusDraftField === field,
        onTakeFocus: () => dispatch({ type: 'takeDraftFocus' }),
    };
}
