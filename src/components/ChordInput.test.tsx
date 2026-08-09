import { act, fireEvent, render, screen } from '@testing-library/react';
import { useReducer } from 'react';
import { describe, expect, it } from 'vitest';
import { historyReducer, stamping, startingFrom, type StoreAction } from '../store/history';
import { initialState } from '../store/reducer';
import type { Action, AppState } from '../store/rememberedState';
import { apply, storeHolding } from '../store/statesUnderTest';
import { StoreContext } from '../store/useStore';
import type { PinningTheFieldsChord } from '../hooks/useChordsThatFit';
import { ChordInput } from './ChordInput';

const C4 = 261.6255653005986;

/** What the card is told beyond the work the store holds. */
type CardState = {
    sounding?: boolean;
    nothingToPlay?: boolean;
    pinning?: PinningTheFieldsChord;
    problem?: string | null;
};

/** The chord card over a page of work, with the tabs it can be sent between afterwards. */
function cardOver(
    work: AppState,
    {
        sounding = false,
        nothingToPlay = false,
        pinning = { state: 'noChord' },
        problem = null,
    }: CardState = {},
) {
    let dispatchTo: (action: StoreAction) => void = () => {};
    const pinned: string[] = [];
    const bent: number[] = [];

    function Page() {
        const [history, stamp] = useReducer(historyReducer, undefined, () => startingFrom(work));
        dispatchTo = stamping(stamp);
        return (
            <StoreContext.Provider value={storeHolding(history, dispatchTo)}>
                <ChordInput
                    referenceHz={C4}
                    sounding={sounding}
                    stale={false}
                    nothingToPlay={nothingToPlay}
                    pinning={pinning}
                    problem={problem}
                    onTogglePinned={(chord) => pinned.push(chord)}
                    onPlay={() => {}}
                    onBend={(bendCents) => bent.push(bendCents)}
                />
            </StoreContext.Provider>
        );
    }

    render(<Page />);

    return {
        field: () => screen.getByTestId('chord-input') as HTMLInputElement,
        playControl: () =>
            screen.getByRole('button', { name: /your chord|the sound/ }) as HTMLButtonElement,
        pinControl: () => screen.getByTestId('pin-your-chord') as HTMLButtonElement,
        bendSlider: () => screen.getByTestId('bend') as HTMLInputElement,
        glidesIn: () => screen.getByTestId('glides-in') as HTMLInputElement,
        bendField: () => screen.getByTestId('bend-cents') as HTMLInputElement,
        problemLine: () => screen.getByTestId('chord-field-problem'),
        bentTo: () => bent,
        pinnedByPressing: () => pinned,
        act: (action: Action) => act(() => dispatchTo(action)),
    };
}

/** How much of the field's text is picked out, as the reader would see it highlighted. */
const selectedIn = (field: HTMLInputElement) =>
    field.value.slice(field.selectionStart ?? 0, field.selectionEnd ?? 0);

describe('the caret in the chord field', () => {
    it('takes the caret when a tab is opened, with the whole chord selected', () => {
        const card = cardOver(apply(initialState(), { type: 'setChordText', chordText: '0, 700' }));
        card.act({ type: 'addTab' });

        expect(card.field()).toBe(document.activeElement);
        expect(selectedIn(card.field())).toBe('0, 700');
    });

    it('leaves the caret alone on arriving at a tab already open', () => {
        const two = apply(initialState(), { type: 'addTab' }, { type: 'takeOpenedFocus' });
        const card = cardOver(two);
        card.act({ type: 'selectTab', id: two.tabs[0].id });

        expect(card.field()).not.toBe(document.activeElement);
    });

    it('leaves the caret alone on a page opening on a tab of its own', () => {
        const card = cardOver(initialState());
        expect(card.field()).not.toBe(document.activeElement);
    });
});

/** A page whose chord field has been emptied, so its grey text is what shows. */
const emptyChordField = (): AppState =>
    apply(initialState(), { type: 'setChordText', chordText: '' });

describe('the grey text of an empty chord field', () => {
    it('opens with the chord a first visit opens on', () => {
        const exampleChord = initialState().tabs[0].chordText;
        const card = cardOver(emptyChordField());

        expect(card.field().value).toBe('');
        expect(card.field().placeholder.startsWith(exampleChord)).toBe(true);
    });

    it('offers a note-name and a ratio way of writing a chord after it', () => {
        const card = cardOver(emptyChordField());

        expect(card.field().placeholder).toContain('C4, E4, G4');
        expect(card.field().placeholder).toContain('4:5:6');
    });
});

describe('what the chord field will not read, above the field', () => {
    it('says what could not be read on the line above the field', () => {
        const card = cardOver(initialState(), {
            problem: '"bananas" is not a step, a note, a frequency, or a ratio',
        });

        expect(card.problemLine().textContent).toBe(
            '"bananas" is not a step, a note, a frequency, or a ratio',
        );
    });

    it('draws it as a problem rather than as ordinary text', () => {
        const card = cardOver(initialState(), { problem: 'Give a frequency in Hz or a note like C4' });

        expect(card.problemLine().className).toContain('notice--error');
    });

    it('keeps its line with nothing to say, above the row the field leads', () => {
        const card = cardOver(initialState());

        expect(card.problemLine().textContent).toBe('');
        expect(card.problemLine().compareDocumentPosition(card.field())).toBe(
            Node.DOCUMENT_POSITION_FOLLOWING,
        );
    });

    it('is tied to the chord field while it is showing', () => {
        const card = cardOver(initialState(), { problem: '"x" is not a frequency' });

        expect(card.field().getAttribute('aria-describedby')).toBe(
            card.problemLine().getAttribute('id'),
        );
    });

    it('is tied to nothing while there is nothing to say', () => {
        const card = cardOver(initialState());

        expect(card.field().getAttribute('aria-describedby')).toBe(null);
    });
});

