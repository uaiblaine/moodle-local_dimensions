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
 * Puts a competency as it was just read, with its branch. One with more children than its branch has, or fewer, has them read
 * first, and both are put at once: a rule may be of all of them, and between the two it would be judged by the new number with the
 * children of the old one.
 *
 * While they are read nothing is put, and an answer that is to be judged with them waits (after()). Where they cannot
 * be read the competency is put all the same, and its branch is stale from then on (tree.Branch).
 *
 * An answer about a branch that somebody else has put meanwhile says nothing of it any more: which of the two is the newer one is
 * not known. The competency is judged by what is there then, and its children are read once more where that is not all of them.
 *
 * @module     local_dimensions/hubv2/recount
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {insertChildren, isBranchOld, putFresh} from './tree';
import type {Tree} from './tree';
import type {NodePage, StructureNode} from './types';
import type {RefObject} from 'react';

/** What it needs of the workspace. */
export type RecountHost = {
    treeRef: RefObject<Tree>,
    commit: (update: (tree: Tree) => Tree) => void,
    // Read a competency's children, as many as are loaded.
    read: (parent: number) => Promise<NodePage>,
};

/** What puts competencies. */
export type Recount = {
    // Put one. Answers what there is to wait for, null when it is put already; that rejects when the children cannot be read.
    put: (fresh: StructureNode, host: RecountHost) => Promise<void> | null,
    // An answer, once no children are on their way that it is to be judged with.
    after: <T>(answer: Promise<T>) => Promise<T>,
};

/**
 * Put a competency where it still is, unless a newer reading of it is there by now.
 *
 * @param {object} tree The tree.
 * @param {object} fresh The competency.
 * @param {object|null} page Its children, null when they are not known.
 * @returns {object} The new tree.
 */
const putRead = (tree: Tree, fresh: StructureNode, page: NodePage | null): Tree => {
    const known = tree.nodes[fresh.id];
    if (!known) {
        return tree;
    }
    const put = (known.readat ?? 0) > (fresh.readat ?? 0) ? tree : putFresh(tree, fresh);
    return page ? insertChildren(put, fresh.id, page) : put;
};

/**
 * Read a competency's children, and put both.
 *
 * @param {object} fresh The competency.
 * @param {object} host What it needs of the workspace.
 * @returns {Promise} Resolves once both are there; rejects when the children cannot be read, the competency put by itself.
 */
const readFor = async(fresh: StructureNode, host: RecountHost): Promise<void> => {
    const {treeRef, commit, read} = host;
    const before = treeRef.current.branches[fresh.id];
    let page: NodePage | null = null;
    try {
        page = await read(fresh.id);
    } finally {
        const given = treeRef.current.branches[fresh.id] === before ? page : null;
        commit((current) => putRead(current, fresh, given));
    }
    const known = treeRef.current.nodes[fresh.id];
    if (known && treeRef.current.branches[fresh.id]?.stale) {
        await readFor(known, host);
    }
};

/**
 * What puts competencies, for as long as a workspace lives.
 *
 * @returns {object} It.
 */
export const recounter = (): Recount => {
    const out = new Set<Promise<unknown>>();
    return {
        /**
         * Put one.
         *
         * @param {object} fresh The competency.
         * @param {object} host What it needs of the workspace.
         * @returns {Promise|null} What there is to wait for, null when it is put.
         */
        put: (fresh, {treeRef, commit, read}) => {
            if (!fresh.haschildren || !isBranchOld(treeRef.current, fresh)) {
                commit((current) => putFresh(current, fresh));
                return null;
            }
            const reading = readFor(fresh, {treeRef, commit, read});
            const over: Promise<unknown> = reading.catch(() => undefined).then(() => out.delete(over));
            out.add(over);
            return reading;
        },
        /**
         * Have an answer wait for the children on their way as it comes.
         *
         * @param {Promise} answer The answer.
         * @returns {Promise} The same, then; rejects as it does.
         */
        after: async(answer) => {
            const given = await answer;
            await Promise.all([...out]);
            return given;
        },
    };
};
