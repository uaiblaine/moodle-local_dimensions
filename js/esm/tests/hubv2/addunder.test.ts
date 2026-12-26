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
 * Tests for what is known of a parent just before a competency is added under it, over the copy of core: a right that was lost is
 * not a deletion.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {addUnder, askUnder} from '../../src/hubv2/addunder';
import {fakeCore} from './fakecore';

const SEEDS = [{id: 1, name: 'A'}, {id: 2, name: 'B', rule: true}, {id: 3, parent: 1, name: 'C'}];

/**
 * What is known of a parent now.
 *
 * @param {object} core The copy of core.
 * @param {number} parent The parent.
 * @returns {Promise} Resolves with it.
 */
const known = async(core: ReturnType<typeof fakeCore>, parent: number) => addUnder(await core.deps.read(askUnder(parent)));

describe('adding under a parent', () => {
    it('goes on where there is no rule, and asks where somebody set one', async() => {
        const core = fakeCore(SEEDS);
        expect([await known(core, 1), await known(core, 2)]).toEqual([{kind: 'go'}, {kind: 'ask', name: expect.any(String)}]);
    });

    it('stops at one that is gone, and calls it gone only when something else of the structure was read', async() => {
        const core = fakeCore(SEEDS);
        core.others.remove(3);
        expect(await known(core, 3)).toEqual({kind: 'gone'});
        // Core gives the same answer for one that is there, to who may no longer read the structure.
        core.plan.readable = false;
        expect(await known(core, 1)).toEqual({kind: 'unread'});
    });
});
