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
 * The lazily loaded tree the canvas draws: which competencies are known, which branches are loaded
 * and which are open.
 *
 * Pure and immutable: every function returns a new tree and leaves its argument alone, so React
 * state holds it as it is and Jest reads it without a DOM. A branch is the loaded part of a
 * parent's direct children, in the server's sort order, with the parent's total beside it: fewer
 * ids than the total means more pages to load. A page that was asked for and never came is noted beside the branches and
 * makes none: a branch says what is known of a parent's children, and whoever finds one asks nothing more.
 *
 * @module     local_dimensions/hubv2/tree
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {NodePage, StructureNode} from './types';

/** The parent id of the root competencies: the framework itself. */
export const ROOT = 0;

/**
 * The loaded part of one parent's children. It is `stale` from when the parent was read with another number of them until they are
 * read again: who they are is not known then, and nothing that counts them can be told.
 */
export type Branch = {ids: number[], total: number, stale?: true};

/** The whole client-side tree. */
export type Tree = {
    nodes: Record<number, StructureNode>,
    branches: Record<number, Branch>,
    expanded: number[],
    // The parents a page of whose children was lost, the last to fail last. One that nothing was read of has no branch.
    failed: number[],
};

/** One entry of what the canvas draws, in depth-first order. */
export type VisibleItem =
    {kind: 'competency', id: number, parent: number, depth: number}
    // What is not read of a branch: its next page, or all of it where nothing remains to be counted. `failed` where it was lost.
    | {kind: 'more', parent: number, depth: number, remaining: number, failed: boolean};

/**
 * A copy of the tree whose members can be changed without touching the original.
 *
 * @param {object} tree The tree.
 * @returns {object} The copy.
 */
const copy = (tree: Tree): Tree => ({
    nodes: {...tree.nodes},
    branches: {...tree.branches},
    expanded: [...tree.expanded],
    failed: tree.failed,
});

/**
 * Forget that a page of a parent's children was lost, in place on a copy.
 *
 * @param {object} tree A copy made by copy().
 * @param {number} id The parent.
 * @returns {void}
 */
const forgive = (tree: Tree, id: number): void => {
    tree.failed = tree.failed.filter((parent) => parent !== id);
};

/**
 * Forget everything below a competency, in place on a copy: its loaded children, theirs, and
 * whether any of them was open. The competency itself stays.
 *
 * @param {object} tree A copy made by copy().
 * @param {number} id The competency (or ROOT).
 * @returns {void}
 */
const pruneBelow = (tree: Tree, id: number): void => {
    forgive(tree, id);
    const branch = tree.branches[id];
    if (!branch) {
        return;
    }
    branch.ids.forEach((child) => {
        pruneBelow(tree, child);
        delete tree.nodes[child];
        tree.expanded = tree.expanded.filter((open) => open !== child);
    });
    delete tree.branches[id];
};

/**
 * The tree of a framework's first page of root competencies.
 *
 * @param {object} roots The first page of roots, as the page embeds it.
 * @returns {object} The tree.
 */
export const createTree = (roots: NodePage): Tree =>
    insertChildren({nodes: {}, branches: {}, expanded: [], failed: []}, ROOT, roots);

/**
 * Which reading of a competency stands: a page may come after one of its children was read by itself, and was asked for before.
 *
 * @param {object|undefined} known What the tree has, undefined for none.
 * @param {object} item What came.
 * @returns {object} The newer one; what came where the other is of another place.
 */
const newerOf = (known: StructureNode | undefined, item: StructureNode): StructureNode =>
    (known && known.parentid === item.parentid && (known.readat ?? 0) > (item.readat ?? 0) ? known : item);

/**
 * Put a page of a parent's children into the tree.
 *
 * Appended after the loaded ones for a further page; otherwise the page replaces the branch, and a
 * child it no longer names is forgotten with everything below it (deleted or moved away).
 *
 * @param {object} tree The tree.
 * @param {number} parentid The parent (ROOT for the root competencies).
 * @param {object} page The page, with the parent's total.
 * @param {boolean} append Whether the page follows the loaded ones.
 * @returns {object} The new tree.
 */
