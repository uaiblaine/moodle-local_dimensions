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
 * Putting a layer that is measured on the page where it goes.
 *
 * Safari on a phone was seen to leave a menu where it had been measured, at the window's corner, for the eye and for the finger,
 * until the next press. So a layer that is new is taken out of the page before it gets its place, and is laid out there as if it
 * had never been elsewhere. All of it before the first paint, and past React, which would write the place in a step of its own.
 *
 * @module     local_dimensions/hubv2/layerplace
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useRef} from 'react';
import type {RefObject} from 'react';

/** Where a layer goes and how large it may be, in pixels. A null takes what was said before away. */
export type LayerPlace = {
    left: number,
    top: number | null,
    bottom?: number | null,
    width?: number,
    minHeight?: number | null,
    maxHeight?: number,
};

/**
 * Put a layer in its place.
 *
 * @param {HTMLElement} layer The layer.
 * @param {object} place Its place.
 * @param {boolean} fresh Whether nobody has seen it yet. One that has the focus is moved as it stands: taken out of the page it
 *     would lose it.
 * @returns {void}
 */
export const putLayer = (layer: HTMLElement, place: LayerPlace, fresh: boolean): void => {
    const anew = fresh && !layer.contains(document.activeElement);
    if (anew) {
        layer.style.display = 'none';
        // Asked for its box, the browser lets go of the one it had.
        layer.getBoundingClientRect();
    }
    Object.entries(place).forEach(([name, value]) => {
        layer.style[name as keyof LayerPlace] = value === null ? '' : `${value}px`;
    });
    if (anew) {
        layer.style.display = '';
    }
};

/**
 * Whether a layer is new: until it is painted, however often it is measured and placed before.
 *
 * @returns {object} It, as a ref.
 */
export const useFresh = (): RefObject<boolean> => {
    const fresh = useRef(true);
    useEffect(() => {
        fresh.current = false;
    }, []);
    return fresh;
};
