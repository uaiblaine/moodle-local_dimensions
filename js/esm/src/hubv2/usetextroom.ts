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
 * How much room the window leaves the page's text, by the size of that text: a browser's larger letters make a wide window narrow
 * and a tall one low, which no media query tells of a size that the page itself sets.
 *
 * @module     local_dimensions/hubv2/usetextroom
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useLayoutEffect, useRef, useState} from 'react';

/** Under this height a line of words takes the room of a row, and under this width a button has none for its words; in rem. */
const LOW = 30;
const SLIM = 17;

/** The room. */
export type TextRoom = {low: boolean, slim: boolean};

/**
 * Measure the room.
 *
 * @returns {object} Whether the window is a low one, and whether it is a slim one.
 */
const measured = (): TextRoom => {
    const text = parseFloat(window.getComputedStyle(document.documentElement).fontSize) || 16;
    return {low: window.innerHeight <= LOW * text, slim: window.innerWidth <= SLIM * text};
};

/**
 * The room, as it changes.
 *
 * @param {boolean} on Whether anybody asks.
 * @returns {object} The room; neither while nobody does.
 */
export const useTextRoom = (on: boolean): TextRoom => {
    const [room, setRoom] = useState<TextRoom>({low: false, slim: false});
    const measure = useRef<() => void>(() => undefined);
    /**
     * Measure it, and draw it where it is another.
     *
     * @returns {void}
     */
    measure.current = (): void => {
        const {low, slim} = on ? measured() : {low: false, slim: false};
        if (low !== room.low || slim !== room.slim) {
            setRoom({low, slim});
        }
    };
    // After each drawing: nothing tells that the text was made larger.
    useLayoutEffect(() => measure.current());
    useLayoutEffect(() => {
        if (!on) {
            return undefined;
        }
        /**
         * Measure it again.
         *
         * @returns {void}
         */
        const again = (): void => measure.current();
        window.addEventListener('resize', again);
        return () => window.removeEventListener('resize', again);
    }, [on]);
    return room;
};
