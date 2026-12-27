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
 * The second click of a double click on something that its first one closed.
 *
 * Every action of a line's toolbar but going on closes it, as "Undo" does the message about the last thing done, and the second
 * click would be for whatever lay under it: a card's form would open over what is told, or a press on the map's ground would let go
 * of the competency just gone to. That click is nobody's, wherever it lands, and neither is the focus it would take. A press that
 * comes later, or elsewhere, is a press.
 *
 * @module     local_dimensions/hubv2/usesecondclick
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useEffect, useRef} from 'react';
import type {MouseEvent as ReactMouseEvent} from 'react';
import {DOUBLE_TIME, withinReach} from './gestures';

/** The last press on it: where, when (the event's timeStamp), and in what, which may be gone by the next one. */
type First = {x: number, y: number, at: number, inside: Element};

/** What a click is made of, in its order. The pointer's own events go on: they say where a press began, and close what is open. */
const PARTS = ['mousedown', 'click', 'dblclick'] as const;

/**
 * Keep the second click of a double click from what lies under something that the first one closed.
 *
 * @returns {Function} Takes a click on it, before what it does; one made by a key is none.
 */
export const useSecondClick = (): ((event: ReactMouseEvent) => void) => {
    const first = useRef<First | null>(null);
    useEffect(() => {
        /**
         * Take a part of a click before anything of the page hears it.
         *
         * @param {object} event The mouse event.
         * @returns {void}
         */
        const onMouse = (event: MouseEvent): void => {
            const press = first.current;
            if (press === null || press.inside.isConnected) {
                return;
            }
            // The browser counts by the time its system has set for a double click, which may be longer.
            const quick = event.detail > 1 || event.timeStamp - press.at <= DOUBLE_TIME;
            if (quick && withinReach(press, {x: event.clientX, y: event.clientY})) {
                event.preventDefault();
                event.stopPropagation();
            } else {
                first.current = null;
            }
        };
        PARTS.forEach((part) => window.addEventListener(part, onMouse, true));
        return () => PARTS.forEach((part) => window.removeEventListener(part, onMouse, true));
    }, []);
    return useCallback((event) => {
        if (event.detail > 0) {
            first.current = {x: event.clientX, y: event.clientY, at: event.timeStamp, inside: event.currentTarget};
        }
    }, []);
};
