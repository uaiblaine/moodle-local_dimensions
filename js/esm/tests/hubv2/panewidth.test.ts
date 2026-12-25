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
 * Tests for how a divider changes the width of its pane: the keys and a drag on both sides and in both directions, the
 * bounds, and the softer one.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {clampWidth, dragWidth, firstWidth, keyWidth, upperBound} from '../../src/hubv2/panewidth';
import type {PaneBounds, PaneWay} from '../../src/hubv2/panewidth';

const SIZE = {initial: 300, minimum: 200, maximum: 600, step: 24};
const START: PaneWay = {side: 'start', rtl: false};
const END: PaneWay = {side: 'end', rtl: false};

/**
 * The bounds of a pane with some room.
 *
 * @param {number} room The room.
 * @param {number} soft The softer bound, if any.
 * @returns {object} The bounds.
 */
const bounds = (room: number, soft?: number): PaneBounds => ({...SIZE, room, soft});

describe('the bounds', () => {
    it('are the pane\'s own, and the room its neighbours leave it, never under its minimum', () => {
        expect(upperBound(bounds(0))).toBe(600);
        expect(upperBound(bounds(450.7))).toBe(450);
        expect(upperBound(bounds(100))).toBe(200);
        expect(clampWidth(bounds(0), 100)).toBe(200);
        expect(clampWidth(bounds(0), 900)).toBe(600);
        expect(clampWidth(bounds(450), 900)).toBe(450);
        expect(clampWidth(bounds(0), 300.4)).toBe(300);
        expect(clampWidth(bounds(0), Number.NaN)).toBe(300);
    });

    it('hold the first width to the softer one, and a chosen width not', () => {
        expect(firstWidth(bounds(500, 280))).toBe(280);
        expect(firstWidth(bounds(500, 100))).toBe(200);
        expect(firstWidth(bounds(500))).toBe(300);
        expect(clampWidth(bounds(500, 280), 400)).toBe(400);
    });
});

describe('the keys', () => {
    it.each([
        ['at the start', START, 'ArrowRight', 'ArrowLeft'],
        ['at the start, right to left', {side: 'start', rtl: true} as PaneWay, 'ArrowLeft', 'ArrowRight'],
        ['at the end', END, 'ArrowLeft', 'ArrowRight'],
        ['at the end, right to left', {side: 'end', rtl: true} as PaneWay, 'ArrowRight', 'ArrowLeft'],
    ])('widen a pane %s with the arrow that points away from it', (name, way, wider, narrower) => {
        expect(keyWidth(bounds(0), way, wider, 300)).toBe(324);
        expect(keyWidth(bounds(0), way, narrower, 300)).toBe(276);
        expect(keyWidth(bounds(0), way, narrower, 210)).toBe(200);
        expect(keyWidth(bounds(0), way, wider, 590)).toBe(600);
    });

    it('go to the limits with Home and End, and leave the others alone', () => {
        expect(keyWidth(bounds(450), END, 'Home', 300)).toBe(200);
        expect(keyWidth(bounds(450), END, 'End', 300)).toBe(450);
        ['ArrowUp', 'ArrowDown', 'Enter', ' ', 'Escape', 'a'].forEach((key) =>
            expect(keyWidth(bounds(450), END, key, 300)).toBeNull());
    });

    it('stop at the softer bound with the arrow, and pass it with End', () => {
        expect(keyWidth(bounds(500, 350), END, 'ArrowLeft', 340)).toBe(350);
        expect(keyWidth(bounds(500, 350), END, 'End', 340)).toBe(500);
        // Past it, the arrow that widens moves nothing, and never back; the other narrows as ever.
        expect(keyWidth(bounds(500, 350), END, 'ArrowLeft', 420)).toBe(420);
        expect(keyWidth(bounds(500, 350), END, 'ArrowRight', 420)).toBe(396);
    });
});

describe('a drag', () => {
    it('follows the pointer from the grab, on both sides and in both directions', () => {
        const grab = {width: 300, x: 500};
        expect(dragWidth(bounds(0), START, grab, 540)).toBe(340);
        expect(dragWidth(bounds(0), END, grab, 540)).toBe(260);
        expect(dragWidth(bounds(0), {side: 'start', rtl: true}, grab, 540)).toBe(260);
        expect(dragWidth(bounds(0), {side: 'end', rtl: true}, grab, 540)).toBe(340);
        expect(dragWidth(bounds(0), START, grab, 0)).toBe(200);
    });

    it('stops at the softer bound, or where it was grabbed when that is past it', () => {
        expect(dragWidth(bounds(500, 350), END, {width: 300, x: 500}, 300)).toBe(350);
        expect(dragWidth(bounds(500, 350), END, {width: 420, x: 500}, 300)).toBe(420);
        expect(dragWidth(bounds(500, 350), END, {width: 420, x: 500}, 530)).toBe(390);
    });
});
