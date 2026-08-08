import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useProjectMessage } from './useProjectMessage';

/** Long enough that word of something that went well has had its time on the page. */
const SEVEN_SECONDS = 7000;

describe('how long word of a project action stays', () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    it('clears word of something that went well once it has been read', () => {
        const { result } = renderHook(() => useProjectMessage());

        act(() => result.current[1]({ text: '"Study" is kept in this browser.', problem: false }));
        expect(result.current[0]?.text).toBe('"Study" is kept in this browser.');

        act(() => void vi.advanceTimersByTime(SEVEN_SECONDS));
        expect(result.current[0]).toBe(null);
    });

    it('leaves word of a problem standing until something else takes its place', () => {
        const { result } = renderHook(() => useProjectMessage());

        act(() => result.current[1]({ text: 'This browser would not keep "Study".', problem: true }));
        act(() => void vi.advanceTimersByTime(SEVEN_SECONDS));
        expect(result.current[0]?.text).toBe('This browser would not keep "Study".');

        act(() => result.current[1]({ text: 'A new project is on the page.', problem: false }));
        expect(result.current[0]?.text).toBe('A new project is on the page.');
    });
});
