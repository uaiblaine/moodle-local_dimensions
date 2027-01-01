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
 * Tests for the canvas's lazily loaded tree: branches, opening, refreshing, removing and paths.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {
    ROOT, ancestors, branchCount, branchHas, childrenOf, countOn, createTree, expandPath, failBranch, followMove, forgetBranch,
    hasBranch, insertChildren, isBranchOld, isExpanded, isWithin, joinPage, knownCount, missingBranches, neighbourOf, putFresh,
    removeNode, replaceNode, setExpanded, settleMove, unreadOf, visibleItems,
} from '../../src/hubv2/tree';
import type {Tree} from '../../src/hubv2/tree';
import type {StructureNode} from '../../src/hubv2/types';
import {levelsOf, pageOf, treeOf} from './trees';

/**
 * A node with the fields the tree reads.
 *
 * @param {number} id The id.
 * @param {number} parentid The parent.
 * @param {boolean} haschildren Whether it has children.
 * @returns {object} The node.
 */
const node = (id: number, parentid: number = ROOT, haschildren: boolean = false): StructureNode => ({
    id, parentid, shortname: `C${id}`, idnumber: `ID${id}`, taxonomy: 'Competency', scale: '', description: '',
    coursecount: 0, activitycount: 0, templatecount: 0, depth: 0, indent: 0, haschildren, canmanage: true,
    ruletype: null, ruleoutcome: 0, ruleconfig: null, rulelabel: '', type: '', tag1: '', tag2: '', bgcolor: '', textcolor: '',
});

/**
 * A tree of two roots, the first with two loaded children of three.
 *
 * @returns {object} The tree.
 */
const sample = () => {
    const tree = createTree({items: [node(1, ROOT, true), node(2)], total: 2});
    return insertChildren(tree, 1, {items: [node(11, 1), node(12, 1, true)], total: 3});
};

describe('what stands beside a competency', () => {
    it('is the next sibling, else the one before it, else the parent', () => {
        const tree = sample();
        expect([11, 12, 1, 2].map((id) => neighbourOf(tree, id))).toEqual([12, 11, 2, 1]);
        const alone = insertChildren(tree, 12, {items: [node(121, 12)], total: 1});
        expect(neighbourOf(alone, 121)).toBe(12);
        expect(neighbourOf(createTree({items: [node(1)], total: 1}), 1)).toBe(ROOT);
        // Of several, what stays: past the others that go, and before them when none is after.
        const four = createTree({items: [1, 2, 3, 4].map((id) => node(id)), total: 4});
        expect([[2, [1, 2, 3]], [4, [3, 4]], [2, [1, 2, 3, 4]]].map(([id, going]) =>
            neighbourOf(four, id as number, going as number[]))).toEqual([4, 2, ROOT]);
        // One that left the tree meanwhile has nothing beside it: not the first of the roots.
        expect(neighbourOf(tree, 7)).toBe(ROOT);
    });
});

