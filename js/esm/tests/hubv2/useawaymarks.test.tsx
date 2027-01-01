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
 * Tests for what becomes of the marks whose competency is not in the tree any more, while a rule is simulated.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, renderHook} from '@testing-library/react';
import {useAwayMarks} from '../../src/hubv2/useawaymarks';
import {forgetBranch, insertChildren, removeNode} from '../../src/hubv2/tree';
import type {Tree} from '../../src/hubv2/tree';
import {planted} from './simplant';

/** Where the server has each, null for one that is gone; undefined while nobody answers. */
let server: Record<number, number[] | null>;
let lost: boolean;
const [asked, gone] = [jest.fn(), jest.fn()];
const host = {
    find: async(ids: number[]) => {
        asked(ids);
        if (lost) {
            throw new Error('Lost');
        }
        return ids.map((id) => server[id]);
    },
    gone,
};

/**
 * Draw it.
 *
 * @param {Array} first The marks.
 * @returns {Function} Draws it again, and resolves once what was asked is answered.
 */
const stage = (first: number[]): ((marks: number[], tree: Tree) => Promise<void>) => {
    const {rerender} = renderHook(({marks, tree}) => useAwayMarks(marks.length > 0 ? {marks} : null, tree, host),
        {initialProps: {marks: first, tree: planted()}});
    return (marks, tree) => act(async() => rerender({marks, tree}));
};

beforeEach(() => {
    [server, lost] = [{'11': [1, 2], '12': null, '13': [1, 2]}, false];
    [asked, gone].forEach((mock) => mock.mockClear());
});

it('goes with a competency the server has no more, and stays with one that was moved', async() => {
    const marks = [11, 12];
    const again = stage(marks);
    expect(asked).not.toHaveBeenCalled();
    server['11'] = [1, 3];
    await again(marks, removeNode(removeNode(planted(), 11), 12));
    expect([asked.mock.calls, gone.mock.calls]).toEqual([[[[11, 12]]], [[[12]]]]);
});

it('is asked about once, and again once the branch it is in is read without it', async() => {
    const marks = [11];
    const again = stage(marks);
    const closed = forgetBranch(planted(), 2);
    await again(marks, closed);
    await again(marks, {...closed});
    expect([asked.mock.calls.length, gone.mock.calls.length]).toEqual([1, 0]);
    // Somebody deleted it meanwhile, and its branch is opened. A page of it says nothing yet.
    server['11'] = null;
    const {nodes} = planted();
    await again(marks, insertChildren(closed, 2, {items: [nodes[12]], total: 2}));
    expect(asked).toHaveBeenCalledTimes(1);
    await again(marks, insertChildren(closed, 2, {items: [nodes[12], nodes[13]], total: 2}));
    expect([asked.mock.calls.length, gone.mock.calls]).toEqual([2, [[[11]]]]);
});

it('is asked about no more by a branch that the server says it is in, or by a question that is out', async() => {
    const marks = [11];
    const again = stage(marks);
    const without = removeNode(planted(), 11);
    await again(marks, without);
    await again(marks, {...without});
    expect([asked.mock.calls.length, gone.mock.calls.length]).toEqual([1, 0]);
});

it('stays where nobody answers, and is asked about again', async() => {
    const marks = [12];
    const again = stage(marks);
    lost = true;
    const without = removeNode(planted(), 12);
    await again(marks, without);
    expect(gone).not.toHaveBeenCalled();
    lost = false;
    await again(marks, {...without});
    expect(gone.mock.calls).toEqual([[[12]]]);
});

it('is asked about by nobody while nothing is simulated, and anew as that begins', async() => {
    const [none, marks] = [[], [11]];
    const again = stage(none);
    const without = removeNode(planted(), 11);
    await again(none, without);
    expect(asked).not.toHaveBeenCalled();
    await again(marks, without);
    await again(none, without);
    await again(marks, without);
    expect(asked).toHaveBeenCalledTimes(2);
});
