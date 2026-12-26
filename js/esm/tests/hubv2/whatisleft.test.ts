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
 * Tests for what is left of a set that core refused whole: what is gone is told from what cannot be read.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {NodeAnswer} from '../../src/hubv2/repository';
import type {StructureNode} from '../../src/hubv2/types';
import {LOOK_BATCH, whatIsLeft} from '../../src/hubv2/whatisleft';

/**
 * Read competencies of which some are there.
 *
 * @param {Array} there Those that are.
 * @returns {Function} The reading, a mock.
 */
const reads = (there: number[]) => jest.fn(async(ids: number[]): Promise<NodeAnswer[]> => ids.map((id) =>
    (there.includes(id) ? {found: true, node: {id} as StructureNode, pathids: []} : {found: false})));

describe('what is left', () => {
    it('is what was read, and the rest is gone when something was', async() => {
        const anything = jest.fn();
        expect(await whatIsLeft([1, 2, 3], reads([1, 3]), anything)).toEqual({fresh: [{id: 1}, {id: 3}], gone: [2]});
        expect(anything).not.toHaveBeenCalled();
    });

    it('is nothing when the structure still has something and none of them', async() => {
        expect(await whatIsLeft([1, 2], reads([]), async() => true)).toEqual({fresh: [], gone: [1, 2]});
    });

    it('is not known when nothing of the structure can be read: the right may be lost, and they may all be there', async() => {
        expect(await whatIsLeft([1, 2], reads([]), async() => false)).toBeNull();
        expect(await whatIsLeft([1, 2], reads([]), () => Promise.reject(new Error('refused')))).toBeNull();
    });

    it('is asked for fifty a request, and fails with a request that is lost', async() => {
        const ids = Array.from({length: LOOK_BATCH * 2 + 1}, (none, index) => index + 1);
        const read = reads(ids);
        await whatIsLeft(ids, read, async() => false);
        expect(read.mock.calls.map(([batch]) => batch.length)).toEqual([50, 50, 1]);
        await expect(whatIsLeft([1], () => Promise.reject(new Error('lost')), async() => true)).rejects.toThrow('lost');
    });
});
