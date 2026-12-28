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

import {isPressTaken, linkNote, linkView} from '../../src/hubv2/linkview';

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

it('a press means something else while a parent is picked or two are linked', () => {
    expect([isPressTaken(null, false), isPressTaken(5, false), isPressTaken(null, true)]).toEqual([false, true, true]);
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
        expect(linkNote(facts)).toBe(note);
    });
});
