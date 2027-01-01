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
 * Tests for putting a competency that was read again with its branch: both at once, and what waits for them.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {recounter} from '../../src/hubv2/recount';
import type {Recount} from '../../src/hubv2/recount';
import {insertChildren, removeNode} from '../../src/hubv2/tree';
import type {Tree} from '../../src/hubv2/tree';
import type {NodePage, StructureNode} from '../../src/hubv2/types';
import {planted} from './simplant';

let [tree, seen]: [Tree, Tree[]] = [planted(), []];
let answer: {give: (page: NodePage) => void, fail: (error: Error) => void};
let recount: Recount;
const host = {
    treeRef: {
        get current() {
            return tree;
        },
    },
    commit: (update: (one: Tree) => Tree) => {
        tree = update(tree);
        seen.push(tree);
    },
    read: jest.fn((): Promise<NodePage> => new Promise((resolve, reject) => {
        answer = {give: resolve, fail: reject};
    })),
};
const fresh = (more: Partial<StructureNode> = {}): StructureNode => ({...tree.nodes[2], ...more});
const childrenIn = (one: Tree): [number[], number | undefined, boolean] =>
    [one.branches[2].ids, one.branches[2].total, one.branches[2].stale === true];

/**
 * Let what is answered be taken.
 *
 * @returns {Promise} Resolves after it.
 */
const idle = (): Promise<void> => new Promise((resolve) => {
    window.setTimeout(resolve, 0);
});

beforeEach(() => {
    [tree, seen] = [planted(), []];
    recount = recounter();
    host.read.mockClear();
});

it('puts one with as many children as its branch at once, and one that has none any more', () => {
    expect(recount.put(fresh({shortname: 'Q'}), host)).toBeNull();
    expect([tree.nodes[2].shortname, host.read.mock.calls.length]).toEqual(['Q', 0]);
    expect(recount.put(fresh({haschildren: false, childcount: 0}), host)).toBeNull();
    expect([tree.branches[2], host.read.mock.calls.length]).toEqual([undefined, 0]);
});

it('puts nothing of one with another number of children before they are read, and then both in one change', async() => {
    const put = recount.put(fresh({shortname: 'NEW', childcount: 2}), host);
    let after: string | null = null;
    const waits = recount.after(Promise.resolve('RULES')).then((rules) => {
        after = rules;
        return [seen.length, tree.nodes[2].shortname];
    });
    await new Promise((resolve) => {
        window.setTimeout(resolve, 0);
    });
    expect([seen, after, host.read.mock.calls]).toEqual([[], null, [[2]]]);
    answer.give({items: [tree.nodes[11], tree.nodes[13]], total: 2});
    await put;
    // What came meanwhile to be judged with them had them there.
    expect(await waits).toEqual([1, 'NEW']);
    expect([seen.length, tree.nodes[2].shortname, childrenIn(tree)]).toEqual([1, 'NEW', [[11, 13], 2, false]]);
    expect(await recount.after(Promise.resolve('NEXT'))).toBe('NEXT');
});

it('puts it all the same where they cannot be read, with a branch nobody can count', async() => {
    const put = recount.put(fresh({shortname: 'NEW', childcount: 2}), host);
    answer.fail(new Error('Lost'));
    await expect(put).rejects.toThrow('Lost');
    expect(await recount.after(Promise.resolve('RULES'))).toBe('RULES');
    expect([tree.nodes[2].shortname, childrenIn(tree)]).toEqual(['NEW', [[11, 12, 13], 2, true]]);
});

it('leaves a newer reading that came meanwhile, and nobody who is gone by then is back', async() => {
    const late = recount.put(fresh({shortname: 'OLD', childcount: 2, readat: 4}), host);
    tree = {...tree, nodes: {...tree.nodes, '2': fresh({shortname: 'NEWER', readat: 5})}};
    answer.give({items: [tree.nodes[11]], total: 1});
    await late;
    expect([tree.nodes[2].shortname, childrenIn(tree)]).toEqual(['NEWER', [[11], 1, false]]);
    const gone = recount.put(fresh({childcount: 3}), host);
    tree = insertChildren(tree, 1, {items: [tree.nodes[3]], total: 1});
    const left = tree;
    answer.give({items: [], total: 0});
    await gone;
    expect(tree).toBe(left);
});

it('puts nobody back whom somebody else took out while the children were read, and reads them once more', async() => {
    const put = recount.put(fresh({childcount: 2}), host);
    const first = answer;
    // One is deleted here meanwhile, by another reading: what is on its way was asked for before.
    tree = removeNode(removeNode(tree, 11), 12);
    first.give({items: [tree.nodes[13], planted().nodes[11]], total: 2});
    await idle();
    expect([childrenIn(tree), host.read.mock.calls.length]).toEqual([[[13], 2, true], 2]);
    answer.give({items: [tree.nodes[13]], total: 1});
    await put;
    expect(childrenIn(tree)).toEqual([[13], 1, false]);
});

it('keeps the newer of two answers, whichever comes last, and waits for both', async() => {
    const older = recount.put(fresh({childcount: 2, readat: 4}), host);
    const first = answer;
    const newer = recount.put(fresh({childcount: 4, readat: 5}), host);
    const four = [11, 12, 13, 14].map((id) => ({...planted().nodes[11], id}));
    answer.give({items: four, total: 4});
    await newer;
    first.give({items: four.slice(0, 2), total: 2});
    await older;
    expect([childrenIn(tree), host.read.mock.calls.length]).toEqual([[[11, 12, 13, 14], 4, false], 2]);
});

it('reads a branch again that could not be read, though its competency comes with the same number', async() => {
    const put = recount.put(fresh({childcount: 2}), host);
    answer.fail(new Error('Lost'));
    await expect(put).rejects.toThrow('Lost');
    const again = recount.put(fresh({childcount: 2}), host);
    answer.give({items: [tree.nodes[11], tree.nodes[13]], total: 2});
    await again;
    expect(childrenIn(tree)).toEqual([[11, 13], 2, false]);
});