describe('the tree', () => {
    it('starts from the first page of roots, with the roots open', () => {
        const tree = createTree({items: [node(1), node(2)], total: 30});
        expect(tree.branches[ROOT]).toEqual({ids: [1, 2], total: 30});
        expect(isExpanded(tree, ROOT)).toBe(true);
        expect(visibleItems(tree)).toEqual([
            {kind: 'competency', id: 1, parent: ROOT, depth: 1},
            {kind: 'competency', id: 2, parent: ROOT, depth: 1},
            {kind: 'more', parent: ROOT, depth: 1, remaining: 28, failed: false},
        ]);
    });

    it('draws loaded children only under an open parent, and keeps them when closed', () => {
        const tree = sample();
        expect(hasBranch(tree, 1)).toBe(true);
        expect(visibleItems(tree).map((item) => item.kind === 'competency' ? item.id : 'more')).toEqual([1, 2]);

        const open = setExpanded(tree, 1, true);
        expect(visibleItems(open)).toEqual([
            {kind: 'competency', id: 1, parent: ROOT, depth: 1},
            {kind: 'competency', id: 11, parent: 1, depth: 2},
            {kind: 'competency', id: 12, parent: 1, depth: 2},
            {kind: 'more', parent: 1, depth: 2, remaining: 1, failed: false},
            {kind: 'competency', id: 2, parent: ROOT, depth: 1},
        ]);
        const closed = setExpanded(open, 1, false);
        expect(isExpanded(closed, 1)).toBe(false);
        expect(closed.branches[1].ids).toEqual([11, 12]);
        // Immutable: the original is untouched.
        expect(isExpanded(tree, 1)).toBe(false);
        expect(setExpanded(tree, ROOT, false)).toBe(tree);
    });

    it('has a child as it was last read, also where a page that was asked for before comes after that', () => {
        const old = insertChildren(createTree({items: [node(1, ROOT, true)], total: 1}), 1,
            {items: [{...node(11, 1), shortname: 'SAVED', readat: 5}, {...node(12, 1), readat: 2}], total: 2});
        const page = (readat: number, parentid: number = 1) => insertChildren(old, 1, {items: [11, 12].map((id) =>
            ({...node(id, parentid), shortname: 'PAGE', readat})), total: 2});
        const names = (one: Tree): string[] => [11, 12].map((id) => one.nodes[id].shortname);
        expect([page(4), page(6)].map(names)).toEqual([['SAVED', 'PAGE'], ['PAGE', 'PAGE']]);
    });

    it('is stale from when its parent was read with another number of children until they are read again', () => {
        const old = insertChildren(createTree({items: [node(1, ROOT, true)], total: 1}), 1,
            {items: [node(11, 1), node(12, 1)], total: 3});
        const stale = putFresh(old, {...node(1, ROOT, true), childcount: 2});
        const is = (one: Tree): boolean => one.branches[1].stale === true;
        expect([old, putFresh(old, {...node(1, ROOT, true), childcount: 3}), stale].map(is)).toEqual([false, false, true]);
        // A further page, a child that goes: neither tells who the others are.
        expect([insertChildren(stale, 1, {items: [node(13, 1)], total: 3}, true), removeNode(stale, 12)].map(is))
            .toEqual([true, true]);
        expect(is(insertChildren(stale, 1, {items: [node(11, 1)], total: 1}))).toBe(false);
        // Read again with the same number, it is still to be read: who they are is what nobody knows.
        const same = {...node(1, ROOT, true), childcount: 2};
        const read = insertChildren(stale, 1, {items: [node(11, 1), node(12, 1)], total: 2});
        expect([isBranchOld(stale, same), isBranchOld(read, same)]).toEqual([true, false]);
    });

    it('appends a further page after the loaded children, without duplicates', () => {
        const tree = insertChildren(sample(), 1, {items: [node(12, 1, true), node(13, 1)], total: 3}, true);
        expect(tree.branches[1]).toEqual({ids: [11, 12, 13], total: 3});
        expect(visibleItems(setExpanded(tree, 1, true)).some((item) => item.kind === 'more')).toBe(false);
    });

    it('forgets a child a reloaded page no longer names, with everything below it', () => {
        let tree = insertChildren(sample(), 12, {items: [node(121, 12)], total: 1});
        tree = expandPath(tree, [1, 12]);
        const reloaded = insertChildren(tree, 1, {items: [node(11, 1)], total: 1});
        expect(reloaded.branches[1].ids).toEqual([11]);
        expect(reloaded.nodes[12]).toBeUndefined();
        expect(reloaded.nodes[121]).toBeUndefined();
        expect(reloaded.branches[12]).toBeUndefined();
        expect(reloaded.expanded).toEqual([1]);
    });

    it('refreshes a node in place, and drops the branch of one that has no children any more', () => {
        const tree = setExpanded(insertChildren(sample(), 12, {items: [node(121, 12)], total: 1}), 12, true);
        const renamed = replaceNode(tree, {...node(12, 1, true), shortname: 'Renamed'});
        expect(renamed.nodes[12].shortname).toBe('Renamed');
        expect(renamed.branches[12].ids).toEqual([121]);

        const childless = replaceNode(tree, node(12, 1, false));
        expect(childless.branches[12]).toBeUndefined();
        expect(childless.nodes[121]).toBeUndefined();
        expect(isExpanded(childless, 12)).toBe(false);
    });

    it('collapses and forgets a branch whose depth changed', () => {
        const tree = setExpanded(insertChildren(sample(), 12, {items: [node(121, 12)], total: 1}), 12, true);
        const forgotten = forgetBranch(tree, 12);
        expect(hasBranch(forgotten, 12)).toBe(false);
        expect(isExpanded(forgotten, 12)).toBe(false);
        expect(forgotten.nodes[12]).toBeDefined();
        expect(forgotten.nodes[121]).toBeUndefined();
    });

    it('removes a node and its subtree, and counts it out of its parent', () => {
        const tree = insertChildren(sample(), 12, {items: [node(121, 12)], total: 1});
        const removed = removeNode(tree, 12);
        expect(removed.branches[1]).toEqual({ids: [11], total: 2});
        expect(removed.nodes[12]).toBeUndefined();
        expect(removed.nodes[121]).toBeUndefined();
        expect(removeNode(tree, 999)).toBe(tree);
    });

    it('puts one that somebody moved where it is now, or takes it out where nothing would draw it', () => {
        const tree = insertChildren(sample(), 12, {items: [node(121, 12)], total: 1});
        const followed = followMove(tree, node(12, ROOT, true));
        expect([followed.branches[1], followed.branches[ROOT]]).toEqual([{ids: [11], total: 2}, {ids: [1, 2, 12], total: 3}]);
        expect([followed.nodes[12].parentid, followed.nodes[121]]).toEqual([ROOT, undefined]);
        const out = followMove(tree, node(12, 2, true));
        expect([out.nodes[12], hasBranch(out, 2)]).toEqual([undefined, false]);
        // One that is where it was, or that was not known, changes nothing.
        expect([followMove(tree, node(12, 1)), followMove(tree, node(999))]).toEqual([tree, tree]);
    });

    it('walks ancestors and refuses a parent inside the moved subtree', () => {
        const tree = insertChildren(sample(), 12, {items: [node(121, 12)], total: 1});
        expect(ancestors(tree, 121)).toEqual([1, 12]);
        expect(ancestors(tree, 1)).toEqual([]);
        expect(isWithin(tree, 121, 1)).toBe(true);
        expect(isWithin(tree, 1, 1)).toBe(true);
        expect(isWithin(tree, 2, 1)).toBe(false);
        expect(isWithin(tree, 11, 12)).toBe(false);
    });

    it('names the branches a path still needs and opens the path', () => {
        const tree = sample();
        expect(missingBranches(tree, [1, 12])).toEqual([12]);
        expect(missingBranches(tree, [])).toEqual([]);
        expect(missingBranches({nodes: {}, branches: {}, expanded: [], failed: []}, [5])).toEqual([ROOT, 5]);
        const open = expandPath(tree, [1, 12]);
        expect(isExpanded(open, 1) && isExpanded(open, 12)).toBe(true);
        expect(branchHas(open, 1, 12)).toBe(true);
        expect(branchHas(open, 1, 13)).toBe(false);
        expect(branchHas(open, 99, 1)).toBe(false);
    });
});

