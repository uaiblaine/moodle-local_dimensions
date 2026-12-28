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
 * Whether the person has done anything since a press but press again.
 *
 * An item that lies under the pointer at the next press may have come there by itself: a branch that opened, a line of words more
 * over the panes. It has not once the pointer went away and came back, the wheel turned, a finger scrolled or a key was pressed:
 * what is there then is what the person brought there.
 *
 * @module     local_dimensions/hubv2/usestill
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useMemo, useRef} from 'react';
import {withinReach} from './gestures';
import type {Point} from './layout';

/** What brings another item under a pointer, but for its own moves. */
const DOES = ['wheel', 'touchmove', 'keydown'] as const;

/** What it answers: whether nothing was done since the press last noted, and that one is made now. */
export type Still = {still: () => boolean, pressed: (at: Point) => void};

/**
 * Follow what the person does.
 *
 * @returns {object} What answers.
 */
export const useStill = (): Still => {
    const from = useRef<Point | null>(null);
    useEffect(() => {
        /**
         * Note that something was done.
         *
         * @returns {void}
         */
        const onDone = (): void => {
            from.current = null;
        };
        /**
         * Note that the pointer went away.
         *
         * @param {object} event The pointer event.
         * @returns {void}
         */
        const onMove = (event: PointerEvent): void => {
            if (from.current && !withinReach(from.current, {x: event.clientX, y: event.clientY})) {
                onDone();
            }
        };
        const options = {capture: true, passive: true};
        window.addEventListener('pointermove', onMove, options);
        DOES.forEach((type) => window.addEventListener(type, onDone, options));
        return () => {
            window.removeEventListener('pointermove', onMove, options);
            DOES.forEach((type) => window.removeEventListener(type, onDone, options));
        };
    }, []);
    return useMemo(() => ({
        /**
         * Whether nothing was done.
         *
         * @returns {boolean} Whether nothing was; not before a press was noted.
         */
        still: () => from.current !== null,
        /**
         * Note a press.
         *
         * @param {object} at Where.
         * @returns {void}
         */
        pressed: (at) => {
            from.current = {x: at.x, y: at.y};
        },
    }), []);
};
