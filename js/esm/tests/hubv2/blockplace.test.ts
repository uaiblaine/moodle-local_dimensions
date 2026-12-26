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
 * Tests for the place of several: how many of core's calls it takes, against a copy of core that runs them, and the order in which
 * they stand once they are there.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {CALLS_MAX, among, blockCalls, nextPlace} from '../../src/hubv2/blockplace';
import {moveAsk, runMove} from '../../src/hubv2/moves';
import {atTheEnd} from '../../src/hubv2/movesteps';
import type {Place} from '../../src/hubv2/movesteps';
import {placeOptions} from '../../src/hubv2/placeoptions';
import {createTree, insertChildren, settleMove} from '../../src/hubv2/tree';
import type {Tree} from '../../src/hubv2/tree';
import {fakeCore} from './fakecore';

/** Under 1: 11 to 16. Under 2: 21, 22 and 23. */
const SEEDS = [
    {id: 1}, {id: 2}, ...[11, 12, 13, 14, 15, 16].map((id) => ({id, parent: 1})), ...[21, 22, 23].map((id) => ({id, parent: 2})),
];

/**
 * Move several to a place, one after another as the dock does.
 *
 * @param {Array} ids The competencies, in the order they land.
 * @param {Function} choose Gives the place among the siblings that do not move.
 * @returns {Promise} Resolves with the order under 1, how many calls core ran and how many were counted.
 */
const run = async(ids: number[], choose: (others: number[]) => Place) => {
    const core = fakeCore(SEEDS);
    let tree: Tree = createTree(core.browse(0, 0, 25));
    [1, 2].forEach((parent) => {
        tree = insertChildren(tree, parent, core.browse(parent, 0, 25));
    });
    const order = core.order(1);
    const place = choose(order.filter((id) => !ids.includes(id)));
    const branch = {total: order.length, own: ids.filter((id) => order.includes(id)).map((id) => ({id, index: order.indexOf(id)}))};
    const counted = blockCalls(branch, ids, place.position);
    let before: number | null = null;
    for (const [nth, id] of ids.entries()) {
        const outcome = await runMove(moveAsk(tree, id, nextPlace(place, before, nth)), core.deps);
        expect(['moved', 'same']).toContain(outcome.kind);
        tree = 'placed' in outcome && outcome.placed ? settleMove(tree, outcome.placed) : tree;
        before = id;
    }
    return {order: core.order(1), ran: core.log.calls.length, counted};
};

/**
 * A place under 1.
 *
 * @param {number} nth How many of the others stand before it.
 * @returns {Function} Gives it.
 */
const at = (nth: number) => (others: number[]): Place => placeOptions(1, others.map((id) => ({id, name: `C${id}`})))[nth].place;

describe('several at a place', () => {
    it.each<[string, number[], number, number[]]>([
        ['from another parent, at the start', [21, 22, 23], 0, [21, 22, 23, 11, 12, 13, 14, 15, 16]],
        ['from another parent, in the middle', [21, 23], 4, [11, 12, 13, 14, 21, 23, 15, 16]],
        ['of the same parent, up', [13, 15], 1, [11, 13, 15, 12, 14, 16]],
        ['of the same parent, down', [11, 13], 3, [12, 14, 15, 11, 13, 16]],
        ['of both, those that are there already in the block too', [12, 16, 22], 2, [11, 13, 12, 16, 22, 14, 15]],
        ['of both, at the end of the others', [11, 21], 5, [12, 13, 14, 15, 16, 11, 21]],
    ])('stand together in their own order, and take the calls that were counted: %s', async(_, ids, nth, order) => {
        const result = await run(ids, at(nth));
        expect(result.order).toEqual(order);
        expect(result.counted).toBe(result.ran);
        expect(result.ran).toBeGreaterThan(0);
    });

    it('take none when they stand so already', () => {
        expect(blockCalls({total: 6, own: [{id: 12, index: 1}, {id: 13, index: 2}]}, [12, 13], 1)).toBe(0);
        // The control: the same two apart.
        expect(blockCalls({total: 6, own: [{id: 12, index: 1}, {id: 14, index: 3}]}, [12, 14], 1)).toBe(1);
    });

    it('take a call for each step over a long branch', () => {
        const five = [1, 2, 3, 4, 5];
        expect(blockCalls({total: 24, own: []}, five, 0)).toBe(125);
        expect(blockCalls({total: 100, own: []}, five, 0)).toBe(505);
        expect(blockCalls({total: 100, own: []}, five, 0)).toBeGreaterThan(CALLS_MAX);
        expect(blockCalls({total: 100, own: []}, five, 1)).toBeLessThanOrEqual(CALLS_MAX);
        expect(blockCalls({total: 300, own: []}, five, 299)).toBe(10);
    });
});

describe('several at the end', () => {
    it('leave those that are there where they are, and take a call each', async() => {
        expect(blockCalls({total: 6, own: [{id: 12, index: 1}]}, [12, 21, 22], 'last')).toBe(2);
        const result = await run([21, 22], () => atTheEnd(1));
        expect(result).toEqual({order: [11, 12, 13, 14, 15, 16, 21, 22], ran: 2, counted: 2});
    });
});

describe('the next of a block', () => {
    const place: Place = {parent: 1, position: 3, after: 13, before: 14};

    it('goes right after the one before it, and the first where it was asked', () => {
        expect(nextPlace(place, null, 0)).toBe(place);
        expect(nextPlace(place, 21, 1)).toEqual({parent: 1, position: 4, after: 21, before: 14});
        expect(nextPlace(atTheEnd(1), 21, 1)).toEqual(atTheEnd(1));
    });

    it('is counted among all the children from its place among the others', () => {
        expect([0, 1, 2, 3].map((nth) => among(nth, [1, 2, 5]))).toEqual([0, 3, 4, 6]);
        expect(among(4, [])).toBe(4);
    });
});