describe('what the chord field takes, under the chord field', () => {
    it('names the chord field, whatever message stands above it', () => {
        const card = cardOver(initialState(), { problem: '"x" is not a frequency' });

        expect(card.field().labels?.[0]?.textContent?.trim()).toBe(
            'Chord in cents, notes, or whole numbers',
        );
    });

    it('stands after the chord field and before the fields that go with it', () => {
        const card = cardOver(initialState());
        const label = card.field().labels?.[0] as HTMLElement;

        expect(label.compareDocumentPosition(card.field())).toBe(Node.DOCUMENT_POSITION_PRECEDING);
        expect(label.compareDocumentPosition(card.bendSlider())).toBe(
            Node.DOCUMENT_POSITION_FOLLOWING,
        );
    });
});

describe('the play control beside the chord field', () => {
    it('is unavailable while the field holds nothing to play and nothing is sounding', () => {
        const card = cardOver(emptyChordField(), { nothingToPlay: true });

        expect(card.playControl().disabled).toBe(true);
        expect(card.playControl().title).toBe('Nothing to play');
    });

    it('stops the sound while something is sounding, whatever the field holds', () => {
        const card = cardOver(emptyChordField(), { nothingToPlay: true, sounding: true });

        expect(card.playControl().disabled).toBe(false);
    });

    it('is available while the field holds a chord to play', () => {
        const card = cardOver(initialState());

        expect(card.playControl().disabled).toBe(false);
    });
});

describe('the pin control beside the chord field', () => {
    it('reads as a plus that puts the chord in the field on the plot', () => {
        const card = cardOver(initialState(), {
            pinning: { state: 'pin', chord: '(0 400 700)@C4' },
        });

        expect(card.pinControl().disabled).toBe(false);
        expect(card.pinControl().textContent).toBe('+');
        expect(card.pinControl().title).toBe('Put the chord in the field on the plot');

        card.pinControl().click();
        expect(card.pinnedByPressing()).toEqual(['(0 400 700)@C4']);
    });

    it('reads as a minus that takes the pin naming its pitches away', () => {
        const card = cardOver(initialState(), {
            pinning: { state: 'unpin', chord: '4:5:6@C4' },
        });

        expect(card.pinControl().disabled).toBe(false);
        expect(card.pinControl().textContent).toBe('−');
        expect(card.pinControl().title).toBe('Take the chord in the field off the plot');

        card.pinControl().click();
        expect(card.pinnedByPressing()).toEqual(['4:5:6@C4']);
    });

    it.each([
        ['no chord that reads', { state: 'noChord' }, /until a chord reads/],
        ['no written form', { state: 'noWrittenForm' }, /base note names no pitch of its own/],
        ['six chords already pinned', { state: 'plotFull' }, /take one off to add another/],
    ] as const)('is unavailable and says why with %s', (_reason, pinning, why) => {
        const card = cardOver(initialState(), { pinning });

        expect(card.pinControl().disabled).toBe(true);
        expect(card.pinControl().title).toMatch(why);

        card.pinControl().click();
        expect(card.pinnedByPressing()).toEqual([]);
    });
});

describe('the bend on the chord card', () => {
    const bentTo = (cents: number): Action => ({ type: 'setBendCents', bendCents: cents });

    it('offers a slider from ten cents down to ten up, in tenths', () => {
        const card = cardOver(initialState());

        expect(card.bendSlider().min).toBe('-10');
        expect(card.bendSlider().max).toBe('10');
        expect(card.bendSlider().step).toBe('0.1');
    });

    it('shows the same value in the slider and the field beside it', () => {
        const card = cardOver(initialState());
        card.act(bentTo(-3.5));

        expect(card.bendSlider().value).toBe('-3.5');
        expect(card.bendField().value).toBe('-3.5');
    });

    it('keeps a number the field will take, and moves the sound with it', () => {
        const card = cardOver(initialState());

        fireEvent.change(card.bendField(), { target: { value: '-3.5' } });
        fireEvent.blur(card.bendField());

        expect(card.bendSlider().value).toBe('-3.5');
        expect(card.bentTo()).toEqual([-3.5]);
    });

    it.each(['-11', '10.5', 'abc'])('puts back the value it held for %s', (typed) => {
        const card = cardOver(initialState());
        card.act(bentTo(7));

        fireEvent.change(card.bendField(), { target: { value: typed } });
        fireEvent.blur(card.bendField());

        expect(card.bendField().value).toBe('7');
        expect(card.bentTo()).toEqual([]);
    });

    it('leaves the chord field exactly as it was', () => {
        const card = cardOver(initialState());
        const chord = card.field().value;
        card.act(bentTo(7));

        expect(card.field().value).toBe(chord);
    });
});

describe('whether this tab glides in from whatever was sounding before it', () => {
    it('stands beside the beats, on until the reader turns it off', () => {
        const card = cardOver(initialState());
        expect(card.glidesIn().checked).toBe(true);
    });

    it('is turned off and on again from the card', () => {
        const card = cardOver(initialState());
        fireEvent.click(card.glidesIn());
        expect(card.glidesIn().checked).toBe(false);

        fireEvent.click(card.glidesIn());
        expect(card.glidesIn().checked).toBe(true);
    });

    it('shows what the tab in front says, tab by tab', () => {
        const two = apply(initialState(), { type: 'addTab' }, { type: 'takeOpenedFocus' });
        const card = cardOver(apply(two, { type: 'setGlidesIn', glidesIn: false }));
        expect(card.glidesIn().checked).toBe(false);

        card.act({ type: 'selectTab', id: two.tabs[0].id });
        expect(card.glidesIn().checked).toBe(true);
    });
});