describe('how many children a competency has', () => {
    it('is what it came with until its branch is loaded, and then the branch\'s own total', () => {
        let tree = createTree({items: [{...node(1, ROOT, true), childcount: 3}, node(2)], total: 2});
        expect(childrenOf(tree, 1)).toBe(3);
        tree = insertChildren(tree, 1, {items: [node(11, 1), node(12, 1)], total: 2});
        expect(childrenOf(tree, 1)).toBe(2);
        expect(childrenOf(removeNode(tree, 11), 1)).toBe(1);
        expect(childrenOf(tree, ROOT)).toBe(2);
        // An older server told none.
        expect(childrenOf(tree, 2)).toBeNull();
    });
});

describe('how many of a competency\'s children are not loaded', () => {
    it('are all of them until its branch is, then those of the pages to come, and none where nobody told', () => {
        const top = createTree({items: [{...node(1, ROOT, true), childcount: 3}, node(2)], total: 2});
        const some = insertChildren(top, 1, {items: [node(11, 1), node(12, 1)], total: 5});
        expect([unreadOf(top, 1), unreadOf(some, 1), unreadOf(some, 2), unreadOf(some, 99)]).toEqual([3, 3, 0, 0]);
    });
});

describe('how many competencies the tree tells of', () => {
    it('are all of the children of whoever is there, read or not, and none of whom nobody opened', () => {
        // Three domains of four competencies, each of those with two.
        const all = levelsOf([3, 4, 2]);
        expect([treeOf(all, [ROOT]), treeOf(all, [ROOT, 1]), treeOf(all)].map(knownCount))
            .toEqual([3 + 12, 3 + 12 + 8, 3 + 12 + 24]);
    });

    it('goes with one that is taken away, and is that of a page that has more than the one before', () => {
        const all = levelsOf([2, 3]);
        const tree = treeOf(all);
        expect(knownCount(removeNode(tree, all[1][0]))).toBe(knownCount(tree) - 1);
        // Somebody else added two under the first since.
        const more = {...all, '1': [...all[1], 90, 91]};
        expect(knownCount(insertChildren(tree, 1, pageOf(more, 1)))).toBe(knownCount(tree) + 2);
    });
});

