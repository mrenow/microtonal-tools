export type SearchSettings = {
    chordText: string;
    integerLimit: number;
    toleranceCents: number;
    referenceHz: number;
};

type ChordInputProps = {
    settings: SearchSettings;
    onChange: (settings: SearchSettings) => void;
};

export function ChordInput({ settings, onChange }: ChordInputProps) {
    const update = (patch: Partial<SearchSettings>) => onChange({ ...settings, ...patch });

    return (
        <div className="controls">
            <label className="field field--chord">
                <span className="field__label">Chord in cents</span>
                <input
                    value={settings.chordText}
                    onChange={(event) => update({ chordText: event.target.value })}
                    placeholder="100, 150, 500, 1200"
                    spellCheck={false}
                    autoComplete="off"
                    data-testid="chord-input"
                />
            </label>

            <label className="field field--number">
                <span className="field__label">Integer limit</span>
                <input
                    type="number"
                    min={1}
                    max={512}
                    step={1}
                    value={settings.integerLimit}
                    onChange={(event) => update({ integerLimit: Number(event.target.value) })}
                    data-testid="integer-limit"
                />
            </label>

            <label className="field field--number">
                <span className="field__label">Tolerance (cents)</span>
                <input
                    type="number"
                    min={0}
                    max={100}
                    step={1}
                    value={settings.toleranceCents}
                    onChange={(event) => update({ toleranceCents: Number(event.target.value) })}
                    data-testid="tolerance"
                />
            </label>

            <label className="field field--reference">
                <span className="field__label">0 cents = Hz</span>
                <input
                    type="number"
                    min={1}
                    step="any"
                    value={settings.referenceHz}
                    onChange={(event) => update({ referenceHz: Number(event.target.value) })}
                    data-testid="reference-hz"
                />
            </label>
        </div>
    );
}
