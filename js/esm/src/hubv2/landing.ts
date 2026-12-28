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
 * The tree as a move leaves it, with whoever is still wanted below the one that moved.
 *
 * The branch a competency left forgets what was known below it (tree.settleMove()), since its depth, and so its taxonomy, changed.
 * One of those may be chosen for another parent by then, or wait for its own move: forgotten, it has no name, no place and no
 * parent to tell. So the branches down to it are read before anything is drawn, and it goes along in one change.
 *
 * @module     local_dimensions/hubv2/landing
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {ancestors, expandPath, insertChildren, settleMove} from './tree';
import type {Placed, Tree} from './tree';
import type {NodePage} from './types';

/** The tree to draw, and who of those wanted could not be found below the one that moved. */
export type Landed = {tree: Tree, lost: number[]};

/** The children read of a parent so far, and whether there are no more of them. */
type Known = {page: NodePage, whole: boolean};

/**
 * The parent whose children are to be read next to find a competency, going down from the one that moved.
 *
 * @param {Array} chain The one that moved and those between it and the competency, from the top, with the competency last.
 * @param {object} read What was read.
 * @returns {number|null} The parent; null when nothing more is to be read, because the competency was found or is not there.
 */
const missingIn = (chain: number[], read: Map<number, Known>): number | null => {
    for (let index = 0; index + 1 < chain.length; index++) {
        const known = read.get(chain[index]);
        if (!known?.page.items.some((item) => item.id === chain[index + 1])) {
            return known?.whole ? null : chain[index];
        }
    }
    return null;
};

/**
 * Show where a competency is after a move, with those below it that are still wanted.
 *
 * The person goes on while it is read: who is wanted, and the tree, are asked for again after each answer.
 *
 * @param {Function} treeNow The tree as it is.
 * @param {object} placed What was read of the one that moved.
 * @param {Function} wanted Whether a competency is still wanted.
 * @param {Function} browse Reads the children of a parent, from a number on.
 * @returns {Promise} Resolves with the tree to draw at once, and who was lost; never rejects.
 */
export const landing = async(
    treeNow: () => Tree,
    placed: Placed,
    wanted: (id: number) => boolean,
    browse: (parent: number, from: number) => Promise<NodePage>,
): Promise<Landed> => {
    const {id} = placed.node;
    const read = new Map<number, Known>();
    for (;;) {
        const before = treeNow();
        const settled = settleMove(before, placed);
        const chains = Object.keys(before.nodes).map(Number)
            .filter((other) => other !== id && !settled.nodes[other] && wanted(other))
            .map((other) => [...ancestors(before, other), other])
            .filter((chain) => chain.includes(id))
            .map((chain) => chain.slice(chain.indexOf(id)));
        const next = chains.map((chain) => missingIn(chain, read)).find((parent) => parent !== null) ?? null;
        if (next === null) {
            const tree = chains.reduce((current, chain) => expandPath(chain.slice(0, -1).reduce((filled, parent) => {
                const known = read.get(parent);
                return known && filled.nodes[parent] ? insertChildren(filled, parent, known.page) : filled;
            }, current), chain.slice(0, -1)), settled);
            return {tree, lost: chains.map((chain) => chain[chain.length - 1]).filter((other) => !tree.nodes[other])};
        }
        const items = read.get(next)?.page.items ?? [];
        try {
            const page = await browse(next, items.length);
            const all = [...items, ...page.items];
            read.set(next, {page: {items: all, total: page.total}, whole: page.items.length === 0 || all.length >= page.total});
        } catch {
            // What cannot be read is not there for the person, who is told so.
            read.set(next, {page: {items, total: items.length}, whole: true});
        }
    }
};
