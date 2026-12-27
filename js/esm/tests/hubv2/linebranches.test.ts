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
import {openEnds} from '../../src/hubv2/linebranches';
import type {Pair} from '../../src/hubv2/relationlines';
import {createTree, expandPath, insertChildren} from '../../src/hubv2/tree';
import type {Tree} from '../../src/hubv2/tree';
import {OPENED} from '../../src/hubv2/whereused';
import {fakeCore} from './fakecore';

/**
 * Open the ends over a structure of many branches of one competency each.
 *
 * @param {Array} pairs The relations.
 * @param {object} options How many children a branch has, and whether what is above a competency is known on the page.
 * @returns {Promise} Resolves with how many it was opened for, which were, and what was read.
 */
const run = async(pairs: Pair[], {each = 1, known = true}: {each?: number, known?: boolean} = {}) => {
    const roots = Array.from({length: 60}, (nothing, index) => ({id: index + 1}));
    const core = fakeCore([...roots, ...roots.flatMap(({id}) =>
        Array.from({length: each}, (nothing, index) => ({id: id * 1000 + index, parent: id})))]);
    let tree: Tree = createTree(core.browse(0, 0, 100));
    const [opened, read]: number[][] = [[], []];
    const count = await openEnds(pairs, {
        tree: () => tree,
        above: (id) => (known ? core.pathOf(id) : null),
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
    return {count, opened, read};
};

describe('opening the ends of a line', () => {
    it('opens the way to both ends of each relation, by what the page knows of where they are', async() => {
        expect(await run([[1000, 2000], [3000, 4]])).toEqual({count: 2, opened: [1000, 2000, 3000, 4], read: []});
    });

    it('asks once for those whose place nobody told, and passes over one that is gone', async() => {
        expect(await run([[1000, 2000], [1000, 9999]], {known: false}))
            .toEqual({count: 2, opened: [1000, 2000, 1000], read: [1000, 2000, 9999]});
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
});
