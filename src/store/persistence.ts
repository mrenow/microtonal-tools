import { FORMAT_VERSION, PROJECT_FORMAT, readProject, writeProject } from './projectFile';
import type { AppState } from './types';

const STORAGE_KEY = 'microtonal-tools/chord-ratio-finder';

/**
 * Storage entries written before the project format carried its own name.
 *
 * Those entries held the app's state under `state`, beside a number of their own; that shape is the
 * project format's version 1, so an entry found under one of them is read through the same steps as
 * any other project.
 */
const LEGACY_VERSIONS = [1, 2, 3];

/**
 * Reads back the project saved on a previous visit.
 *
 * Returns null when nothing is saved, when the browser refuses storage, or when what is there cannot
 * be read as a project — anything unreadable is treated as a first visit.
 */
export function loadState(storage: Storage | null = browserStorage()): AppState | null {
    if (!storage) return null;

    let stored: unknown;
    try {
        const text = storage.getItem(STORAGE_KEY);
        if (text === null) return null;
        stored = JSON.parse(text);
    } catch {
        return null;
    }

    return readProject(asProject(stored));
}

/** Writes the project for the next visit, and does nothing when the browser refuses storage. */
export function saveState(state: AppState, storage: Storage | null = browserStorage()): void {
    if (!storage) return;
    try {
        storage.setItem(STORAGE_KEY, JSON.stringify(writeProject(state)));
    } catch {
        // A browser with storage switched off or full keeps working, without remembering anything.
    }
}

export function clearState(storage: Storage | null = browserStorage()): void {
    try {
        storage?.removeItem(STORAGE_KEY);
    } catch {
        // Nothing to clear if storage cannot be reached.
    }
}

/** What a project is called when it is downloaded, its own name carried into the file's. */
export function projectFileName(projectName: string | null): string {
    const stem = (projectName ?? 'project').replace(/[^A-Za-z0-9-]+/g, '-').replace(/^-|-$/g, '');
    return `chord-ratio-finder-${stem || 'project'}.json`;
}

/** The project as the text of a file, laid out to be read and edited by hand. */
export const writeProjectText = (state: AppState): string =>
    `${JSON.stringify(writeProject(state), null, 2)}\n`;

/**
 * Reads a project out of file text, or null when the text is not a project this build can read.
 *
 * The name the file was written under does not come with it: a file opened here is kept under
 * whatever name the reader gives it, so opening one never quietly replaces a project of the same
 * name.
 */
export function readProjectText(text: string): AppState | null {
    try {
        const opened = readProject(asProject(JSON.parse(text)));
        return opened && { ...opened, projectName: null };
    } catch {
        return null;
    }
}

/** Gives an entry written before the format carried its name the name and version it now needs. */
function asProject(stored: unknown): unknown {
    if (typeof stored !== 'object' || stored === null) return stored;

    const entry = stored as Record<string, unknown>;
    if (entry.format === PROJECT_FORMAT) return entry;
    if (typeof entry.version === 'number' && LEGACY_VERSIONS.includes(entry.version)) {
        return { format: PROJECT_FORMAT, version: 1, project: entry.state };
    }
    return entry;
}

export { FORMAT_VERSION, PROJECT_FORMAT };

function browserStorage(): Storage | null {
    try {
        return typeof localStorage === 'undefined' ? null : localStorage;
    } catch {
        // Reaching localStorage itself throws when the browser blocks storage for the page.
        return null;
    }
}
