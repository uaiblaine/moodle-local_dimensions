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
 * Gives the map its cards back as something comes to lie over its head: what says that a press links two, or marks (Capsule.tsx).
 *
 * A map by columns that stood over the whole tree is put over it again in the room that is left. Any other has the card with the
 * Tab stop come from under it, unless it is on its way to another place already.
 *
 * It is once for each thing that comes: what the person moves after that stays where they put it, however tall the thing grows.
 *
 * @module     local_dimensions/hubv2/useuncovered
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useRef} from 'react';

/** What it needs of the map, as of the moment something comes over it. */
export type CoveredMap = {
    // Bring the page to it, in a window so low that what comes and the map's tools would be all there is of it.
    show: () => void,
    // Whether the map is going elsewhere by itself.
    leaves: () => boolean,
    // Whether it stands over the whole tree, and puts it over that again.
    whole: () => boolean,
    fit: () => void,
    // Bring the card that has the Tab stop into the room that is left, where it is not there.
    bring: () => void,
};

/**
 * Give the map its cards back.
 *
 * @param {string|null} over What lies over the map's head, once it is measured; null for nothing.
 * @param {object} map The map.
 * @returns {void}
 */
export const useUncovered = (over: string | null, map: CoveredMap): void => {
    const latest = useRef(map);
    latest.current = map;
    useEffect(() => {
        const {show, leaves, whole, fit, bring} = latest.current;
        if (over === null) {
            return;
        }
        // First: how much of the map is in sight decides where a card can be.
        show();
        if (leaves()) {
            return;
        }
        if (whole()) {
            fit();
        } else {
            bring();
        }
    }, [over]);
};
