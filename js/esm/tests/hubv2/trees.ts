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
 * Trees for the tests of what reads them, from pages as the service answers them: each competency says how many children it has
 * before any is read.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {ROOT, createTree, insertChildren} from '../../src/hubv2/tree';
import type {Tree} from '../../src/hubv2/tree';
import type {NodePage, StructureNode} from '../../src/hubv2/types';

/** Who is under whom: the children of each parent, in the server's order, ROOT's among them. */
export type Structure = Record<number, number[]>;

/**
 * A competency of a structure as the service answers it.
 *
 * @param {object} all The structure.
 * @param {number} id The competency.
 * @param {number} parentid Its parent.
 * @returns {object} The node.
 */
export const nodeOf = (all: Structure, id: number, parentid: number): StructureNode => ({
    id, parentid, shortname: `C${id}`, idnumber: `ID${id}`, haschildren: (all[id]?.length ?? 0) > 0,
        childcount: all[id]?.length ?? 0,
    bgcolor: '', ruletype: null, rulelabel: '',
} as unknown as StructureNode);

/**
 * A page of a parent's children.
 *
 * @param {object} all The structure.
 * @param {number} parent The parent.
 * @param {number} from How many are before it.
 * @param {number} size How many it has at most.
 * @returns {object} The page.
 */
export const pageOf = (all: Structure, parent: number, from: number = 0, size: number = 25): NodePage => ({
    items: (all[parent] ?? []).slice(from, from + size).map((id) => nodeOf(all, id, parent)), total: all[parent]?.length ?? 0,
});

/**
 * A tree of which some branches were read, each whole, and none is open.
 *
 * @param {object} all The structure.
 * @param {Array} read The parents whose children were; every one when not said.
 * @returns {object} The tree.
 */
export const treeOf = (all: Structure, read: number[] = Object.keys(all).map(Number)): Tree => {
    const readFrom = (tree: Tree, parent: number): Tree => (all[parent] ?? []).filter((id) => read.includes(id))
        .reduce((current, id) => readFrom(insertChildren(current, id, pageOf(all, id, 0, 1000)), id), tree);
    return readFrom(createTree(pageOf(all, ROOT, 0, 1000)), ROOT);
};

/**
 * A structure of some levels, each parent with as many children.
 *
 * @param {Array} counts How many each of a level has, the first level first.
 * @returns {object} The structure, its ids by level: 1 on, then those below.
 */
export const levelsOf = (counts: number[]): Structure => {
    const all: Structure = {};
    let last = 0;
    let parents = [ROOT];
    counts.forEach((count) => {
        parents = parents.flatMap((parent) => {
            all[parent] = Array.from({length: count}, () => ++last);
            return all[parent];
        });
    });
    return all;
};
