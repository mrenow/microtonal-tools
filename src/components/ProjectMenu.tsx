import { useState } from 'react';
import { useDismiss } from '../lib/useDismiss';
import { useAppState, useDispatch } from '../store/context';
import { projectFileName, readProjectText, writeProjectText } from '../store/persistence';
import { readSavedProject, saveProject } from '../store/projectLibrary';
import type { AppState } from '../store/types';
import { NameProjectDialog } from './NameProjectDialog';
import { OpenProjectDialog } from './OpenProjectDialog';

export type ProjectSaying = { text: string; problem: boolean };

type ProjectMenuProps = {
    /** Says what became of the last thing asked of the menu. */
    onSay: (saying: ProjectSaying | null) => void;
};

/** What the reader is being asked to name, and what happens once they have. */
type Naming =
    | { what: 'the work on the page'; suggested: string }
    | { what: 'a project from a file'; suggested: string; opened: AppState };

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
export function ProjectMenu({ onSay }: ProjectMenuProps) {
    const state = useAppState();
    const dispatch = useDispatch();

    const [open, setOpen] = useState(false);
    const [choosing, setChoosing] = useState(false);
    const [naming, setNaming] = useState<Naming | null>(null);

    const closeMenu = () => setOpen(false);
    const menu = useDismiss<HTMLDivElement>(open, closeMenu);

    const keepAs = (name: string, project: AppState) => {
        const kept = saveProject(name, project);
        onSay({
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

    const openKept = (name: string) => {
        const opened = readSavedProject(name);
        setChoosing(false);
        if (!opened) {
            onSay({ text: `"${name}" could not be read back.`, problem: true });
            return;
        }
        dispatch({ type: 'replaceState', state: opened });
        onSay({ text: `"${name}" is on the page.`, problem: false });
    };

    const openFromFile = (name: string, opened: AppState) => {
        keepAs(name, opened);
        dispatch({ type: 'replaceState', state: { ...opened, projectName: name } });
        setNaming(null);
        onSay({ text: `The file is on the page, kept as "${name}".`, problem: false });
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
        onSay({ text: `Saved to ${link.download}.`, problem: false });
    };

    const readFile = async (file: File) => {
        const opened = readProjectText(await file.text());
        if (!opened) {
            onSay({ text: `"${file.name}" is not a project this version can read.`, problem: true });
            return;
        }
        // A file carries no name of its own into the browser: the reader says what to keep it under.
        setNaming({ what: 'a project from a file', suggested: nameFromFile(file.name), opened });
    };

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
                        <li>
                            <button
                                type="button"
                                onClick={() => {
                                    closeMenu();
                                    if (state.projectName) save(state.projectName);
                                    else setNaming({ what: 'the work on the page', suggested: '' });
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
                                    setNaming({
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
                                    setChoosing(true);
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
                                Open a file…
                            </label>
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

            {choosing && (
                <OpenProjectDialog
                    openName={state.projectName}
                    onOpen={openKept}
                    onClose={() => setChoosing(false)}
                />
            )}

            {naming && (
                <NameProjectDialog
                    title={`Name ${naming.what}`}
                    suggested={naming.suggested}
                    confirmLabel="Save"
                    // A file arrives under no name, so nothing is being carried on from.
                    keptAs={'opened' in naming ? null : state.projectName}
                    onConfirm={(name) =>
                        'opened' in naming ? openFromFile(name, naming.opened) : save(name)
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
