import { useRef } from 'react';
import { projectFileName, readProjectText, writeProjectText } from '../store/persistence';
import { useAppState, useDispatch } from '../store/context';

type ProjectControlsProps = {
    /** Says why a file could not be opened, or clears the saying once one is. */
    onProblem: (problem: string | null) => void;
};

/**
 * Takes the project out to a file on the reader's own device, and reads one back in.
 *
 * The project is saved in the browser as it is worked on; a file is for keeping a copy, moving it to
 * another browser, or going back to it after other work.
 */
export function ProjectControls({ onProblem }: ProjectControlsProps) {
    const state = useAppState();
    const dispatch = useDispatch();
    const fileField = useRef<HTMLInputElement | null>(null);

    const download = () => {
        const blob = new Blob([writeProjectText(state)], { type: 'application/json' });
        const address = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = address;
        link.download = projectFileName();
        link.click();
        URL.revokeObjectURL(address);
        onProblem(null);
    };

    const open = async (file: File) => {
        const opened = readProjectText(await file.text());
        if (!opened) {
            onProblem(`"${file.name}" is not a project this version can read.`);
            return;
        }
        dispatch({ type: 'replaceState', state: opened });
        onProblem(null);
    };

    return (
        <div className="project">
            <button
                type="button"
                className="project__button"
                onClick={download}
                title="Save the whole project to a file on this device"
                data-testid="export-project"
            >
                Save to a file
            </button>
            <button
                type="button"
                className="project__button"
                onClick={() => fileField.current?.click()}
                title="Open a project file, replacing everything on the page"
                data-testid="import-project"
            >
                Open a file
            </button>
            <input
                ref={fileField}
                className="visually-hidden"
                type="file"
                accept="application/json,.json"
                aria-label="Project file to open"
                onChange={(event) => {
                    const file = event.target.files?.[0];
                    // The same file picked twice still counts as a change.
                    event.target.value = '';
                    if (file) void open(file);
                }}
                data-testid="project-file"
            />
        </div>
    );
}
