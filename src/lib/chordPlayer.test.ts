import { describe, expect, it } from 'vitest';
import { ratioToCents } from './cents';
import {
    audibleOnly,
    ChordPlayer,
    chordGain,
    DEFAULT_CHORD_VOLUME,
    DEFAULT_PLAYER_SETTINGS,
    fullScaleChordVolume,
    noteFrequencies,
    noteGains,
    notesHeard,
    peakFactorOf,
    NOTES_ALONE,
    SINGLE_NOTE_GAIN,
    type PlayerSettings,
} from './chordPlayer';
import {
    amplitudeOfDecibels,
    shapeOfCustomSound,
    type CustomSound,
    type Harmonic,
} from './customSound';
import { shapeOf, SOUNDS } from './sounds';

/** A chord of this many notes, every one at the volume it stands at until the reader moves it. */
const halfway = (count: number): number[] => Array.from({ length: count }, () => 0.5);

const powerOf = (gains: number[]): number => gains.reduce((sum, gain) => sum + gain * gain, 0);

describe('noteFrequencies', () => {
    it('reads an octave as a doubling', () => {
        expect(noteFrequencies([0, 1200], 440)).toEqual([440, 880]);
    });

    it('places the typed chord relative to the reference pitch', () => {
        expect(noteFrequencies([ratioToCents(3 / 2)], 440)[0]).toBeCloseTo(660, 6);
    });
});

describe('audibleOnly', () => {
    it('drops what no one can hear', () => {
        expect(audibleOnly([8.2, 20, 440, 20000, 24000, Number.NaN])).toEqual([20, 440, 20000]);
    });
});

describe('noteGains', () => {
    it('leaves a chord of three at the loudness the shares rule gave it', () => {
        for (const gain of noteGains(halfway(3), 3)) expect(gain).toBeCloseTo(1 / 3, 9);
    });

    it('sounds one note louder and six notes quieter than an equal share would', () => {
        expect(noteGains(halfway(1), 1)[0]).toBeCloseTo(1 / Math.sqrt(3), 9);
        for (const gain of noteGains(halfway(2), 2)) expect(gain).toBeCloseTo(1 / Math.sqrt(6), 9);
        for (const gain of noteGains(halfway(6), 6)) expect(gain).toBeCloseTo(1 / Math.sqrt(18), 9);
    });

    it('carries the same power whatever the note count', () => {
        for (let count = 1; count <= 12; count += 1) {
            expect(powerOf(noteGains(halfway(count), count))).toBeCloseTo(1 / 3, 9);
        }
    });

    it('keeps the balance the volumes ask for', () => {
        const [loud, first, second] = noteGains([1, 0.5, 0.5], 3);
        expect(loud / first).toBeCloseTo(2, 9);
        expect(second).toBeCloseTo(first, 9);
    });

    it('reads a chord with one note far above the others as the one note it amounts to', () => {
        const [loud] = noteGains([1, 0.02, 0.02], 3);
        expect(loud).toBeCloseTo(noteGains([1], 1)[0], 3);
    });

    it('is silence when every volume is zero', () => {
        expect(noteGains([0, 0, 0], 3)).toEqual([0, 0, 0]);
    });

    it('stands a note left out of the volumes given at halfway', () => {
        expect(noteGains([0.5], 2)).toEqual(noteGains(halfway(2), 2));
    });
});

describe('peakFactorOf', () => {
    it('is one at the chord size the loudness is anchored at', () => {
        expect(peakFactorOf(halfway(3), 3, shapeOf('sine'))).toBeCloseTo(1, 9);
    });

    it('rises with the note count, so a large chord can pass full scale', () => {
        expect(peakFactorOf(halfway(4), 4, shapeOf('sine'))).toBeCloseTo(Math.sqrt(4 / 3), 9);
        expect(peakFactorOf(halfway(12), 12, shapeOf('sine'))).toBeCloseTo(2, 9);
    });

    it('rises with the sound, a soft sawtooth reaching furthest of the nine', () => {
        for (const sound of SOUNDS) {
            expect(peakFactorOf(halfway(3), 3, shapeOf(sound))).toBeCloseTo(shapeOf(sound).peak, 9);
        }
        expect(peakFactorOf(halfway(3), 3, shapeOf('soft sawtooth'))).toBeGreaterThan(
            peakFactorOf(halfway(3), 3, shapeOf('triangle')),
        );
    });
});

