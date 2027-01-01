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
 * Tests for the network of relations as the workspace has it: when it is drawn, how it is where it is not, whom it is drawn round
 * and who is missing. The competencies it reads come from the copy of core.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, renderHook} from '@testing-library/react';
import {useState} from 'react';
import {indexInsights} from '../../src/hubv2/insights';
import type {InsightsState} from '../../src/hubv2/insights';
import type {MapView} from '../../src/hubv2/mapview';
import {NETWORK_MAX} from '../../src/hubv2/network';
import type {Labels} from '../../src/hubv2/strings';
import {KEYS} from '../../src/hubv2/strings';
import {createTree} from '../../src/hubv2/tree';
import type {Tree} from '../../src/hubv2/tree';
import type {Insights, PathItem} from '../../src/hubv2/types';
import {useFramedShape, useNetworkMap} from '../../src/hubv2/usenetworkmap';
import type {NetworkMap} from '../../src/hubv2/usenetworkmap';
import {fakeCore} from './fakecore';
import type {FakeCore} from './fakecore';

jest.mock('../../src/hubv2/pending', () => ({track: (name: string, promise: Promise<unknown>) => promise}));
let core: FakeCore;
let losing = false;
let asked = 0;
jest.mock('../../src/hubv2/repository', () => ({
    getNodes: async(frameworkid: number, ids: number[]) => {
        asked++;
        await Promise.resolve();
        if (losing) {
            throw new Error('Failed to fetch');
        }
        return (await core.deps.read({nodes: ids, pages: []})).nodes;
    },
}));

const labels = Object.fromEntries(KEYS.map((key) => [key, key])) as unknown as Labels;
const NETWORK: MapView = {arrangement: 'network', only: null, centre: null};

/**
 * The structure's answer for some relations, as the service gives it.
 *
 * @param {Array} pairs The relations.
 * @returns {object} The insights, read.
 */
const told = (pairs: [number, number][]): InsightsState => {
    const ids = [...new Set(pairs.flat())].sort((one, other) => one - other);
    return {status: 'ready', index: indexInsights({
        usage: [], usagelevel: 'none', rules: [], checks: [], branches: [], summary: {},
        pairs: pairs.map(([a, b]) => ({a, b})),
        relations: ids.map((id) => ({competencyid: id, count: pairs.filter((pair) => pair.includes(id)).length,
            pathids: core.pathOf(id)})),
    } as unknown as Insights)};
};

type Given = {insights: InsightsState, on?: boolean, current?: number | null, related?: {status: string, items: PathItem[]},
    tree?: Tree};
const reread = jest.fn();
const NOT_READ = {status: 'idle', items: []};

/**
 * The hook over a workspace that keeps the view.
 *
 * @param {object} first What it begins with.
 * @param {object} view The view.
 * @returns {object} What it answers now, the view now, every stage it had, and what changes it.
 */
const mount = (first: Given, view: MapView = NETWORK) => {
    const seen: {network: NetworkMap, view: MapView, show: (view: MapView) => void}[] = [];
    const roots = createTree(core.browse(0, 0, 500));
    const {rerender} = renderHook(({insights, on = true, current = null, related = NOT_READ, tree = roots}: Given) => {
        const [now, show] = useState(view);
        const network = useNetworkMap({labels, frameworkid: 9, on, view: now, show, tree, insights, current, related, reread});
        seen.push({network, view: now, show});
    }, {initialProps: first});
    return {
        now: () => seen[seen.length - 1],
        stages: () => [...new Set(seen.map(({network}) => network.stage))],
        draw: (next: Given) => rerender(next),
    };
};
const settle = () => act(async() => {
    await new Promise((resolve) => {
        window.setTimeout(resolve, 0);
    });
});
const cards = ({now}: ReturnType<typeof mount>): number[] => [...now().network.drawing?.cards.keys() ?? []].sort((a, b) => a - b);

beforeEach(() => {
    // Four of the first level, and two under each.
    const roots = [1, 2, 3, 4];
    core = fakeCore([...roots.map((id) => ({id})),
        ...roots.flatMap((parent) => [1, 2].map((n) => ({id: parent * 10 + n, parent})))]);
    losing = false;
    asked = 0;
    reread.mockClear();
});

