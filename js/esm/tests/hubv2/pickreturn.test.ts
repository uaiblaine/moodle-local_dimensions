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
 * Tests for a set of picks brought back: from closed branches, up to a number of requests, from where somebody moved one to, and
 * without what is gone.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {PARENTS_MAX, bring, forget, keptOf, lastSet, remember} from '../../src/hubv2/pickreturn';
import type {Kept, ReturnHost} from '../../src/hubv2/pickreturn';
import {ROOT, createTree, insertChildren} from '../../src/hubv2/tree';
import type {StructureNode} from '../../src/hubv2/types';

/** What the server has, by parent, and what the tree has read of it. */
let server: Record<number, number[]>;
let tree: Record<number, number[]>;
let asked: string[];

/**
 * The path of a competency on the server.
 *
 * @param {number} id The competency.
 * @returns {Array|null} Its ancestors, root first, null when it is gone.
 */
const pathOf = (id: number): number[] | null => {
    const parent = Object.keys(server).map(Number).find((candidate) => server[candidate].includes(id));
    if (parent === undefined) {
        return null;
    }
    return parent === ROOT ? [] : [...pathOf(parent) ?? [], parent];
};

const host: ReturnHost = {
    has: (id) => Object.values(tree).some((ids) => ids.includes(id)),
    loaded: (parent) => tree[parent]?.length ?? 0,
    read: async(parent, atleast) => {
        asked.push(`${parent}:${atleast}`);
        tree[parent] = (server[parent] ?? []).slice(0, Math.max(atleast, 2));
    },
    reach: async(parent, child) => {
        if (!tree[parent]?.includes(child)) {
            asked.push(`${parent}+`);
            tree[parent] = [...server[parent] ?? []];
        }
    },
    find: async(ids) => {
        asked.push(`find ${ids.join()}`);
        return ids.map(pathOf);
    },
};

/**
 * A set as it is kept.
 *
 * @param {Array} placed Each competency with its path.
 * @param {object} loaded How many children of each parent were loaded.
 * @returns {object} The set.
 */
const kept = (placed: [number, number[]][], loaded: Record<number, number> = {}): Kept =>
    ({placed: placed.map(([id, pathids]) => ({id, pathids})), loaded});

beforeEach(() => {
    server = {[ROOT]: [1, 2, 3], [1]: [11, 12, 13, 14], [11]: [111]};
    tree = {[ROOT]: [1, 2, 3]};
    asked = [];
});

describe('a set brought back', () => {
    it('reads the branches that hold it, each once and as far as it was read before', async() => {
        const answer = await bring(kept([[2, []], [111, [1, 11]], [14, [1]]], {[ROOT]: 3, [1]: 4, [11]: 1}), host);
        expect(answer).toEqual({back: [2, 111, 14], gone: 0, left: 0});
        expect(asked).toEqual(['1:4', '11:1']);
    });

    it('asks nothing for what the tree has', async() => {
        expect((await bring(kept([[1, []], [3, []]], {[ROOT]: 3}), host)).back).toEqual([1, 3]);
        expect(asked).toEqual([]);
    });

    it('finds one that somebody moved, and says of one the server no longer has that it is gone', async() => {
        server = {[ROOT]: [1, 2, 3], [1]: [11, 12], [2]: [20, 21, 22, 13]};
        const answer = await bring(kept([[13, [1]], [14, [1]]], {[1]: 4}), host);
        expect(answer).toEqual({back: [13], gone: 1, left: 0});
        expect(asked).toEqual(['1:4', 'find 13,14', '2:1', '2+']);
    });

    it('stops at a number of branches, and counts those it did not look for', async() => {
        const parents = Array.from({length: PARENTS_MAX + 3}, (_, index) => 100 + index);
        server = {[ROOT]: parents, ...Object.fromEntries(parents.map((id) => [id, [id * 10]]))};
        tree = {[ROOT]: parents};
        const answer = await bring(kept(parents.map((id) => [id * 10, [id]]), {[ROOT]: parents.length}), host);
        expect([answer.back.length, answer.gone, answer.left]).toEqual([PARENTS_MAX, 0, 3]);
        expect(asked).toHaveLength(PARENTS_MAX);
    });

    it('fails with the reading that fails: nothing is told to be gone', async() => {
        const lost = {...host, read: () => Promise.reject(new Error('lost'))};
        await expect(bring(kept([[14, [1]]]), lost)).rejects.toThrow('lost');
    });

    it('brings back those of the other branches when one cannot be read, and fails all the same', async() => {
        server[3] = [31];
        const lost = {...host, read: (parent: number, atleast: number) =>
            (parent === 1 ? Promise.reject(new Error('lost')) : host.read(parent, atleast))};
        await expect(bring(kept([[14, [1]], [111, [1, 11]], [31, [3]]]), lost)).rejects.toThrow('lost');
        expect([host.has(31), host.has(14)]).toEqual([true, false]);
        // Those of the lost branch are not looked for elsewhere, as if somebody had moved them.
        expect(asked).toEqual(['3:1']);
    });
});

describe('a set kept', () => {
    it('has the path of each, and how far each parent on it was read', () => {
        const node = (id: number, parentid: number): StructureNode => ({id, parentid, haschildren: true} as StructureNode);
        const read = insertChildren(createTree({items: [node(1, ROOT), node(2, ROOT)], total: 9}), 1,
            {items: [node(11, 1)], total: 5});
        expect(keptOf(read, [11, 2, 99]))
            .toEqual({placed: [{id: 11, pathids: [1]}, {id: 2, pathids: []}], loaded: {[ROOT]: 2, [1]: 1}});
    });

    it('is one for each structure, the last, until it is picked again; nothing is no set', () => {
        remember(7, kept([[1, []]]));
        remember(8, kept([[2, []]]));
        remember(7, kept([]));
        expect([lastSet(7)?.placed[0].id, lastSet(8)?.placed[0].id]).toEqual([1, 2]);
        forget(7);
        expect([lastSet(7), lastSet(8)?.placed.length]).toEqual([null, 1]);
        forget(8);
    });
});