describe('a move put in the tree', () => {
    /**
     * Two open roots: 1 holds 11 and 12 (open, with 121), 2 holds 21.
     *
     * @returns {object} The tree.
     */
    const two = () => {
        let tree = createTree({items: [node(1, ROOT, true), node(2, ROOT, true)], total: 2});
        tree = insertChildren(tree, 1, {items: [node(11, 1), node(12, 1, true)], total: 2});
        tree = insertChildren(tree, 2, {items: [node(21, 2)], total: 1});
        return expandPath(insertChildren(tree, 12, {items: [node(121, 12)], total: 1}), [1, 2, 12]);
    };
    const placed = {
        node: node(12, 2, true), pathids: [2], parents: [node(1, ROOT, true), node(2, ROOT, true)],
        branches: [
            {parent: 2, page: {items: [node(12, 2, true), node(21, 2)], total: 2}},
            {parent: 1, page: {items: [node(11, 1)], total: 1}},
        ],
    };

    it('leaves the old branch and joins the new one, whichever was read first, closed and with its children forgotten', () => {
        for (const branches of [placed.branches, [...placed.branches].reverse()]) {
            const tree = settleMove(two(), {...placed, branches});
            expect(tree.branches[1]).toEqual({ids: [11], total: 1});
            expect(tree.branches[2]).toEqual({ids: [12, 21], total: 2});
            expect(tree.nodes[12].parentid).toBe(2);
            expect(isExpanded(tree, 12)).toBe(false);
            expect(hasBranch(tree, 12)).toBe(false);
            expect(tree.nodes[121]).toBeUndefined();
        }
    });

    it('believes only its own parent\'s page about where it is', () => {
        const old = {parent: 1, page: {items: [node(11, 1), node(12, 1, true)], total: 2}};
        const torn = {...placed, branches: [old, placed.branches[0]]};
        const tree = settleMove(two(), torn);
        expect(tree.branches[1].ids).toEqual([11]);
        expect(tree.nodes[12].parentid).toBe(2);
    });

    it('keeps its own branch open in a reorder', () => {
        const tree = settleMove(two(), {
            node: node(12, 1, true), pathids: [1], parents: [node(1, ROOT, true)],
            branches: [{parent: 1, page: {items: [node(12, 1, true), node(11, 1)], total: 2}}],
        });
        expect(tree.branches[1].ids).toEqual([12, 11]);
        expect(isExpanded(tree, 12)).toBe(true);
        expect(tree.branches[12].ids).toEqual([121]);
    });

    it('closes it in a reorder when it has no children left', () => {
        const tree = settleMove(two(), {
            node: node(12, 1), pathids: [1], parents: [node(1, ROOT, true)],
            branches: [{parent: 1, page: {items: [node(12, 1), node(11, 1)], total: 2}}],
        });
        expect(isExpanded(tree, 12)).toBe(false);
        expect(hasBranch(tree, 12)).toBe(false);
    });

    it('opens the new parent, and closes an old one that has no children left', () => {
        const start = setExpanded(two(), 2, false);
        const tree = settleMove(start, {
            node: node(21, 1), pathids: [1], parents: [node(2), node(1, ROOT, true)],
            branches: [{parent: 2, page: {items: [], total: 0}},
                {parent: 1, page: {items: [node(11, 1), node(12, 1, true), node(21, 1)], total: 3}}],
        });
        expect(tree.branches[1].ids).toEqual([11, 12, 21]);
        expect(isExpanded(tree, 2)).toBe(false);
        expect(hasBranch(tree, 2)).toBe(false);
        const into = settleMove(start, placed);
        expect(isExpanded(into, 2)).toBe(true);
        // Immutable: the tree it was given is as it was.
        expect(start.branches[1].ids).toEqual([11, 12]);
        expect(isExpanded(start, 2)).toBe(false);
    });

    it('takes the parents\' own fields, a rule core emptied among them', () => {
        const ruled = replaceNode(two(), {...node(1, ROOT, true), ruletype: 'rule'});
        expect(settleMove(ruled, placed).nodes[1].ruletype).toBeNull();
    });
});

