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
import {insertChildren, setExpanded} from '../../src/hubv2/tree';
import type {Tree} from '../../src/hubv2/tree';
import {useMapView} from '../../src/hubv2/usemapview';
import {pageOf, treeOf} from './trees';
import type {Structure} from './trees';

const ALL: Structure = {'0': [1, 2], '1': [11, 12], '11': [111]};
const COLUMNS: MapView = {arrangement: 'columns', only: null};
const BOARD: MapView = {arrangement: 'board', only: null};
const show = jest.fn();
const mount = (tree: Tree, view: MapView, treeRef: {current: Tree} = {current: tree}) =>
    renderHook((now: {tree: Tree}) => useMapView({tree: now.tree, treeRef, view, show, adrift: new Set(), rtl: false}),
        {initialProps: {tree}});

beforeEach(() => show.mockClear());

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
    expect([mount(treeOf(ALL), {arrangement: 'board', only: 11}).result.current.lead(2), show.mock.calls]).toEqual([true,
        [[BOARD]]]);
    show.mockClear();
    expect([mount(treeOf(ALL), COLUMNS).result.current.lead(111), show.mock.calls]).toEqual([false, []]);
});
