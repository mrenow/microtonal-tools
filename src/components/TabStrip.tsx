import { useEffect, useRef, useState } from 'react';
import { hotkeyTextFor } from '../lib/hotkeys';
import { useAppState, useDispatch } from '../store/useStore';
import { ChordTabButton } from './ChordTabButton';

/** How many tabs a control acts on, in the words a label uses for them. */
const countOfTabs = (count: number): string => `${count} tab${count === 1 ? '' : 's'}`;

/** How a control names the shortcut doing the same thing, and how that shortcut is reached. */
const afterPressingATab = (action: 'copyTabs' | 'pasteTabs'): string =>
    `(${hotkeyTextFor(action)} after pressing a tab)`;

type TabStripProps = {
    /** Name each tab shows, keyed by tab id. */
    namesById: Record<string, string>;
};

export function TabStrip({ namesById }: TabStripProps) {
    const { tabs, activeTabId, selectedTabIds, copiedTabs } = useAppState();
    const dispatch = useDispatch();
    const [draggingId, setDraggingId] = useState<string | null>(null);


    // The strip scrolls, so the tab in front is brought within sight however it was reached.
    const strip = useRef<HTMLUListElement | null>(null);
    useEffect(() => {
        strip.current
            ?.querySelector('.tab--active')
            ?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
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

            <ul className="tab-list" role="tablist" ref={strip}>
                {tabs.map((tab, index) => (
                    <li key={tab.id} role="presentation">
                        <ChordTabButton
                            tab={tab}
                            name={namesById[tab.id] ?? '—'}
                            inFront={tab.id === activeTabId}
                            pickedOut={selectedTabIds.includes(tab.id)}
                            dragging={draggingId === tab.id}
                            index={index}
                            onDragging={setDraggingId}
                        />
                    </li>
                ))}
                <li role="presentation">
                    <button
                        type="button"
                        className="tab-add tab-add--at-end"
                        onClick={() => dispatch({ type: 'addTab', where: 'end' })}
                        aria-label="Add a copy of this tab at the end"
                        title="Add a copy of this tab at the end"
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
                aria-label={`Copy ${countOfTabs(selectedTabIds.length)} ${afterPressingATab('copyTabs')}`}
                title={`Copy ${countOfTabs(selectedTabIds.length)} ${afterPressingATab('copyTabs')}`}
                data-testid="copy-tabs"
            >
                ⧉
            </button>

            <button
                type="button"
                className="tab-step"
                disabled={copiedTabs.length === 0}
                onClick={() => dispatch({ type: 'pasteTabs' })}
                aria-label={`Paste ${countOfTabs(copiedTabs.length)} after the last picked out ${afterPressingATab('pasteTabs')}`}
                title={`Paste ${countOfTabs(copiedTabs.length)} after the last picked out ${afterPressingATab('pasteTabs')}`}
                data-testid="paste-tabs"
            >
                ⎘
            </button>

            <button
                type="button"
                className="tab-add"
                onClick={() => dispatch({ type: 'addTab' })}
                aria-label="Add a copy of this tab just after it"
                title="Add a copy of this tab just after it"
                data-testid="add-tab-beside"
            >
                +
            </button>
        </div>
    );
}
