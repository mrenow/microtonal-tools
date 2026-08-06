import { useEffect, useRef, useState } from 'react';
import { writeBeats } from '../lib/beats';
import { hotkeyTextFor } from '../lib/hotkeys';
import { seriesColor } from '../lib/seriesColors';
import { useAppState, useDispatch } from '../store/useStore';

/** How many tabs a control acts on, in the words a label uses for them. */
const countOfTabs = (count: number): string => `${count} tab${count === 1 ? '' : 's'}`;

type TabStripProps = {
    /** Name each tab shows, keyed by tab id. */
    namesById: Record<string, string>;
};

export function TabStrip({ namesById }: TabStripProps) {
    const { tabs, activeTabId, selectedTabIds, copiedTabs } = useAppState();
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
                                selectedTabIds.includes(tab.id) ? ' tab--picked' : ''
                            }${draggingId === tab.id ? ' tab--dragging' : ''}`}
                            style={{ '--tab-color': seriesColor(tab.colorSlot) } as React.CSSProperties}
                            onClick={(event) =>
                                dispatch({
                                    type: 'selectTab',
                                    id: tab.id,
                                    add: event.metaKey || event.ctrlKey,
                                    through: event.shiftKey,
                                })
                            }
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
                className="tab-step"
                onClick={() => dispatch({ type: 'copySelectedTabs' })}
                aria-label={`Copy ${countOfTabs(selectedTabIds.length)}`}
                title={`Copy ${countOfTabs(selectedTabIds.length)}`}
                data-testid="copy-tabs"
            >
                ⧉
            </button>

            <button
                type="button"
                className="tab-step"
                disabled={copiedTabs.length === 0}
                onClick={() => dispatch({ type: 'pasteTabs' })}
                aria-label={`Paste ${countOfTabs(copiedTabs.length)} after the last picked out`}
                title={`Paste ${countOfTabs(copiedTabs.length)} after the last picked out`}
                data-testid="paste-tabs"
            >
                ⎘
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
