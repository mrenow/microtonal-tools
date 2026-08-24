import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useGraphView, type GraphView, type GraphViewLimits } from './useGraphView';

/** The limits a panel of a few octaves works under, wide enough to zoom well into and well out of. */
const LIMITS: GraphViewLimits = { widestSpan: 2400, narrowestSpan: 10 };

/** The view opened at the stretch given, under those limits. */
const viewing = (opensAt?: GraphView, limits: GraphViewLimits = LIMITS) =>
    renderHook(() => useGraphView(limits, opensAt));

/** The value standing under a place in the view, as a share of the panel's width. */
const valueAt = (view: GraphView, shareOfWidth: number) => view.leftEdge + shareOfWidth * view.span;

/** A wheel turn of this many pixels, which the browser reports downward as a rising delta. */
const wheelOf = (deltaY: number, atShareOfWidth: number, shiftKey = false) => ({
    deltaX: 0,
    deltaY,
    shiftKey,
    atShareOfWidth,
});

describe('zooming about a place in the view', () => {
    it('leaves the value under that place where it stands', () => {
        const { result } = viewing({ leftEdge: 400, span: 800 });
        const under = valueAt(result.current.view, 0.25);

        act(() => result.current.zoomAt(0.5, 0.25));

        expect(result.current.view.span).toBeCloseTo(400);
        expect(valueAt(result.current.view, 0.25)).toBeCloseTo(under);
    });

    it('opens back out about that same place', () => {
        const { result } = viewing({ leftEdge: 1000, span: 400 });
        const under = valueAt(result.current.view, 0.75);

        act(() => result.current.zoomAt(2, 0.75));

        expect(result.current.view.span).toBeCloseTo(800);
        expect(valueAt(result.current.view, 0.75)).toBeCloseTo(under);
    });
});

describe('the wheel over the panel', () => {
    it('closes the view in on the pointer as the wheel turns up', () => {
        const { result } = viewing({ leftEdge: 400, span: 800 });
        const under = valueAt(result.current.view, 0.5);

        act(() => result.current.onWheel(wheelOf(-100, 0.5)));

        expect(result.current.view.span).toBeLessThan(800);
        expect(valueAt(result.current.view, 0.5)).toBeCloseTo(under);
    });

    it('opens the view out about the pointer as the wheel turns down', () => {
        const { result } = viewing({ leftEdge: 400, span: 800 });

        act(() => result.current.onWheel(wheelOf(100, 0.5)));

        expect(result.current.view.span).toBeGreaterThan(800);
    });

    it('moves the view along instead while shift is held, holding its width', () => {
        const { result } = viewing({ leftEdge: 400, span: 800 });

        act(() => result.current.onWheel(wheelOf(100, 0.5, true)));

        expect(result.current.view.span).toBe(800);
        expect(result.current.view.leftEdge).toBeGreaterThan(400);
    });
});

describe('moving the view along', () => {
    it('moves it by a share of its own width', () => {
        const { result } = viewing({ leftEdge: 400, span: 800 });

        act(() => result.current.panBy(0.25));

        expect(result.current.view).toEqual({ leftEdge: 600, span: 800 });
    });

    it('stops at zero rather than passing it', () => {
        const { result } = viewing({ leftEdge: 100, span: 800 });

        act(() => result.current.panBy(-1));

        expect(result.current.view).toEqual({ leftEdge: 0, span: 800 });
    });
});

describe('the limits the view is held to', () => {
    it('opens out no wider than the widest span', () => {
        const { result } = viewing({ leftEdge: 0, span: 1200 });

        act(() => result.current.zoomAt(10, 0.5));

        expect(result.current.view.span).toBe(2400);
    });

    it('closes in no narrower than the narrowest span', () => {
        const { result } = viewing({ leftEdge: 400, span: 800 });

        act(() => result.current.zoomAt(0.001, 0.5));

        expect(result.current.view.span).toBe(10);
    });

    it('brings the left edge back to zero when opening out would take it below', () => {
        const { result } = viewing({ leftEdge: 50, span: 800 });

        act(() => result.current.zoomAt(2, 0.5));

        expect(result.current.view.leftEdge).toBe(0);
    });

    it('opens at the widest span with the left edge on zero when nothing is asked for', () => {
        const { result } = viewing();

        expect(result.current.view).toEqual({ leftEdge: 0, span: 2400 });
    });
});

describe('bringing a value into view', () => {
    it('leaves a value already inside exactly where the view stands', () => {
        const { result } = viewing({ leftEdge: 400, span: 800 });
        const before = result.current.view;

        act(() => result.current.bringIntoView(700));

        expect(result.current.view).toBe(before);
    });

    it('opens the view out until the value stands at its edge', () => {
        const { result } = viewing({ leftEdge: 0, span: 800 });

        act(() => result.current.bringIntoView(1500));

        expect(result.current.view).toEqual({ leftEdge: 0, span: 1500 });
    });

    it('moves the view along to the value once it can widen no further', () => {
        const { result } = viewing({ leftEdge: 0, span: 800 });

        act(() => result.current.bringIntoView(3000));

        expect(result.current.view).toEqual({ leftEdge: 600, span: 2400 });
    });

    it('opens out from the right edge for a value standing below the left edge', () => {
        const { result } = viewing({ leftEdge: 1000, span: 400 });

        act(() => result.current.bringIntoView(800));

        expect(result.current.view).toEqual({ leftEdge: 800, span: 600 });
    });

    it('holds the left edge at zero for a value below the view and past the widest span', () => {
        const { result } = viewing({ leftEdge: 2500, span: 400 });

        act(() => result.current.bringIntoView(0));

        expect(result.current.view).toEqual({ leftEdge: 0, span: 2400 });
    });
});