describe('how it is', () => {
    it('is being read until who is related is known, and then until all of them are, and never "none" meanwhile', async() => {
        const map = mount({insights: {status: 'loading', index: null}});
        expect([map.now().network.stage, map.now().network.waits]).toEqual(['reading', true]);
        map.draw({insights: told([[11, 21], [3, 4]])});
        // Two of them are in the tree: they wait for the others.
        expect([map.now().network.stage, cards(map)]).toEqual(['reading', []]);
        await settle();
        expect([map.stages(), cards(map), map.now().network.waits]).toEqual([['reading', 'drawn'], [3, 4, 11, 21], false]);
        expect(asked).toBe(1);
    });

    it('is "none" only of an answer that has no relation', () => {
        expect(mount({insights: told([])}).stages()).toEqual(['none']);
        expect(mount({insights: {status: 'idle', index: null}}).stages()).toEqual(['reading']);
    });

    it('is lost where the relations could not be read, or none of the competencies, each asked for again by itself', async() => {
        const map = mount({insights: {status: 'failed', index: null}});
        expect(map.now().network.stage).toBe('lost');
        map.now().network.retry?.();
        expect(reread).toHaveBeenCalledTimes(1);
        losing = true;
        const other = mount({insights: told([[11, 21]])});
        await settle();
        expect([other.stages(), other.now().network.stage]).toEqual([['reading', 'lost'], 'lost']);
        losing = false;
        act(() => other.now().network.retry?.());
        await settle();
        expect([other.now().network.stage, other.now().network.retry, reread.mock.calls.length]).toEqual(['drawn', null, 1]);
    });

    it('draws those it knows where only some were lost, and says so by what asks again', async() => {
        losing = true;
        const map = mount({insights: told([[11, 21], [3, 4]])});
        await settle();
        expect([map.now().network.stage, cards(map), map.now().network.retry !== null]).toEqual(['drawn', [3, 4], true]);
    });

    it('is nothing of another map, and asks for nothing', async() => {
        const map = mount({insights: told([[11, 21]]), on: false});
        await settle();
        const {stage, drawing, pairs, graph, framed, retry, waits} = map.now().network;
        expect([stage, drawing, pairs, graph, framed, retry, waits, asked])
            .toEqual(['off', null, null, null, true, null, false, 0]);
    });
});

describe('who is on it', () => {
    it('gains whom a relation brings, with no wait over those that are there, and loses whom undoing the last leaves', async() => {
        const map = mount({insights: told([[11, 21]])});
        await settle();
        map.draw({insights: told([[11, 21], [21, 31]])});
        expect([map.now().network.stage, cards(map)]).toEqual(['drawn', [11, 21]]);
        await settle();
        expect(cards(map)).toEqual([11, 21, 31]);
        map.draw({insights: told([[21, 31]])});
        expect([cards(map), map.stages()]).toEqual([[21, 31], ['reading', 'drawn']]);
        map.draw({insights: told([])});
        expect(map.now().network.stage).toBe('none');
    });

    it('has the current one\'s as its own list says, which is the freshest, once that was read', async() => {
        const insights = told([[3, 4], [1, 2]]);
        const related = {status: 'ready', items: [{id: 4, shortname: 'C4', idnumber: '', pathids: []} as unknown as PathItem]};
        const map = mount({insights, current: 1, related: {...related, status: 'loading', items: []}});
        expect(map.now().network.drawing?.pairs.map((pair) => pair.join())).toEqual(['3,4', '1,2']);
        map.draw({insights, current: 1, related});
        expect(map.now().network.drawing?.pairs.map((pair) => pair.join()).sort()).toEqual(['1,4', '3,4']);
    });

    it('tells why one is not there: no relation, outside the branch, or too far; and nothing while it is read', async() => {
        const map = mount({insights: told([[11, 12], [21, 22]])}, {...NETWORK, only: 1});
        await settle();
        const why = [3, 21, 11].map((id) => map.now().network.missing(id));
        expect(why).toEqual(['unrelated', 'outside', null]);
        expect(mount({insights: {status: 'loading', index: null}}).now().network.missing(3)).toBeNull();
        expect([map.now().network.shows(NETWORK, 21), map.now().network.shows({...NETWORK, only: 1}, 21)]).toEqual([true, false]);
    });
});

