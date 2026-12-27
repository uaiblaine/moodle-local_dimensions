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
 * Tests for going to a competency known by its name alone: it is selected once the tree has it, where it is now when somebody moved
 * it, and nothing is when it is gone.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {goTo} from '../../src/hubv2/goto';

/**
 * Go to competency 17, under 5, in a workspace whose tree has some once the branches are read.
 *
 * @param {Array|null} pathids The path that is known.
 * @param {Array} read What the tree has then.
 * @param {Function} still Whether it is still wanted then.
 * @param {Array|null} now Where the server has it, null when it is gone.
 * @returns {Promise} Resolves with what was done, in order, and whether it was there.
 */
const go = async(pathids: number[] | null, read: number[], still?: () => boolean, now: number[] | null = null):
Promise<{done: string[], there: boolean}> => {
    const done: string[] = [];
    let tree: number[] = [];
    const there = await goTo(17, pathids, {
        open: async(id, path) => {
            done.push(`open ${path} ${id}`);
            tree = path === now ? [...read, 17] : read;
        },
        find: async(id) => {
            done.push(`find ${id}`);
            return now;
        },
        has: (id) => tree.includes(id),
        select: (id) => done.push(`select ${id}`),
        gone: () => done.push('gone'),
        still,
    });
    return {done, there};
};

describe('going to a competency', () => {
    it('selects it once its branch is read', async() => {
        expect(await go([5], [5, 17])).toEqual({done: ['open 5 17', 'select 17'], there: true});
    });

    it('selects nothing and says so when its branch no longer has it', async() => {
        expect(await go([5], [5])).toEqual({done: ['open 5 17', 'find 17', 'gone'], there: false});
    });

    it('selects it where it is now, when somebody moved it since its place was read', async() => {
        expect(await go([5], [5], undefined, [6])).toEqual({done: ['open 5 17', 'find 17', 'open 6 17', 'select 17'], there: true});
    });

    it('neither selects it nor says anything once the person has gone elsewhere meanwhile', async() => {
        expect(await go([5], [5, 17], () => false)).toEqual({done: ['open 5 17'], there: false});
        expect(await go([5], [5], () => false)).toEqual({done: ['open 5 17'], there: false});
        expect((await go([5], [5, 17], () => true)).there).toBe(true);
    });

    it('says so at once when the server knows of none', async() => {
        expect(await go(null, [17])).toEqual({done: ['gone'], there: false});
    });
});