describe('a branch that was lost', () => {
    const kinds = (tree: ReturnType<typeof sample>): (string | number)[] => visibleItems(tree).map((item) =>
        (item.kind === 'competency' ? item.id : `${item.failed ? 'lost' : 'more'} ${item.parent}: ${item.remaining}`));
    const fresh = createTree({items: [node(1, ROOT, true), node(2)], total: 2});

    it('is a row in the place of its children, and no branch: whoever looks for one asks for it', () => {
        const lost = failBranch(fresh, 1);
        expect(kinds(lost)).toEqual([1, 'lost 1: 0', 2]);
        expect([hasBranch(lost, 1), isExpanded(lost, 1), childrenOf(lost, 1)]).toEqual([false, true, null]);
        expect(missingBranches(lost, [1])).toEqual([1]);
        // The tree it was noted in is as it was.
        expect(kinds(fresh)).toEqual([1, 2]);
    });

    it('keeps what was read before the page that was lost', () => {
        expect(kinds(failBranch(sample(), 1))).toEqual([1, 11, 12, 'lost 1: 1', 2]);
        expect(kinds(failBranch(createTree({items: [node(1)], total: 3}), ROOT))).toEqual([1, 'lost 0: 2']);
    });

    it('is forgotten once it is read, closed, read afresh or gone, and by nothing else', () => {
        const lost = failBranch(fresh, 1);
        expect(kinds(insertChildren(lost, 1, {items: [node(11, 1)], total: 1}, true))).toEqual([1, 11, 2]);
        // What is still to be read of it is a page to load, and no longer one that was lost.
        expect(kinds(insertChildren(lost, 1, {items: [node(11, 1)], total: 3}, true))).toEqual([1, 11, 'more 1: 2', 2]);
        expect(kinds(setExpanded(setExpanded(lost, 1, false), 1, true))).toEqual([1, 2]);
        expect([forgetBranch(lost, 1), removeNode(lost, 1), replaceNode(lost, node(1))].map((tree) => tree.failed))
            .toEqual([[], [], []]);
        // Control: another one read, and the competency's own fields.
        const others = [insertChildren(lost, ROOT, {items: [node(1, ROOT, true), node(2)], total: 2}),
            replaceNode(lost, node(1, ROOT, true))];
        expect(others.map((tree) => tree.failed)).toEqual([[1], [1]]);
    });

    it('is noted of nothing that is gone or has no children any more, and last of all when it is lost again', () => {
        expect(failBranch(fresh, 7)).toBe(fresh);
        expect(failBranch(fresh, 2)).toBe(fresh);
        const two = createTree({items: [node(1, ROOT, true), node(2, ROOT, true)], total: 2});
        expect(failBranch(failBranch(failBranch(two, 1), 2), 1).failed).toEqual([2, 1]);
    });
});

