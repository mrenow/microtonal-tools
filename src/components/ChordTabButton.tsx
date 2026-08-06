import { useEffect, useRef, useState } from 'react';
import { writeBeats } from '../lib/beats';
import { seriesColor } from '../lib/seriesColors';
import { useDismiss } from '../lib/useDismiss';
import type { ChordTab } from '../store/rememberedState';
import { useDispatch } from '../store/useStore';
import { TabColors } from './TabColors';

type ChordTabButtonProps = {
    tab: ChordTab;
    name: string;
    inFront: boolean;
    pickedOut: boolean;
    dragging: boolean;
    /** Where this tab stands, so a tab dropped on it lands here. */
    index: number;
    onDragging: (id: string | null) => void;
};

/**
 * One tab in the strip: its name over its colour and how long it is held.
 *
 * The name of the tab already in front is pressed to rename it, and the colour is pressed to
 * colour every picked-out tab, so a tab is worked on where it is rather than elsewhere on the page.
 */
export function ChordTabButton({
    tab,
    name,
    inFront,
    pickedOut,
    dragging,
    index,
    onDragging,
}: ChordTabButtonProps) {
    const dispatch = useDispatch();
    const [renaming, setRenaming] = useState(false);
    const [typed, setTyped] = useState(name);
    // The strip scrolls, which would clip anything drawn below a tab, so the colours are placed
    // against the window rather than against the tab.
    const [colouring, setColouring] = useState<{ left: number; top: number } | null>(null);
    const field = useRef<HTMLInputElement | null>(null);
    const colours = useDismiss<HTMLSpanElement>(colouring !== null, () => setColouring(null));

    useEffect(() => {
        if (renaming) field.current?.select();
    }, [renaming]);

    const startRenaming = () => {
        setTyped(tab.name ?? '');
        setRenaming(true);
    };

    const keepName = () => {
        setRenaming(false);
        dispatch({ type: 'setTabName', name: typed.trim() || null });
    };

    return (
        <div
            role="tab"
            tabIndex={0}
            aria-selected={inFront}
            className={`tab${inFront ? ' tab--active' : ''}${pickedOut ? ' tab--picked' : ''}${
                dragging ? ' tab--dragging' : ''
            }`}
            style={{ '--tab-color': seriesColor(tab.colorSlot) } as React.CSSProperties}
            onClick={(event) =>
                dispatch({
                    type: 'selectTab',
                    id: tab.id,
                    add: event.metaKey || event.ctrlKey,
                    through: event.shiftKey,
                })
            }
            onKeyDown={(event) => {
                if (event.target !== event.currentTarget) return;
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    dispatch({ type: 'selectTab', id: tab.id });
                }
            }}
            draggable={!renaming}
            onDragStart={(event) => {
                onDragging(tab.id);
                event.dataTransfer.setData('text/plain', tab.id);
                event.dataTransfer.effectAllowed = 'move';
            }}
            onDragEnd={() => onDragging(null)}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
                event.preventDefault();
                const moved = event.dataTransfer.getData('text/plain');
                if (moved) dispatch({ type: 'moveTab', id: moved, toIndex: index });
                onDragging(null);
            }}
        >
            <span className="tab__lines">
                {renaming ? (
                    <input
                        ref={field}
                        className="tab__rename"
                        value={typed}
                        placeholder={name}
                        aria-label="Name this tab"
                        spellCheck={false}
                        autoComplete="off"
                        onChange={(event) => setTyped(event.target.value)}
                        onBlur={keepName}
                        onClick={(event) => event.stopPropagation()}
                        onKeyDown={(event) => {
                            event.stopPropagation();
                            if (event.key === 'Enter') keepName();
                            if (event.key === 'Escape') setRenaming(false);
                        }}
                        data-testid="rename-tab"
                    />
                ) : (
                    <span
                        className="tab__name"
                        // Renaming is reached through the tab in front, so one press never both
                        // moves the reader to a tab and opens its name for editing.
                        onClick={inFront ? startRenaming : undefined}
                        title={inFront ? 'Press to rename this tab' : undefined}
                    >
                        {name}
                    </span>
                )}

                <span className="tab__under" ref={colours}>
                    <button
                        type="button"
                        className="tab__swatch"
                        aria-expanded={colouring !== null}
                        aria-label="Colour the picked-out tabs"
                        title="Colour the picked-out tabs"
                        onClick={(event) => {
                            event.stopPropagation();
                            // Placed under the whole tab, so the colours never cover the tab beside it.
                            const at = event.currentTarget.closest('.tab')!.getBoundingClientRect();
                            setColouring(colouring ? null : { left: at.left, top: at.bottom + 6 });
                        }}
                        data-testid="tab-swatch"
                    />
                    <span className="tab__beats">{writeBeats(tab.beats)}</span>

                    {colouring && (
                        <div
                            className="tab__colours"
                            style={{ left: colouring.left, top: colouring.top }}
                            onClick={(event) => event.stopPropagation()}
                        >
                            <TabColors onPicked={() => setColouring(null)} />
                        </div>
                    )}
                </span>
            </span>
        </div>
    );
}