describe('SINGLE_NOTE_GAIN', () => {
    it('rings a note on its own at one voice of a two-note chord', () => {
        expect(SINGLE_NOTE_GAIN).toBeCloseTo(1 / Math.sqrt(6), 9);
    });
});

describe('notesHeard', () => {
    it('drops a note outside hearing so the rest are levelled as the smaller chord they are', () => {
        const heard = notesHeard([200, 400, 600, 30000], halfway(4));
        expect(heard.map(({ hz }) => hz)).toEqual([200, 400, 600]);

        const gains = noteGains(
            heard.map(({ volume }) => volume),
            heard.length,
        );
        for (const gain of gains) expect(gain).toBeCloseTo(1 / 3, 9);
    });
});

describe('chordGain', () => {
    it('leaves a chord at the loudness its notes alone make it, halfway up', () => {
        expect(chordGain(DEFAULT_CHORD_VOLUME)).toBeCloseTo(1, 9);
    });

    it('is silent at the bottom and four times at the top', () => {
        expect(chordGain(0)).toBe(0);
        expect(chordGain(1)).toBeCloseTo(4, 9);
    });

    it('tracks loudness rather than amplitude, so a quarter of the fader is a quarter of halfway', () => {
        expect(chordGain(0.25)).toBeCloseTo(chordGain(0.5) / 4, 9);
        expect(chordGain(0.75)).toBeCloseTo(2.25, 9);
    });
});

describe('fullScaleChordVolume', () => {
    it('stands five sixths up for a chord reaching no further than the output volume at 0.6', () => {
        expect(fullScaleChordVolume(0.6, peakFactorOf(halfway(3), 3, shapeOf('sine')))).toBeCloseTo(5 / 6, 9);
    });

    it('stands exactly halfway with the output at full, so any boost passes full scale', () => {
        expect(fullScaleChordVolume(1, peakFactorOf(halfway(3), 3, shapeOf('sine')))).toBeCloseTo(0.5, 9);
    });

    it('comes down the fader as the chord reaches further past the output volume', () => {
        const twelve = peakFactorOf(halfway(12), 12, shapeOf('sine'));
        expect(fullScaleChordVolume(DEFAULT_PLAYER_SETTINGS.volume, twelve)).toBeCloseTo(
            1 / (2 * 0.45 * Math.sqrt(2)),
            9,
        );
    });

    it('marks nothing while the whole fader fits under full scale', () => {
        const three = peakFactorOf(halfway(3), 3, shapeOf('sine'));
        expect(fullScaleChordVolume(DEFAULT_PLAYER_SETTINGS.volume, three)).toBeNull();
        expect(fullScaleChordVolume(0.5, three)).toBeNull();
        expect(fullScaleChordVolume(0.25, peakFactorOf(halfway(12), 12, shapeOf('sine')))).toBeNull();
    });

    it('marks nothing while there is no chord to pass full scale', () => {
        expect(fullScaleChordVolume(1, peakFactorOf([], 0, shapeOf('sine')))).toBeNull();
    });
});

/**
 * What one setting of a parameter came to, whether it was set outright or ramped onto.
 */
type ParamMove = { to: number; at: number };

/**
 * A parameter of the output stand-in, remembering every move asked of it.
 *
 * A ramp arrives at once here, since nothing is heard and no time passes, so reading the value back
 * gives what the graph was last asked for rather than what it would be part-way through.
 */
class ParamUnderTest {
    value: number;
    readonly moves: ParamMove[] = [];

    constructor(value: number) {
        this.value = value;
    }

    setValueAtTime(to: number, at: number): void {
        this.value = to;
        this.moves.push({ to, at });
    }

    linearRampToValueAtTime(to: number, at: number): void {
        this.value = to;
        this.moves.push({ to, at });
    }

    exponentialRampToValueAtTime(to: number, at: number): void {
        this.value = to;
        this.moves.push({ to, at });
    }

    setTargetAtTime(to: number, at: number): void {
        this.value = to;
        this.moves.push({ to, at });
    }

