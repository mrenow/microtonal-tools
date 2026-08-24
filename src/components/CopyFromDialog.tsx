import type { CustomSound, SoundName } from '../lib/customSound';
import { SOUNDS } from '../lib/sounds';
import { Modal } from './Modal';

type CopyFromDialogProps = {
    /** The sounds this project holds, which a new sound may be copied from as readily as a built-in. */
    sounds: CustomSound[];
    /** The sound a new one is to take its harmonics from. */
    onCopyFrom: (from: SoundName) => void;
    onClose: () => void;
};

/**
 * Which sound a new sound of the project's starts from.
 *
 * The nine the app offers and the project's own stand in two lists side by side, so a reader looking
 * for a sound they built is never reading past the built-ins to find it.
 */
export function CopyFromDialog({ sounds, onCopyFrom, onClose }: CopyFromDialogProps) {
    return (
        <Modal title="Copy from" onClose={onClose}>
            <div className="copy-from">
                <section className="copy-from__list">
                    <h3 className="copy-from__heading">Built in</h3>
                    <ul className="copy-from__sounds" data-testid="copy-from-built-in">
                        {SOUNDS.map((sound) => (
                            <li key={sound}>
                                <button
                                    type="button"
                                    className="copy-from__sound"
                                    onClick={() => onCopyFrom(sound)}
                                >
                                    {sound}
                                </button>
                            </li>
                        ))}
                    </ul>
                </section>

                <section className="copy-from__list">
                    <h3 className="copy-from__heading">My sounds</h3>
                    <ul className="copy-from__sounds" data-testid="copy-from-my-sounds">
                        {sounds.map((sound) => (
                            <li key={sound.id}>
                                <button
                                    type="button"
                                    className="copy-from__sound"
                                    onClick={() => onCopyFrom(sound.id)}
                                >
                                    {sound.name}
                                </button>
                            </li>
                        ))}
                    </ul>
                    {sounds.length === 0 && (
                        <p className="copy-from__none" data-testid="no-sounds-of-my-own">
                            None yet.
                        </p>
                    )}
                </section>
            </div>
        </Modal>
    );
}
