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
 * Opening the way to the ends of the relations a line stands for, when they are in closed branches.
 *
 * As many relations as a lens opens the uses of (whereused.ts), and of several no more cards than "Expand all" draws.
 *
 * @module     local_dimensions/hubv2/linebranches
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {EXPAND_ALL_BOUND} from './expandall';
import {readEnds} from './lineends';
import type {Pair} from './relationlines';
import type {NodeAnswer} from './repository';
import type {Tree} from './tree';
import {OPENED} from './whereused';

/** What it needs of the workspace. */
export type BranchesHost = {
    tree: () => Tree,
    // The competencies the map draws now: others than what the tree has open on a board, and where one branch stands alone.
    shown: () => ReadonlySet<number>,
    // Those above a competency, the first level first; null when nobody told.
    above: (id: number) => number[] | null,
    // A competency of the structure that is on the page, null for none.
    witness: () => number | null,
    // Where competencies are.
    read: (ids: number[]) => Promise<NodeAnswer[]>,
    // Have a competency drawn, those above it open.
    open: (id: number, pathids: number[]) => Promise<void>,
};

/**
 * What came of it: how many of the relations have both ends drawn now, the ends that are not there any more, and whether where some
 * are could not be read.
 */
export type Opened = {opened: number, gone: number[], unread: boolean};

/**
 * Whether the map has no room for the ends of some relations: it draws as many cards as it may. One relation alone has, as a
 * competency that is gone to has.
 *
 * @param {Array} pairs The relations.
 * @param {number} drawn How many cards it has.
 * @returns {boolean} Whether it has none.
 */
export const isFull = (pairs: Pair[], drawn: number): boolean => pairs.length > 1 && drawn >= EXPAND_ALL_BOUND;

/**
 * Open the way to both ends of each relation. One that is not where the page has it was moved or deleted since, by somebody else:
 * it is read again, and opened where it is now.
 *
 * @param {Array} pairs The relations.
 * @param {object} host What it needs of the workspace.
 * @returns {Promise} Resolves with what came of it.
 */
export const openEnds = async(pairs: Pair[], host: BranchesHost): Promise<Opened> => {
    const first = pairs.slice(0, OPENED);
    const paths = new Map(first.flat().map((id) => [id, host.above(id)]));
    const unknown = [...paths].filter(([, path]) => path === null).map(([id]) => id);
    if (unknown.length > 0) {
        const answers = await host.read(unknown);
        unknown.forEach((id, index) => paths.set(id, answers[index]?.found ? answers[index].pathids ?? [] : null));
    }
    const tried: Pair[] = [];
    for (const pair of first) {
        if (isFull(pairs, host.shown().size)) {
            break;
        }
        tried.push(pair);
        for (const id of pair) {
            const path = paths.get(id);
            if (path) {
                await host.open(id, path);
            }
        }
    }
    const lost = [...new Set(tried.flat())].filter((id) => host.tree().nodes[id] === undefined);
    const {found, gone, unread} = await readEnds(lost, host.witness(), host.read);
    for (const [id, {pathids}] of found) {
        await host.open(id, pathids ?? []);
    }
    const drawn = host.shown();
    return {opened: first.filter((pair) => pair.every((id) => drawn.has(id))).length, gone, unread};
};
