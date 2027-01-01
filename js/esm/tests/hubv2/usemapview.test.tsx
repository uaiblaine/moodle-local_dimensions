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
 * Tests for what the map shows as the workspace takes it: who is drawn in each pane, the walk of each as of now, and what gives way
 * for whoever has no card.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {renderHook} from '@testing-library/react';
import type {MapView} from '../../src/hubv2/mapview';
import {failBranch, forgetBranch, insertChildren, removeNode, setExpanded} from '../../src/hubv2/tree';
import type {Tree} from '../../src/hubv2/tree';
import {useMapView} from '../../src/hubv2/usemapview';
import type {NetworkMap} from '../../src/hubv2/usenetworkmap';
import {pageOf, treeOf} from './trees';
import type {Structure} from './trees';

const ALL: Structure = {'0': [1, 2], '1': [11, 12], '11': [111]};
const COLUMNS: MapView = {arrangement: 'columns', only: null};
const BOARD: MapView = {arrangement: 'board', only: null};
const show = jest.fn();
const untold = jest.fn();
const mount = (tree: Tree, view: MapView, treeRef: {current: Tree} = {current: tree}) =>
    renderHook((now: {tree: Tree}) => useMapView({tree: now.tree, treeRef, view, show, adrift: new Set(), rtl: false}),
        {initialProps: {tree}});

beforeEach(() => [show, untold].forEach((mock) => mock.mockClear()));

it('is in Columns what the tree beside has open, to the very set, and no board', () => {
    const {result: {current}} = mount(setExpanded(treeOf(ALL), 1, true), COLUMNS);
    expect([[...current.drawn], current.plan]).toEqual([[1, 11, 12, 2], null]);
    expect(current.drawn).toBe(current.intree);
    expect(current.stops('map').map(({key}) => key)).toEqual(current.stops('outline').map(({key}) => key));
});

it('has on a board more than the tree beside it, each pane with its own walk', () => {
    const {result: {current}} = mount(treeOf(ALL), BOARD);
    expect([[...current.drawn], [...current.intree]]).toEqual([[1, 11, 111, 12, 2], [1, 2]]);
    expect(current.order.map(({key}) => key)).toEqual(['f', 'c1', 'c11', 'c111', 'c12', 'c2']);
    expect(current.stops('outline').map(({key}) => key)).toEqual(['f', 'c1', 'c2']);
    expect(Object.keys(current.plan?.boxes ?? {})).toHaveLength(6);
});

it('answers a key that comes before what was read is drawn by the tree as it is now', () => {
    const before = treeOf(ALL, [1]);
    const ref = {current: before};
    const {result} = mount(before, BOARD, ref);
    expect(result.current.stops('map')).toBe(result.current.order);
    ref.current = insertChildren(before, 11, pageOf(ALL, 11));
    expect(result.current.stops('map').map(({key}) => key)).toEqual(['f', 'c1', 'c11', 'c111', 'c12', 'c2']);
    expect(result.current.order).toHaveLength(5);
});

it('leads to whoever has a card with nothing changed, to another by what gives way, and to nobody else', () => {
    expect([mount(treeOf(ALL), BOARD).result.current.lead(111), show.mock.calls]).toEqual([true, []]);
    // With whom it was for, and what gave way, for who tells of it.
    expect([mount(treeOf(ALL), {arrangement: 'board', only: 11}).result.current.lead(2), show.mock.calls]).toEqual([true,
        [[BOARD, 2, ['branch']]]]);
    show.mockClear();
    expect([mount(treeOf(ALL), COLUMNS).result.current.lead(111), show.mock.calls]).toEqual([false, []]);
});

