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
 * As many relations as a lens opens the uses of (whereused.ts), and no more cards than "Expand all" draws.
 *
 * @module     local_dimensions/hubv2/linebranches
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {EXPAND_ALL_BOUND, visibleCount} from './expandall';
import type {Pair} from './relationlines';
import type {NodeAnswer} from './repository';
import type {Tree} from './tree';
import {OPENED} from './whereused';

/** What it needs of the workspace. */
export type BranchesHost = {
    tree: () => Tree,
    // Those above a competency, the first level first; null when nobody told.
    above: (id: number) => number[] | null,
    // Where competencies are.
    read: (ids: number[]) => Promise<NodeAnswer[]>,
    // Have a competency drawn, those above it open.
    open: (id: number, pathids: number[]) => Promise<void>,
};

/**
 * Open the way to both ends of each relation.
 *
 * @param {Array} pairs The relations.
 * @param {object} host What it needs of the workspace.
 * @returns {Promise} Resolves with how many of the relations it was opened for.
 */
export const openEnds = async(pairs: Pair[], host: BranchesHost): Promise<number> => {
    const first = pairs.slice(0, OPENED);
    const paths = new Map(first.flat().map((id) => [id, host.above(id)]));
    const unknown = [...paths].filter(([, path]) => path === null).map(([id]) => id);
    if (unknown.length > 0) {
        const answers = await host.read(unknown);
        unknown.forEach((id, index) => paths.set(id, answers[index]?.found ? answers[index].pathids ?? [] : null));
    }
    for (const [index, pair] of first.entries()) {
        if (visibleCount(host.tree()) >= EXPAND_ALL_BOUND) {
            return index;
        }
        for (const id of pair) {
            const path = paths.get(id);
            // One that is gone is said to be by whoever reads its name.
            if (path) {
                await host.open(id, path);
            }
        }
    }
    return first.length;
};
