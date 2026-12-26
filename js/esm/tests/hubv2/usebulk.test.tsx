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
 * Tests for the picks of a workspace: every way of picking, for whoever may and may not; what is told; where the focus goes once
 * nothing is picked; what a clearing leaves to be had back; and a set brought back.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, renderHook} from '@testing-library/react';
import {notifyError} from '../../src/hubv2/amd';
import {navOrder} from '../../src/hubv2/keynav';
import {mayPick} from '../../src/hubv2/multiselect';
import {forget, keptOf, lastSet} from '../../src/hubv2/pickreturn';
import {ROOT, createTree, insertChildren, removeNode, setExpanded} from '../../src/hubv2/tree';
import type {Tree} from '../../src/hubv2/tree';
import type {StructureNode} from '../../src/hubv2/types';
import type {FocusPlace} from '../../src/hubv2/undo';
import {useBulk} from '../../src/hubv2/usebulk';
import type {Bulk, BulkHost} from '../../src/hubv2/usebulk';

jest.mock('../../src/hubv2/amd', () => ({notifyError: jest.fn()}));

const FRAMEWORK = 7;

/**
 * A competency.
 *
 * @param {number} id The id.
 * @param {number} parentid Its parent.
 * @returns {object} The node.
 */
const node = (id: number, parentid: number = ROOT): StructureNode => ({id, parentid, haschildren: true} as StructureNode);

/**
 * 1, open, with 11 and 12; 2 and 3.
 *
 * @returns {object} The tree.
 */
const sample = (): Tree => setExpanded(insertChildren(createTree({items: [node(1), node(2), node(3)], total: 3}), 1,
    {items: [node(11, 1), node(12, 1)], total: 2}), 1, true);

let tree: Tree;
let canmanage: boolean;
let moving: number | null;
let place: FocusPlace;
let undo: () => void;
const calls = {changed: jest.fn(), focusStop: jest.fn(), read: jest.fn(), find: jest.fn()};

const host: BulkHost = {
    may: () => mayPick(canmanage, moving),
    tree: () => tree,
    order: () => navOrder(tree),
    changed: calls.changed,
    cleared: (back) => {
        undo = back;
    },
    focusPlace: () => place,
    focusStop: calls.focusStop,
    returning: {
        has: (id) => tree.nodes[id] !== undefined,
        loaded: (parent) => tree.branches[parent]?.ids.length ?? 0,
        read: calls.read,
        reach: () => Promise.resolve(),
        find: calls.find,
    },
};

/** The one the workspace holds, for as long as it is there. */
const ref = {current: host};

/**
 * Mount the picks.
 *
 * @returns {object} The hook's result, with what draws it again and what takes it away.
 */
const mount = () => renderHook(() => useBulk(FRAMEWORK, tree, ref));

beforeEach(() => {
    tree = sample();
    [canmanage, moving, place] = [true, null, 'elsewhere'];
    Object.values(calls).forEach((mock) => mock.mockReset());
    calls.read.mockResolvedValue(undefined);
    calls.find.mockImplementation((ids: number[]) => Promise.resolve(ids.map(() => null)));
    forget(FRAMEWORK);
});

/** Every way in, on a set that holds 12 already. */
const WAYS: [string, (bulk: Bulk) => unknown, number[]][] = [
    ['a box, Space, or a click with Ctrl', (bulk) => bulk.pick(2), [12, 2]],
    ['a click with Shift, or Shift and an arrow', (bulk) => bulk.extendTo(null, 3), [12, 2, 3]],
    ['Ctrl+A', (bulk) => bulk.level('c2'), [12, 1, 2, 3]],
    ['the area', (bulk) => bulk.area([3, 12]), [12, 3]],
    ['a cross of the list', (bulk) => bulk.letGo(12), []],
    ['what a reload gives back', (bulk) => bulk.takeBack(keptOf(tree, [2])), [12, 2]],
];

describe('a way of picking', () => {
    it.each(WAYS)('changes the picks of a manager: %s', async(_, way, ids) => {
        const {result} = mount();
        act(() => result.current.pick(12));
        calls.changed.mockClear();
        await act(async() => {
            await way(result.current);
        });
        expect(result.current.picked.ids).toEqual(ids);
        expect(calls.changed).toHaveBeenCalledTimes(1);
    });

    it.each(WAYS)('changes nothing for a reader, nor while a new parent is being picked: %s', async(_, way) => {
        const {result} = mount();
        act(() => result.current.pick(12));
        calls.changed.mockClear();
        for (const [manages, placing] of [[false, null], [true, 3]] as const) {
            [canmanage, moving] = [manages, placing];
            await act(async() => {
                await way(result.current);
            });
        }
        expect(result.current.picked.ids).toEqual([12]);
        expect(calls.changed).not.toHaveBeenCalled();
    });

    it('picks nothing that is not in the tree', () => {
        const {result} = mount();
        act(() => result.current.pick(99));
        expect(result.current.picked.ids).toEqual([]);
    });
});