describe('a competency read again', () => {
    const fresh = (childcount: number | undefined): StructureNode => ({...node(1, ROOT, childcount !== 0), childcount});

    it('counts the children it has now, before they are read again and whether or not they can be', () => {
        const tree = sample();
        expect([4, 3, 2, undefined].map((count) => isBranchOld(tree, fresh(count)))).toEqual([true, false, true, false]);
        expect([4, 3, 2, undefined].map((count) => childrenOf(putFresh(tree, fresh(count)), 1))).toEqual([4, 3, 2, 3]);
        expect(putFresh(tree, fresh(4)).branches[1].ids).toEqual([11, 12]);
        // The control: put as any other, the branch keeps the number it was loaded with.
        expect(childrenOf(replaceNode(tree, fresh(4)), 1)).toBe(3);
    });

    it('has no branch to read again when it had none, and none left without children', () => {
        const tree = sample();
        expect(isBranchOld(tree, {...node(12, 1, true), childcount: 5})).toBe(false);
        expect(childrenOf(putFresh(tree, {...node(12, 1, true), childcount: 5}), 12)).toBe(5);
        const barren = putFresh(tree, fresh(0));
        expect([hasBranch(barren, 1), barren.nodes[11], childrenOf(barren, 1)]).toEqual([false, undefined, 0]);
    });
});

describe('how many a branch has', () => {
    const all = {'0': [1, 2], '1': [11, 12], '11': [111], '2': [21]};

    it('is the one it is of with all that is under it, and nobody\'s guess while something of that is not read', () => {
        const whole = treeOf(all);
        expect([1, 11, 12].map((id) => branchCount(whole, id))).toEqual([4, 2, 1]);
        expect([branchCount(treeOf(all, [ROOT, 1]), 1), branchCount(whole, 9)]).toEqual([null, null]);
        // A page more of it is to come.
        const paged = {'0': [1], '1': [11, 12, 13]};
        const tree = insertChildren(treeOf(paged, [ROOT]), 1, pageOf(paged, 1, 0, 2));
        expect([branchCount(tree, 1), branchCount(treeOf(paged), 1)]).toEqual([null, 4]);
    });

    it('is what a map of it has, and the structure\'s own where all of that is shown', () => {
        expect([countOn(treeOf(all), 1, 43), countOn(treeOf(all), null, 43)]).toEqual([4, 43]);
    });
});

describe('a page somebody waited for', () => {
    const page = (ids: number[], total: number) => ({items: ids.map((id) => ({id, parentid: 1} as never)), total});
    const begun = () => createTree({items: [{id: 1, parentid: 0, haschildren: true} as never], total: 1});

    it('takes nothing out: the first one is nothing where the branch is there, whoever read more of it meanwhile', () => {
        const first = joinPage(begun(), 1, page([11, 12], 4), 0);
        const whole = joinPage(first, 1, page([13, 14], 4), 2);
        expect([first.branches[1].ids, whole.branches[1].ids]).toEqual([[11, 12], [11, 12, 13, 14]]);
        expect(joinPage(whole, 1, page([11, 12], 4), 0)).toBe(whole);
        // The control: a branch read again whole takes out what it does not name.
        expect(insertChildren(whole, 1, page([11, 12], 2)).branches[1].ids).toEqual([11, 12]);
    });

    it('is nothing where what comes before it is not there, nor its parent', () => {
        const tree = begun();
        expect([joinPage(tree, 1, page([13], 4), 2), joinPage(tree, 9, page([91], 1), 0)]).toEqual([tree, tree]);
    });
});
