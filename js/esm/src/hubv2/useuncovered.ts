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
 * It is once for each thing that comes, and that is one for as long as its mode lasts, wherever it stands: in a strip over both
 * panes, over the map alone, at a narrow page's foot. What the person moves after that stays where they put it, however tall the
 * thing grows. Once it stands elsewhere by another view, the current card, or the first ones of the map the first time it comes
 * over that, are brought from under it where it comes to lie on them, and nothing else moves.
 *
 * @module     local_dimensions/hubv2/useuncovered
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useRef} from 'react';
import type {Means, Stands} from './linkview';

/** What it needs of the map, as of the moment something comes over it. */
export type CoveredMap = {
    // Bring the page to it, in a window so low that what comes and the map's tools would be all there is of it.
    show: () => void,
    // Whether the map is going elsewhere by itself.
    leaves: () => boolean,
    // Whether it stands over the whole tree, and puts it over that again.
    whole: () => boolean,
    fit: () => void,
    // Bring the card that has the Tab stop into the room that is left, where it is not there, and by `first` the map's first
    // cards too; and whether what came lies on it, or on those.
    bring: (first: boolean) => void,
    covers: (first: boolean) => boolean,
};

/**
 * Give the map its cards back.
 *
 * @param {string|null} mode What a press means besides selecting, null for nothing: whose thing it is that comes.
 * @param {string|null} stands Where that stands once it is measured: over the map, or beside it; null until then.
 * @param {object} map The map.
 * @returns {void}
 */
export const useUncovered = (mode: Means | null, stands: Stands | null, map: CoveredMap): void => {
    const latest = useRef(map);
    latest.current = map;
    // Of which mode something came already, and of which it came over the map.
    const came = useRef<string | null>(null);
    const over = useRef<string | null>(null);
    useEffect(() => {
        const {show, leaves, whole, fit, bring, covers} = latest.current;
        if (mode === null) {
            [came.current, over.current] = [null, null];
        }
        if (mode === null || stands === null) {
            return;
        }
        const first = came.current !== mode;
        came.current = mode;
        if (stands !== 'map') {
            return;
        }
        const firstover = over.current !== mode;
        over.current = mode;
        if (first) {
            // Before the rest: how much of the map is in sight decides where a card can be.
            show();
        }
        if (leaves()) {
            return;
        }
        if (whole()) {
            fit();
        } else if (first || covers(firstover)) {
            bring(firstover);
        }
    }, [mode, stands]);
};
