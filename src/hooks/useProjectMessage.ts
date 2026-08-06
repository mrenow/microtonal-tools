import { useEffect, useState } from 'react';

/** Word of what became of the last thing asked of the project menu. */
export type ProjectMessage = { text: string; problem: boolean };

/** How long word of a project being saved or opened stays on the page. */
const MESSAGE_SECONDS = 6;

/**
 * Word of what became of the last project action, which clears itself once it has been read.
 *
 * Word of a problem stays until something else takes its place, since the reader may not have been
 * looking when it arrived.
 */
export function useProjectMessage(): [ProjectMessage | null, (message: ProjectMessage | null) => void] {
    const [message, setMessage] = useState<ProjectMessage | null>(null);

    useEffect(() => {
        if (!message || message.problem) return;
        const timer = setTimeout(() => setMessage(null), MESSAGE_SECONDS * 1000);
        return () => clearTimeout(timer);
    }, [message]);

    return [message, setMessage];
}
