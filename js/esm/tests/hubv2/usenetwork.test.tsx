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
 * What the network reads by itself, and what is known of each meanwhile.
 *
 * @module     local_dimensions/hubv2/tests/usenetwork
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, renderHook} from '@testing-library/react';
import {useNetwork} from '../../src/hubv2/usenetwork';
import type {NetworkReadsFacts} from '../../src/hubv2/usenetwork';
import {fakeCore} from './fakecore';
import type {FakeCore} from './fakecore';

jest.mock('../../src/hubv2/pending', () => ({track: (name: string, promise: Promise<unknown>) => promise}));
let core: FakeCore;
let asked: [number, number[]][] = [];
let gate: Promise<void> | null = null;
jest.mock('../../src/hubv2/repository', () => ({
    getNodes: async(frameworkid: number, ids: number[]) => {
        asked.push([frameworkid, ids]);
        const wait = gate;
        await wait;
        return (await core.deps.read({nodes: ids, pages: []})).nodes;
    },
}));

/** Where 1 and 2 are in the tree, and the network of structure 9 is drawn. */
const FACTS: NetworkReadsFacts = {active: true, frameworkid: 9, ids: [], has: (id) => id < 3, witness: () => 1};

/**
 * Draw the hook.
 *
 * @param {object} facts What is not as in FACTS.
 * @returns {object} The hook, and what changes its facts.
 */
const draw = (facts: Partial<NetworkReadsFacts>) => {
    const {result, rerender} = renderHook((now: NetworkReadsFacts) => useNetwork(now), {initialProps: {...FACTS, ...facts}});
    return {result, change: (next: Partial<NetworkReadsFacts>) => rerender({...FACTS, ...next})};
};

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

/**
 * Hold every answer asked for from now on.
 *
 * @returns {Function} Lets them go.
 */
const holdAnswers = (): (() => void) => {
    let open = (): void => undefined;
    gate = new Promise((resolve) => {
        open = resolve;
    });
    return () => open();
};

beforeEach(() => {
    core = fakeCore([...Array.from({length: 20}, (nothing, index) => ({id: index + 1})), {id: 30, parent: 4}]);
    asked = [];
    gate = null;
});

describe('what the network reads', () => {
    it('is what the tree has not, in one request, with one that is known to be there', async() => {
        const {result} = draw({ids: [1, 3, 30, 2]});
        expect([result.current.of(3).status, result.current.reading]).toEqual(['reading', true]);
        await settle();
        expect(asked).toEqual([[9, [3, 30, 1]]]);
        expect(result.current.of(30)).toMatchObject({status: 'read', node: {id: 30, shortname: 'C30'}, pathids: [4]});
        expect([result.current.reading, result.current.lost]).toEqual([false, false]);
        // The tree's own is not kept here.
        expect(result.current.of(1).status).toBe('unread');
    });

    it('is only what is new as it changes, also while the first is on its way', async() => {
        const go = holdAnswers();
        const {result, change} = draw({ids: [3, 4]});
        change({ids: [4, 3, 5]});
        change({ids: [3, 5]});
        expect(asked).toEqual([[9, [3, 4, 1]], [9, [5, 1]]]);
        go();
        await settle();
        change({ids: [3, 4, 5]});
        await settle();
        expect(asked).toHaveLength(2);
        expect([3, 4, 5].map((id) => result.current.of(id).status)).toEqual(['read', 'read', 'read']);
    });

    it('is nothing until the network is drawn, and what the tree lets go of afterwards', async() => {
        const {result, change} = draw({ids: [2, 3], active: false});
        await settle();
        expect([asked, result.current.of(3).status, result.current.reading]).toEqual([[], 'unread', false]);
        change({ids: [2, 3]});
        await settle();
        change({ids: [2, 3], has: () => false});
        await settle();
        expect(asked).toEqual([[9, [3, 1]], [9, [2, 1]]]);
    });

    it('tells one that is gone from one whose reading was lost, which is asked for again when somebody says so', async() => {
        const {result, change} = draw({ids: [3, 99]});
        await settle();
        expect([3, 99].map((id) => result.current.of(id).status)).toEqual(['read', 'none']);
        expect(result.current.lost).toBe(false);

        core.plan.lostReads = [2];
        change({ids: [3, 99, 5]});
        await settle();
        expect([result.current.of(5).status, result.current.of(3).status, result.current.lost]).toEqual(['lost', 'read', true]);
        // Not by itself.
        change({ids: [3, 99, 5, 6]});
        await settle();
        expect(asked.map(([, ids]) => ids)).toEqual([[3, 99, 1], [5, 1], [6, 1]]);
        act(() => result.current.retry());
        await settle();
        expect(asked[3]).toEqual([9, [5, 1]]);
        expect([result.current.of(5).status, result.current.lost]).toEqual(['read', false]);
    });

    it('is lost, and not gone, where nothing of the structure comes back', async() => {
        core.plan.readable = false;
        const {result} = draw({ids: [3, 4]});
        await settle();
        expect([result.current.of(3).status, result.current.lost]).toEqual(['lost', true]);
        // With nobody known to be there one that comes back is as good.
        core.plan.readable = true;
        const other = draw({ids: [3, 99], witness: () => null});
        await settle();
        expect(asked[1]).toEqual([9, [3, 99]]);
        expect(other.result.current.of(99).status).toBe('none');
    });

    it('is of one structure: an answer that comes after another was opened is let go, whatever it says', async() => {
        const late = holdAnswers();
        const {result, change} = draw({ids: [3, 4]});
        const second = holdAnswers();
        change({ids: [3], frameworkid: 8});
        late();
        await settle();
        expect([result.current.of(3).status, result.current.of(4).status]).toEqual(['reading', 'unread']);
        second();
        await settle();
        expect(asked).toEqual([[9, [3, 4, 1]], [8, [3, 1]]]);
        expect([result.current.of(3).status, result.current.of(4).status]).toEqual(['read', 'unread']);
    });

    it('is asked for anew when one comes back to a structure, and the first visit\'s answer is let go as well', async() => {
        const late = holdAnswers();
        core.plan.lostReads = [2];
        const {result, change} = draw({ids: [3]});
        change({ids: [], frameworkid: 8});
        gate = null;
        change({ids: [3]});
        await settle();
        expect(result.current.of(3).status).toBe('read');
        late();
        await settle();
        // It was a lost one.
        expect(core.log.reads).toHaveLength(2);
        expect(result.current.of(3).status).toBe('read');
    });
});
