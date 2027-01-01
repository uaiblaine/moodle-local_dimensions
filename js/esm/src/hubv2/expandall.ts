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
 * The outline's "Expand all" and "Collapse all": which closed branches to open next, and where to stop.
 *
 * The tree is lazy, so expanding all is a walk, level by level: each round opens every closed parent
 * at the shallowest depth that has one, loading the first page of those never opened, and the next
 * round looks again at what that revealed. It stops before the visible competencies would pass
 * EXPAND_ALL_BOUND, and says so; a parent's further pages stay behind its "load more" item, as they
 * do when it is opened by hand.
 *
 * Pure: the workspace loads and commits what a step names.
 *
 * @module     local_dimensions/hubv2/expandall
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {ROOT, hasBranch, isExpanded, setExpanded, visibleItems} from './tree';
import type {Tree} from './tree';

/**
 * The most competencies "Expand all" shows. The walk makes at most one request per parent it opens, and the outline keeps every
 * row in the page; of the map, which makes only the cards in sight, it asks nothing.
 */
export const EXPAND_ALL_BOUND = 500;

/** What one round of "Expand all" does. */
export type ExpandStep = {
    // Closed parents whose children are loaded: open them.
    open: number[],
    // Parents nothing was read of, closed or lost: load their first page, then open them.
    load: number[],
    // Whether the walk stops at the bound with closed parents left.
    capped: boolean,
};

/**
 * How many competencies the panes draw.
 *
 * @param {object} tree The tree.
 * @param {number} from The competency whose branch stands alone, ROOT for the whole structure.
 * @returns {number} The count.
 */
export const visibleCount = (tree: Tree, from: number = ROOT): number =>
    visibleItems(tree, {from}).filter((item) => item.kind === 'competency').length;

/**
 * The tree with the branch that stands alone open, where it was read: a walk from there opens what is under it, and nothing of that
 * would show in the tree beside the map while it is closed itself.
 *
 * @param {object} tree The tree.
 * @param {number} from The competency whose branch stands alone, ROOT for the whole structure.
 * @returns {object} The tree, the same one where there is nothing to open.
 */
export const rootOpened = (tree: Tree, from: number): Tree =>
    (from !== ROOT && hasBranch(tree, from) ? setExpanded(tree, from, true) : tree);

/**
 * The next round of "Expand all".
 *
 * Every closed parent at the shallowest depth that has one is taken in the order the panes draw
 * them, as long as the competencies it would add fit under the bound: a loaded branch adds what
 * opening it shows (its children and any open branches below them), an unloaded one is counted as a
 * full first page. The first parent that does not fit ends the walk. A branch that was lost is asked for again, once: the walk
 * says which it has lost itself.
 *
 * @param {object} tree The tree.
 * @param {number} bound The most competencies to show.
 * @param {number} pagesize The size of a first page.
 * @param {Set} lost The parents whose page this walk asked for in vain.
 * @param {number} from The competency whose branch stands alone, below which alone it opens; ROOT for the whole structure.
 * @returns {object} The step: nothing to open and not capped when every visible branch is open.
 */
export const expandStep = (tree: Tree, bound: number, pagesize: number, lost: ReadonlySet<number> = new Set(),
    from: number = ROOT): ExpandStep => {
    const closed = visibleItems(tree, {from}).flatMap((item) => (
        item.kind === 'competency' && tree.nodes[item.id]?.haschildren && !lost.has(item.id)
            && (!isExpanded(tree, item.id) || !hasBranch(tree, item.id)) ? [{id: item.id, depth: item.depth}] : []
    ));
    if (closed.length === 0) {
        return {open: [], load: [], capped: false};
    }
    const depth = Math.min(...closed.map((item) => item.depth));
    const step: ExpandStep = {open: [], load: [], capped: false};
    let shown = visibleCount(tree, from);
    let opened = tree;
    for (const item of closed.filter((candidate) => candidate.depth === depth)) {
        const loaded = tree.branches[item.id] !== undefined;
        const cost = loaded ? visibleCount(setExpanded(opened, item.id, true), from) - visibleCount(opened, from) : pagesize;
        if (shown + cost > bound) {
            step.capped = true;
            break;
        }
        shown += cost;
        if (loaded) {
            opened = setExpanded(opened, item.id, true);
            step.open.push(item.id);
        } else {
            step.load.push(item.id);
        }
    }
    return step;
};

/**
 * Close every branch. The loaded children stay, so opening one again asks the server nothing.
 *
 * @param {object} tree The tree.
 * @returns {object} The new tree.
 */
export const collapseAll = (tree: Tree): Tree => (tree.expanded.length === 0 ? tree
    : {...tree, expanded: [], failed: tree.failed.filter((id) => id === ROOT)});
