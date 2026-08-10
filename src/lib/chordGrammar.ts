/**
 * The shapes a chord may be written in, one kind of node per shape in [GRAMMAR.md](../../GRAMMAR.md).
 *
 * Reading a chord comes to one of these trees; sounding it is a fold over the tree; writing it back
 * out is one walk that prints a node as canonical text. So the shape a chord was written in survives
 * the reading, and nothing has to work it out from the text a second time.
 *
 * Every leaf carries the text it is written as, so a term keeps the spelling it was typed in — the
 * case of `440hz`, the digits of `0400` — and the printer has nothing to guess.
 */

/** How far a note is moved from the pitch it was written against, hung on the end of that pitch. */
export type Offset = {
    /** The offset as it is written, its sign and any unit included: `+40`, `-3.5hz`. */
    text: string;
    /** How far it moves: steps of the scale in force, or hertz of the pitch it moves from. */
    value: number;
    /** Whether it is counted in hertz rather than in steps. */
    inHertz: boolean;
};

/** A list of terms, which is what a chord field holds and what stands inside a group. */
export type ChordNode = { kind: 'chord'; terms: TermNode[] };

/** One whole number of a chord of whole numbers, with the offsets written on its end. */
export type WholeNumberNode = {
    /** The digits as they are written. */
    digits: string;
    /** The whole number those digits stand for. */
    integer: number;
    offsets: Offset[];
};

/**
 * A chord of whole numbers, one note per number, on the pitch its first number stands on.
 *
 * Two numbers or more, parted by colons: one number on its own says nothing its pitch does not
 * already say, and a whole number carrying no colon is a step of the scale in force.
 */
export type RatioChordNode = {
    kind: 'ratioChord';
    numbers: WholeNumberNode[];
    /** The term it sits on, which must name one pitch, or null for a chord counting from the pitch around it. */
    pitch: TermNode | null;
};

/** Terms counting from a pitch named after an `@`. */
export type AnchoredNode = { kind: 'anchored'; terms: ChordNode; pitch: TermNode };

/** A bracketed run of terms, counted on a scale of its own where divisions lead the brackets. */
export type GroupNode = {
    kind: 'group';
    /** The divisions leading the brackets as they are written, or null where none lead them. */
    divisions: string | null;
    chord: ChordNode;
};

/** A plain number of steps of the scale in force. */
export type StepNode = { kind: 'step'; text: string; steps: number };

/** A move from the note before it, written behind a plus. */
export type FromPreviousNode = {
    kind: 'fromPrevious';
    text: string;
    value: number;
    inHertz: boolean;
};

/** One interval as a ratio of whole numbers. */
export type RatioNode = { kind: 'ratio'; text: string; top: number; bottom: number };

/** A pitch given as a frequency, which names that pitch wherever it is read. */
export type HertzNode = { kind: 'hertz'; text: string; hz: number };

/**
 * A note name carrying its octave, which names one pitch wherever it is read.
 *
 * The pitch is held as its step of the semitone numbering rather than as a frequency, since which
 * frequency that step stands at is settled by the concert pitch the reader has set, while this is
 * settled about the text alone.
 */
export type NoteNameNode = { kind: 'noteName'; text: string; midi: number };

/** A note name carrying no octave, which takes the first note of that name above the one before it. */
export type NoteClassNode = { kind: 'noteClass'; text: string; semitones: number };

/** A pitch with an offset hung on its end. */
export type TweakedNode = { kind: 'tweaked'; pitch: PitchNode; offset: Offset };

/**
 * A written form handed in from outside the reading, carried exactly as it stands.
 *
 * The tab's base note arrives as text and may be anything a reader has typed into that field, so a
 * form this reader cannot account for still has to be carried through the names built around it.
 */
export type LiteralNode = { kind: 'literal'; text: string };

/** Everything that may stand where one pitch stands, a bracketed run of terms among them. */
export type PitchNode =
    | StepNode
    | FromPreviousNode
    | RatioNode
    | HertzNode
    | NoteNameNode
    | NoteClassNode
    | TweakedNode
    | GroupNode
    | LiteralNode;

/** Everything that may stand as one term of a chord. */
export type TermNode = RatioChordNode | AnchoredNode | PitchNode;
