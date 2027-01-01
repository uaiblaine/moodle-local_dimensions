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
 * Tests for what the board reads next: a level whole or not at all, by the numbers the page has already.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {boardStep} from '../../src/hubv2/boardreads';
import type {BoardStep} from '../../src/hubv2/boardreads';
import {ROOT, insertChildren} from '../../src/hubv2/tree';
import type {Tree} from '../../src/hubv2/tree';
import {levelsOf, pageOf, treeOf} from './trees';
import type {Structure} from './trees';

const NONE: ReadonlySet<number> = new Set();
const step = (tree: Tree, left: ReadonlySet<number> = NONE): BoardStep => boardStep(tree, 500, 25, left);
const parentsOf = ({pages}: BoardStep): number[] => pages.map(({parent}) => parent);

describe('the next thing a board reads', () => {
    it('is a level, by all its pages, and after it the one below, until all is read', () => {
        // As many as HUBUX: five domains, and those below.
        const long = Array.from({length: 26}, (nothing, index) => 200 + index);
        const all: Structure = {...levelsOf([5, 3]), '6': [100, 101], '7': long};
        expect(step(treeOf(all, []))).toEqual({pages: [1, 2, 3, 4, 5].map((parent) => ({parent, from: 0})), held: false});
        expect(step(treeOf(all, [1, 2, 3, 4, 5]))).toEqual({pages: [{parent: 6, from: 0}, {parent: 7, from: 0},
            {parent: 7, from: 25}],
            held: false});
        expect(step(treeOf(all))).toEqual({pages: [], held: false});
    });

    it('is nothing where the whole level does not fit, with not one of its branches', () => {
        // 8 domains, 96 below, and 1,920 below those.
        const all = levelsOf([8, 12, 20]);
        const tree = treeOf(all, all[0]);
        expect(step(tree)).toEqual({pages: [], held: true});
        // What fits by one more or less: 4 and 496 below them, or 497.
        const wide = (last: number): Structure => ({'0': [1, 2, 3, 4], ...Object.fromEntries([1, 2, 3, 4].map((id) =>
            [id, Array.from({length: id === 4 ? last : 124}, (nothing, index) => id * 1000 + index)]))});
        expect([step(treeOf(wide(124), [])).held, step(treeOf(wide(125), [])).held]).toEqual([false, true]);
        expect(step(treeOf(wide(124), [])).pages).toHaveLength(20);
    });

    it('is the rest of a first level that has a page of it alone, and of a branch somebody began', () => {
        const all: Structure = {'0': Array.from({length: 40}, (nothing, index) => index + 1), '1': [100]};
        const begun = insertChildren({nodes: {}, branches: {}, expanded: [], failed: []}, ROOT, pageOf(all, ROOT));
        expect(step(begun)).toEqual({pages: [{parent: ROOT, from: 25}], held: false});
    });

    it('is a page of one nobody told the number of, as an older server does', () => {
        const tree = treeOf({'0': [1], '1': [11]}, []);
        tree.nodes[1] = {...tree.nodes[1], childcount: undefined};
        expect(step(tree)).toEqual({pages: [{parent: 1, from: 0}], held: false});
    });

    it('leaves out those that are not asked for by itself, and goes on below the others', () => {
        const all = levelsOf([2, 2, 1]);
        const tree = treeOf(all, [1]);
        expect(parentsOf(step(tree))).toEqual([2]);
        expect(parentsOf(step(tree, new Set([2])))).toEqual([3, 4]);
        expect(step(tree, new Set([2, 3, 4]))).toEqual({pages: [], held: false});
    });

    it('goes by what is read and not by what the tree has open', () => {
        // Those of the second level are in branches the tree has closed.
        const tree = treeOf(levelsOf([2, 1, 1]), [1, 2]);
        expect(tree.expanded).toEqual([]);
        expect(parentsOf(step(tree))).toEqual([3, 4]);
    });
});

describe('of one branch alone', () => {
    const ALL: Structure = {'0': [1, 2], '1': [11, 12], '11': [111], '2': [21]};

    it('is what is under it, and nothing of the rest', () => {
        const tree = treeOf(ALL, []);
        expect(parentsOf(step(tree))).toEqual([1, 2]);
        expect(boardStep(tree, 500, 25, NONE, 1)).toEqual({pages: [{parent: 1, from: 0}], held: false});
        expect(parentsOf(boardStep(treeOf(ALL, [1]), 500, 25, NONE, 1))).toEqual([11]);
        // The bound is of the branch alone: it has room where the whole structure has none.
        expect([boardStep(treeOf(ALL, [1]), 3, 25, NONE).held, boardStep(treeOf(ALL, [1]), 3, 25, NONE, 1).held])
            .toEqual([true, false]);
    });

    it('is nothing of one with no child, and of one the tree lacks for a moment', () => {
        expect([boardStep(treeOf(ALL, [1]), 500, 25, NONE, 12), boardStep(treeOf(ALL, []), 500, 25, NONE, 11)])
            .toEqual([{pages: [], held: false}, {pages: [], held: false}]);
    });
});