export const insertChildren = (tree: Tree, parentid: number, page: NodePage, append: boolean = false): Tree => {
    const next = copy(tree);
    forgive(next, parentid);
    const incoming = page.items.map((item) => item.id);
    const had = next.branches[parentid];
    const previous = had?.ids ?? [];
    if (!append) {
        previous.filter((id) => !incoming.includes(id)).forEach((gone) => {
            pruneBelow(next, gone);
            delete next.nodes[gone];
            next.expanded = next.expanded.filter((open) => open !== gone);
        });
    }
    const kept = append ? previous.filter((id) => !incoming.includes(id)) : [];
    // A further page says nothing of those before it.
    next.branches[parentid] = {ids: [...kept, ...incoming], total: page.total, ...(append && had?.stale ? {stale: true} : {})};
    page.items.forEach((item) => {
        next.nodes[item.id] = newerOf(next.nodes[item.id], item);
    });
    return next;
};

/**
 * Put a page somebody waited for into the tree, among what others may have read since it was asked for: it takes nothing out. A
 * branch is read again whole, and its children compared, by a page that replaces it (insertChildren()), and by no other.
 *
 * @param {object} tree The tree.
 * @param {number} parent The parent (ROOT for the root competencies).
 * @param {object} page The page, with the parent's total.
 * @param {number} from How many children are before it.
 * @returns {object} The new tree; the same one where the parent is gone, the children it follows were not read, or it is a first
 *     page of a branch that is there.
 */
export const joinPage = (tree: Tree, parent: number, page: NodePage, from: number): Tree => {
    const there = hasBranch(tree, parent);
    return (parent !== ROOT && !tree.nodes[parent]) || there === (from === 0) ? tree : insertChildren(tree, parent, page, there);
};

/**
 * Whether a competency's children are drawn. The framework's always are.
 *
 * @param {object} tree The tree.
 * @param {number} id The competency.
 * @returns {boolean} Whether it is open.
 */
export const isExpanded = (tree: Tree, id: number): boolean => id === ROOT || tree.expanded.includes(id);

/**
 * Whether a parent's children are loaded at all.
 *
 * @param {object} tree The tree.
 * @param {number} id The parent.
 * @returns {boolean} Whether a branch is loaded.
 */
export const hasBranch = (tree: Tree, id: number): boolean => tree.branches[id] !== undefined;

/**
 * Note that a page of a parent's children was lost. The parent is opened: what was lost has its row there, which asks again.
 *
 * @param {object} tree The tree.
 * @param {number} id The parent, or ROOT.
 * @returns {object} The new tree; the same one for a competency that is gone meanwhile.
 */
export const failBranch = (tree: Tree, id: number): Tree => {
    if (id !== ROOT && !tree.nodes[id]?.haschildren) {
        return tree;
    }
    const next = copy(setExpanded(tree, id, true));
    forgive(next, id);
    next.failed = [...next.failed, id];
    return next;
};

/**
 * How many direct children a competency has: its branch's total once that is loaded, which counts what was added or taken away
 * since, and before that what the competency came with.
 *
 * @param {object} tree The tree.
 * @param {number} id The competency, or ROOT.
 * @returns {number|null} The number, null when an older server told none.
 */
export const childrenOf = (tree: Tree, id: number): number | null =>
    tree.branches[id]?.total ?? tree.nodes[id]?.childcount ?? null;

/**
 * How many of a competency's direct children are not loaded.
 *
 * @param {object} tree The tree.
 * @param {number} id The competency.
 * @returns {number} The number, 0 when nobody told how many it has.
 */
export const unreadOf = (tree: Tree, id: number): number =>
    Math.max(0, (childrenOf(tree, id) ?? 0) - (tree.branches[id]?.ids.length ?? 0));

/**
 * How many competencies the tree tells of: each parent's children, whether they were read or not. There may be more, under one
 * that nobody opened.
 *
 * @param {object} tree The tree.
 * @returns {number} The number.
 */
export const knownCount = (tree: Tree): number => [ROOT, ...Object.keys(tree.nodes).map(Number)]
    .reduce((sum, id) => sum + (childrenOf(tree, id) ?? 0), 0);

/**
 * How many competencies a branch has, the one it is of among them.
 *
 * @param {object} tree The tree.
 * @param {number} id That one.
 * @returns {number|null} The number, null while something of it is not read.
 */
