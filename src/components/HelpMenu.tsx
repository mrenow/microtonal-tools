import { useState } from 'react';
import { ShortcutList } from './ShortcutList';
import { Modal } from './Modal';

/** How a chord may be written, one line per notation the field takes. */
const NOTATIONS: [string, string][] = [
    ['0, 386.3, 702', 'cents above the reference pitch'],
    ['C4, E4, G4', 'note names, an octave written against the name'],
    ['4:5:6', 'whole numbers, kept exact'],
    ['440Hz, 550Hz', 'frequencies'],
    ['0, +386, +316', 'each note a step above the one before'],
    ['19(0, 4, 9)@G3', 'steps of a scale, counted from a pitch of their own'],
    ['5/4@440Hz', 'any term counted from a pitch named after it'],
];

/** Everything the page would otherwise have to say on itself: how to write a chord, and the keys. */
export function HelpMenu() {
    const [open, setOpen] = useState(false);

    return (
        <>
            <button
                type="button"
                className="project__button"
                aria-expanded={open}
                onClick={() => setOpen(true)}
                data-testid="help"
            >
                Help
            </button>

            {open && (
                <Modal title="Writing a chord, and the shortcuts" onClose={() => setOpen(false)}>
                    <p className="help__lead">
                        Type a chord and every just-intonation ratio chord that fits is listed, slid to
                        whatever pitch matches your notes best, ranked by how far it misses. Each tab
                        holds its own chord.
                    </p>

                    <h3 className="help__heading">Ways of writing a chord</h3>
                    <ul className="help__notations" data-testid="notations">
                        {NOTATIONS.map(([written, meaning]) => (
                            <li className="help__notation" key={written}>
                                <code>{written}</code>
                                <span>{meaning}</span>
                            </li>
                        ))}
                    </ul>
                    <p className="help__aside">Notations mix freely in one chord.</p>

                    <h3 className="help__heading">Shortcuts</h3>
                    <ShortcutList />
                </Modal>
            )}
        </>
    );
}
