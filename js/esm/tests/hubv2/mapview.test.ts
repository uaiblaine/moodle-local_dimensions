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
 * Tests for what the map shows: the same as the tree in Columns, all that was read on a board, and where somebody is taken who is
 * led to what has no card.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {FRAMEWORK_ID} from '../../src/hubv2/graph';
import {ARRANGEMENTS, hasCard, isArrangement, mapItems, viewFor} from '../../src/hubv2/mapview';
import type {MapItems, MapView} from '../../src/hubv2/mapview';
import {ROOT, failBranch, setExpanded, visibleItems} from '../../src/hubv2/tree';
import {treeOf} from './trees';
import type {Structure} from './trees';

// 1 has 11, which has 111, and 12, whose children nobody read; 2 has none.
const ALL: Structure = {'0': [1, 2], '1': [11, 12], '11': [111], '12': [121, 122]};
const READ = treeOf(ALL, [1, 11]);
const COLUMNS: MapView = {arrangement: 'columns', only: null};
const BOARD: MapView = {arrangement: 'board', only: null};
const told = ({items}: MapItems): (number | string)[] => items.map((item) => (item.kind === 'competency' ? item.id
    : `${item.failed ? 'lost' : 'more'} ${item.parent}`));

describe('what the map shows', () => {
    it('is what the tree has open in Columns, and all that was read on a board, whatever the tree has open', () => {
        expect(told(mapItems(READ, COLUMNS))).toEqual([1, 2]);
        expect(told(mapItems(READ, BOARD))).toEqual([1, 11, 111, 12, 2]);
        const open = setExpanded(READ, 1, true);
        expect(told(mapItems(open, COLUMNS))).toEqual([1, 11, 12, 2]);
        expect(mapItems(open, COLUMNS).items).toEqual(visibleItems(open));
        expect(told(mapItems(open, BOARD))).toEqual([1, 11, 111, 12, 2]);
        // The board opens nothing.
        expect(READ.expanded).toEqual([]);
    });

    it('has what the board lost in its place, which Columns say nothing of, and what the tree lost on both', () => {
        const lost = new Set([12]);
        expect(told(mapItems(READ, BOARD, lost))).toEqual([1, 11, 111, 12, 'lost 12', 2]);
        expect(told(mapItems(setExpanded(setExpanded(READ, 1, true), 12, true), COLUMNS, lost))).toEqual([1, 11, 12, 2]);
        const failed = failBranch(READ, 12);
        expect(told(mapItems(failed, BOARD))).toEqual([1, 11, 111, 12, 'lost 12', 2]);
    });

    it('is one branch from its own card down, at its real depth, open whatever the tree has', () => {
        const only = mapItems(READ, {arrangement: 'columns', only: 1});
        expect([only.root, told(only), only.items.map(({depth}) => depth)]).toEqual(['c1', [11, 12], [2, 2]]);
        const board = mapItems(READ, {arrangement: 'board', only: 11});
        expect([board.root, told(board), board.items[0].depth]).toEqual(['c11', [111], 3]);
        expect(mapItems(READ, BOARD).root).toBe(FRAMEWORK_ID);
    });

    it('knows its arrangements from any other word', () => {
        expect(ARRANGEMENTS.map(isArrangement)).toEqual([true, true]);
        expect(['Board', 'network', '', null, undefined, 0].map(isArrangement)).toEqual(Array(6).fill(false));
    });
});

describe('who is led to a competency', () => {
    // The structure, one that is drawn in each view, one in another branch, one nobody read.
    const TARGETS = [ROOT, 1, 11, 111, 12, 2, 121, 999];
    const views: MapView[] = ARRANGEMENTS.flatMap((arrangement) => [null, 1, 11, 2].map((only) => ({arrangement, only})));

    it('is given a view that has it, or none, in as many steps as there are things to give way', () => {
        const tree = setExpanded(READ, 1, true);
        views.forEach((view) => TARGETS.forEach((id) => {
            const asked = jest.fn((one: MapView) => hasCard(mapItems(tree, one), id));
            const got = viewFor(view, asked);
            const whole = {...view, only: null};
            const here = hasCard(mapItems(tree, view), id);
            expect(asked.mock.calls.length).toBeLessThanOrEqual(2);
            // The invariant: never a view in which it has no card, and null only where the whole has none either.
            expect(got === null ? hasCard(mapItems(tree, whole), id) : !hasCard(mapItems(tree, got), id)).toBe(false);
            // What has it is left as it is, the arrangement always.
            expect(got === null || got.arrangement === view.arrangement).toBe(true);
            expect(here ? got === view : got === null || got.only === null).toBe(true);
        }));
        // The controls: one that stays, one that gives way, one nobody can show.
        expect(viewFor(BOARD, (one) => hasCard(mapItems(tree, one), 111))).toBe(BOARD);
        expect(viewFor({arrangement: 'board', only: 11}, (one) => hasCard(mapItems(tree, one), 2))).toEqual(BOARD);
        expect(viewFor(COLUMNS, (one) => hasCard(mapItems(tree, one), 111))).toBeNull();
    });
});