describe('one branch alone', () => {
    const ALONE: MapView = {arrangement: 'columns', only: 1};

    it('is what has a card, its own among them, whatever the tree beside it has open', () => {
        const {result: {current}} = mount(treeOf(ALL), ALONE);
        expect([current.only, [...current.drawn].sort(), [...current.intree]]).toEqual([1, [1, 11, 12], [1, 2]]);
        expect(current.order.map(({key}) => key)).toEqual(['c1', 'c11', 'c12']);
        expect([1, 12, 2, 0].map(current.has)).toEqual([true, true, false, false]);
    });

    it('is one frame on a board where its children have none of their own, and else a column for each', () => {
        const flat = mount(treeOf(ALL), {arrangement: 'board', only: 11}).result.current.plan;
        expect([flat?.frames.map(({key}) => key), [...flat?.rows ?? []]]).toEqual([['c11'], ['c111']]);
        const parted = mount(treeOf(ALL), {arrangement: 'board', only: 1}).result.current.plan;
        expect([parted?.frames.map(({key}) => key), parted?.onedomain]).toEqual([['c11', 'c12'], null]);
    });

    it('goes on showing what it did while its competency, or what is under it, is read again', () => {
        const before = setExpanded(treeOf(ALL), 11, true);
        const {result, rerender} = mount(before, ALONE);
        const keys = (): string[] => result.current.order.map(({key}) => key);
        const had = keys();
        expect(had).toEqual(['c1', 'c11', 'c111', 'c12']);
        // Moved: first nothing is known below it, then the branch it was in is read without it.
        const forgotten = forgetBranch(before, 1);
        rerender({tree: forgotten});
        expect([keys(), result.current.tree]).toEqual([had, before]);
        rerender({tree: removeNode(forgotten, 1)});
        expect([keys(), result.current.only, result.current.tree]).toEqual([had, 1, before]);
        // It is there again, with what is under it: that is what is shown.
        rerender({tree: treeOf(ALL)});
        expect([keys(), result.current.tree === before]).toEqual([['c1', 'c11', 'c12'], false]);
    });

    it('shows its own card, and the word that its children were lost, where they never came', () => {
        const {result, rerender} = mount(treeOf(ALL), ALONE);
        rerender({tree: failBranch(forgetBranch(treeOf(ALL), 1), 1)});
        expect(result.current.order.map(({key}) => key)).toEqual(['c1', 'm1']);
    });

    it('is the whole structure meanwhile where nothing was shown yet, as while the tab is drawn again', () => {
        const {result: {current}} = mount(treeOf({'0': [2]}), ALONE);
        expect([current.only, current.order.map(({key}) => key)]).toEqual([null, ['f', 'c2']]);
    });
});

describe('the network', () => {
    const NETWORK: MapView = {arrangement: 'network', only: null, centre: 12};
    const order = [{key: 'c12', parent: null, kind: 'competency' as const, id: 12, expandable: false, expanded: false}];
    // 12 and 2 are related, and the network has no room for 11, who is as well.
    const shows = (view: MapView, id: number): boolean => (view.centre === 11 ? [11, 12] : [12, 2]).includes(id);
    const over = (extra: Partial<NetworkMap> = {}, view: MapView = NETWORK) => {
        const tree = treeOf(ALL);
        const network = {on: true, drawing: {tree, order, items: [{kind: 'competency', id: 12, parent: 1, depth: 2}]}, shows,
            ...extra} as unknown as NetworkMap;
        return renderHook(() => useMapView({tree, treeRef: {current: tree}, view, show, adrift: new Set(), rtl: false, network,
            kept: 'board', untold})).result.current;
    };

    it('is what has a card, with its own walk, whatever the tree has', () => {
        const map = over();
        expect([[...map.drawn], map.stops('map'), map.order, map.plan, [...map.intree]])
            .toEqual([[12], order, order, null, [1, 2]]);
        expect([map.has(12), map.has(1), map.has(0)]).toEqual([true, false, false]);
        // While it has nothing to draw no card of another map is there.
        expect([...over({drawing: null}).drawn]).toEqual([]);
    });

    it('leads to another related one by drawing it round that one, and to whoever is not by the arrangement before it', () => {
        expect([over().lead(2), show.mock.calls]).toEqual([true, []]);
        expect([over().lead(11), show.mock.calls]).toEqual([true, [[{...NETWORK, centre: 11}, 11, []]]]);
        show.mockClear();
        expect([over().lead(1), show.mock.calls]).toEqual([true, [[{arrangement: 'board', only: null}, 1, ['network']]]]);
        show.mockClear();
        // The structure has no card on it.
        expect([over().lead(0), show.mock.calls[0]?.[2]]).toEqual([true, ['network']]);
        show.mockClear();
        expect([over({}, {...NETWORK, only: 2}).lead(111), show.mock.calls]).toEqual([true,
            [[{arrangement: 'board', only: null}, 111, ['branch', 'network']]]]);
    });

    it('takes nobody away while it is not known who is related', () => {
        expect([over({shows: () => null}).lead(1), show.mock.calls]).toEqual([true, []]);
    });

    it('has nobody wait where that could not be read, and tells it; the structure has its card all the same', () => {
        const lost = {shows: () => null, stage: 'lost' as const};
        expect([over(lost).lead(1), show.mock.calls, untold.mock.calls.length]).toEqual([false, [], 1]);
        expect([over(lost).lead(0), show.mock.calls[0]?.[0], untold.mock.calls.length])
            .toEqual([true, {arrangement: 'board', only: null}, 1]);
        expect([over({shows: () => null, stage: 'reading'}).lead(0), untold.mock.calls.length]).toEqual([true, 1]);
    });
});
