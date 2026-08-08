import { fireEvent, render, screen } from '@testing-library/react';
import { useReducer } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ProjectMessage } from '../hooks/useProjectMessage';
import { historyReducer, stamping, startingFrom } from '../store/history';
import { MemoryStorage } from '../store/memoryStorage';
import { readSavedProject, saveProject } from '../store/projectLibrary';
import { activeTabOf, initialState } from '../store/reducer';
import type { AppState } from '../store/rememberedState';
import { apply, storeHolding } from '../store/statesUnderTest';
import { StoreContext } from '../store/useStore';
import { ProjectMenu } from './ProjectMenu';

/** Three tabs of work, the first two carrying chords and the first a pinned chord. */
const threeTabsOfWork = (): AppState =>
    apply(
        initialState(),
        { type: 'setChordText', chordText: '0, 386, 702' },
        { type: 'togglePinned', chord: '4:5:6' },
        { type: 'addTab' },
        { type: 'setChordText', chordText: '0, 316, 702' },
        { type: 'addTab' },
    );

/** The menu over a page of work, with what it says and what the page comes to readable after. */
function menuOver(work: AppState) {
    const said: (ProjectMessage | null)[] = [];
    let page = work;

    function Page() {
        const [history, stamp] = useReducer(historyReducer, undefined, () => startingFrom(work));
        page = history.page;
        return (
            <StoreContext.Provider value={storeHolding(history, stamping(stamp))}>
                <ProjectMenu onMessage={(message) => said.push(message)} />
            </StoreContext.Provider>
        );
    }

    render(<Page />);

    return {
        said,
        page: () => page,
        newProject: () => {
            fireEvent.click(screen.getByTestId('project-menu'));
            fireEvent.click(screen.getByTestId('new-project'));
        },
        asking: () => screen.queryByTestId('new-project-note'),
        confirm: () => fireEvent.click(screen.getByTestId('confirm-new-project')),
        cancel: () => fireEvent.click(screen.getByRole('button', { name: 'Cancel' })),
    };
}

const chordsOnEveryTab = (state: AppState) => state.tabs.map((tab) => tab.chordText);

/** Whether the page is the one a first visit opens on: one tab, the example chord, no name. */
const isFresh = (state: AppState) =>
    state.tabs.length === 1 &&
    activeTabOf(state).chordText === activeTabOf(initialState()).chordText &&
    activeTabOf(state).pinnedChords.every((pinned) => pinned === null) &&
    state.projectName === null;

describe('starting a new project from the menu', () => {
    // The menu reaches the browser's own storage, so each test is given a storage of its own.
    beforeEach(() => vi.stubGlobal('localStorage', new MemoryStorage()));

    it('puts a fresh project up at once when the work is kept under a name', () => {
        const named = apply(threeTabsOfWork(), {
            type: 'setProjectName',
            projectName: '7-limit study',
        });
        saveProject('7-limit study', named);
        const menu = menuOver(named);

        menu.newProject();

        expect(menu.asking()).toBeNull();
        expect(isFresh(menu.page())).toBe(true);
        expect(screen.getByTestId('project-name-shown').textContent).toBe('Unsaved project');
        expect(menu.said).toEqual([{ text: 'A new project is on the page.', problem: false }]);
    });

    it('leaves what the name holds where it is', () => {
        const named = apply(threeTabsOfWork(), {
            type: 'setProjectName',
            projectName: '7-limit study',
        });
        saveProject('7-limit study', named);
        const menu = menuOver(named);

        menu.newProject();

        const kept = readSavedProject('7-limit study');
        expect(kept?.tabs).toHaveLength(3);
        expect(chordsOnEveryTab(kept as AppState)).toEqual(chordsOnEveryTab(named));
    });

    it('asks first when the work is kept under no name, changing nothing yet', () => {
        const work = threeTabsOfWork();
        const menu = menuOver(work);

        menu.newProject();

        expect(menu.asking()?.textContent).toContain('not kept under any name');
        expect(chordsOnEveryTab(menu.page())).toEqual(chordsOnEveryTab(work));
        expect(menu.said).toEqual([]);
    });

    it('leaves every tab as it was when the asking is cancelled', () => {
        const work = threeTabsOfWork();
        const menu = menuOver(work);

        menu.newProject();
        menu.cancel();

        expect(menu.asking()).toBeNull();
        expect(chordsOnEveryTab(menu.page())).toEqual(chordsOnEveryTab(work));
        expect(menu.page().tabs[0].pinnedChords).toContain('4:5:6');
        expect(menu.said).toEqual([]);
    });

    it('puts the fresh page up when the asking is answered', () => {
        const menu = menuOver(threeTabsOfWork());

        menu.newProject();
        menu.confirm();

        expect(menu.asking()).toBeNull();
        expect(isFresh(menu.page())).toBe(true);
        expect(menu.said).toEqual([{ text: 'A new project is on the page.', problem: false }]);
    });
});
