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
 * Tests for picking by area: which press draws, how far it goes first, and which cards a rectangle touches at any zoom.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {caught, heldTo, rectOf, startsArea} from '../../src/hubv2/areapick';
import type {AreaPress} from '../../src/hubv2/areapick';
import {boxesAt} from './boxes';

const PRESS: AreaPress = {pointer: 'mouse', button: 0, shift: false, other: false, tool: true, may: true, onmap: true};

describe('a press on the map', () => {
    it.each([
        ['the tool on', {}, true],
        ['Shift held, the tool off', {tool: false, shift: true}, true],
        ['a pen', {pointer: 'pen'}, true],
        ['neither tool nor Shift', {tool: false}, false],
        ['a finger, on a machine with a mouse', {pointer: 'touch'}, false],
        ['a finger with Shift', {pointer: 'touch', shift: true}, false],
        ['another button', {button: 1}, false],
        ['Ctrl or Cmd held, which pick one', {other: true}, false],
        ['who may not pick', {may: false}, false],
        ['who may not pick, with Shift', {may: false, tool: false, shift: true}, false],
        ['a control of a card', {onmap: false}, false],
    ])('%s', (_, press, draws) => {
        expect(startsArea({...PRESS, ...press})).toBe(draws);
    });
});

describe('the rectangle', () => {
    it('is the same whichever corner it was drawn from', () => {
        const rect = {x: 10, y: 20, width: 30, height: 40};
        expect(rectOf({x: 10, y: 20}, {x: 40, y: 60})).toEqual(rect);
        expect(rectOf({x: 40, y: 60}, {x: 10, y: 20})).toEqual(rect);
    });

    it('ends where the map is no longer seen', () => {
        expect(heldTo({x: -5, y: 900}, {left: 0, top: 10, right: 100, bottom: 600})).toEqual({x: 0, y: 600});
    });

    // Cards of 232 by 72: 1 at the origin, 2 a row lower; the framework and a "load more" card among them.
    const cards = boxesAt({f: {x: -300, y: 0}, c1: {x: 0, y: 0}, c2: {x: 0, y: 100}, m1: {x: 0, y: 200}});

    it('catches the competencies it touches, not only those it holds, and no other card', () => {
        const view = {x: 0, y: 0, zoom: 1};
        expect(caught({x: 200, y: 60, width: 10, height: 50}, cards, view)).toEqual([1, 2]);
        expect(caught({x: 200, y: 75, width: 10, height: 20}, cards, view)).toEqual([]);
        expect(caught({x: -400, y: -10, width: 900, height: 400}, cards, view)).toEqual([1, 2]);
    });

    it('catches them where the view has them', () => {
        // At half the size, moved: the first card is from (100, 50) to (216, 86).
        const view = {x: 100, y: 50, zoom: 0.5};
        expect(caught({x: 210, y: 40, width: 5, height: 20}, cards, view)).toEqual([1]);
        expect(caught({x: 218, y: 40, width: 5, height: 20}, cards, view)).toEqual([]);
    });

    it('catches a card as far as it goes, and not as far as another would', () => {
        const view = {x: 0, y: 0, zoom: 1};
        const small = boxesAt({c1: {x: 0, y: 0}, c2: {x: 36, y: 100, width: 100, height: 48}});
        expect(caught({x: 134, y: 90, width: 5, height: 80}, small, view)).toEqual([2]);
        expect(caught({x: 138, y: 90, width: 5, height: 80}, small, view)).toEqual([]);
        expect(caught({x: 60, y: 150, width: 5, height: 20}, small, view)).toEqual([]);
    });
});
