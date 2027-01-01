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
 * The walk of the findings while one branch stands alone on the map: those of the branch first, in their order, and then the next
 * of the others, which leads out of it.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/branchfindings
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {stepFinding} from './findings';
import type {Place} from './findings';
import {ROOT, ancestors, isWithin} from './tree';
import type {Tree} from './tree';
import type {InsightCheck} from './types';

/** What tells where a competency is that the tree has not read: those above it, undefined where nobody told. */
type PathOf = (id: number) => number[] | undefined;

/**
 * Whether a competency is in a branch, its own card included.
 *
 * @param {object} tree The tree.
 * @param {object} check What is asked of: the competency, ROOT for the structure, and the first-level one it is under.
 * @param {number} only The competency whose branch it is.
 * @param {Function} pathOf What tells where one is that the tree has not.
 * @returns {boolean|null} Whether it is, null where nothing read so far tells.
 */
export const isInBranch = (tree: Tree, {competencyid: id, branchid}: Pick<InsightCheck, 'competencyid' | 'branchid'>, only: number,
    pathOf: PathOf): boolean | null => {
    if (id === ROOT) {
        return false;
    }
    if (tree.nodes[id]) {
        return isWithin(tree, id, only);
    }
    const first = ancestors(tree, only)[0] ?? only;
    if (branchid !== first) {
        return false;
    }
    return only === first ? true : pathOf(id)?.includes(only) ?? null;
};

/**
 * The finding the walk goes to.
 *
 * From outside the branch it goes to the first of its own that comes; from one of its own to the next, and after the last of them
 * in that direction to the next that is elsewhere. Where none is in it, or all are, it is the walk of all of them.
 *
 * @param {number} count How many findings there are.
 * @param {object|null} place Where the walk stands, or null.
 * @param {boolean} forward Forward when true.
 * @param {Set} inside Which of them, by their place, are in the branch.
 * @returns {number|null} The finding's place, or null when there is none.
 */
export const stepInBranch = (count: number, place: Place | null, forward: boolean, inside: ReadonlySet<number>): number | null => {
    const next = stepFinding(count, place, forward);
    if (next === null || inside.size === 0 || inside.size === count) {
        return next;
    }
    const way = Array.from({length: count}, (nothing, step) => (next + (forward ? step : count - step)) % count);
    if (place === null || !place.on || !inside.has(place.at)) {
        return way.find((at) => inside.has(at)) ?? next;
    }
    // As far as the end of the list: past it the branch's own were walked.
    const ahead = way.filter((at) => (forward ? at > place.at : at < place.at));
    return ahead.find((at) => inside.has(at)) ?? way.find((at) => !inside.has(at)) ?? next;
};