    cancelScheduledValues(): void {}
}

class NodeUnderTest {
    connectedTo: NodeUnderTest[] = [];
    disconnects = 0;

    connect(to: NodeUnderTest): void {
        this.connectedTo.push(to);
    }

    disconnect(): void {
        this.disconnects += 1;
    }
}

class GainUnderTest extends NodeUnderTest {
    gain = new ParamUnderTest(1);
}

class OscillatorUnderTest extends NodeUnderTest {
    frequency = new ParamUnderTest(0);
    type = 'sine';
    wave: unknown = null;
    started = false;
    stoppedAt: number | null = null;

    setPeriodicWave(wave: unknown): void {
        this.wave = wave;
        this.type = 'custom';
    }

    start(): void {
        this.started = true;
    }

    stop(at: number): void {
        this.stoppedAt = at;
    }

    addEventListener(): void {}
}

/** The Web Audio output stood in for, since the test environment carries no audio of its own. */
class ContextUnderTest {
    currentTime = 0;
    sampleRate = 48000;
    state = 'running';
    destination = new NodeUnderTest();
    readonly oscillators: OscillatorUnderTest[] = [];
    readonly gains: GainUnderTest[] = [];

    createGain(): GainUnderTest {
        const gain = new GainUnderTest();
        this.gains.push(gain);
        return gain;
    }

    createOscillator(): OscillatorUnderTest {
        const oscillator = new OscillatorUnderTest();
        this.oscillators.push(oscillator);
        return oscillator;
    }

    createAnalyser(): NodeUnderTest & { fftSize: number } {
        return Object.assign(new NodeUnderTest(), { fftSize: 0 });
    }

    createPeriodicWave(cosines: Float32Array): { held: number } {
        return { held: cosines.length };
    }

    resume(): void {}

    close(): void {}
}

/** The player driving a stand-in for the output, with that stand-in to read the graph out of. */
function playerUnderTest(
    settings: Partial<PlayerSettings> = {},
    sounds: CustomSound[] = [],
): { player: ChordPlayer; audio: ContextUnderTest } {
    let audio: ContextUnderTest | null = null;
    const original = globalThis.AudioContext;
    globalThis.AudioContext = function () {
        audio = new ContextUnderTest();
        return audio;
    } as unknown as typeof AudioContext;

    const player = new ChordPlayer({ ...DEFAULT_PLAYER_SETTINGS, ...settings }, sounds);
    player.play([200, 300]);
    globalThis.AudioContext = original;
    return { player, audio: audio! };
}

const harmonicAt = (multiple: number, decibels: number): Harmonic => ({ multiple, decibels });

/** A sound whose harmonics stand at whole multiples, so one wave carries a note of it. */
const WHOLE_MULTIPLES: CustomSound = {
    id: 'whole',
    name: 'whole multiples',
    harmonics: [harmonicAt(1, 0), harmonicAt(2, -6), harmonicAt(3, -12)],
};

/** A sound with a harmonic off the whole multiples, so a note of it beats against itself. */
const OFF_THE_WHOLE_NUMBERS: CustomSound = {
    id: 'off',
    name: 'off the whole numbers',
    harmonics: [harmonicAt(1, 0), harmonicAt(2.01, -6), harmonicAt(5, -12)],
};

