import { useState } from 'react';
import type { SavedProject } from '../store/projectLibrary';
import { Modal } from './Modal';

type OpenProjectDialogProps = {
    /** Every project kept in this browser, newest first. */
    projects: SavedProject[];
    /** Which project is on the page, marked in the list rather than offered to open. */
    openName: string | null;
    onOpen: (name: string) => void;
    onThrowAway: (name: string) => void;
    onClose: () => void;
};

/** When a project was last written, in the reader's own way of telling the time. */
const whenSaved = (savedAt: string | null): string => {
    if (savedAt === null) return 'saved at an unknown time';
    const when = new Date(savedAt);
    return Number.isNaN(when.getTime()) ? 'saved at an unknown time' : when.toLocaleString();
};

/** Lists the projects kept in this browser, to open or to throw away. */
export function OpenProjectDialog({
    projects,
    openName,
    onOpen,
    onThrowAway,
    onClose,
}: OpenProjectDialogProps) {
    const [askingToDelete, setAskingToDelete] = useState<string | null>(null);

    const throwAway = (name: string) => {
        onThrowAway(name);
        setAskingToDelete(null);
    };

    return (
        <Modal title="Open a project" onClose={onClose}>
            <div className="modal__stack">
                {projects.length === 0 ? (
                    <p className="modal__note" data-testid="no-projects">
                        No project is kept in this browser yet. Save the work on the page under a name and
                        it will be listed here.
                    </p>
                ) : (
                    <ul className="project-list" data-testid="project-list">
                        {projects.map((project) => (
                            <li className="project-list__item" key={project.name}>
                                <span className="project-list__name">
                                    {project.name}
                                    {project.name === openName && (
                                        <span className="project-list__here"> — on the page</span>
                                    )}
                                </span>
                                <span className="project-list__when">{whenSaved(project.savedAt)}</span>

                                {askingToDelete === project.name ? (
                                    <span className="project-list__actions">
                                        <button
                                            type="button"
                                            className="project__button project__button--danger"
                                            onClick={() => throwAway(project.name)}
                                            data-testid="really-delete"
                                        >
                                            Throw away
                                        </button>
                                        <button
                                            type="button"
                                            className="project__button"
                                            onClick={() => setAskingToDelete(null)}
                                        >
                                            Keep
                                        </button>
                                    </span>
                                ) : (
                                    <span className="project-list__actions">
                                        <button
                                            type="button"
                                            className="project__button project__button--go"
                                            onClick={() => onOpen(project.name)}
                                            data-testid="open-project"
                                        >
                                            Open
                                        </button>
                                        <button
                                            type="button"
                                            className="project__button"
                                            onClick={() => setAskingToDelete(project.name)}
                                            aria-label={`Throw away ${project.name}`}
                                        >
                                            Delete
                                        </button>
                                    </span>
                                )}
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </Modal>
    );
}
