import { useEffect, useRef, useState } from 'react';
import { labelNamingHotkey } from '../lib/hotkeys';
import { useAppState, useDispatch } from '../store/useStore';
import { ChordTabButton } from './ChordTabButton';

/** How many tabs a control acts on, in the words a label uses for them. */
const countOfTabs = (count: number): string => `${count} tab${count === 1 ? '' : 's'}`;

/** The condition copying and pasting tabs from the keyboard act under. */
const AFTER_PRESSING_A_TAB = 'after pressing a tab';

type TabStripProps = {
    /** Name each tab shows, keyed by tab id. */
    namesById: Record<string, string>;
};

export function TabStrip({ namesById }: TabStripProps) {
    const { tabs, activeTabId, selectedTabIds, copiedTabs } = useAppState();
    const dispatch = useDispatch();
    const [draggingId, setDraggingId] = useState<string | null>(null);

    const previousTab = labelNamingHotkey('Previous chord tab', 'previousTab');
    const nextTab = labelNamingHotkey('Next chord tab', 'nextTab');
    const addBeside = labelNamingHotkey('Add a copy of this tab just after it', 'newTab');
    const copyTabs = labelNamingHotkey(
        `Copy ${countOfTabs(selectedTabIds.length)}`,
        'copyTabs',
        AFTER_PRESSING_A_TAB,
    );
    const pasteTabs = labelNamingHotkey(
        `Paste ${countOfTabs(copiedTabs.length)} after the last picked out`,
        'pasteTabs',
        AFTER_PRESSING_A_TAB,
    );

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
                aria-label={previousTab}
                title={previousTab}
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
                aria-label={nextTab}
                title={nextTab}
            >
                ›
            </button>

            <button
                type="button"
                className="tab-step"
                onClick={() => dispatch({ type: 'copySelectedTabs' })}
                aria-label={copyTabs}
                title={copyTabs}
                data-testid="copy-tabs"
            >
                ⧉
            </button>

            <button
                type="button"
                className="tab-step"
                disabled={copiedTabs.length === 0}
                onClick={() => dispatch({ type: 'pasteTabs' })}
                aria-label={pasteTabs}
                title={pasteTabs}
                data-testid="paste-tabs"
            >
                ⎘
            </button>

            <button
                type="button"
                className="tab-add"
                onClick={() => dispatch({ type: 'addTab' })}
                aria-label={addBeside}
                title={addBeside}
                data-testid="add-tab-beside"
            >
                +
            </button>
        </div>
    );
}
