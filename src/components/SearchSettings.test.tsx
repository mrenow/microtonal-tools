import { fireEvent, render, screen } from '@testing-library/react';
import { useReducer, type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { parseChordInput as parseChordInputAgainst } from '../lib/parseChordInput';
import { historyReducer, stamping, startingFrom } from '../store/history';
import { initialState, reducer } from '../store/reducer';
import type { Action } from '../store/rememberedState';
import { apply, storeHolding } from '../store/statesUnderTest';
import { StoreContext } from '../store/useStore';
import { SearchSettings } from './SearchSettings';
import type { FieldReading } from '../lib/parseChordInput';

/** What the note name A4 stands at while these tests read and write note names. */
const CONCERT_PITCH_HZ = 440;

const parseChordInput = (text: string, referenceHz: number | null, reading?: FieldReading) =>
    parseChordInputAgainst(text, referenceHz, CONCERT_PITCH_HZ, reading);


const C4 = 261.6255653005986;

/** The search settings as they stand for a page put through the given changes. */
function renderSettings(...actions: Action[]) {
    const page = apply(initialState(), ...actions);
    const noteNames = (parseChordInput(page.tabs[0].chordText, C4, { baseNote: 'C4' }).notes ?? []).map(
        (note) => note.written.display,
    );

    function Page({ children }: { children: ReactNode }) {
        const [history, stamp] = useReducer(historyReducer, undefined, () => startingFrom(page));
        return (
            <StoreContext.Provider value={storeHolding(history, stamping(stamp))}>
                {children}
            </StoreContext.Provider>
        );
    }

    render(
        <Page>
            <SearchSettings noteNames={noteNames} />
        </Page>,
    );

}

const settingsFor = (...actions: Action[]) => {
    renderSettings(...actions);
    return screen.getByTestId('anchor-note') as HTMLSelectElement;
};

/** The box saying the highest limit a ratio chord may have, for a page under the given changes. */
const highestLimitBoxFor = (...actions: Action[]) => {
    renderSettings(...actions);
    return screen.getByTestId('limit-at-most') as HTMLInputElement;
};

/** The box saying how finely the octave is divided, for a page under the given changes. */
const divisionsBoxFor = (...actions: Action[]) => {
    renderSettings(...actions);
    return screen.getByTestId('divisions') as HTMLInputElement;
};

/** The box saying which ratios an answer must hold, for a page under the given changes. */
const ratiosBoxFor = (...actions: Action[]) => {
    renderSettings(...actions);
    return screen.getByTestId('holds-ratios') as HTMLInputElement;
};

/** Typing into a field and leaving it, which is how a field keeps what was typed. */
const typeAndLeave = (field: HTMLInputElement, text: string) => {
    fireEvent.change(field, { target: { value: text } });
    fireEvent.blur(field);
};

const optionsOf = (dropdown: HTMLSelectElement) =>
    [...dropdown.options].map((option) => option.textContent);

describe('the anchor note dropdown', () => {
    it('names every note of the chord in the field, and no note at all', () => {
        const dropdown = settingsFor({ type: 'setChordText', chordText: '0, 400, 700' });
        expect(optionsOf(dropdown)).toEqual(['No note', 'C4', '400', '700']);
    });

    it('opens on the first note of the chord as it is typed', () => {
        const dropdown = settingsFor({ type: 'setChordText', chordText: '700, 0, 400' });
        expect(dropdown.value).toBe('0');
        expect(dropdown.options[Number(dropdown.value) + 1].textContent).toBe('700');
    });

    it('reads as no note while the chord has none where one was named', () => {
        const dropdown = settingsFor(
            { type: 'setChordText', chordText: '0, 400, 700' },
            { type: 'setAnchorNote', anchorNote: 2 },
            { type: 'setChordText', chordText: '0, 400' },
        );
        expect(dropdown.value).toBe('none');
    });

    it('is unavailable while the chord field holds no chord', () => {
        const dropdown = settingsFor({ type: 'setChordText', chordText: '' });
        expect(dropdown.disabled).toBe(true);
        expect(optionsOf(dropdown)).toEqual(['No note']);
    });

    it('holds the answers on the note that is chosen', () => {
        const dropdown = settingsFor({ type: 'setChordText', chordText: '0, 400, 700' });
        fireEvent.change(dropdown, { target: { value: '2' } });
        expect(dropdown.value).toBe('2');

        fireEvent.change(dropdown, { target: { value: 'none' } });
        expect(dropdown.value).toBe('none');
    });
});

describe('naming a note for the answers to stand on', () => {
    const heldOn = (...actions: Action[]) =>
        apply(initialState(), ...actions).tabs[0].anchorNote;

    it('keeps the place chosen while the chord is retyped', () => {
        expect(
            heldOn(
                { type: 'setChordText', chordText: '0, 400, 700' },
                { type: 'setAnchorNote', anchorNote: 2 },
                { type: 'setChordText', chordText: '0, 300, 700' },
            ),
        ).toBe(2);
    });

    it('leaves a page asked for the note it already holds exactly as it stands', () => {
        const page = apply(initialState(), { type: 'setAnchorNote', anchorNote: 0 });
        expect(reducer(page, { type: 'setAnchorNote', anchorNote: 0 })).toBe(page);
    });
});

describe('the box saying the highest limit', () => {
    it('draws empty while no chord is turned away for its limit, offering any limit', () => {
        const box = highestLimitBoxFor();
        expect(box.value).toBe('');
        expect(box.placeholder).toBe('any');
    });

    it('draws the limit the tab holds', () => {
        expect(highestLimitBoxFor({ type: 'setLimitAtMost', limitAtMost: 7 }).value).toBe('7');
    });

    it('keeps a limit typed into it', () => {
        const box = highestLimitBoxFor();
        typeAndLeave(box, '7');
        expect(box.value).toBe('7');
    });

    it('turns no chord away once it is emptied again', () => {
        const box = highestLimitBoxFor({ type: 'setLimitAtMost', limitAtMost: 7 });
        typeAndLeave(box, '');
        expect(box.value).toBe('');
    });

    it('writes what it keeps plainly', () => {
        const box = highestLimitBoxFor();
        typeAndLeave(box, '007');
        expect(box.value).toBe('7');
    });

    // A letter is not among them: the box takes numbers, so a letter never reaches it at all.
    it.each(['600', '1', '7.5'])('puts back the limit it held, given %s', (typed) => {
        const box = highestLimitBoxFor({ type: 'setLimitAtMost', limitAtMost: 13 });
        typeAndLeave(box, typed);
        expect(box.value).toBe('13');
    });

    it.each(['2', '512'])('takes %s, an end of the span it offers', (typed) => {
        const box = highestLimitBoxFor();
        typeAndLeave(box, typed);
        expect(box.value).toBe(typed);
    });
});

describe('the box saying the divisions of the octave', () => {
    it('draws empty while the tab offers no chord on a scale, saying so', () => {
        const box = divisionsBoxFor();
        expect(box.value).toBe('');
        expect(box.placeholder).toBe('none');
    });

    it('draws the divisions the tab holds', () => {
        expect(divisionsBoxFor({ type: 'setDivisions', divisions: 19 }).value).toBe('19');
    });

    it.each(['12', '19', '24'])('keeps %s typed into it, saying nothing about it', (typed) => {
        const box = divisionsBoxFor();
        typeAndLeave(box, typed);
        expect(box.value).toBe(typed);
    });

    it('offers no chord on a scale once it is emptied again', () => {
        const box = divisionsBoxFor({ type: 'setDivisions', divisions: 19 });
        typeAndLeave(box, '');
        expect(box.value).toBe('');
    });

    it.each(['0', '1201', '19.5'])('puts back the divisions it held, given %s', (typed) => {
        const box = divisionsBoxFor({ type: 'setDivisions', divisions: 19 });
        typeAndLeave(box, typed);
        expect(box.value).toBe('19');
    });
});

describe('the box saying which ratios an answer holds', () => {
    const searchingFor = (ratioSearchText: string): Action => ({
        type: 'setRatioSearchText',
        ratioSearchText,
    });

    it('draws empty while every chord is offered whatever it holds, saying so', () => {
        const box = ratiosBoxFor();
        expect(box.value).toBe('');
        expect(box.placeholder).toBe('any');
    });

    it('draws the ratios the tab holds', () => {
        expect(ratiosBoxFor(searchingFor('3:4, 6:5')).value).toBe('3:4, 6:5');
    });

    it('keeps ratios typed into it exactly as they were typed', () => {
        const box = ratiosBoxFor();
        typeAndLeave(box, '3:4, 6:5 4:6:7');
        expect(box.value).toBe('3:4, 6:5 4:6:7');
    });

    it('searches for no ratio once it is emptied again', () => {
        const box = ratiosBoxFor(searchingFor('3:4'));
        typeAndLeave(box, '');
        expect(box.value).toBe('');
    });

    it.each(['4', 'x', '3:4, x'])('keeps %s as it was typed rather than putting it back', (typed) => {
        const box = ratiosBoxFor(searchingFor('3:4'));
        typeAndLeave(box, typed);
        expect(box.value).toBe(typed);
    });
});
