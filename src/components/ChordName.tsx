type ChordNameProps = {
    /** The notes the chord is made of. */
    steps: string;
    /** The scale those notes are counted on, set apart from them, or null for a chord on none. */
    scale?: string | null;
};

/** A chord as it reads wherever one is named, its scale set apart from the notes. */
export function ChordName({ steps, scale }: ChordNameProps) {
    return (
        <span className="chord-name">
            {steps}
            {scale && <span className="chord-name__scale">{scale}</span>}
        </span>
    );
}
