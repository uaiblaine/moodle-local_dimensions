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
 * Tests for what is another in the workspace while a press links two: where what says so stands, what of the page it takes there,
 * and the one thing to know of the lines.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {standsAt, liesOn, meansIn, linkNote, linkView, placesIn, withOver} from '../../src/hubv2/linkview';
import {ROOT, createTree, insertChildren} from '../../src/hubv2/tree';
import type {StructureNode} from '../../src/hubv2/types';

const [TREE, MAP, BOTH] = [{outline: true, map: false}, {outline: false, map: true}, {outline: true, map: true}];

describe('its place', () => {
    it.each([
        ['over the map alone, whose head it covers', false, MAP, {place: 'map', head: 50, lower: undefined, stays: false}],
        ['over both panes, which are lower for it, and stays', false, BOTH, {place: 'strip', head: 0, lower: '50px', stays: true}],
        ['at the foot of the tree alone', false, TREE, {place: 'foot', head: 0, lower: undefined, stays: false}],
        ['at the foot of a narrow page, with its map', true, MAP, {place: 'foot', head: 0, lower: undefined, stays: true}],
        ['and with its tree', true, TREE, {place: 'foot', head: 0, lower: undefined, stays: true}],
    ] as const)('is %s', (name, stacked, panes, view) => {
        expect(linkView(true, stacked, panes, 50)).toEqual({...view, pressed: panes});
        // And nowhere while no press links, when no press is taken either.
        expect(linkView(false, stacked, panes, 50)).toEqual({place: null, head: 0, lower: undefined, stays: stacked,
            pressed: {outline: false, map: false}});
    });
});

it('stands over the map once it is measured, under its headings or at a narrow page\'s foot, and beside it anywhere else', () => {
    const at = (stacked: boolean, panes: typeof MAP, room: number, foot: number) =>
        standsAt(linkView(true, stacked, panes, room), room, foot);
    expect([at(false, MAP, 50, 0), at(false, MAP, 0, 99)]).toEqual(['map', null]);
    expect([at(true, MAP, 0, 130), at(true, MAP, 50, 0)]).toEqual(['map', null]);
    expect([at(true, TREE, 0, 130), at(false, TREE, 0, 130), at(false, BOTH, 50, 60)]).toEqual(['beside', 'beside', 'beside']);
    expect([at(false, BOTH, 0, 60), standsAt(linkView(false, false, MAP, 50), 50, 50)]).toEqual([null, null]);
});

it('is of one thing at a time, and of nothing while a press selects', () => {
    expect([meansIn(true, false), meansIn(false, true), meansIn(false, false)]).toEqual(['pairs', 'marks', null]);
});

it('tells what lies on a card: what shares a part of it, and not what only touches it or is not drawn', () => {
    const box = (top: number, left: number) => ({top, bottom: top + 10, left, right: left + 10});
    expect([[5, 5], [10, 0], [0, 10], [-9, 9]].map(([top, left]) => liesOn(box(0, 0), box(top, left)))).toEqual(
        [true, false, false, true]);
    expect([liesOn(undefined, box(0, 0)), liesOn(box(0, 0), undefined)]).toEqual([false, false]);
});

it('gives what stands over a card its room', () => {
    const card = {x: 1, y: 20, width: 5, height: 7};
    expect([withOver(card, 9), withOver(card, 0)]).toEqual([{x: 1, y: 11, width: 5, height: 16}, card]);
});

it('tells whose child each is, null for one nobody read, and who is in whose branch, itself among them', () => {
    const node = (id: number, parentid: number): StructureNode => ({id, parentid, haschildren: id === 1} as StructureNode);
    const tree = insertChildren(createTree({items: [node(1, ROOT), node(2, ROOT)], total: 2}), 1, {items: [node(11, 1)], total: 1});
    const {parentOf, inside} = placesIn(tree);
    expect([11, 1, 99].map(parentOf)).toEqual([1, ROOT, null]);
    expect([inside(11, 1), inside(1, 1), inside(1, 11), inside(2, 1)]).toEqual([true, true, false, false]);
});

describe('what there is to know', () => {
    it.each([
        ['nothing', {status: 'ready', known: true, waits: false, many: false}, null],
        ['that the relations are being read', {status: 'loading', known: false, waits: false, many: false}, 'reading'],
        ['nothing while they are read again', {status: 'loading', known: true, waits: false, many: false}, null],
        ['that they could not be, before all else', {status: 'failed', known: true, waits: true, many: true}, 'unread'],
        ['that the page waits', {status: 'ready', known: true, waits: true, many: true}, 'waits'],
        ['that not all are drawn', {status: 'ready', known: true, waits: false, many: true}, 'many'],
    ] as const)('is %s', (name, facts, note) => {
        expect(linkNote({relates: true, ...facts})).toBe(note);
        // Of the relations there is nothing to know for who gives others their parent.
        expect(linkNote({relates: false, ...facts})).toBe(facts.waits ? 'waits' : null);
    });
});

it('says on a board which lines are drawn, in place of how many there are', () => {
    const facts = {relates: true, status: 'ready', known: true, waits: false, many: true} as const;
    expect([linkNote(facts), linkNote({...facts, board: true}), linkNote({...facts, relates: false, board: true})])
        .toEqual(['many', 'board', null]);
});
