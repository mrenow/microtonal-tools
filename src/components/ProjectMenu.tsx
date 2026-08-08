import { useEffect, useRef, useState } from 'react';
import { useDismiss } from '../lib/useDismiss';
import { useAppState, useDispatch } from '../store/useStore';
import { projectFileName, readProjectText, writeProjectText } from '../store/persistence';
import {
    deleteProject,
    listProjects,
    readSavedProject,
    saveProject,
    type SavedProject,
} from '../store/projectLibrary';
import { initialState } from '../store/reducer';
import type { AppState } from '../store/rememberedState';
import type { ProjectMessage } from '../hooks/useProjectMessage';
import { NameProjectDialog } from './NameProjectDialog';
import { NewProjectDialog } from './NewProjectDialog';
import { OpenProjectDialog } from './OpenProjectDialog';
import { CopyProjectDialog, PasteProjectDialog } from './ProjectTextDialog';

type ProjectMenuProps = {
    /** Says what became of the last thing asked of the menu. */
    onMessage: (message: ProjectMessage | null) => void;
};

/** What the reader is being asked to name, and what happens once they have. */
type Naming =
    | { what: 'the work on the page'; suggested: string }
    | { what: 'the project you brought'; suggested: string; opened: AppState };

/** Which dialog over the page is open, if any. */
type OpenDialog = 'new' | 'projects' | 'copy' | 'paste' | null;

const UNNAMED = 'Unsaved project';

/** How long the file stays reachable after the download is asked for. */
const LET_GO_OF_FILE_MS = 60_000;

/** Ties the menu's own label to the field that opens the file picker. */
const FILE_FIELD = 'project-file-to-open';

/**
 * Everything to do with the project as a whole: keeping it by name, opening another, and files.
 *
 * The work on the page is kept as it changes whether or not it has a name, so these are ways of
 * keeping copies and moving between them rather than the only thing standing between the reader and
 * losing their work.
 */