describe('what carries a note', () => {
    it('builds one oscillator per note for a sound the output already carries', () => {
        const { audio } = playerUnderTest({ sound: 'triangle' });
        expect(audio.oscillators).toHaveLength(2);
        for (const oscillator of audio.oscillators) expect(oscillator.type).toBe('triangle');
        expect(audio.oscillators.map(({ frequency }) => frequency.value)).toEqual([200, 300]);
    });

    it('builds one oscillator per note for a sound whose harmonics stand at whole multiples', () => {
        const { audio } = playerUnderTest({ sound: WHOLE_MULTIPLES.id }, [WHOLE_MULTIPLES]);
        expect(audio.oscillators).toHaveLength(2);
        for (const oscillator of audio.oscillators) expect(oscillator.type).toBe('custom');
        expect(audio.oscillators.map(({ frequency }) => frequency.value)).toEqual([200, 300]);
    });

    it('shares one wave between the notes of a chord', () => {
        const { audio } = playerUnderTest({ sound: WHOLE_MULTIPLES.id }, [WHOLE_MULTIPLES]);
        const [one, other] = audio.oscillators;
        expect(one.wave).toBe(other.wave);
    });

    it('builds one oscillator per harmonic where a harmonic stands off the whole numbers', () => {
        const { audio } = playerUnderTest({ sound: OFF_THE_WHOLE_NUMBERS.id }, [
            OFF_THE_WHOLE_NUMBERS,
        ]);
        expect(audio.oscillators).toHaveLength(6);
        expect(audio.oscillators.map(({ frequency }) => frequency.value)).toEqual([
            200, 200 * 2.01, 1000, 300, 300 * 2.01, 1500,
        ]);
        for (const oscillator of audio.oscillators) expect(oscillator.type).toBe('sine');
    });

    it('sets each harmonic of a bank to the level it was placed at', () => {
        const { audio } = playerUnderTest({ sound: OFF_THE_WHOLE_NUMBERS.id }, [
            OFF_THE_WHOLE_NUMBERS,
        ]);
        const levels = audio.oscillators
            .slice(0, 3)
            .map((oscillator) => (oscillator.connectedTo[0] as GainUnderTest).gain.value);
        expect(levels[0]).toBeCloseTo(1, 9);
        expect(levels[1]).toBeCloseTo(amplitudeOfDecibels(-6), 9);
        expect(levels[2]).toBeCloseTo(amplitudeOfDecibels(-12), 9);
    });

    it('sheds the harmonics of a bank that would reach half the sample rate', () => {
        const high: CustomSound = {
            id: 'high',
            name: 'reaching high',
            harmonics: [harmonicAt(1, 0), harmonicAt(100.5, -6)],
        };
        const { audio } = playerUnderTest({ sound: high.id }, [high]);
        // The lower note carries the high harmonic and the higher note sheds it, since at 300 hertz
        // it would pass half the sample rate.
        expect(audio.oscillators.map(({ frequency }) => frequency.value)).toEqual([
            200, 200 * 100.5, 300,
        ]);
    });
});

describe('sliding a chord of a sound built harmonic by harmonic', () => {
    it('ramps every oscillator of a note onto where that harmonic arrives', () => {
        const { player, audio } = playerUnderTest({ sound: OFF_THE_WHOLE_NUMBERS.id }, [
            OFF_THE_WHOLE_NUMBERS,
        ]);
        player.soundAtFrequencies([210, 320], NOTES_ALONE, 0.1);

        // The notes are paired by nearest pitch, so 200 slides to 210 and 300 to 320, and every
        // harmonic of each note goes with it.
        expect(audio.oscillators.slice(0, 3).map(({ frequency }) => frequency.value)).toEqual([
            210, 210 * 2.01, 1050,
        ]);
        expect(audio.oscillators.slice(3, 6).map(({ frequency }) => frequency.value)).toEqual([
            320, 320 * 2.01, 1600,
        ]);
    });

    it('pairs the notes by where they stand rather than by any one harmonic of them', () => {
        const { player, audio } = playerUnderTest({ sound: OFF_THE_WHOLE_NUMBERS.id }, [
            OFF_THE_WHOLE_NUMBERS,
        ]);
        player.soundAtFrequencies([310, 210], NOTES_ALONE, 0.1);
        expect(audio.oscillators[0].frequency.value).toBe(210);
        expect(audio.oscillators[3].frequency.value).toBe(310);
    });

    it('ramps every oscillator of a note of a sound the output already carries too', () => {
        const { player, audio } = playerUnderTest({ sound: 'triangle' });
        player.soundAtFrequencies([210, 320], NOTES_ALONE, 0.1);
        expect(audio.oscillators.map(({ frequency }) => frequency.value)).toEqual([210, 320]);
    });
});

