import { readProject, writeProject } from './projectFile';
import type { AppState } from './types';

/**
 * Where a project kept by name lives in storage.
 *
 * One entry per project, so saving one leaves the others untouched and a name can be read straight
 * off the key.
 */
const PROJECT_PREFIX = 'microtonal-tools/projects/';

/** What the library knows about a project without opening it. */
export type SavedProject = {
    name: string;
    /** When it was last written, as the document states it. */
    savedAt: string | null;
};

/** Names may be anything a person would type, so long as there is something there. */
export const readableName = (name: string): string | null => {
    const trimmed = name.trim();
    return trimmed.length > 0 ? trimmed : null;
};

/** Every project kept by name, the most recently saved first. */
export function listProjects(storage: Storage | null = browserStorage()): SavedProject[] {
    if (!storage) return [];

    const saved: SavedProject[] = [];
    for (let index = 0; index < storage.length; index++) {
        const key = storage.key(index);
        if (key === null || !key.startsWith(PROJECT_PREFIX)) continue;
        saved.push({
            name: key.slice(PROJECT_PREFIX.length),
            savedAt: savedAtOf(storage.getItem(key)),
        });
    }

    return saved.sort(byNewestThenName);
}

/** Whether the library already holds a project under this name. */
export const holdsProject = (name: string, storage: Storage | null = browserStorage()): boolean =>
    storage?.getItem(PROJECT_PREFIX + name) != null;

/**
 * Keeps the work on the page under a name, replacing whatever that name held.
 *
 * False when the browser refuses storage, so the page can say the project was not kept rather than
 * leaving the reader believing it was.
 */
export function saveProject(
    name: string,
    state: AppState,
    storage: Storage | null = browserStorage(),
): boolean {
    if (!storage) return false;
    try {
        storage.setItem(PROJECT_PREFIX + name, JSON.stringify(writeProject({ ...state, projectName: name })));
        return true;
    } catch {
        return false;
    }
}

/** Reads a project kept by name, or null when nothing readable is held under it. */
export function readSavedProject(
    name: string,
    storage: Storage | null = browserStorage(),
): AppState | null {
    if (!storage) return null;

    let stored: unknown;
    try {
        const text = storage.getItem(PROJECT_PREFIX + name);
        if (text === null) return null;
        stored = JSON.parse(text);
    } catch {
        return null;
    }

    const opened = readProject(stored);
    // The name is the key it was found under, whatever the document says.
    return opened && { ...opened, projectName: name };
}

export function deleteProject(name: string, storage: Storage | null = browserStorage()): void {
    try {
        storage?.removeItem(PROJECT_PREFIX + name);
    } catch {
        // A browser that will not let go of the entry keeps the project; nothing else breaks.
    }
}

function savedAtOf(text: string | null): string | null {
    if (text === null) return null;
    try {
        const stamp = (JSON.parse(text) as { savedAt?: unknown }).savedAt;
        return typeof stamp === 'string' ? stamp : null;
    } catch {
        return null;
    }
}

const byNewestThenName = (one: SavedProject, other: SavedProject): number =>
    (other.savedAt ?? '').localeCompare(one.savedAt ?? '') || one.name.localeCompare(other.name);

function browserStorage(): Storage | null {
    try {
        return typeof localStorage === 'undefined' ? null : localStorage;
    } catch {
        return null;
    }
}