export function ProjectMenu({ onMessage }: ProjectMenuProps) {
    const state = useAppState();
    const dispatch = useDispatch();

    const [open, setOpen] = useState(false);
    const [openDialog, setWindow] = useState<OpenDialog>(null);
    const [naming, setNaming] = useState<Naming | null>(null);
    // Read when a dialog opens, so the list and the names already taken are both this browser's.
    const [kept, setKept] = useState<SavedProject[]>([]);

    /** Asks what to keep a project under, against the names this browser already holds. */
    const askForName = (asking: Naming) => {
        setKept(listProjects());
        setNaming(asking);
    };

    const showProjects = () => {
        setKept(listProjects());
        setWindow('projects');
    };

    const closeMenu = () => setOpen(false);
    const menu = useDismiss<HTMLDivElement>(open, closeMenu);

    const keepAs = (name: string, project: AppState) => {
        const kept = saveProject(name, project);
        onMessage({
            text: kept
                ? `"${name}" is kept in this browser.`
                : `This browser would not keep "${name}".`,
            problem: !kept,
        });
        return kept;
    };

    const save = (name: string) => {
        keepAs(name, state);
        dispatch({ type: 'setProjectName', projectName: name });
        setNaming(null);
    };

    const startFresh = () => {
        setWindow(null);
        dispatch({ type: 'replaceState', state: initialState() });
        onMessage({ text: 'A new project is on the page.', problem: false });
    };

    const openKept = (name: string) => {
        const opened = readSavedProject(name);
        setWindow(null);
        if (!opened) {
            onMessage({ text: `"${name}" could not be read back.`, problem: true });
            return;
        }
        dispatch({ type: 'replaceState', state: opened });
        onMessage({ text: `"${name}" is on the page.`, problem: false });
    };

    const openBrought = (name: string, opened: AppState) => {
        keepAs(name, opened);
        dispatch({ type: 'replaceState', state: { ...opened, projectName: name } });
        setNaming(null);
        onMessage({ text: `It is on the page, kept as "${name}".`, problem: false });
    };

    const download = () => {
        const blob = new Blob([writeProjectText(state)], { type: 'application/json' });
        const address = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = address;
        link.download = projectFileName(state.projectName);
        // In the page and given a moment before the address is let go: some browsers read the file
        // out only after the press has been handled, and drop the download if either is skipped.
        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(address), LET_GO_OF_FILE_MS);
        onMessage({ text: `Saved to ${link.download}.`, problem: false });
    };

    const readFile = async (file: File) => {
        const opened = readProjectText(await file.text());
        if (!opened) {
            onMessage({ text: `"${file.name}" is not a project this version can read.`, problem: true });
            return;
        }
        // A file carries no name of its own into the browser: the reader says what to keep it under.
        askForName({ what: 'the project you brought', suggested: nameFromFile(file.name), opened });
    };

    // A file dropped anywhere on the page opens the same way, which is a route to a project for a
    // browser that will not open a file picker at all.
    const onDropped = useRef(readFile);
    onDropped.current = readFile;

    useEffect(() => {
        const carriesFile = (event: DragEvent) =>
            Array.from(event.dataTransfer?.types ?? []).includes('Files');

        const onDragOver = (event: DragEvent) => {
            if (carriesFile(event)) event.preventDefault();
        };
        const onDrop = (event: DragEvent) => {
            const file = event.dataTransfer?.files?.[0];
            if (!file) return;
            event.preventDefault();
            void onDropped.current(file);
        };

        window.addEventListener('dragover', onDragOver);
        window.addEventListener('drop', onDrop);
        return () => {
            window.removeEventListener('dragover', onDragOver);
            window.removeEventListener('drop', onDrop);
        };
    }, []);

    return (
        <div className="project">
            <span className="project__name" data-testid="project-name-shown">
                {state.projectName ?? UNNAMED}
            </span>

            <div className="project__menu" ref={menu}>
                <button
                    type="button"
                    className="project__button"
                    aria-expanded={open}
                    onClick={() => setOpen(!open)}
                    data-testid="project-menu"
                >
                    Project ⌄
                </button>

                {open && (
                    <ul className="project__options" data-testid="project-options">
                        <li className="project__options-parted">
                            <button
                                type="button"
                                onClick={() => {
                                    closeMenu();
                                    // Work kept under a name loses nothing, so it is not asked about.
                                    if (state.projectName) startFresh();
                                    else setWindow('new');
                                }}
                                data-testid="new-project"
                            >
                                New project
                            </button>
                        </li>
                        <li>
                            <button
                                type="button"
                                onClick={() => {
                                    closeMenu();
                                    if (state.projectName) save(state.projectName);
                                    else askForName({ what: 'the work on the page', suggested: '' });
                                }}
                                data-testid="save-project"
                            >
                                Save project
                            </button>
                        </li>
                        <li>
                            <button
                                type="button"
                                onClick={() => {
                                    closeMenu();
                                    askForName({
                                        what: 'the work on the page',
                                        suggested: state.projectName ?? '',
                                    });
                                }}
                                data-testid="save-project-as"
                            >
                                Save project as…
                            </button>
                        </li>
                        <li>
                            <button
                                type="button"
                                onClick={() => {
                                    closeMenu();
                                    showProjects();
                                }}
                                data-testid="open-project-dialog"
                            >
                                Open project…
                            </button>
                        </li>
                        <li>
                            <button
                                type="button"
                                onClick={() => {
                                    closeMenu();
                                    download();
                                }}
                                data-testid="export-project"
                            >
                                Save to a file
                            </button>
                        </li>
                        <li>
                            {/* A label over the field itself, rather than a button that asks the
                                field to open: a browser opens the file picker for a press on the
                                field's own label, and may turn down a picker asked for by script. */}
                            <label
                                className="project__option"
                                htmlFor={FILE_FIELD}
                                data-testid="import-project"
                            >
                                Open a file… <span className="project__aside">or drop one here</span>
                            </label>
                        </li>
                        <li>
                            <button
                                type="button"
                                onClick={() => {
                                    closeMenu();
                                    setWindow('copy');
                                }}
                                data-testid="copy-project"
                            >
                                Copy project as text
                            </button>
                        </li>
                        <li>
                            <button
                                type="button"
                                onClick={() => {
                                    closeMenu();
                                    setWindow('paste');
                                }}
                                data-testid="paste-project"
                            >
                                Open from text…
                            </button>
                        </li>
                    </ul>
                )}
            </div>

            {/* Outside the menu, so the field the picker belongs to stays put while the menu closes. */}
            <input
                id={FILE_FIELD}
                className="visually-hidden"
                type="file"
                accept="application/json,.json"
                aria-label="Project file to open"
                onChange={(event) => {
                    const file = event.target.files?.[0];
                    // The same file picked twice still counts as a change.
                    event.target.value = '';
                    closeMenu();
                    if (file) void readFile(file);
                }}
                data-testid="project-file"
            />

            {openDialog === 'new' && (
                <NewProjectDialog onConfirm={startFresh} onClose={() => setWindow(null)} />
            )}

            {openDialog === 'projects' && (
                <OpenProjectDialog
                    projects={kept}
                    openName={state.projectName}
                    onOpen={openKept}
                    onThrowAway={(name) => {
                        deleteProject(name);
                        setKept(listProjects());
                    }}
                    onClose={() => setWindow(null)}
                />
            )}

            {openDialog === 'copy' && (
                <CopyProjectDialog text={writeProjectText(state)} onClose={() => setWindow(null)} />
            )}

            {openDialog === 'paste' && (
                <PasteProjectDialog
                    onOpen={(text) => {
                        const opened = readProjectText(text);
                        if (!opened) return false;
                        setWindow(null);
                        askForName({ what: 'the project you brought', suggested: '', opened });
                        return true;
                    }}
                    onClose={() => setWindow(null)}
                />
            )}

            {naming && (
                <NameProjectDialog
                    title={`Name ${naming.what}`}
                    suggested={naming.suggested}
                    confirmLabel="Save"
                    // A file arrives under no name, so nothing is being carried on from.
                    keptAs={'opened' in naming ? null : state.projectName}
                    takenNames={kept.map((project) => project.name)}
                    onConfirm={(name) =>
                        'opened' in naming ? openBrought(name, naming.opened) : save(name)
                    }
                    onClose={() => setNaming(null)}
                />
            )}
        </div>
    );
}

/** A file's own name, without the ending, as a first suggestion for the project's name. */
const nameFromFile = (fileName: string): string =>
    fileName.replace(/\.json$/i, '').replace(/^chord-ratio-finder-/, '');
