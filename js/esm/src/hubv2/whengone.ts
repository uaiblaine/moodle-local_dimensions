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
 * What waits for a layer to be out of the page.
 *
 * A dialogue gives the focus back as it goes (Dialog.tsx). What follows its closing, another dialogue, an editor, a row that leaves
 * the tree, has to come after that, or the focus would be given back to what it was taken from, or to what is no longer there.
 *
 * @module     local_dimensions/hubv2/whengone
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useRef} from 'react';

/**
 * Wait for a layer to go.
 *
 * @param {object|null} layer The layer as it is drawn, null for none.
 * @returns {Function} Gives a promise for once none is drawn, or the component itself is gone; called as the layer is taken away.
 */
export const useWhenGone = (layer: unknown): (() => Promise<void>) => {
    const waiting = useRef<(() => void)[]>([]);
    // A parent's effect runs after what its children clean up, the dialogue's giving back of the focus with it.
    useEffect(() => {
        if (layer === null) {
            waiting.current.splice(0).forEach((go) => go());
        }
    }, [layer]);
    useEffect(() => () => waiting.current.splice(0).forEach((go) => go()), []);
    return () => new Promise((resolve) => {
        waiting.current.push(resolve);
    });
};

/**
 * Close what is open for something that is not there any more: it is not drawn, and would keep every key from the page all the
 * same.
 *
 * @param {boolean} missing Whether it is open for what is not there.
 * @param {Function} close Closes it.
 * @returns {void}
 */
export const useClosedOver = (missing: boolean, close: () => void): void => {
    const latest = useRef(close);
    latest.current = close;
    useEffect(() => {
        if (missing) {
            latest.current();
        }
    }, [missing]);
};
