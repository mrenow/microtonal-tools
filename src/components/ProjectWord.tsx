import type { ProjectMessage } from '../hooks/useProjectMessage';

type ProjectWordProps = {
    /** Word of what became of the last thing asked of the Project Menu, or null with none to give. */
    message: ProjectMessage | null;
};

/**
 * Word of the last thing asked of the Project Menu, under the menu that was asked for it.
 *
 * It holds one line's height with nothing to say, so word arriving or clearing moves nothing on the
 * page.
 */
export function ProjectWord({ message }: ProjectWordProps) {
    return (
        <p className="app__project-word" data-testid="project-word">
            {message && (
                <span
                    className={`notice${message.problem ? ' notice--error' : ''}`}
                    data-testid="project-message"
                >
                    {message.text}
                </span>
            )}
        </p>
    );
}
