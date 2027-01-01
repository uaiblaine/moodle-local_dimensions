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
 * The names of a line's ends (uselinenames.ts): read when the line is opened and only those nobody knows, what is said of
 * one that is gone, and what is not.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, renderHook} from '@testing-library/react';
import {useLineNames} from '../../src/hubv2/uselinenames';
import {fakeCore} from './fakecore';
import type {FakeCore} from './fakecore';

jest.mock('../../src/hubv2/pending', () => ({track: (name: string, promise: Promise<unknown>) => promise}));
let core: FakeCore;
let asked: number[][] = [];
const structures = new Set<number>();
let gate: Promise<void> | null = null;
jest.mock('../../src/hubv2/repository', () => ({
    getNodes: async(frameworkid: number, ids: number[]) => {
        structures.add(frameworkid);
        asked.push(ids);
        const wait = gate;
        const answer = (await core.deps.read({nodes: ids, pages: []})).nodes;
        await wait;
        return answer;
    },
}));

const gone = jest.fn();

/**
 * Draw the hook where 1 and 2 are on the page already.
 *
 * @param {Array} first The competencies shown at first.
 * @returns {object} The hook.
 */
const draw = (first: number[]) => renderHook(({ids}) => useLineNames(ids, {
    frameworkid: 9,
    known: (id) => (id < 3 ? {name: `KNOWN ${id}`, idnumber: ''} : null), witness: () => 1, onGone: gone,
}), {initialProps: {ids: first}});

/**
 * Let what waits for nothing settle.
 *
 * @returns {Promise} Resolves then.
 */
const settle = (): Promise<void> => act(async() => {
    await new Promise((resolve) => {
        window.setTimeout(resolve, 0);
    });
});

beforeEach(() => {
    core = fakeCore(Array.from({length: 130}, (nothing, index) => ({id: index + 1})));
    asked = [];
    gate = null;
    gone.mockClear();
});

describe('the names of a line\'s ends', () => {
    it('ask nothing for what is on the page, or for no line', async() => {
        const {result} = draw([1, 2]);
        await settle();
        expect(result.current.of(2)).toEqual({name: 'KNOWN 2', idnumber: ''});
        draw([]);
        await settle();
        expect(asked).toEqual([]);
    });

    it('ask for the others, each once though it ends several relations, with one that is known to be there', async() => {
        const {result, rerender} = draw([1, 3, 3, 4]);
        expect(result.current.of(3)).toBeNull();
        await settle();
        expect([asked, [...structures]]).toEqual([[[3, 4, 1]], [9]]);
        expect(result.current.of(3)).toEqual({name: 'C3', idnumber: 'ID3'});
        expect([gone.mock.calls.length, result.current.failed]).toEqual([0, false]);
        // Kept from one line to the next.
        rerender({ids: [3, 5]});
        await settle();
        expect(asked[1]).toEqual([5, 1]);
    });

    it('ask for all of them, however many, in requests of fifty', async() => {
        const ids = Array.from({length: 120}, (nothing, index) => index + 3);
        const {result} = draw(ids);
        await settle();
        expect(asked.map((batch) => [batch.length, batch[batch.length - 1]])).toEqual([[51, 1], [51, 1], [21, 1]]);
        expect(ids.filter((id) => result.current.of(id) === null)).toEqual([]);
    });

    it('keep what one request brought when another is lost, and ask again for the rest alone', async() => {
        core.plan.lostReads = [2];
        const {result} = draw(Array.from({length: 60}, (nothing, index) => index + 3));
        await settle();
        expect([result.current.of(3)?.name, result.current.of(60), result.current.failed]).toEqual(['C3', null, true]);
        act(() => result.current.retry());
        await settle();
        expect([asked[2].length, result.current.of(60)?.name, result.current.failed]).toEqual([11, 'C60', false]);
    });

    it('tell once of all that are gone, though they were asked for apart', async() => {
        [4, 60].forEach((id) => core.others.remove(id));
        draw(Array.from({length: 60}, (nothing, index) => index + 3));
        await settle();
        expect(gone.mock.calls).toEqual([[[4, 60]]]);
    });

    it('tell of one that is gone, since the one known to be there came back', async() => {
        core.others.remove(4);
        const {result} = draw([3, 4]);
        await settle();
        expect(gone.mock.calls).toEqual([[[4]]]);
        expect([result.current.of(3)?.name, result.current.of(4), result.current.failed]).toEqual(['C3', null, false]);
    });

    it('say that they could not be read, and nothing of being gone, when neither comes back', async() => {
        core.plan.readable = false;
        const {result} = draw([3, 4]);
        await settle();
        expect([gone.mock.calls.length, result.current.failed]).toEqual([0, true]);
        core.plan.readable = true;
        act(() => result.current.retry());
        await settle();
        expect([result.current.failed, result.current.of(4)?.name]).toEqual([false, 'C4']);
    });

    it('say the same of a request that is lost', async() => {
        core.plan.lostReads = [1];
        const {result} = draw([3, 4]);
        await settle();
        expect([gone.mock.calls.length, result.current.failed]).toEqual([0, true]);
    });

    it('tell nothing to who went on to another line meanwhile', async() => {
        core.others.remove(4);
        let open: () => void = () => undefined;
        gate = new Promise((resolve) => {
            open = resolve;
        });
        const {result, rerender} = draw([3, 4]);
        rerender({ids: [1, 2]});
        open();
        await settle();
        expect([gone.mock.calls.length, result.current.failed]).toEqual([0, false]);
        // What came is kept all the same.
        expect(result.current.of(3)?.name).toBe('C3');
    });
});
