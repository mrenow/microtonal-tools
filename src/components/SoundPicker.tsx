import { useState } from 'react';
import type { CustomSound, SoundName } from '../lib/customSound';
import { useDismiss } from '../lib/useDismiss';
import { useAppState, useDispatch } from '../store/useStore';
import { CommittedInput } from './CommittedInput';
import { CopyFromDialog } from './CopyFromDialog';

/** What the picker says while the project holds no sound of its own. */
const NO_SOUND_YET = 'No sound yet';

/** A name no sound of this project already carries, counting up from the first free number. */
const nameForANewSound = (sounds: CustomSound[]): string => {
    const taken = new Set(sounds.map((sound) => sound.name));
    for (let number = 1; ; number++) {
        const name = `Sound ${number}`;
        if (!taken.has(name)) return name;
    }
};

/**
 * The sound being built, and every other sound this project holds.
 *
 * Only the project's own sounds are listed: the nine the app offers are what a new sound is copied
 * from rather than something to open and drag, so they are reached from Copy From alone. Pressing a
 * name both opens that sound and puts the caret in it, so renaming is done where the name is read.
 */
export function SoundPicker() {
    const { sounds, editingSoundId } = useAppState();
    const dispatch = useDispatch();

    const [open, setOpen] = useState(false);
    const [copying, setCopying] = useState(false);
    const picker = useDismiss<HTMLDivElement>(open, () => setOpen(false));

    const editing = sounds.find((sound) => sound.id === editingSoundId) ?? null;

    const copyFrom = (from: SoundName) => {
        dispatch({ type: 'addSoundCopiedFrom', from, name: nameForANewSound(sounds) });
        setCopying(false);
        setOpen(false);
    };

    return (
        <div className="sound-picker" ref={picker} data-testid="sound-picker">
            <button
                type="button"
                className="sound-picker__open"
                aria-expanded={open}
                onClick={() => setOpen((was) => !was)}
                data-testid="open-sound-picker"
            >
                <span className="sound-picker__name">{editing?.name ?? NO_SOUND_YET}</span>
                <span aria-hidden="true">˅</span>
            </button>

            {open && (
                <ul className="sound-picker__options" data-testid="sound-picker-options">
                    {sounds.map((sound) => (
                        <li key={sound.id} className="sound-picker__row">
                            <CommittedInput
                                className="sound-picker__rename"
                                value={sound.name}
                                aria-label={`Name of ${sound.name}`}
                                onFocus={() => dispatch({ type: 'editSound', id: sound.id })}
                                onCommit={(name) =>
                                    dispatch({ type: 'renameSound', id: sound.id, name })
                                }
                                data-testid={`sound-name-${sound.id}`}
                            />
                            <button
                                type="button"
                                className="sound-picker__delete"
                                aria-label={`Delete ${sound.name}`}
                                title={`Delete ${sound.name}`}
                                onClick={() => dispatch({ type: 'deleteSound', id: sound.id })}
                                data-testid={`delete-sound-${sound.id}`}
                            >
                                ×
                            </button>
                        </li>
                    ))}

                    <li className="sound-picker__row sound-picker__row--parted">
                        <button
                            type="button"
                            className="sound-picker__new"
                            onClick={() => setCopying(true)}
                            data-testid="new-sound"
                        >
                            + new sound
                        </button>
                    </li>
                </ul>
            )}

            {copying && (
                <CopyFromDialog
                    sounds={sounds}
                    onCopyFrom={copyFrom}
                    onClose={() => setCopying(false)}
                />
            )}
        </div>
    );
}
