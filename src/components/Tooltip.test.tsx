import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Tooltip } from './Tooltip';

const bubble = () => document.querySelector('.tooltip') as HTMLElement;

describe('the tooltip', () => {
    it('draws its lead line and every row beneath it', () => {
        render(<Tooltip value="5/4" rows={[{ text: 'nearest E4' }, { text: '327 Hz' }]} />);

        expect(bubble().textContent).toBe('5/4nearest E4327 Hz');
    });

    it('draws a colour key only on a row carrying one', () => {
        render(<Tooltip value="5/4" rows={[{ text: 'yours', color: 'red' }, { text: '327 Hz' }]} />);

        const keys = document.querySelectorAll('.tooltip__key');
        expect(keys.length).toBe(1);
        expect((keys[0] as HTMLElement).style.background).toBe('red');
    });

    it('stands on the point it is given', () => {
        render(<Tooltip value="5/4" at={{ left: 40, top: 12 }} />);

        expect(bubble().className).toContain('tooltip--at-point');
        expect(bubble().style.left).toBe('40px');
        expect(bubble().style.top).toBe('12px');
    });

    it('stands above what it belongs to when it is given no point', () => {
        render(<Tooltip value="5/4" />);

        expect(bubble().className).toContain('tooltip--above');
        expect(bubble().style.left).toBe('');
    });

    it('is announced only where it is asked to be', () => {
        render(<Tooltip value="5/4" />);
        expect(screen.queryByRole('status')).toBeNull();

        render(<Tooltip value="3/2" announced />);
        expect(screen.getByRole('status').textContent).toBe('3/2');
    });
});
