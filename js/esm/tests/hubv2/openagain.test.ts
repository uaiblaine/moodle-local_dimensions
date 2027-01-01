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
 * Tests for the branches a reload left behind: each comes back by itself, one that is lost has its row again, and what was selected
 * comes back whatever became of the others.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {carryOf} from '../../src/hubv2/carry';
import type {Carry} from '../../src/hubv2/carry';
import {openAgain} from '../../src/hubv2/openagain';
import {
    ROOT, createTree, expandPath, failBranch, hasBranch, insertChildren, setExpanded, visibleItems,
} from '../../src/hubv2/tree';
import type {Tree} from '../../src/hubv2/tree';
import type {StructureNode} from '../../src/hubv2/types';
import {readOf} from '../../src/hubv2/usebranches';
import type {Asked} from '../../src/hubv2/usebranches';

/** What the server has: three parents of the first level, the second one with a parent of its own, and a fourth past the page. */
const SERVER: Record<number, number[]> = {[ROOT]: [1, 2, 3, 4], '1': [11], '2': [21, 22], '3': [31], '4': [41], '21': [211]};
/** How many the page brings of the first level. */
const FIRST = 3;
const LOST = new Error('Failed to fetch');
const REFUSED = {errorcode: 'nopermissions', message: 'no'};

const node = (id: number, parentid: number): StructureNode =>
    ({id, parentid, shortname: `C${id}`, haschildren: SERVER[id] !== undefined} as StructureNode);
const page = (parent: number, count: number) =>
    ({items: SERVER[parent].slice(0, count).map((id) => node(id, parent)), total: SERVER[parent].length});
const start = (): Tree => createTree(page(ROOT, FIRST));

let tree: Tree;
let asked: number[];
let missed: Asked[][];

/**
 * What was kept of a tree with some branches open, each after its parent.
 *
 * @param {Array} open The open ones.
 * @param {number|null} selected The selected one.
 * @param {Array} closed Those of them that were closed again.
 * @returns {object} The carry.
 */
const kept = (open: number[], selected: number | null = null, closed: number[] = []): Carry => {
    const all = open.reduce((current, id) => setExpanded(insertChildren(current, id, page(id, 9)), id, true),
        createTree(page(ROOT, open.includes(4) ? 4 : FIRST)));
    return carryOf(7, closed.reduce((current, id) => setExpanded(current, id, false), all), selected);
};

/**
 * Open them again over the first page of a new drawing.
 *
 * @param {object} carry What was kept.
 * @param {object} fails What the reading of a parent's children ends in, by the parent.
 * @returns {Promise} Resolves with what was refused.
 */
const again = (carry: Carry, fails: Record<number, unknown> = {}): Promise<unknown> => {
    [tree, asked, missed] = [start(), [], []];
    const read = async(parent: number): Promise<void> => {
        asked.push(parent);
        if (fails[parent]) {
            throw fails[parent];
        }
        tree = insertChildren(tree, parent, page(parent, 9));
    };
    return openAgain(carry, {
        has: (id) => tree.nodes[id] !== undefined,
        read: (parent) => readOf(tree, parent),
        reload: read,
        path: async(id, pathids) => {
            for (const parent of [ROOT, ...pathids]) {
                const next = pathids[[ROOT, ...pathids].indexOf(parent)] ?? id;
                if (!hasBranch(tree, parent) || !tree.nodes[next]) {
                    await read(parent);
                }
            }
        },
        open: (ids) => {
            tree = expandPath(tree, ids);
        },
        miss: (lost) => {
            missed.push(lost);
            tree = lost.reduce((current, {parent}) => failBranch(current, parent), tree);
        },
    });
};
const rows = (): (string | number)[] => visibleItems(tree).map((item) => (item.kind === 'competency' ? item.id
    : `${item.failed ? 'lost' : 'more'} ${item.parent}`));

describe('what a reload left behind', () => {
    it('comes back as it was: open, closed with what is open in it, and the way to what is selected', async() => {
        expect(await again(kept([1, 2, 21], 211))).toBeNull();
        expect(rows()).toEqual([1, 11, 2, 21, 211, 22, 3, 'more 0']);
        await again(kept([2, 21], null, [2]));
        expect([rows(), tree.expanded]).toEqual([[1, 2, 3, 'more 0'], [21]]);
        expect(missed).toEqual([]);
    });

    it('comes back but for the branch that is lost, which has its row again', async() => {
        expect(await again(kept([1, 3, 2], 22), {'1': LOST})).toBeNull();
        expect(rows()).toEqual([1, 'lost 1', 2, 21, 22, 3, 31, 'more 0']);
        expect(tree.nodes[22]).toBeDefined();
        expect(missed).toEqual([[{parent: 1, had: null}]]);
    });

    it('is told once of all that were lost, and asks each of them once', async() => {
        await again(kept([1, 2, 21, 3], 211), {'1': LOST, '2': LOST});
        expect(rows()).toEqual([1, 'lost 1', 2, 'lost 2', 3, 31, 'more 0']);
        expect(missed.map((lost) => lost.map(({parent}) => parent))).toEqual([[1, 2]]);
        // What is open in a lost branch, or selected there, waits for whoever asks for that branch again.
        expect(asked).toEqual([1, 2, 3]);
    });

    it('says nothing of one that was open in a closed branch, but for what was selected there', async() => {
        await again(kept([1, 2, 21], null, [2]), {'2': LOST});
        expect([rows(), missed]).toEqual([[1, 11, 2, 3, 'more 0'], []]);
        await again(kept([1, 2, 21], 211, [2]), {'2': LOST});
        expect(rows()).toEqual([1, 11, 2, 'lost 2', 3, 'more 0']);
        expect(asked).toEqual([1, 2]);
        // Selected in a closed one that nobody asked for before it.
        await again(kept([1, 2], 21, [2]), {'2': LOST});
        expect(rows()).toEqual([1, 11, 2, 'lost 2', 3, 'more 0']);
    });

    it('has the rest of the first level say that it was lost, with those of the first page open', async() => {
        await again(kept([1, 4], 11), {[ROOT]: LOST});
        expect(rows()).toEqual([1, 11, 2, 3, 'lost 0']);
        expect([asked, missed]).toEqual([[ROOT, 1], [[{parent: ROOT, had: FIRST}]]]);
    });

    it('gives back what the server refused once all the rest is open, and has no row for it', async() => {
        expect(await again(kept([1, 2], 22), {'1': REFUSED})).toBe(REFUSED);
        expect([rows(), missed]).toEqual([[1, 2, 21, 22, 3, 'more 0'], []]);
    });
});

describe('the branch that stood alone', () => {
    const view = {arrangement: 'columns', only: 21} as const;

    it('is there again with what was read under it, and opened in no tree that had it closed', async() => {
        const before = kept([2, 21], null, [2, 21]);
        const closed = [2, 21].reduce((current, id) => insertChildren(current, id, page(id, 9)), start());
        await again({...before, ...carryOf(7, closed, null, null, [], false, view)});
        expect(tree.nodes[21]).toBeDefined();
        expect(readOf(tree, 21)).toBe(1);
        expect(rows()).toEqual([1, 2, 3, 'more 0']);
        // The control: one that is not carried is not read.
        await again(carryOf(7, closed, null));
        expect(tree.nodes[21]).toBeUndefined();
    });

    it('is read once where the tree had it open', async() => {
        const open = kept([2, 21]);
        await again({...open, only: {id: 21, pathids: [2], name: 'C21'}});
        expect(asked.filter((parent) => parent === 21)).toHaveLength(1);
    });
});
