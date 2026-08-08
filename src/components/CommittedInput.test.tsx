import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { wholeNumberIn } from '../lib/wholeNumberIn';
import { CommittedInput } from './CommittedInput';

/** A field over a value something else may also change, as the page holds one. */
function Field({ readTyped }: { readTyped?: (typed: string) => string | null }) {
    const [kept, setKept] = useState('12');
    return (
        <>
            <CommittedInput
                value={kept}
                onCommit={setKept}
                readTyped={readTyped}
                data-testid="field"
            />
            <output data-testid="kept">{kept}</output>
            <button type="button" onClick={() => setKept('99')}>
                Change it from elsewhere
            </button>
        </>
    );
}

const field = () => screen.getByTestId('field') as HTMLInputElement;
const kept = () => screen.getByTestId('kept').textContent;
const type = (text: string) => fireEvent.change(field(), { target: { value: text } });

describe('a field that keeps what is typed once the reader has finished', () => {
    it('keeps nothing while the reader is still typing', () => {
        render(<Field />);
        type('34');

        expect(field().value).toBe('34');
        expect(kept()).toBe('12');
    });

    it('keeps what was typed on pressing enter', () => {
        render(<Field />);
        type('34');
        fireEvent.keyDown(field(), { key: 'Enter' });

        expect(kept()).toBe('34');
    });

    it('keeps what was typed on leaving the field', () => {
        render(<Field />);
        type('34');
        fireEvent.blur(field());

        expect(kept()).toBe('34');
    });

    it('puts back what it holds when the reader presses escape', () => {
        render(<Field />);
        type('34');
        fireEvent.keyDown(field(), { key: 'Escape' });

        expect(field().value).toBe('12');
        expect(kept()).toBe('12');
    });

    it('takes a change from elsewhere, over anything half typed', () => {
        render(<Field />);
        type('34');
        fireEvent.click(screen.getByRole('button'));

        expect(field().value).toBe('99');
        expect(kept()).toBe('99');
    });

    it('writes a number the plain way once it is kept', () => {
        render(<Field readTyped={wholeNumberIn(1, 512)} />);
        type('00032');
        fireEvent.blur(field());

        expect(kept()).toBe('32');
        expect(field().value).toBe('32');
    });

    it('hands the field itself to a caller that puts the cursor in it', () => {
        let field: HTMLInputElement | null = null;
        render(
            <CommittedInput value="12" onCommit={() => {}} ref={(held) => { field = held; }} />,
        );

        expect(field).toBeInstanceOf(HTMLInputElement);
    });

    it('puts back what it holds when what was typed is no number it will keep', () => {
        render(<Field readTyped={wholeNumberIn(1, 512)} />);
        type('9000');
        fireEvent.blur(field());

        expect(kept()).toBe('12');
        expect(field().value).toBe('12');
    });
});

/** A field whose draft the page holds, as the chord field does. */
function DraftedField({ wanted = false }: { wanted?: boolean }) {
    const [kept, setKept] = useState('12');
    const [draft, setDraft] = useState<string | null>(null);
    const [tookFocus, setTookFocus] = useState(0);

    return (
        <>
            <CommittedInput
                value={kept}
                onCommit={(value) => {
                    setKept(value);
                    setDraft(null);
                }}
                drafting={{
                    text: draft,
                    onType: setDraft,
                    onPutBack: () => setDraft(null),
                    onDiscard: () => setDraft(null),
                    wanted,
                    onTakeFocus: () => setTookFocus((count) => count + 1),
                }}
                data-testid="field"
            />
            <output data-testid="kept">{kept}</output>
            <output data-testid="draft">{draft ?? 'none'}</output>
            <output data-testid="took-focus">{tookFocus}</output>
        </>
    );
}

const draft = () => screen.getByTestId('draft').textContent;

describe('a field whose draft the page holds', () => {
    it('hands each keystroke over rather than keeping it', () => {
        render(<DraftedField />);
        type('34');

        expect(draft()).toBe('34');
        expect(kept()).toBe('12');
        expect(field().value).toBe('34');
    });

    it('shows what it holds again once the draft is let go', () => {
        render(<DraftedField />);
        type('34');
        fireEvent.keyDown(field(), { key: 'Escape' });

        expect(draft()).toBe('none');
        expect(field().value).toBe('12');
    });

    it('lets the draft go when what was typed is what it already held', () => {
        render(<DraftedField />);
        type('12');
        fireEvent.blur(field());

        expect(draft()).toBe('none');
        expect(field().value).toBe('12');
    });

    it('takes the caret when it is asked for, and says it has taken it', () => {
        render(<DraftedField wanted />);

        expect(document.activeElement).toBe(field());
        expect(screen.getByTestId('took-focus').textContent).toBe('1');
    });

    it('keeps a half-built character to itself until the composition is finished', () => {
        render(<DraftedField />);
        fireEvent.compositionStart(field());
        fireEvent.change(field(), { target: { value: '`' } });

        expect(draft()).toBe('none');
        expect(field().value).toBe('`');

        fireEvent.compositionEnd(field(), { target: { value: 'è' } });
        expect(draft()).toBe('è');
    });
});
