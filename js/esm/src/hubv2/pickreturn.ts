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
 * The picks brought back: after the tab was drawn again, or by the command that picks the last set again.
 *
 * What is kept of a set is each competency with its path, and how many children of each parent on it were loaded. A competency in
 * a branch the tree has not read is found by reading that branch, which stays closed: up to PARENTS_MAX of them, since each is a
 * request. One that is not where it was may have been moved by somebody: the server is asked, and only what it no longer has is
 * told to be gone.
 *
 * The last set let go in each structure lives in this page's module, for as long as the page does.
 *
 * @module     local_dimensions/hubv2/pickreturn
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {Placed} from './carry';
import {ROOT, ancestors} from './tree';
import type {Tree} from './tree';

/** A set as it is kept: each competency with its path, and how many children of each parent on the paths were loaded. */
export type Kept = {placed: Placed[], loaded: Record<number, number>};

/** How many branches are read to bring a set back. */
export const PARENTS_MAX = 20;

/** How many competencies one request looks for. */
const FIND_BATCH = 50;

/**
 * Keep a set.
 *
 * @param {object} tree The tree.
 * @param {Array} ids The competencies.
 * @returns {object} What is kept of it.
 */
export const keptOf = (tree: Tree, ids: number[]): Kept => {
    const placed = ids.filter((id) => tree.nodes[id] !== undefined).map((id) => ({id, pathids: ancestors(tree, id)}));
    const loaded: Record<number, number> = {};
    placed.forEach(({pathids}) => [ROOT, ...pathids].forEach((parent) => {
        loaded[parent] = tree.branches[parent]?.ids.length ?? 0;
    }));
    return {placed, loaded};
};

/** The last set let go in each structure. */
const lastsets = new Map<number, Kept>();

/**
 * Remember a set let go of, in place of the one before it. Nothing is no set.
 *
 * @param {number} frameworkid The structure.
 * @param {object} kept The set.
 * @returns {void}
 */
export const remember = (frameworkid: number, kept: Kept): void => {
    if (kept.placed.length > 0) {
        lastsets.set(frameworkid, kept);
    }
};

/**
 * The last set let go in a structure.
 *
 * @param {number} frameworkid The structure.
 * @returns {object|null} The set, null for none.
 */
export const lastSet = (frameworkid: number): Kept | null => lastsets.get(frameworkid) ?? null;

/**
 * Forget the last set of a structure: it is picked again, or nothing of it is left.
 *
 * @param {number} frameworkid The structure.
 * @returns {void}
 */
export const forget = (frameworkid: number): void => {
    lastsets.delete(frameworkid);
};

/** What bringing a set back needs of the workspace. */
export type ReturnHost = {
    // Whether the tree has a competency, and how many children of a parent it has loaded, 0 for none.
    has: (id: number) => boolean,
    loaded: (parent: number) => number,
    // Read a parent's children, so many at least, without opening it.
    read: (parent: number, atleast: number) => Promise<void>,
    // Read a parent's further pages until a child is among them.
    reach: (parent: number, child: number) => Promise<void>,
    // Where the server has each competency: its ancestors, root first, null for one it no longer has.
    find: (ids: number[]) => Promise<(number[] | null)[]>,
};

/** What came of it: the competencies that are in the tree, how many the server no longer has, and how many were not looked for. */
export type Brought = {back: number[], gone: number, left: number};

/**
 * Bring a set back into the tree.
 *
 * @param {object} kept The set.
 * @param {object} host What it needs.
 * @returns {Promise} Resolves with what came of it; rejects when something could not be read, once all the rest was.
 */
export const bring = async({placed, loaded}: Kept, host: ReturnHost): Promise<Brought> => {
    const read = new Set<number>();
    // What the first branch that could not be read failed with, and those branches: the others are brought back first.
    const failed = new Map<number, unknown>();
    let left = 0;
    /**
     * Read the branches of a path that the tree lacks, as far as they were read before, unless they are too many.
     *
     * @param {Array} pathids The path.
     * @returns {Promise} Resolves with whether they were read.
     */
    const readPath = async(pathids: number[]): Promise<boolean> => {
        const missing = [ROOT, ...pathids].filter((parent) => !read.has(parent)
            && host.loaded(parent) < Math.max(1, loaded[parent] ?? 1));
        if (read.size + missing.length > PARENTS_MAX) {
            return false;
        }
        for (const parent of missing) {
            // Its own parent was read just before: one that is not there now is no longer on this path.
            if (parent !== ROOT && !host.has(parent)) {
                break;
            }
            read.add(parent);
            await host.read(parent, Math.max(1, loaded[parent] ?? 1)).catch((error: unknown) => failed.set(parent, error));
        }
        return true;
    };
    const elsewhere: number[] = [];
    for (const {id, pathids} of placed) {
        if (!host.has(id) && !await readPath(pathids)) {
            left++;
        } else if (!host.has(id) && ![ROOT, ...pathids].some((parent) => failed.has(parent))) {
            elsewhere.push(id);
        }
    }
    let gone = 0;
    for (let start = 0; start < elsewhere.length; start += FIND_BATCH) {
        const batch = elsewhere.slice(start, start + FIND_BATCH);
        const paths = await host.find(batch);
        for (const [index, id] of batch.entries()) {
            const path = paths[index];
            if (path === null) {
                gone++;
            } else if (!await readPath(path)) {
                left++;
            } else {
                await host.reach(path.at(-1) ?? ROOT, id);
                gone += host.has(id) ? 0 : 1;
            }
        }
    }
    if (failed.size > 0) {
        throw [...failed.values()][0];
    }
    return {back: placed.map(({id}) => id).filter(host.has), gone, left};
};
