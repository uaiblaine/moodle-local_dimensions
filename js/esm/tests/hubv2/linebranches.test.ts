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
 * Opening the branches the ends of a line are in (linebranches.ts), over the copy of core.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {EXPAND_ALL_BOUND} from '../../src/hubv2/expandall';
import {isFull, openEnds} from '../../src/hubv2/linebranches';
import {drawnSet} from '../../src/hubv2/lenses';
import type {Pair} from '../../src/hubv2/relationlines';
import {createTree, expandPath, insertChildren} from '../../src/hubv2/tree';
import type {Tree} from '../../src/hubv2/tree';
import {OPENED} from '../../src/hubv2/whereused';
import {fakeCore} from './fakecore';
import type {FakeCore} from './fakecore';

/**
 * The tree with all of the first level, which comes a page of a hundred at a time.
 *
 * @param {object} core Core.
 * @returns {object} The tree.
 */
const rootsOf = (core: FakeCore): Tree => {
    let tree = createTree(core.browse(0, 0, 100));
    for (let from = 100; from < core.order(0).length; from += 100) {
        tree = insertChildren(tree, 0, core.browse(0, from, 100), true);
    }
    return tree;
};

/**
 * Open the ends over a structure of many branches of one competency each.
 *
 * @param {Array} pairs The relations.
 * @param {object} options How many children a branch has, whether what is above a competency is known on the page, how many of the
 *     first level there are, what others did since the page read where each is, and what the map draws of the tree.
 * @returns {Promise} Resolves with how many it was opened for, which were, what was read, and what is not there or not known.
 */
const run = async(pairs: Pair[], {each = 1, known = true, first = 60, since = () => undefined, draws = drawnSet}:
{each?: number, known?: boolean, first?: number, since?: (core: FakeCore) => void, draws?: (tree: Tree) => Set<number>} = {}) => {
    const roots = Array.from({length: first}, (nothing, index) => ({id: index + 1}));
    const core = fakeCore([...roots, ...roots.flatMap(({id}) =>
        Array.from({length: each}, (nothing, index) => ({id: id * 1000 + index, parent: id})))]);
    let tree: Tree = rootsOf(core);
    const places = new Map(core.stored().map(({id}) => [id, core.pathOf(id)]));
    since(core);
    const [opened, read]: number[][] = [[], []];
    const {opened: count, gone, unread} = await openEnds(pairs, {
        tree: () => tree,
        shown: () => draws(tree),
        above: (id) => (known ? places.get(id) ?? null : null),
        witness: () => 60,
        read: async(ids) => {
            read.push(...ids);
            return (await core.deps.read({nodes: ids, pages: []})).nodes;
        },
        open: async(id, pathids) => {
            opened.push(id);
            pathids.forEach((parent) => {
                tree = insertChildren(tree, parent, core.browse(parent, 0, 100));
            });
            tree = expandPath(tree, pathids);
        },
    });
    return {count, opened, read, gone, unread};
};

describe('opening the ends of a line', () => {
    it('opens the way to both ends of each relation, by what the page knows of where they are', async() => {
        expect(await run([[1000, 2000], [3000, 4]]))
            .toEqual({count: 2, opened: [1000, 2000, 3000, 4], read: [], gone: [], unread: false});
    });

    it('asks once for those whose place nobody told', async() => {
        expect(await run([[1000, 2000], [1000, 3000]], {known: false}))
            .toEqual({count: 2, opened: [1000, 2000, 1000, 3000], read: [1000, 2000, 3000], gone: [], unread: false});
    });

    it('opens one that somebody moved since where it is now', async() => {
        const moved = await run([[1, 2000]], {since: (core) => core.others.setParent(2000, 7)});
        // Where it was, then where it is: asked for with one that is known to be there.
        expect(moved).toEqual({count: 1, opened: [1, 2000, 2000], read: [2000, 60], gone: [], unread: false});
    });

    it('tells which are gone, and counts no relation of theirs', async() => {
        const {count, gone, unread} = await run([[1, 2000], [1, 3000]], {since: (core) => core.others.remove(2000)});
        expect([count, gone, unread]).toEqual([1, [2000], false]);
    });

    it('says of none that it is gone when the structure itself may be what can no longer be read', async() => {
        const {count, gone, unread} = await run([[1, 2000]], {since: (core) => {
            core.others.remove(2000);
            core.plan.readable = false;
        }});
        expect([count, gone, unread]).toEqual([0, [], true]);
    });

    it('stops after as many as a lens opens the uses of', async() => {
        const {count, opened} = await run(Array.from({length: 30}, (nothing, index): Pair => [1 + index, (1 + index) * 1000]));
        expect([count, opened.length]).toEqual([OPENED, 2 * OPENED]);
        expect(OPENED).toBe(20);
    });

    it('stops at as many cards as "Expand all" draws', async() => {
        // 60 at the first level and 100 in each branch: the fifth relation begins at 460, the sixth at 560.
        const {count} = await run(Array.from({length: 15}, (nothing, index): Pair => [1 + index, (1 + index) * 1000]), {each: 100});
        expect(EXPAND_ALL_BOUND).toBe(500);
        expect(count).toBe(5);
    });

    it('opens none of several in a map that draws as many already, and one relation alone all the same', async() => {
        const several = await run([[1, 2000], [1, 3000]], {first: 500});
        expect(await run([[1, 2000], [1, 2001], [1, 3000]], {first: 499, each: 2}))
            // The branch that was opened has the end of the second as well.
            .toMatchObject({count: 2, opened: [1, 2000]});
        expect([several.count, several.opened, several.gone, several.unread]).toEqual([0, [], [], false]);
        expect((await run([[1, 2000]], {first: 500})).count).toBe(1);
        expect([isFull([[1, 2], [1, 3]], 500), isFull([[1, 2], [1, 3]], 499), isFull([[1, 2]], 500)]).toEqual([true, false, false]);
    });

    it('counts what the map draws, and not what the tree beside one branch alone has open', async() => {
        // The tree has as many open as a map may draw, and the branch that stands alone two of them.
        const branch = (tree: Tree): Set<number> => new Set([1, ...tree.branches[1]?.ids ?? []]);
        expect(await run([[1, 1000], [1, 1001]], {first: 500, each: 2, draws: branch})).toMatchObject({count: 2});
        // And the other way: a board that is full of what the tree has closed.
        const board = (): Set<number> => new Set(Array.from({length: 500}, (nothing, index) => index + 1));
        expect(await run([[1, 1000], [1, 1001]], {first: 60, each: 2, draws: board})).toMatchObject({count: 0, opened: []});
    });
});