describe('whom it is drawn round', () => {
    // 150 pairs of the first level: most have no room.
    const many = (): [number, number][] => Array.from({length: 150}, (nothing, index) => [2 * index + 1, 2 * index + 2]);
    beforeEach(() => {
        core = fakeCore(Array.from({length: 300}, (nothing, index) => ({id: index + 1})));
    });

    it('is who it was entered round, whoever is pressed since, and else the first of the structure from then on', async() => {
        const map = mount({insights: told(many())}, {...NETWORK, centre: 299});
        await settle();
        const had = cards(map);
        const {centre, total} = map.now().network;
        expect([had.length, had.includes(299), centre, total]).toEqual([NETWORK_MAX, true, 299, 300]);
        map.draw({insights: told(many()), current: 151});
        expect(cards(map)).toEqual(had);
        expect([map.now().network.missing(151), had.includes(151)]).toEqual(['far', false]);
        const first = mount({insights: told(many())});
        await settle();
        expect([first.now().view.centre, first.now().network.centre]).toEqual([1, 1]);
    });

    it('is another once it is related to nobody, out of those that are there, so that they stay', async() => {
        const map = mount({insights: told(many())}, {...NETWORK, centre: 299});
        await settle();
        const had = cards(map);
        map.draw({insights: told(many().filter(([a]) => a !== 299))});
        await settle();
        const has = cards(map);
        expect(has.filter((id) => !had.includes(id)).length).toBeLessThanOrEqual(2);
        expect(has).toHaveLength(NETWORK_MAX);
    });
});

describe('a competency that is known to be gone', () => {
    it('is off it at once with what was under it, whoever read them, and stays off where nothing can be read again', async() => {
        const map = mount({insights: told([[1, 21], [11, 21], [12, 3], [21, 31], [3, 4]])});
        await settle();
        expect(cards(map)).toEqual([1, 3, 4, 11, 12, 21, 31]);
        losing = true;
        // 11 and 12 are under it, and the tree never had them. Nobody else leaves, and nobody waits for anything.
        act(() => map.now().network.gone([1]));
        expect([cards(map), map.now().network.stage, map.now().network.waits, map.now().network.total])
            .toEqual([[3, 4, 21, 31], 'drawn', false, 4]);
        expect([map.now().network.missing(11), map.now().network.shows(NETWORK, 11)]).toEqual(['unrelated', false]);
        // The answer that was on its way as it was deleted brings nobody back.
        map.draw({insights: told([[1, 21], [21, 31], [3, 4]])});
        expect(cards(map)).toEqual([3, 4, 21, 31]);
        act(() => map.now().network.gone([3, 21]));
        expect([cards(map), map.now().network.stage]).toEqual([[], 'none']);
    });

    it('leaves the focus to one that stays, and to nobody where none does', async() => {
        const map = mount({insights: told([[1, 11], [1, 21], [3, 4]])});
        await settle();
        const {under, after} = map.now().network;
        expect([under(11, 1), under(21, 1), after(1, 1), after(11, 1)]).toEqual([true, false, 'c3', 'c3']);
        const last = mount({insights: told([[1, 11]])});
        await settle();
        expect(last.now().network.after(1, 1)).toBeNull();
    });
});

it('is drawn together as it is entered again, whoever it has to read by then', async() => {
    const map = mount({insights: told([[11, 21]])});
    await settle();
    map.draw({insights: told([[11, 21]]), on: false});
    map.draw({insights: told([[11, 21], [31, 41]])});
    expect([map.now().network.stage, cards(map)]).toEqual(['reading', []]);
    await settle();
    expect(cards(map)).toEqual([11, 21, 31, 41]);
});

it('lacks who is on it with nobody that could be read, and nobody while that is on its way', async() => {
    losing = true;
    const map = mount({insights: told([[1, 21], [3, 4]])});
    expect(map.now().network.lacks(1)).toBe(false);
    await settle();
    expect([1, 3, 2].map((id) => map.now().network.lacks(id))).toEqual([true, false, false]);
});

it('tells one network from another by whom it is round and who is on it', async() => {
    const map = mount({insights: told([[1, 2], [3, 4]])}, {...NETWORK, centre: 1});
    const {of} = map.now().network;
    map.draw({insights: told([[1, 2]])});
    expect([of, map.now().network.of]).toEqual(['null:1,2,3,4', 'null:1,2']);
    expect(mount({insights: told([[1, 2]]), on: false}).now().network.of).toBe('');
});

it('has the map framed by its own shape once it has a card, and by none until then, unless the page opened on it', () => {
    const mounted = (shape: string, framed: boolean) =>
        renderHook((now) => useFramedShape(now.shape, now.framed), {initialProps: {shape, framed}});
    const {result, rerender} = mounted('columns', true);
    rerender({shape: 'network', framed: false});
    expect(result.current).toBeNull();
    rerender({shape: 'network', framed: true});
    expect(result.current).toBe('network');
    rerender({shape: 'network', framed: false});
    expect(result.current).toBeNull();
    expect(mounted('network', false).result.current).toBe('network');
});
