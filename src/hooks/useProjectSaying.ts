import { useEffect, useState } from 'react';

/** Word of what became of the last thing asked of the project menu. */
export type ProjectSaying = { text: string; problem: boolean };

/** How long word of a project being saved or opened stays on the page. */
const SAYING_SECONDS = 6;

/**
 * Word of what became of the last project action, which clears itself once it has been read.
 *
 * Word of a problem stays until something else takes its place, since the reader may not have been
 * looking when it arrived.
 */
export function useProjectSaying(): [ProjectSaying | null, (saying: ProjectSaying | null) => void] {
    const [saying, setSaying] = useState<ProjectSaying | null>(null);

    useEffect(() => {
        if (!saying || saying.problem) return;
        const timer = setTimeout(() => setSaying(null), SAYING_SECONDS * 1000);
        return () => clearTimeout(timer);
    }, [saying]);

    return [saying, setSaying];
}
