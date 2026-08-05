type HistoryListProps = {
    /** Chord entries this tab has held, oldest first. */
    history: string[];
    currentChordText: string;
    onLoad: (chordText: string) => void;
};

export function HistoryList({ history, currentChordText, onLoad }: HistoryListProps) {
    const newestFirst = [...history].reverse();

    return (
        <div className="history" data-testid="history">
            {newestFirst.length === 0 ? (
                <p className="history__empty">
                    Chords you type land here once they read as cent values.
                </p>
            ) : (
                <ol className="history__list">
                    {newestFirst.map((chordText, index) => (
                        <li key={`${index}-${chordText}`}>
                            <button
                                type="button"
                                className={`history__entry${
                                    chordText === currentChordText ? ' history__entry--current' : ''
                                }`}
                                onClick={() => onLoad(chordText)}
                                title="Put this chord back in the input"
                            >
                                {chordText}
                            </button>
                        </li>
                    ))}
                </ol>
            )}
        </div>
    );
}
