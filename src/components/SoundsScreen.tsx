import { useMemo } from 'react';
import { ratioToCents } from '../lib/cents';
import { noteFrequencies } from '../lib/chordPlayer';
import { baseNoteAnchor } from '../lib/chordRepresentation';
import { partialsOf } from '../lib/customSound';
import { readFixedNoteExpression } from '../lib/noteExpression';
import { centsOfNotes, parseChordInput } from '../lib/parseChordInput';
import { YOUR_CHORD } from '../lib/soundedChord';
import type { Player } from '../lib/usePlayer';
import { useDissonanceCurve } from '../hooks/useDissonanceCurve';
import { useGraphView, type GraphView, type GraphViewLimits } from '../hooks/useGraphView';
import { loudnessOf } from '../store/rememberedState';
import { useActiveTab, useAppState, useDispatch } from '../store/useStore';
import { DissonanceCurve } from './DissonanceCurve';
import { HarmonicView } from './HarmonicView';
import { SoundPicker } from './SoundPicker';
import { SoundPlayButton, type SoundPlayFace } from './SoundPlayButton';

/** The stretch of multiples the harmonic panel may show, and how far it opens on. */
const MULTIPLE_LIMITS: GraphViewLimits = { widestSpan: 64, narrowestSpan: 0.25 };
const MULTIPLES_OPEN_ON: GraphView = { leftEdge: 0, span: 16 };

/** The stretch of intervals the curve may show, in cents, and how far it opens on. */
const INTERVAL_LIMITS: GraphViewLimits = { widestSpan: 2400, narrowestSpan: 50 };
const INTERVALS_OPEN_ON: GraphView = { leftEdge: 0, span: 1200 };

/**
 * The screen a sound is built on: the sound being edited, its harmonics, and how rough it is.
 *
 * The two panels stand one above the other and each is moved along on its own, since one counts
 * multiples of the note and the other counts cents between two copies of the sound.
 *
 * The live sound is not part of what the page remembers, so it is handed down as the Sound View's
 * is.
 */
export function SoundsScreen({ player }: { player: Player }) {
    const { sounds, editingSoundId, player: settings, concertPitchHz } = useAppState();
    const tab = useActiveTab();
    const dispatch = useDispatch();

    const editing = sounds.find((sound) => sound.id === editingSoundId) ?? null;

    const multiples = useGraphView(MULTIPLE_LIMITS, MULTIPLES_OPEN_ON);
    const intervals = useGraphView(INTERVAL_LIMITS, INTERVALS_OPEN_ON);

    const partials = useMemo(() => (editing ? partialsOf(editing) : []), [editing]);
    const curve = useDissonanceCurve(partials, intervals.view);

    // The chord this screen hands to the output is the one the tab in front sounds, read from that
    // tab's own fields exactly as the Chords screen reads them.
    const baseHz = useMemo(
        () => readFixedNoteExpression(tab.referenceText, concertPitchHz).hz,
        [tab.referenceText, concertPitchHz],
    );
    const chordFrequencies = useMemo(() => {
        if (baseHz === null) return [];
        const parsed = parseChordInput(tab.chordText, baseHz, concertPitchHz, {
            baseNote: baseNoteAnchor(tab.referenceText, concertPitchHz) ?? undefined,
            bendCents: tab.bendCents,
        });
        return parsed.notes ? noteFrequencies(centsOfNotes(parsed.notes), baseHz) : [];
    }, [tab.chordText, tab.referenceText, tab.bendCents, baseHz, concertPitchHz]);

    const soundingCents = useMemo(
        () =>
            baseHz === null ? [] : player.soundingFrequencies.map((hz) => ratioToCents(hz / baseHz)),
        [baseHz, player.soundingFrequencies],
    );

    const face: SoundPlayFace =
        player.sounding === null
            ? 'nothing sounding'
            : settings.sound === editingSoundId
              ? 'on this sound'
              : 'on another sound';

    // Handing the output to this sound is one change either way; with nothing sounding the tab's
    // chord is struck on it as well, so the reader hears what they are building at once.
    const hearThisSound = () => {
        if (!editing) return;
        dispatch({ type: 'setPlayerSettings', player: { ...settings, sound: editing.id } });
        if (player.sounding === null) player.play(YOUR_CHORD, chordFrequencies, loudnessOf(tab));
    };

    return (
        <div className="sounds-screen card" data-testid="sounds-screen">
            <div className="sounds-screen__head">
                <SoundPlayButton
                    soundName={editing?.name ?? 'no sound'}
                    face={face}
                    unavailable={editing === null}
                    onPress={hearThisSound}
                />
                <SoundPicker />
            </div>

            {editing === null ? (
                <p className="sounds-screen__empty" data-testid="no-sound-open">
                    No sound of your own yet. Take a copy of one from + new sound.
                </p>
            ) : (
                <>
                    <HarmonicView
                        key={editing.id}
                        harmonics={editing.harmonics}
                        view={multiples.view}
                        onPlace={(at, multiple, decibels) =>
                            dispatch({
                                type: 'placeHarmonic',
                                id: editing.id,
                                at,
                                multiple,
                                decibels,
                            })
                        }
                        onAdd={(multiple, decibels) =>
                            dispatch({ type: 'addHarmonic', id: editing.id, multiple, decibels })
                        }
                        onDelete={(at) =>
                            dispatch({ type: 'deleteHarmonic', id: editing.id, at })
                        }
                        onPan={multiples.panBy}
                        onWheel={multiples.onWheel}
                        onBringIntoView={multiples.bringIntoView}
                        concertPitchHz={concertPitchHz}
                    />

                    <DissonanceCurve
                        curve={curve}
                        view={intervals.view}
                        soundingCents={soundingCents}
                        onPan={intervals.panBy}
                        onWheel={intervals.onWheel}
                    />
                </>
            )}
        </div>
    );
}
