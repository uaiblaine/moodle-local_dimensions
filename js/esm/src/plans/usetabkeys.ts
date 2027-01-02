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
 * The keys that are the whole tab's: the one that undoes the last thing done, and "?" for the list of the keys.
 *
 * The first is heard on the document, since the focus may be on nothing after a press; it is the tab's while the focus is in the
 * workspace or on nothing, in no text field and with nothing over the page. A list whose row took the key did its work already. "?"
 * is heard on a row and on the buttons of the bar alone (hubv2/shortcuts.ts asksForKeys()).
 *
 * @module     local_dimensions/plans/usetabkeys
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useRef} from 'react';
import type {KeyboardEvent as ReactKeyboardEvent, RefObject} from 'react';
import {asksForKeys} from '../hubv2/shortcuts';
import {keyCommand, takesUndo} from './commands';

/** What the hook works with. */
export type TabKeysHost = {
    root: RefObject<HTMLElement | null>,
    // Whether anything is open over the page.
    covered: () => boolean,
    // Undo the last thing done; whether there was anything to undo.
    undo: () => boolean,
    keys: () => void,
};

/**
 * Hear the tab's keys.
 *
 * @param {object} host What the hook works with.
 * @returns {Function} Takes a key pressed in the workspace, for its root.
 */
export const useTabKeys = (host: TabKeysHost): ((event: ReactKeyboardEvent) => void) => {
    const latest = useRef(host);
    latest.current = host;
    useEffect(() => {
        /**
         * Undo, by the key.
         *
         * @param {object} event The key.
         * @returns {void}
         */
        const hear = (event: KeyboardEvent): void => {
            const {root, covered, undo} = latest.current;
            const target = event.target as Element;
            const ours = target === document.body || root.current?.contains(target);
            if (!event.defaultPrevented && ours && keyCommand(event, 'list', false) === 'undo' && takesUndo(target, covered())
                && undo()) {
                event.preventDefault();
            }
        };
        document.addEventListener('keydown', hear);
        return () => document.removeEventListener('keydown', hear);
    }, []);
    return (event) => {
        const {covered, keys} = latest.current;
        if (!event.defaultPrevented && !covered() && asksForKeys(event, event.target as Element)) {
            event.preventDefault();
            keys();
        }
    };
};
