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
 * Which cards of a large map stay in the page wherever the map stands: those that something goes on from. A card that left the page
 * takes the focus with it, the map's one Tab stop, the finger that is on it, or what its menu hangs from.
 *
 * Whatever has to be there while it is out of sight joins this list; everything else finds a card by its box (graph.ts).
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/keepdrawn
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {CardStep} from './cardstep';
import {competencyKey, parentKey} from './graph';
import {ROOT} from './tree';

/** What a card can be to the workspace, which it is found by later. */
export type Kept = {
    // The map's Tab stop, which has the focus while the keyboard is on the map.
    stop: string,
    // The card that had the focus last, null before any had (uselastfocus.ts). It has it still while the stop waits for another to
    // be made; and a layer opened over the map gives it back to the very element.
    last: string | null,
    // Those a finger is on, which hear it for as long as it is down, and what each showed as it came down (usefingers.ts).
    fingers: ReadonlyMap<string, CardStep>,
    // The current competency, null for the structure: it carries its toolbar.
    current: number | null,
    // The item whose menu is open on the map, null for none.
    menu: number | null,
    // The first chosen while a press links two, null for none: a line is drawn from it, past the map's edge too.
    first: number | null,
};

/**
 * The cards that stay.
 *
 * @param {object} kept What decides.
 * @returns {Set} Their keys.
 */
export const keepDrawn = ({stop, last, fingers, current, menu, first}: Kept): Set<string> => new Set([
    stop, parentKey(current ?? ROOT), ...last === null ? [] : [last], ...fingers.keys(),
    ...menu === null ? [] : [parentKey(menu)], ...first === null ? [] : [competencyKey(first)],
]);
