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
 * Tests for the calls that take a competency to a place, run on a copy of core: it ends where it was asked to.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {CALLS_PER_REQUEST, PAGE_MAX, atTheEnd, gaps, indexIn, requestsOf, standIn, stepsTo, withPage, withoutMoving}
    from '../../src/hubv2/movesteps';
import type {Siblings} from '../../src/hubv2/movesteps';
import {fakeCore} from './fakecore';

/** The children of 1, and one more branch. */
const SEEDS = [{id: 1}, {id: 2}, ...[11, 12, 13, 14, 15].map((id) => ({id, parent: 1})), {id: 21, parent: 2}];

describe('the steps', () => {
    it('reach every place of the own branch and of another one, and only what is needed is sent', async() => {
        for (const id of [11, 13, 15, 21]) {
            const start = fakeCore(SEEDS);
            const from = {parent: start.parentOf(id) as number, index: start.order(start.parentOf(id) as number).indexOf(id)};
            const others = start.order(1).filter((other) => other !== id);
            for (let position = 0; position <= others.length; position++) {
                const core = fakeCore(SEEDS);
                const calls = stepsTo(from, {parent: 1, position, others: others.length});
                await core.deps.send(id, calls);
                expect(core.order(1)).toEqual([...others.slice(0, position), id, ...others.slice(position)]);
                expect(calls).toHaveLength(from.parent === 1 ? Math.abs(from.index - position) : 1 + others.length - position);
            }
        }
    });

    it('are none where it stands, and the new parent alone for its end', () => {
        expect(stepsTo({parent: 1, index: 2}, {parent: 1, position: 2, others: 4})).toEqual([]);
        expect(stepsTo({parent: 1, index: 2}, {parent: 2, position: 7, others: 7})).toEqual([{kind: 'parent', parent: 2}]);
    });

    it('go in requests of fifty, in order, with nothing lost between two', () => {
        const calls = stepsTo({parent: 1, index: 0}, {parent: 2, position: 0, others: 120});
        const requests = requestsOf(calls);
        expect(requests.map((request) => request.length)).toEqual([CALLS_PER_REQUEST, CALLS_PER_REQUEST, 21]);
        expect(requests.flat()).toEqual(calls);
        expect(requests[0][0]).toEqual({kind: 'parent', parent: 2});
        expect(requestsOf([])).toEqual([]);
    });
});

describe('several at the end of one parent', () => {
    it('stand after its own children, in the order they are sent', async() => {
        const core = fakeCore(SEEDS);
        const place = atTheEnd(2);
        expect(place.position).toBe('last');
        for (const id of [12, 14, 15]) {
            const others = core.order(2).length;
            await core.deps.send(id, stepsTo({parent: 1, index: core.order(1).indexOf(id)}, {parent: 2, position: others, others}));
        }
        expect(core.order(2)).toEqual([21, 12, 14, 15]);
        expect(core.order(1)).toEqual([11, 13]);
        expect(core.log.calls).toHaveLength(3);
    });
});

describe('siblings read in part', () => {
    const part: Siblings = {at: {'3': 14, '4': 15, '5': 16}, total: 8};

    it('grow by a page, whose total is the last word', () => {
        const core = fakeCore(SEEDS);
        const read = withPage(withPage({at: {}, total: 0}, 0, core.browse(1, 0, 2)), 3, core.browse(1, 3, 2));
        expect(read).toEqual({at: {'0': 11, '1': 12, '3': 14, '4': 15}, total: 5});
        expect(withPage(read, 0, {items: [], total: 4}).total).toBe(4);
    });

    it('tell where one is, and nothing of one not among them', () => {
        expect(indexIn(part, 15)).toBe(4);
        expect(indexIn(part, 11)).toBe(-1);
        expect(indexIn(part, null)).toBe(-1);
    });

    it('tell a stand only with both neighbours, the ends apart', () => {
        expect(standIn(1, part, 15)).toEqual({parent: 1, index: 4, after: 14, before: 16, total: 8});
        expect(standIn(1, part, 14)).toBeNull();
        expect(standIn(1, part, 16)).toBeNull();
        expect(standIn(1, part, 99)).toBeNull();
        expect(standIn(1, {at: {'0': 11}, total: 1}, 11)).toEqual({parent: 1, index: 0, after: null, before: null, total: 1});
    });

    it('close up without the one that moves', () => {
        expect(withoutMoving(part, 15)).toEqual({at: {'3': 14, '4': 16}, total: 7});
        expect(withoutMoving(part, 99)).toBe(part);
    });

    it('name the pages that are missing, none longer than an answer', () => {
        expect(gaps(1, part)).toEqual([{parent: 1, from: 0, count: 3}, {parent: 1, from: 6, count: 2}]);
        expect(gaps(1, {at: {}, total: 250}).map(({from, count}) => [from, count])).toEqual(
            [[0, PAGE_MAX], [100, PAGE_MAX], [200, 50]]);
        expect(gaps(1, {at: {'0': 11}, total: 1})).toEqual([]);
    });
});
