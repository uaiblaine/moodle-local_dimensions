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
 * :focus-visible does for the ring. A key that only changes what another does is none.
 *
 * Whoever shows it subscribes: the workspace itself is not drawn again for it.
 *
 * @module     local_dimensions/hubv2/uselastinput
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useState, useSyncExternalStore} from 'react';

/** The keys that only change what another does. */
const HELD = ['Shift', 'Control', 'Alt', 'Meta'];

/** What is drawn by it (LinkCapsule.tsx), and what hangs from that. */
const SHOWS = '[data-region="link-capsule"], [data-region="link-search"], [data-region="made-list"]';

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
        /**
         * Take a key.
         *
         * @param {object} event The key event.
         * @returns {void}
         */
        const onKey = (event: KeyboardEvent): void => {
            if (!HELD.includes(event.key)) {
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
            if (!(event.target as Element).closest?.(SHOWS)) {
                store.take(false);
            }
        };
        document.addEventListener('keydown', onKey, true);
        document.addEventListener('pointerdown', onPointer, true);
        return () => {
            document.removeEventListener('keydown', onKey, true);
            document.removeEventListener('pointerdown', onPointer, true);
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
