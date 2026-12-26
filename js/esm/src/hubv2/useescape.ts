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
 * The Escape that ends the area tool or the picks, wherever the focus is in the workspace, and on nothing at all: the tool's button
 * is pressed with a mouse, to which WebKit gives no focus.
 *
 * Whose the key is (escape.ts) is noted as it goes down, before anybody acts on it, as the workspace over the whole page does
 * (useexpanded.ts): one Escape ends one thing. A key held down goes on being pressed after what it ended: it does not count.
 *
 * @module     local_dimensions/hubv2/useescape
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useRef} from 'react';
import {escapeUse} from './escape';
import type {EscapeFacts, EscapeUse} from './escape';

/** What the workspace says of itself. */
export type EscapeHost = {
    // What an Escape could be for now, asked as one is pressed.
    uses: () => Omit<EscapeFacts, 'expanded'>,
    // What ends each of the uses that are ended here.
    ends: Partial<Record<EscapeUse, () => void>>,
};

/**
 * End what an Escape is for.
 *
 * @param {boolean} on Whether there is anything to end.
 * @param {object} host What the workspace says of itself.
 * @returns {void}
 */
export const useEscape = (on: boolean, host: EscapeHost): void => {
    const latest = useRef(host);
    latest.current = host;
    useEffect(() => {
        if (!on) {
            return undefined;
        }
        let noted: EscapeUse | null = null;
        /**
         * Note whose the key is.
         *
         * @param {object} event The key event.
         * @returns {void}
         */
        const note = (event: KeyboardEvent): void => {
            noted = event.key === 'Escape' && !event.repeat ? escapeUse({...latest.current.uses(), expanded: false}) : null;
        };
        /**
         * End it, unless somebody took the key meanwhile.
         *
         * @param {object} event The key event.
         * @returns {void}
         */
        const take = (event: KeyboardEvent): void => {
            const end = noted === null ? undefined : latest.current.ends[noted];
            if (end && !event.defaultPrevented) {
                event.preventDefault();
                end();
            }
        };
        document.addEventListener('keydown', note, true);
        document.addEventListener('keydown', take);
        return () => {
            document.removeEventListener('keydown', note, true);
            document.removeEventListener('keydown', take);
        };
    }, [on]);
};
