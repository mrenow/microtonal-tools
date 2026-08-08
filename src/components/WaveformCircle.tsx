import { useEffect, useRef } from 'react';
import type { WaveformWindow } from '../lib/chordPlayer';
import {
    angleAtTurns,
    peakSquared,
    radiusFraction,
    sampleTime,
    trailAlpha,
    turnsThrough,
} from '../lib/waveformCircle';

type WaveformCircleProps = {
    readWaveform: (seconds: number) => WaveformWindow | null;
    /** Cycle the circle turns at — the lowest note sounding, or null when nothing is. */
    baseHz: number | null;
    windowSeconds: number;
};

/** Fraction of the radius the trace starts at, leaving a hole so silence is not a single point. */
const INNER = 0.32;

/** Opacity the newest sound is drawn at, so overlapping turns build up rather than hide each other. */
const TRACE_ALPHA = 0.55;

/** Opacities the fading trail is rounded to, keeping the drawing to a few dozen paths a frame. */
const ALPHA_STEPS = 32;

/** Trace colours are read from the page so light and dark both come out right. */
type Ink = { trace: string; grid: string };

function inkOf(canvas: HTMLCanvasElement): Ink {
    const style = getComputedStyle(canvas);
    return {
        trace: style.getPropertyValue('--series-1').trim() || '#2a78d6',
        grid: style.getPropertyValue('--gridline').trim() || '#e1e0d9',
    };
}

export function WaveformCircle({ readWaveform, baseHz, windowSeconds }: WaveformCircleProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const latest = useRef({ readWaveform, baseHz, windowSeconds });
    latest.current = { readWaveform, baseHz, windowSeconds };

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        let frame = 0;

        const draw = () => {
            frame = requestAnimationFrame(draw);

            const context = canvas.getContext('2d');
            if (!context) return;

            const scale = window.devicePixelRatio || 1;
            const width = canvas.clientWidth;
            const height = canvas.clientHeight;
            if (canvas.width !== width * scale || canvas.height !== height * scale) {
                canvas.width = width * scale;
                canvas.height = height * scale;
            }

            context.setTransform(scale, 0, 0, scale, 0, 0);
            context.clearRect(0, 0, width, height);

            const ink = inkOf(canvas);
            const centreX = width / 2;
            const centreY = height / 2;
            const outer = Math.min(width, height) / 2 - 8;
            const inner = outer * INNER;

            // The inner edge marks silence and the outer marks the loudest sample in the stretch.
            context.strokeStyle = ink.grid;
            context.lineWidth = 1;
            for (const radius of [inner, outer]) {
                context.beginPath();
                context.arc(centreX, centreY, radius, 0, Math.PI * 2);
                context.stroke();
            }

            const { readWaveform, baseHz, windowSeconds } = latest.current;
            if (!baseHz || baseHz <= 0) return;

            const waveform = readWaveform(windowSeconds);
            if (!waveform) return;

            const { samples, sampleRate, endTime, lowestNote } = waveform;
            const peak = peakSquared(samples);
            if (peak <= 0) return;

            context.strokeStyle = ink.trace;
            context.lineWidth = 1.25;

            // Turns lie on top of one another, so the trace is faint and builds up where the sound
            // repeats. Older turns fade out, which is drawn as a run of paths at stepped opacities
            // rather than one per sample.
            let step = -1;
            let previousX = 0;
            let previousY = 0;

            const strokeAt = (atStep: number) => {
                if (atStep <= 0) return;
                context.globalAlpha = TRACE_ALPHA * (atStep / ALPHA_STEPS);
                context.stroke();
            };

            for (let index = 0; index < samples.length; index++) {
                const played = sampleTime(index, samples.length, sampleRate, endTime);
                // The angle counts the turns the lowest note has made, following it as it slides,
                // so a chord sliding into another turns gradually rather than jumping.
                const angle = angleAtTurns(turnsThrough(lowestNote, played)) - Math.PI / 2;
                const radius = inner + (outer - inner) * radiusFraction(samples[index], peak);
                const x = centreX + Math.cos(angle) * radius;
                const y = centreY + Math.sin(angle) * radius;

                const atStep = Math.round(
                    trailAlpha(endTime - played, windowSeconds) * ALPHA_STEPS,
                );

                if (atStep !== step) {
                    if (index > 0) strokeAt(step);
                    step = atStep;
                    context.beginPath();
                    // Carrying the previous point over keeps the trace unbroken across the change.
                    context.moveTo(index > 0 ? previousX : x, index > 0 ? previousY : y);
                }
                context.lineTo(x, y);
                previousX = x;
                previousY = y;
            }

            strokeAt(step);
            context.globalAlpha = 1;
        };

        frame = requestAnimationFrame(draw);
        return () => cancelAnimationFrame(frame);
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="waveform__canvas"
            role="img"
            aria-label="Squared amplitude of the sound playing, wrapped around a circle turning once per cycle of the lowest note"
            data-testid="waveform-circle"
        />
    );
}
