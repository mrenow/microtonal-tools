import { useEffect, useRef, useState } from 'react';
import { writeBeats } from '../lib/beats';
import { hotkeyTextFor } from '../lib/hotkeys';
import { seriesColor } from '../lib/seriesColors';
import { useAppState, useDispatch } from '../store/useStore';

type TabStripProps = {
    /** Name each tab shows, keyed by tab id. */
    namesById: Record<string, string>;
};

export function TabStrip({ namesById }: TabStripProps) {
    const { tabs, activeTabId } = useAppState();
    const dispatch = useDispatch();
    const [draggingId, setDraggingId] = useState<string | null>(null);
    const activeRef = useRef<HTMLButtonElement | null>(null);

    // The strip scrolls, so the tab in front is brought within sight however it was reached.
    useEffect(() => {
        activeRef.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }, [activeTabId, tabs.length]);

    return (
        <div className="tab-strip" data-testid="tab-strip">
            <button
                type="button"
                className="tab-step"
                onClick={() => dispatch({ type: 'stepTab', by: -1 })}
                aria-label="Previous chord tab"
                title={`Previous chord tab (${hotkeyTextFor('previousTab')})`}
            >
                ‹
            </button>

            <ul className="tab-list" role="tablist">
                {tabs.map((tab, index) => (
                    <li key={tab.id} role="presentation">
                        <button
                            type="button"
                            role="tab"
                            ref={tab.id === activeTabId ? activeRef : undefined}
                            aria-selected={tab.id === activeTabId}
                            className={`tab${tab.id === activeTabId ? ' tab--active' : ''}${
                                draggingId === tab.id ? ' tab--dragging' : ''
                            }`}
                            style={{ '--tab-color': seriesColor(tab.colorSlot) } as React.CSSProperties}
                            onClick={() => dispatch({ type: 'selectTab', id: tab.id })}
                            draggable
                            onDragStart={(event) => {
                                setDraggingId(tab.id);
                                event.dataTransfer.setData('text/plain', tab.id);
                                event.dataTransfer.effectAllowed = 'move';
                            }}
                            onDragEnd={() => setDraggingId(null)}
                            onDragOver={(event) => event.preventDefault()}
                            onDrop={(event) => {
                                event.preventDefault();
                                const moved = event.dataTransfer.getData('text/plain');
                                if (moved) dispatch({ type: 'moveTab', id: moved, toIndex: index });
                                setDraggingId(null);
                            }}
                        >
                            <span className="tab__key" />
                            <span className="tab__lines">
                                <span className="tab__name">{namesById[tab.id] ?? '—'}</span>
                                <span className="tab__beats">
                                    {writeBeats(tab.beats)} {tab.beats === 1 ? 'beat' : 'beats'}
                                </span>
                            </span>
                        </button>
                    </li>
                ))}
                <li role="presentation">
                    <button
                        type="button"
                        className="tab-add tab-add--at-end"
                        onClick={() => dispatch({ type: 'addTab', where: 'end' })}
                        aria-label="Add a chord tab at the end"
                        title="Add a chord tab at the end, keeping how this one searches"
                        data-testid="add-tab-at-end"
                    >
                        +
                    </button>
                </li>
            </ul>

            <button
                type="button"
                className="tab-step"
                onClick={() => dispatch({ type: 'stepTab', by: 1 })}
                aria-label="Next chord tab"
                title={`Next chord tab (${hotkeyTextFor('nextTab')})`}
            >
                ›
            </button>

            <button
                type="button"
                className="tab-add"
                onClick={() => dispatch({ type: 'addTab' })}
                aria-label="Add a chord tab beside this one"
                title="Add a chord tab just after this one, keeping how it searches"
                data-testid="add-tab-beside"
            >
                +
            </button>
        </div>
    );
}
