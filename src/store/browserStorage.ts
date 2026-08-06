/**
 * The browser's own storage, or null when the page cannot reach it.
 *
 * A page with storage switched off keeps working and remembers nothing.
 */
export function browserStorage(): Storage | null {
    try {
        return typeof localStorage === 'undefined' ? null : localStorage;
    } catch {
        // Reaching localStorage itself throws when the browser blocks storage for the page.
        return null;
    }
}
