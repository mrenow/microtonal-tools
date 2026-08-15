import { act, render, screen } from '@testing-library/react';
import { useReducer } from 'react';
import { describe, expect, it } from 'vitest';
import { historyReducer, stamping, startingFrom, type StoreAction } from '../store/history';
import { initialState } from '../store/reducer';
import type { Action, AppState } from '../store/rememberedState';
import { apply, storeHolding } from '../store/statesUnderTest';
import { StoreContext } from '../store/useStore';
import type { PinningTheFieldsChord } from '../hooks/useChordsThatFit';
import { ChordInput } from './ChordInput';

/** What the card is told beyond the work the store holds. */
type CardState = {
    sounding?: boolean;
    stale?: boolean;
    nothingToPlay?: boolean;
    rest?: boolean;
    pinning?: PinningTheFieldsChord;
    problem?: string | null;
};

/** The chord card over a page of work, with the tabs it can be sent between afterwards. */
function cardOver(
    work: AppState,
    {
        sounding = false,
        stale = false,
        nothingToPlay = false,
        rest = false,
        pinning = { state: 'noChord' },
        problem = null,
    }: CardState = {},
) {
    let dispatchTo: (action: StoreAction) => void = () => {};
    const pinned: string[] = [];
    const played: number[] = [];

    function Page() {
        const [history, stamp] = useReducer(historyReducer, undefined, () => startingFrom(work));
        dispatchTo = stamping(stamp);
        return (
            <StoreContext.Provider value={storeHolding(history, dispatchTo)}>
                <ChordInput
                    sounding={sounding}
                    stale={stale}
                    nothingToPlay={nothingToPlay}
                    rest={rest}
                    pinning={pinning}
                    problem={problem}
                    onTogglePinned={(chord) => pinned.push(chord)}
                    onPlay={() => played.push(played.length + 1)}
                />
            </StoreContext.Provider>
        );
    }

    render(<Page />);

    return {
        field: () => screen.getByTestId('chord-input') as HTMLInputElement,
        playControl: () =>
            screen.getByRole('button', {
                name: /your chord|the sound|the rest/,
            }) as HTMLButtonElement,
        pinControl: () => screen.getByTestId('pin-your-chord') as HTMLButtonElement,
        problemLine: () => screen.getByTestId('chord-field-problem'),
        pinnedByPressing: () => pinned,
        /** Every press the play control passed on. */
        playsAsked: () => played,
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

    it('stands directly after the chord field, and is the last of the block above the faders', () => {
        const card = cardOver(initialState());
        const label = card.field().labels?.[0] as HTMLElement;

        expect(label.compareDocumentPosition(card.field())).toBe(Node.DOCUMENT_POSITION_PRECEDING);
        expect(label.nextElementSibling).toBe(null);
    });
});

describe('the play control beside the chord field', () => {
    /** A field holding text that will not read, which is the one field with no chord to play. */
    const willNotRead = (): AppState =>
        apply(initialState(), { type: 'setChordText', chordText: 'bananas' });

    it('is unavailable while the field holds text that will not read and nothing is sounding', () => {
        const card = cardOver(willNotRead(), { nothingToPlay: true });

        expect(card.playControl().disabled).toBe(true);
        expect(card.playControl().title).toBe('Nothing to play');
    });

    it('stops the sound while something is sounding, whatever the field holds', () => {
        const card = cardOver(willNotRead(), { nothingToPlay: true, sounding: true });

        expect(card.playControl().disabled).toBe(false);
    });

    it('carries the rest symbol on an empty field, named for the rest and pressable', () => {
        const card = cardOver(emptyChordField(), { nothingToPlay: true, rest: true });

        expect(card.playControl().disabled).toBe(false);
        expect(card.playControl().dataset.rest).toBe('true');
        expect(card.playControl().getAttribute('aria-label')).toBe('Play the rest');
        expect(card.playControl().title).toBe('Play the rest');
    });

    it('passes a press on the rest to the page', () => {
        const card = cardOver(emptyChordField(), { nothingToPlay: true, rest: true });
        card.playControl().click();

        expect(card.playsAsked()).toHaveLength(1);
    });

    it('keeps the rest symbol while another chord is sounding, rather than a stop square', () => {
        const card = cardOver(emptyChordField(), {
            nothingToPlay: true,
            rest: true,
            sounding: true,
            stale: true,
        });

        expect(card.playControl().dataset.rest).toBe('true');
        expect(card.playControl().dataset.stale).toBeUndefined();
        expect(card.playControl().getAttribute('aria-pressed')).toBe('false');
        expect(card.playControl().getAttribute('aria-label')).toBe('Play the rest');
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