export const branchCount = (tree: Tree, id: number): number | null => {
    const branch = tree.branches[id];
    if (!tree.nodes[id] || (branch ? branch.ids.length < branch.total : tree.nodes[id].haschildren)) {
        return null;
    }
    return (branch?.ids ?? []).reduce<number | null>((sum, child) => {
        const below = sum === null ? null : branchCount(tree, child);
        return sum === null || below === null ? null : sum + below;
    }, 1);
};

/**
 * How many competencies a map has that shows all of the structure, or one branch of it.
 *
 * @param {object} tree The tree.
 * @param {number|null} only The competency whose branch it is, null for the structure.
 * @param {number} count How many the structure has.
 * @returns {number|null} The number, null while something of the branch is not read.
 */
export const countOn = (tree: Tree, only: number | null, count: number): number | null =>
    (only === null ? count : branchCount(tree, only));

/**
 * Open or close a competency. Closing keeps its loaded children, so opening again asks nothing, and forgets a page that was lost,
 * so opening again asks for that.
 *
 * @param {object} tree The tree.
 * @param {number} id The competency.
 * @param {boolean} open Whether to open it.
 * @returns {object} The new tree.
 */
export const setExpanded = (tree: Tree, id: number, open: boolean): Tree => {
    if (id === ROOT || isExpanded(tree, id) === open) {
        return tree;
    }
    const next = copy(tree);
    next.expanded = open ? [...next.expanded, id] : next.expanded.filter((other) => other !== id);
    if (!open) {
        forgive(next, id);
    }
    return next;
};

/**
 * Replace a competency's fields with fresher ones, keeping its place and its loaded children;
 * a competency that has no children any more loses its branch and closes.
 *
 * @param {object} tree The tree.
 * @param {object} node The fresh node.
 * @returns {object} The new tree.
 */
export const replaceNode = (tree: Tree, node: StructureNode): Tree => {
    const next = copy(tree);
    next.nodes[node.id] = node;
    if (!node.haschildren) {
        pruneBelow(next, node.id);
        next.expanded = next.expanded.filter((open) => open !== node.id);
    }
    return next;
};

/**
 * Whether a competency read again has another number of children than its loaded branch: somebody added one or took one away since,
 * and a rule of all children asks for as many as there are now. One that is stale is old whatever the number: who they are could
 * not be read then.
 *
 * @param {object} tree The tree.
 * @param {object} fresh The competency as it was just read.
 * @returns {boolean} Whether its branch is to be read again.
 */
export const isBranchOld = (tree: Tree, fresh: StructureNode): boolean => {
    const branch = tree.branches[fresh.id];
    return branch !== undefined && fresh.childcount !== undefined && (branch.stale === true || fresh.childcount !== branch.total);
};

/**
 * Put a competency as it was just read, with the number of children it has now: a branch loaded before counts as many from then
 * on, whether or not it can be read again, and is stale until it is. Only for one that comes from the server: what is changed here
 * keeps an older number.
 *
 * @param {object} tree The tree.
 * @param {object} fresh The competency.
 * @returns {object} The new tree.
 */
export const putFresh = (tree: Tree, fresh: StructureNode): Tree => {
    const next = replaceNode(tree, fresh);
    const branch = next.branches[fresh.id];
    return branch && isBranchOld(tree, fresh)
        ? {...next, branches: {...next.branches,
            [fresh.id]: {...branch, total: fresh.childcount ?? branch.total, stale: true}}} : next;
};

/**
 * Forget a competency's children and close it, so the next opening loads them afresh (after a
 * move their depth, and so their taxonomy, changed).
 *
 * @param {object} tree The tree.
 * @param {number} id The competency.
 * @returns {object} The new tree.
 */
export const forgetBranch = (tree: Tree, id: number): Tree => {
    const next = copy(tree);
    pruneBelow(next, id);
    next.expanded = next.expanded.filter((open) => open !== id);
    return next;
};

/** What was read of a competency and its parents after a move: all the tree needs to show where it is now. */
export type Placed = {
    node: StructureNode,
    // Its ancestors, root first, as the server has them.
    pathids: number[],
    // The parents the move touched, read again: the old one, the new one, and the one it has if it is neither.
    parents: StructureNode[],
    // The children of each of them, from the first one on, each page with its parent's total.
    branches: {parent: number, page: NodePage}[],
};

