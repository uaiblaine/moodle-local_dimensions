// This file is part of Moodle - http://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// Moodle is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle.  If not, see <http://www.gnu.org/licenses/>.

/**
 * Whether the last thing pressed on the page was a key, for what is said of the keys to who uses them, as the browser's own
 * :focus-visible does for the ring. A key that only changes what another does is none, and neither is one typed in a field: a phone
 * has those too, and none of the others.
 *
 * Whoever shows it subscribes: the workspace itself is not drawn again for it.
 *
 * @module     local_dimensions/hubv2/uselastinput
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useState, useSyncExternalStore} from 'react';
import {CAPSULE} from './focusreturn';
import {isTextField} from './gestures';

/** The keys that only change what another does. */
const HELD = ['Shift', 'Control', 'Alt', 'Meta'];

/** The keys that go somewhere, or do something, in a text field too; every other one is typed there. */
const GOES = ['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Tab', 'Enter', 'Escape'];

/** What is drawn by it (LinkCapsule.tsx, SimCapsule.tsx), and what hangs from that. */
const SHOWS = `${CAPSULE}, [data-region="link-search"], [data-region="made-list"], [data-region="sim-list"]`;

/** The last thing pressed. */
export type LastInput = {
    // Whether it was a key, as of this moment.
    keys: () => boolean,
    subscribe: (listener: () => void) => () => void,
};

/**
 * Follow what is pressed.
 *
 * @returns {object} The last thing pressed.
 */
export const useLastInput = (): LastInput => {
    const [store] = useState(() => {
        let keys = false;
        const listeners = new Set<() => void>();
        return {
            /**
             * Whether it was a key.
             *
             * @returns {boolean} Whether it was.
             */
            keys: () => keys,
            /**
             * Tell a listener of each change.
             *
             * @param {Function} listener The listener.
             * @returns {Function} Stops it.
             */
            subscribe: (listener: () => void) => {
                listeners.add(listener);
                return () => {
                    listeners.delete(listener);
                };
            },
            /**
             * Take what was pressed.
             *
             * @param {boolean} next Whether it was a key.
             * @returns {void}
             */
            take: (next: boolean) => {
                if (next !== keys) {
                    keys = next;
                    listeners.forEach((listener) => listener());
                }
            },
        };
    });
    useEffect(() => {
        // Whether a press of the pointer is on, with no key since it began.
        let pressing = false;
        /**
         * Take a key.
         *
         * @param {object} event The key event.
         * @returns {void}
         */
        const onKey = (event: KeyboardEvent): void => {
            const typed = isTextField(event.target as Element) && !GOES.includes(event.key);
            if (!HELD.includes(event.key) && !typed) {
                pressing = false;
                store.take(true);
            }
        };
        /**
         * Take a pointer, but for one that presses what is drawn by this: its words would change, and its button go from under the
         * pointer before it is let go of.
         *
         * @param {object} event The pointer event.
         * @returns {void}
         */
        const onPointer = (event: PointerEvent): void => {
            pressing = true;
            if (!(event.target as Element).closest?.(SHOWS)) {
                store.take(false);
            }
        };
        /**
         * Take that press once it is over, when nothing goes from under it any more. A key's click counts no presses, and that of a
         * press during which a key was pressed is no news: a line given up by Escape ends with one as the button goes up.
         *
         * @param {object} event The click.
         * @returns {void}
         */
        const onClick = (event: MouseEvent): void => {
            if (event.detail > 0 && pressing) {
                store.take(false);
            }
        };
        document.addEventListener('keydown', onKey, true);
        document.addEventListener('pointerdown', onPointer, true);
        document.addEventListener('click', onClick, true);
        return () => {
            document.removeEventListener('keydown', onKey, true);
            document.removeEventListener('pointerdown', onPointer, true);
            document.removeEventListener('click', onClick, true);
        };
    }, [store]);
    return store;
};

/**
 * Whether the last thing pressed was a key, for what is drawn by it.
 *
 * @param {object} input The last thing pressed.
 * @returns {boolean} Whether it was.
 */
export const useKeysLast = (input: LastInput): boolean => useSyncExternalStore(input.subscribe, input.keys);