describe('changing the sound under a chord that is sounding', () => {
    it('leaves the note gains and the chord gain exactly where they stand', () => {
        const { player, audio } = playerUnderTest({ sound: 'triangle' });
        const noteGainsBefore = audio.oscillators.map(
            (oscillator) => (oscillator.connectedTo[0] as GainUnderTest).gain.value,
        );
        const chord = audio.oscillators[0].connectedTo[0].connectedTo[0] as GainUnderTest;
        const chordGainBefore = chord.gain.value;
        const movesBefore = chord.gain.moves.length;

        player.update(
            { ...DEFAULT_PLAYER_SETTINGS, sound: OFF_THE_WHOLE_NUMBERS.id },
            [OFF_THE_WHOLE_NUMBERS],
        );

        expect(chord.gain.value).toBe(chordGainBefore);
        expect(chord.gain.moves).toHaveLength(movesBefore);
        const notes = audio.gains.filter((gain) => gain.connectedTo.includes(chord));
        expect(notes.map(({ gain }) => gain.value)).toEqual(noteGainsBefore);
    });

    it('replaces what carries every note, building the bank the new sound asks for', () => {
        const { player, audio } = playerUnderTest({ sound: 'triangle' });
        const [wasOne, wasOther] = audio.oscillators;

        player.update(
            { ...DEFAULT_PLAYER_SETTINGS, sound: OFF_THE_WHOLE_NUMBERS.id },
            [OFF_THE_WHOLE_NUMBERS],
        );

        expect(wasOne.stoppedAt).toBe(0);
        expect(wasOther.stoppedAt).toBe(0);
        expect(audio.oscillators).toHaveLength(8);
        expect(audio.oscillators.slice(2).map(({ frequency }) => frequency.value)).toEqual([
            200, 200 * 2.01, 1000, 300, 300 * 2.01, 1500,
        ]);
    });

    it('rebuilds nothing while the sounding sound holds the harmonics it already held', () => {
        const { player, audio } = playerUnderTest({ sound: OFF_THE_WHOLE_NUMBERS.id }, [
            OFF_THE_WHOLE_NUMBERS,
        ]);
        const built = audio.oscillators.length;

        player.update({ ...DEFAULT_PLAYER_SETTINGS, sound: OFF_THE_WHOLE_NUMBERS.id, volume: 0.6 }, [
            { ...OFF_THE_WHOLE_NUMBERS, harmonics: [...OFF_THE_WHOLE_NUMBERS.harmonics] },
        ]);

        expect(audio.oscillators).toHaveLength(built);
    });

    it('rebuilds once a harmonic of the sounding sound is moved', () => {
        const { player, audio } = playerUnderTest({ sound: OFF_THE_WHOLE_NUMBERS.id }, [
            OFF_THE_WHOLE_NUMBERS,
        ]);
        const built = audio.oscillators.length;

        player.update({ ...DEFAULT_PLAYER_SETTINGS, sound: OFF_THE_WHOLE_NUMBERS.id }, [
            { ...OFF_THE_WHOLE_NUMBERS, harmonics: [harmonicAt(1, 0), harmonicAt(3.5, -6)] },
        ]);

        expect(audio.oscillators.length).toBe(built + 4);
        expect(audio.oscillators.slice(built).map(({ frequency }) => frequency.value)).toEqual([
            200, 700, 300, 1050,
        ]);
    });

    it('plays an edited sound from its own harmonics rather than from the wave it used to be', () => {
        const { player, audio } = playerUnderTest({ sound: WHOLE_MULTIPLES.id }, [WHOLE_MULTIPLES]);
        const wasWave = audio.oscillators[0].wave;

        player.update({ ...DEFAULT_PLAYER_SETTINGS, sound: WHOLE_MULTIPLES.id }, [
            { ...WHOLE_MULTIPLES, harmonics: [harmonicAt(1, 0), harmonicAt(9, -3)] },
        ]);

        const rebuilt = audio.oscillators[audio.oscillators.length - 1];
        expect(rebuilt.wave).not.toBe(wasWave);
        expect((rebuilt.wave as { held: number }).held).toBe(10);
    });
});

describe('how far the chord now sounding reaches', () => {
    it('reads through the sound it is being played on', () => {
        const { player } = playerUnderTest({ sound: WHOLE_MULTIPLES.id }, [WHOLE_MULTIPLES]);
        expect(player.peakFactor()).toBeCloseTo(
            peakFactorOf(halfway(2), 2, shapeOfCustomSound(WHOLE_MULTIPLES)),
            9,
        );
    });
});