describe('what is let go of', () => {
    it('is only what was acted on, though more was picked while it ran', () => {
        const {result} = mount();
        act(() => result.current.area([2, 3]));
        act(() => result.current.pick(11));
        // The release of an answer is not the person's: it changes nothing of what the panel shows.
        calls.changed.mockClear();
        act(() => result.current.release([2, 3]));
        expect(result.current.picked.ids).toEqual([11]);
        expect(calls.changed).not.toHaveBeenCalled();
    });

    it('is what leaves the tree', () => {
        const {result, rerender} = mount();
        act(() => result.current.area([1, 11, 3]));
        tree = removeNode(tree, 1);
        rerender();
        expect(result.current.picked.ids).toEqual([3]);
    });
});

describe('the focus once nothing is picked', () => {
    it.each([
        ['"Clear selection"', (bulk: Bulk) => bulk.clear()],
        ['the last cross', (bulk: Bulk) => bulk.letGo(2)],
        ['the end of a move or a deletion', (bulk: Bulk) => bulk.release([2])],
    ])('goes to the pane\'s Tab stop when what had it is gone: %s', (_, end) => {
        const {result} = mount();
        act(() => result.current.pick(2));
        place = 'nothing';
        act(() => end(result.current));
        expect(calls.focusStop).toHaveBeenCalledTimes(1);
    });

    it('stays with who has gone on', () => {
        const {result} = mount();
        act(() => result.current.pick(2));
        act(() => result.current.clear());
        expect(calls.focusStop).not.toHaveBeenCalled();
    });

    it('goes nowhere while something is left', () => {
        const {result} = mount();
        act(() => result.current.area([2, 3]));
        place = 'nothing';
        act(() => result.current.release([2]));
        expect(calls.focusStop).not.toHaveBeenCalled();
    });
});

describe('a clearing', () => {
    it('is undone, what was picked since kept and what is gone left out', () => {
        const {result, rerender} = mount();
        act(() => result.current.area([2, 3, 11]));
        act(() => result.current.clear());
        expect(result.current.picked.ids).toEqual([]);
        act(() => result.current.pick(12));
        tree = removeNode(tree, 3);
        rerender();
        act(() => undo());
        expect(result.current.picked.ids).toEqual([12, 2, 11]);
    });

    it('is not undone while a new parent is being picked, nor for a reader, and is after that', () => {
        const {result} = mount();
        act(() => result.current.area([2, 3]));
        act(() => result.current.clear());
        calls.changed.mockClear();
        canmanage = false;
        act(() => undo());
        [canmanage, moving] = [true, 3];
        act(() => undo());
        expect([result.current.picked.ids, calls.changed.mock.calls, result.current.last()]).toEqual([[], [], 2]);
        moving = null;
        act(() => undo());
        expect(result.current.picked.ids).toEqual([2, 3]);
    });

    it('leaves the set to be picked again, once', async() => {
        const {result} = mount();
        act(() => result.current.area([2, 3]));
        act(() => result.current.clear());
        expect(result.current.last()).toBe(2);
        await act(() => result.current.again());
        expect([result.current.picked.ids, result.current.last()]).toEqual([[2, 3], 0]);
        expect(calls.changed).toHaveBeenLastCalledWith(0, 2, 0, false);
    });

    it('of nothing says nothing', () => {
        const {result} = mount();
        undo = () => {
            throw new Error('nothing was cleared');
        };
        const before = undo;
        act(() => result.current.clear());
        expect([undo === before, result.current.last()]).toEqual([true, 0]);
    });
});

describe('the workspace that is left', () => {
    it('leaves its picks to be asked for, and the next one picks nothing by itself', () => {
        const first = mount();
        act(() => first.result.current.area([2, 11]));
        first.unmount();
        expect(lastSet(FRAMEWORK)?.placed).toEqual([{id: 2, pathids: []}, {id: 11, pathids: [1]}]);
        const next = mount();
        expect([next.result.current.picked.ids, next.result.current.last()]).toEqual([[], 2]);
        // Left with nothing picked, it does not take the set away.
        next.unmount();
        expect(lastSet(FRAMEWORK)?.placed).toHaveLength(2);
    });
});

describe('a set brought back', () => {
    const kept = {placed: [{id: 2, pathids: []}, {id: 21, pathids: [2]}, {id: 22, pathids: [2]}], loaded: {[ROOT]: 3, [2]: 2}};

    it('has those in a closed branch, and tells how many are gone', async() => {
        calls.read.mockImplementation(async() => {
            tree = insertChildren(tree, 2, {items: [node(21, 2)], total: 1});
        });
        const {result} = mount();
        await act(() => result.current.takeBack(kept, true));
        expect(result.current.picked.ids).toEqual([2, 21]);
        expect(calls.changed.mock.calls).toEqual([[0, 2, 1, true]]);
        expect(tree.expanded).toEqual([1]);
    });

    it('that cannot be read is told by no number, and can be asked for again', async() => {
        calls.read.mockRejectedValue(new Error('lost'));
        const {result} = mount();
        await act(() => result.current.takeBack(kept));
        expect(result.current.picked.ids).toEqual([2]);
        expect(calls.changed.mock.calls).toEqual([[0, 1, 0, false]]);
        expect(notifyError).toHaveBeenCalledTimes(1);
        expect(result.current.last()).toBe(3);
    });
});
