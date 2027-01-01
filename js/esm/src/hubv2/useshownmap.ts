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
 * Brings the page to the map in a low window, once somebody has pressed for it: the view of the map, or another arrangement.
 *
 * What stands over the workspace takes all of such a window, a phone's that lies down, and a finger on the map moves the map and
 * not the page: who asked for the map would have a strip of it, and hardly anything beside it to scroll the page by. Not as the
 * page opens, which nobody asked for, and not for a key, whose button would leave the window with the focus on it: the page goes to
 * the map then as the focus does.
 *
 * @module     local_dimensions/hubv2/useshownmap
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useRef} from 'react';
import type {RefObject} from 'react';
import {showPane} from './scroller';

/**
 * Bring the page to the map for a key that goes to a card of it: the card takes the focus without scrolling the page, and in a low
 * window it may be wholly under the window's end. A press is on a card that is seen.
 *
 * @param {HTMLElement|null} canvas The map's box.
 * @param {boolean} low Whether the window is a low one.
 * @param {boolean} keys Whether what was pressed last was a key.
 * @returns {void}
 */
export const showForKey = (canvas: HTMLElement | null, low: boolean, keys: boolean): void => {
    if (canvas && low && keys) {
        showPane(canvas);
    }
};

/**
 * Bring the page to the map for a press on the view of it that is in force: nothing is drawn anew, and in a low window the map may
 * be under the window's end all the same, as when the page opened on it.
 *
 * @param {HTMLElement|null} canvas The map's box.
 * @param {boolean} low Whether the window is a low one.
 * @param {boolean} keys Whether what was pressed last was a key, whose button would leave the window with the focus on it.
 * @returns {void}
 */
export const showForPress = (canvas: HTMLElement | null, low: boolean, keys: boolean): void => {
    if (canvas && low && !keys) {
        showPane(canvas);
    }
};

/**
 * Bring the page to the map.
 *
 * @param {object} canvas The map's box.
 * @param {string|null} shows How the map that is drawn is arranged, null while none is.
 * @param {boolean} low Whether the window is a low one.
 * @param {Function} keys Whether what was pressed last was a key.
 * @returns {void}
 */
export const useShownMap = (canvas: RefObject<HTMLElement | null>, shows: string | null, low: boolean, keys: () => boolean
): void => {
    const shown = useRef(shows);
    const latest = useRef({low, keys});
    latest.current = {low, keys};
    useEffect(() => {
        const came = shown.current !== shows;
        shown.current = shows;
        if (came && shows !== null && canvas.current && latest.current.low && !latest.current.keys()) {
            showPane(canvas.current);
        }
    }, [canvas, shows]);
};
