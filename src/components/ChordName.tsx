type ChordNameProps = {
    /** The notes the chord is made of. */
    steps: string;
    /** The scale those notes are counted on, set apart from them, or null for a chord on none. */
    scale?: string | null;
    /** What hovering the name gives, which is the chord written out in full where one is drawn. */
    title?: string;
};

/** A chord as it reads wherever one is named, its scale set apart from the notes. */
export function ChordName({ steps, scale, title }: ChordNameProps) {
    return (
        <span className="chord-name" title={title}>
            {steps}
            {scale && <span className="chord-name__scale">{scale}</span>}
        </span>
    );
}
