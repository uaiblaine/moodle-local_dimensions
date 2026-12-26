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
 * Where the competencies in use are, for "See where it is used" of a branch and of a structure.
 *
 * The usage lens marks each competency with its own use and never with that of what is below it (lenses.ts), so a closed branch
 * whose uses are all further down reads as not used. What holds them is opened, as far as the panes can take: a structure may have
 * thousands in use, and those that stay closed are marked as the person opens them.
 *
 * @module     local_dimensions/hubv2/whereused
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {treeOrder} from './bulk';
import {EXPAND_ALL_BOUND, visibleCount} from './expandall';
import {usageOf} from './insights';
import type {InsightsIndex, Measure} from './insights';
import {ROOT, ancestors, isWithin} from './tree';
import type {Tree} from './tree';
import type {NodeAnswer} from './repository';

/** How many competencies in use are opened the way to. */
export const OPENED = 20;

/** How many competencies one request asks the place of, and how many requests may be made for it. */
export const PLACE_BATCH = 50;
const PLACE_REQUESTS = 10;

/** A competency and those above it, the root first. */
type Placed = {id: number, pathids: number[]};

/** What it needs of the workspace. */
export type UsesHost = {
    tree: () => Tree,
    // The insights, null when they cannot be read: those there are, or read again.
    insights: (again: boolean) => Promise<InsightsIndex | null>,
    // Where competencies are.
    read: (ids: number[]) => Promise<NodeAnswer[]>,
    // Have a competency drawn, those above it open.
    open: (id: number, pathids: number[]) => Promise<void>,
    // Open a competency's children.
    openBranch: (id: number) => void,
};

/**
 * What the lens is to count for a structure to have any competency marked: what it counts now when that marks one.
 *
 * @param {object|null} index The insights, null before they are read.
 * @param {string} measure What it counts now.
 * @returns {string|null} The measure, null when none marks any.
 */
export const measureInUse = (index: InsightsIndex | null, measure: Measure): Measure | null =>
    ([measure, 'courses', 'templates', 'plans'] as const).find((one) => index?.answer.usage.some((row) => row[one] > 0)) ?? null;

/**
 * The competencies in use in a part of the structure, with the way to each: those the tree has, in its order, then those it has not
 * read, as many as are opened.
 *
 * @param {number} within The branch, ROOT for the structure.
 * @param {string} measure What is counted.
 * @param {object} index The insights.
 * @param {object} host What it needs of the workspace.
 * @returns {Promise} Resolves with them.
 */
const usesIn = async(within: number, measure: Measure, index: InsightsIndex, host: UsesHost): Promise<Placed[]> => {
    const tree = host.tree();
    const found: Placed[] = treeOrder(tree)
        .filter((id) => usageOf(index, id, measure) > 0 && (within === ROOT || isWithin(tree, id, within)))
        .map((id) => ({id, pathids: ancestors(tree, id)}));
    const unread = index.answer.usage.filter((row) => row[measure] > 0 && !tree.nodes[row.competencyid])
        .map((row) => row.competencyid).slice(0, PLACE_BATCH * PLACE_REQUESTS);
    while (unread.length > 0 && found.length < OPENED) {
        const batch = unread.splice(0, PLACE_BATCH);
        const answers = await host.read(batch);
        batch.forEach((id, index) => {
            const pathids = answers[index]?.found ? answers[index].pathids ?? [] : null;
            if (pathids && (within === ROOT || pathids.includes(within))) {
                found.push({id, pathids});
            }
        });
    }
    return found.slice(0, OPENED);
};

/**
 * Open what holds the uses of a part of the structure. When the insights know of none there, somebody has used it since they were
 * read, and they are read again. With none to be found the branch itself is opened.
 *
 * @param {number} within The branch, ROOT for the structure.
 * @param {string} measure What is counted.
 * @param {object} host What it needs of the workspace.
 * @returns {Promise} Resolves with the first in the tree's order of those opened, null when there is none.
 */
export const openUses = async(within: number, measure: Measure, host: UsesHost): Promise<number | null> => {
    let uses: Placed[] = [];
    for (const again of [false, true]) {
        const index = uses.length === 0 ? await host.insights(again) : null;
        uses = index ? await usesIn(within, measure, index, host) : uses;
    }
    if (uses.length === 0 && within !== ROOT) {
        host.openBranch(within);
    }
    const opened = new Set<number>();
    for (const {id, pathids} of uses) {
        if (visibleCount(host.tree()) >= EXPAND_ALL_BOUND) {
            break;
        }
        await host.open(id, pathids);
        opened.add(id);
    }
    return treeOrder(host.tree()).find((id) => opened.has(id)) ?? null;
};
