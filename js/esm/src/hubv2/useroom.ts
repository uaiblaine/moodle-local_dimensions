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
 * How tall something is that lies over the panes, told to whoever leaves it its room: the message about a move, the bulk dock.
 *
 * @module     local_dimensions/hubv2/useroom
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useLayoutEffect, useRef} from 'react';
import type {RefObject} from 'react';

/**
 * Tell an element's height, again when it changes with its words or with the room it has, and 0 once it is gone.
 *
 * @param {object} box The element's ref.
 * @param {Function|undefined} onRoom Told the height, in pixels.
 * @returns {void}
 */
export const useRoom = (box: RefObject<HTMLElement | null>, onRoom: ((height: number) => void) | undefined): void => {
    const latest = useRef(onRoom);
    latest.current = onRoom;
    useLayoutEffect(() => {
        const element = box.current;
        /**
         * Tell the room it takes.
         *
         * @returns {void}
         */
        const tell = (): void => latest.current?.(element?.offsetHeight ?? 0);
        tell();
        const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(tell);
        if (element) {
            observer?.observe(element);
        }
        return () => {
            observer?.disconnect();
            latest.current?.(0);
        };
    }, [box]);
};
