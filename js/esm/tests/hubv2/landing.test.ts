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
 * Tests for the tree as a move leaves it: who is wanted below the one that moved goes along, however far down and however many are
 * before them, and who is not is forgotten.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {landing} from '../../src/hubv2/landing';
import {createTree, insertChildren} from '../../src/hubv2/tree';
import type {Placed, Tree} from '../../src/hubv2/tree';
import type {NodePage} from '../../src/hubv2/types';
import {fakeCore} from './fakecore';
import type {FakeCore} from './fakecore';

/** What reads the children of a parent, from a number on. */
type Reads = (parent: number, from: number) => Promise<NodePage>;

let core: FakeCore;
let tree: Tree;

/** What the server says of 1 under 2 and of both parents, as moves.ts reads it after the move. */
let placed: Placed;

beforeEach(async() => {
    // 1 with 11 to 15, 13 with 131, that with 1311; and 2 with none.
    core = fakeCore([{id: 1}, {id: 2}, ...[11, 12, 13, 14, 15].map((id) => ({id, parent: 1})), {id: 131, parent: 13},
        {id: 1311, parent: 131}]);
    tree = [1, 13, 131].reduce((next, parent) => insertChildren(next, parent, core.browse(parent, 0, 25)),
        createTree(core.browse(0, 0, 25)));
    await core.deps.send(1, [{kind: 'parent', parent: 2}]);
    const {nodes} = await core.deps.read({nodes: [1, 2], pages: []});
    placed = {node: nodes[0].node, pathids: nodes[0].pathids, parents: [nodes[1].node],
        branches: [0, 2].map((parent) => ({parent, page: core.browse(parent, 0, 25)}))} as Placed;
});

/**
 * Land it, two children a page.
 *
 * @param {Array} wanted Who is wanted.
 * @param {Function} read Reads a page; the core when left out.
 * @returns {Promise} Resolves with the tree and who was lost.
 */
const land = (wanted: number[], read: Reads = async(parent, from) =>
    core.browse(parent, from, 2)) => landing(() => tree, placed, (id) => wanted.includes(id), read);

it('takes along who is wanted, with each branch down to them open, and asks for no more than it takes', async() => {
    const read = jest.fn(async(parent: number, from: number) => core.browse(parent, from, 2));
    const {tree: next, lost} = await land([1311], read);
    expect(read.mock.calls).toEqual([[1, 0], [1, 2], [13, 0], [131, 0]]);
    expect([next.nodes[1].parentid, next.nodes[1311].parentid, lost]).toEqual([2, 131, []]);
    expect([next.branches[1].ids, next.branches[1].total]).toEqual([[11, 12, 13, 14], 5]);
    expect([2, 1, 13, 131].every((id) => next.expanded.includes(id))).toBe(true);
});

it('reads nothing for who is not wanted, nor for who is elsewhere, and forgets what was below it', async() => {
    const read = jest.fn();
    const {tree: next, lost} = await land([2], read);
    expect([read.mock.calls.length, lost, next.nodes[1].parentid, next.nodes[13], next.expanded.includes(1)])
        .toEqual([0, [], 2, undefined, false]);
});

it('has who was chosen while it was read go along as well', async() => {
    const wanted = [11];
    const {tree: next, lost} = await land(wanted, async(parent, from) => {
        wanted.push(131);
        return core.browse(parent, from, 2);
    });
    expect([next.nodes[11]?.parentid, next.nodes[131]?.parentid, lost]).toEqual([1, 13, []]);
});

it.each<[string, Reads]>([
    ['is not there any more', async(parent, from) => {
        const page = core.browse(parent, from, 2);
        const items = page.items.filter(({id}) => id !== 15);
        return {items, total: page.total - 1};
    }],
    ['cannot be read', async(parent, from) => {
        if (from > 0) {
            throw new Error('');
        }
        return core.browse(parent, from, 2);
    }],
])('names who %s, and lands all the same', async(name, read) => {
    const {tree: next, lost} = await land([12, 15], read);
    expect([next.nodes[1].parentid, next.nodes[12]?.parentid, next.nodes[15], lost]).toEqual([2, 1, undefined, [15]]);
});
