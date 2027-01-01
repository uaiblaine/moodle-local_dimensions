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
import {ARRANGEMENTS, hasCard, isArrangement, mapItems, shapeOf, topLevel, viewFor} from '../../src/hubv2/mapview';
import type {Drawn, Led, MapItems, MapView, ViewOf} from '../../src/hubv2/mapview';
import {networkItems} from '../../src/hubv2/network';
import type {Pair} from '../../src/hubv2/relationlines';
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
        // What was lost of it has its place there, though the tree has it closed; what was lost deeper is the tree's to say.
        const lost = new Set([12, 11]);
        expect(told(mapItems(READ, {arrangement: 'columns', only: 12}, lost))).toEqual(['lost 12']);
        expect(told(mapItems(READ, {arrangement: 'columns', only: 1}, lost))).toEqual([11, 12]);
    });

    it('knows its arrangements from any other word', () => {
        expect(ARRANGEMENTS.map(isArrangement)).toEqual([true, true]);
        expect(['Board', 'network', '', null, undefined, 0].map(isArrangement)).toEqual(Array(6).fill(false));
    });
});

describe('who is led to a competency', () => {
    // The structure, one that is drawn in each view, one in another branch, one nobody read.
    const TARGETS = [ROOT, 1, 11, 111, 12, 2, 121, 999];
    const TREE = setExpanded(READ, 1, true);
    const BRANCHES = [null, 1, 11, 2];
    // 11 and 12 are related, and so are 111 and 2: 1 is not. Of them a network has room for the nearest pair alone.
    const PAIRS: Pair[] = [[11, 12], [2, 111]];
    const ABOVE = new Map([[1, []], [2, []], [11, [1]], [12, [1]], [111, [1, 11]]]);

    /**
     * Whether one has a card under a view, the network's among them: with room for all, or for one group round its centre.
     *
     * @param {object} view The view.
     * @param {number} id The competency.
     * @returns {boolean} Whether it has.
     */
    const shows = ({arrangement, only, centre = null}: ViewOf<Drawn>, id: number): boolean => {
        if (arrangement !== 'network') {
            return hasCard(mapItems(TREE, {arrangement, only}), id);
        }
        const {ids} = networkItems(PAIRS, ABOVE, {only, centre});
        return ids.includes(id)
            && (centre === null || centre === id || PAIRS.some((pair) => pair.includes(centre) && pair.includes(id)));
    };
    const led = (view: ViewOf<Drawn>, id: number, kept: Drawn = 'board'): Led<Drawn> | null =>
        viewFor(view, id, {kept, shows: (one) => shows(one, id)});

    it('is given a view that has it, or none, in as many steps as there are things to give way', () => {
        const views: ViewOf<Drawn>[] = [...ARRANGEMENTS, 'network' as const].flatMap((arrangement) => BRANCHES.flatMap((only) =>
            (arrangement === 'network' ? [undefined, 1, 11, 2] : [undefined])
                .map((centre) => ({arrangement, only, ...centre === undefined ? {} : {centre}}))));
        expect(views).toHaveLength(24);
        views.forEach((view) => ARRANGEMENTS.forEach((kept) => TARGETS.forEach((id) => {
            const asked = jest.fn((one: ViewOf<Drawn>) => shows(one, id));
            const got = viewFor<Drawn>(view, id, {kept, shows: asked});
            expect(asked.mock.calls.length).toBeLessThanOrEqual(5);
            // The invariant: never a view in which it has no card, and null only where the whole structure has none either.
            const arrangement = view.arrangement === 'network' ? kept : view.arrangement;
            expect(got === null ? shows({arrangement, only: null}, id) : !shows(got.view, id)).toBe(false);
            // What has it is left as it is, with nothing to tell.
            expect(shows(view, id) ? got?.view === view && got.why.length === 0 : got?.view !== view).toBe(true);
            // What gave way is told, and nothing else is.
            expect(got?.why ?? []).toEqual([
                ...got && view.only !== null && got.view.only === null ? ['branch'] : [],
                ...got && view.arrangement === 'network' && got.view.arrangement !== 'network' ? ['network'] : [],
            ]);
        })));
    });

    it('loses no more than it takes', () => {
        // Nothing for one that is there; the branch for one outside it, or for the structure; and nobody waits for who is nowhere.
        expect(led({arrangement: 'columns', only: 1}, 11)).toEqual({view: {arrangement: 'columns', only: 1}, why: []});
        expect(led({arrangement: 'columns', only: 11}, 2)).toEqual({view: {arrangement: 'columns', only: null}, why: ['branch']});
        expect(led({arrangement: 'board', only: 11}, ROOT)).toEqual({view: {arrangement: 'board', only: null}, why: ['branch']});
        expect(led({arrangement: 'board', only: 11}, 999)).toBeNull();
        // On the network the centre goes first, which is nothing to tell: 2 is related, and has no room beside 11.
        expect(led({arrangement: 'network', only: null, centre: 11}, 2))
            .toEqual({view: {arrangement: 'network', only: null, centre: 2}, why: []});
        // One with no relation inside the branch keeps the branch.
        expect(led({arrangement: 'network', only: 1}, 1)).toEqual({view: {arrangement: 'board', only: 1}, why: ['network']});
        // And the structure is on no network, and in no branch: both, in one sentence.
        expect(led({arrangement: 'network', only: 1, centre: 11}, ROOT, 'columns'))
            .toEqual({view: {arrangement: 'columns', only: null}, why: ['branch', 'network']});
    });
});

describe('what keeps one view of the map from another', () => {
    it('is how it is arranged and the branch that stands alone', () => {
        const views: MapView[] = [COLUMNS, BOARD, {arrangement: 'columns', only: 1}, {arrangement: 'columns', only: 11},
            {arrangement: 'board', only: 1}];
        expect(new Set(views.map(shapeOf)).size).toBe(5);
        // The whole structure has the name it had, which a page that is open goes by.
        expect([shapeOf(COLUMNS), shapeOf(BOARD)]).toEqual(['columns', 'board']);
    });

    it('hangs from a card of a level: none for the structure, its own for a competency', () => {
        expect([null, 1, 11, 111].map((only) => topLevel(READ, only))).toEqual([0, 1, 2, 3]);
    });
});