/**
 * Show where a competency is after a move, in one new tree: the branches it left and joined, both parents' own fields (their
 * rules, whether they still have children), and its new parent open.
 *
 * The branch it is in comes last, whatever the order given: a page forgets every child it does not name, with all that is
 * known below it, even one placed elsewhere already. So the branch it left closes it and forgets its children, whose depth,
 * and so their taxonomy, changed; a reorder closes nothing. The two pages may have been read at different moments: only
 * its own parent's may name it.
 *
 * @param {object} tree The tree.
 * @param {object} placed What was read.
 * @returns {object} The new tree.
 */
export const settleMove = (tree: Tree, placed: Placed): Tree => {
    const {node, pathids, parents, branches} = placed;
    const left = branches.filter((branch) => branch.parent !== node.parentid).map(({parent, page}) =>
        ({parent, page: {...page, items: page.items.filter((item) => item.id !== node.id)}}));
    const fresh = [...parents, node].reduce((current, item) => replaceNode(current, item), tree);
    const settled = [...left, ...branches.filter((branch) => branch.parent === node.parentid)]
        .filter(({parent, page}) => page.items.length > 0 || hasBranch(fresh, parent))
        .reduce((current, {parent, page}) => insertChildren(current, parent, page), fresh);
    return expandPath(settled, pathids.filter((id) => hasBranch(settled, id)));
};

/**
 * Remove a competency and everything below it, as after its deletion.
 *
 * @param {object} tree The tree.
 * @param {number} id The competency.
 * @returns {object} The new tree.
 */
export const removeNode = (tree: Tree, id: number): Tree => {
    const node = tree.nodes[id];
    if (!node) {
        return tree;
    }
    const next = copy(tree);
    pruneBelow(next, id);
    delete next.nodes[id];
    next.expanded = next.expanded.filter((open) => open !== id);
    const branch = next.branches[node.parentid];
    if (branch) {
        next.branches[node.parentid] = {...branch, ids: branch.ids.filter((other) => other !== id),
            total: Math.max(0, branch.total - 1)};
    }
    return next;
};

/**
 * Put a competency that somebody moved under the parent it has now, at its end until that branch is read again. What was known
 * below it is forgotten, as after a move of one's own. Where that branch is not loaded nothing would draw it: it leaves the tree.
 *
 * @param {object} tree The tree.
 * @param {object} node The competency as it is now.
 * @returns {object} The new tree.
 */
export const followMove = (tree: Tree, node: StructureNode): Tree => {
    const {id, parentid} = node;
    const known = tree.nodes[id];
    if (!known || known.parentid === parentid) {
        return tree;
    }
    const next = removeNode(tree, id);
    const branch = next.branches[parentid];
    if (branch) {
        next.branches[parentid] = {...branch, ids: [...branch.ids, id], total: branch.total + 1};
        next.nodes[id] = node;
    }
    return next;
};

/**
 * A competency's known ancestors, the root first, itself excluded.
 *
 * @param {object} tree The tree.
 * @param {number} id The competency.
 * @returns {Array} The ancestor ids.
 */
export const ancestors = (tree: Tree, id: number): number[] => {
    const chain: number[] = [];
    let parent = tree.nodes[id]?.parentid ?? ROOT;
    while (parent !== ROOT && tree.nodes[parent] && !chain.includes(parent)) {
        chain.unshift(parent);
        parent = tree.nodes[parent].parentid;
    }
    return chain;
};

/**
 * Whether a competency is another one or sits below it: a parent it cannot be moved under.
 *
 * @param {object} tree The tree.
 * @param {number} id The candidate parent.
 * @param {number} ancestorid The competency being moved.
 * @returns {boolean} Whether id is ancestorid or one of its descendants.
 */
export const isWithin = (tree: Tree, id: number, ancestorid: number): boolean =>
    id === ancestorid || ancestors(tree, id).includes(ancestorid);

/**
 * What stands beside a competency, for the focus once it is deleted: the next of its siblings that stays, else the one before it,
 * else its parent.
 *
 * @param {object} tree The tree.
 * @param {number} id The competency.
 * @param {Array} going What is deleted with it, none of them above it.
 * @returns {number} The competency beside it, ROOT for the framework.
 */
