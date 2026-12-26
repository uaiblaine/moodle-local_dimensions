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
 * An old address of the hub's Structures tab, which was a list of the structures, opens with the workspace's own list of them.
 *
 * The page notes it on the tab's pane (central.php), which outlives what is drawn in it: core draws the tab a second time as
 * the page loads, and the list is open in that one too. Once the list was closed, or where there is no list to open, the note
 * goes, from the pane and from the address, so that nothing drawn or loaded later opens it again.
 *
 * @module     local_dimensions/hubv2/openlist
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useRef} from 'react';
import type {RefObject} from 'react';
import {forgetStructuresTab} from './deeplink';

/** The tab's pane with the note on it, on the screen (core/dynamic_tabs puts the page's data on the pane itself). */
const NOTED = '.tab-pane.active[data-openlist="1"]';

/**
 * Take the note away.
 *
 * @param {Element|null} root The workspace.
 * @returns {void}
 */
const forget = (root: Element | null): void => {
    const pane = root?.closest<HTMLElement>(NOTED);
    if (pane) {
        delete pane.dataset.openlist;
        forgetStructuresTab();
    }
};

/**
 * Open the list as the workspace mounts, when the address asked for it, and forget that once it was closed.
 *
 * @param {object} root The workspace.
 * @param {boolean} isopen Whether the list is open.
 * @param {Function} open Opens it.
 * @returns {void}
 */
export const useAskedList = (root: RefObject<HTMLElement | null>, isopen: boolean, open: () => void): void => {
    const latest = useRef(open);
    latest.current = open;
    const was = useRef(false);

    useEffect(() => {
        if (root.current?.closest(NOTED)) {
            latest.current();
        }
    }, [root]);

    useEffect(() => {
        if (was.current && !isopen) {
            forget(root.current);
        }
        was.current = isopen;
    }, [root, isopen]);
};

/**
 * Forget it where there is no structure, and so no list.
 *
 * @param {object} root The hub with no structure.
 * @returns {void}
 */
export const useNoList = (root: RefObject<HTMLElement | null>): void => {
    useEffect(() => forget(root.current), [root]);
};