export const neighbourOf = (tree: Tree, id: number, going: number[] = []): number => {
    const parent = tree.nodes[id]?.parentid ?? ROOT;
    const siblings = tree.branches[parent]?.ids ?? [];
    const at = siblings.indexOf(id);
    if (at < 0) {
        return parent;
    }
    return [...siblings.slice(at + 1), ...siblings.slice(0, at).reverse()].find((other) => !going.includes(other)) ?? parent;
};

/**
 * The parents along a path whose children are still to load before its last competency can show.
 *
 * @param {object} tree The tree.
 * @param {Array} pathids The ancestor ids of a competency, root first.
 * @returns {Array} The parents to load, in order (ROOT first when even the roots are missing).
 */
export const missingBranches = (tree: Tree, pathids: number[]): number[] =>
    [ROOT, ...pathids].filter((id) => !hasBranch(tree, id));

/**
 * Open every competency along a path.
 *
 * @param {object} tree The tree.
 * @param {Array} pathids The ids to open.
 * @returns {object} The new tree.
 */
export const expandPath = (tree: Tree, pathids: number[]): Tree =>
    pathids.reduce((current, id) => setExpanded(current, id, true), tree);

/**
 * Whether a parent's loaded children include a competency.
 *
 * @param {object} tree The tree.
 * @param {number} parentid The parent.
 * @param {number} id The competency.
 * @returns {boolean} Whether it is loaded under that parent.
 */
export const branchHas = (tree: Tree, parentid: number, id: number): boolean =>
    tree.branches[parentid]?.ids.includes(id) ?? false;

/** What of the tree is walked, when that is not what it has open from its first level on. */
export type Walked = {
    // The competency whose branch alone is walked, which counts as open whatever the tree has. Its children keep their real depth.
    from?: number,
    // Whether every branch that was read is, whatever the tree has open; and the parents a page was lost of besides the tree's own.
    all?: boolean,
    lost?: ReadonlySet<number>,
};

/** Nobody lost anything but what the tree says. */
const NO_LOSS: ReadonlySet<number> = new Set();

/**
 * What the canvas draws: every competency under an open parent, depth first in the server's order,
 * and a "load more" entry after a branch that has more children than are loaded, or in the place of one that was lost.
 *
 * @param {object} tree The tree.
 * @param {object} walked What of it is walked.
 * @returns {Array} The visible items.
 */
export const visibleItems = (tree: Tree, {from = ROOT, all = false, lost = NO_LOSS}: Walked = {}): VisibleItem[] => {
    const items: VisibleItem[] = [];
    /**
     * Add an open parent's loaded children, and theirs, at a depth.
     *
     * @param {number} parent The parent.
     * @param {number} depth The children's depth.
     * @returns {void}
     */
    const walk = (parent: number, depth: number): void => {
        const branch = tree.branches[parent];
        const failed = tree.failed.includes(parent) || lost.has(parent);
        if (!all && parent !== from && !isExpanded(tree, parent)) {
            return;
        }
        if (!branch) {
            if (failed) {
                items.push({kind: 'more', parent, depth, remaining: 0, failed});
            }
            return;
        }
        branch.ids.forEach((id) => {
            if (!tree.nodes[id]) {
                return;
            }
            items.push({kind: 'competency', id, parent, depth});
            walk(id, depth + 1);
        });
        // One that is stale is asked for from its row too once that was lost, whatever number it has.
        if (branch.ids.length < branch.total || (failed && branch.stale)) {
            items.push({kind: 'more', parent, depth, remaining: Math.max(0, branch.total - branch.ids.length), failed});
        }
    };
    walk(from, from === ROOT ? 1 : ancestors(tree, from).length + 2);
    return items;
};

/**
 * The parents something is drawn under: a child, or what stands in the place of those that are not read. Whether an item is open is
 * asked of what is drawn, and never of what the tree has open: a drawing may show less of it, or more.
 *
 * @param {Array} items What is drawn.
 * @returns {Set} The parents, ROOT among them.
 */
export const openParents = (items: VisibleItem[]): Set<number> => new Set(items.map(({parent}) => parent));
