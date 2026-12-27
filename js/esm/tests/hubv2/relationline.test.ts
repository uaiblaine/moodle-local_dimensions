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
 * The shape of a relation's line (relationline.ts): that no arc reaches the tree's own lines, that the ends lie on neither the
 * tree's line nor the other kind's, that a tree from right to left has it mirrored, and which of three places an arc takes.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {CARD} from '../../src/hubv2/graph';
import {GRID} from '../../src/hubv2/layout';
import {curveOf, distanceTo, lanesOf, pointsOf} from '../../src/hubv2/relationline';
import type {CurveFacts, Lane} from '../../src/hubv2/relationline';

/** Where the tree's own lines run down, from a card's side, in the gap between two columns. */
const TRUNK = (GRID.columnWidth - CARD.width) / 2;

/**
 * A card's box.
 *
 * @param {number} column Its column.
 * @param {number} row Its row.
 * @returns {object} The box.
 */
const card = (column: number, row: number) => ({x: column * GRID.columnWidth, y: row * GRID.rowHeight, ...CARD});

const PLAIN: CurveFacts = {rtl: false, followed: false, lane: 0, away: false};

describe('a relation\'s line', () => {
    it.each([0, 1, 2] as Lane[])('stays short of the tree\'s own line in lane %i, with a column after it', (lane) => {
        const curve = curveOf(card(1, 0), card(1, 30), {...PLAIN, followed: true, lane});
        const side = GRID.columnWidth + CARD.width;
        const furthest = Math.max(...pointsOf(curve).map(({x}) => x)) - side;
        expect(furthest).toBeGreaterThan(0);
        // With the width of both lines between them.
        expect(furthest).toBeLessThan(TRUNK - 4);
        expect(furthest).toBeCloseTo([12, 18, 24][lane], 0);
    });

    it('goes out wider with nothing beside it, the more the further apart, up to a bound', () => {
        const reach = [1, 3, 5, 60].map((row) => curveOf(card(0, 0), card(0, row), PLAIN).middle.x - CARD.width);
        expect(reach[1]).toBeGreaterThan(reach[0]);
        expect(reach[2]).toBeGreaterThan(reach[1]);
        expect(reach[3]).toBe(0.75 * (34 + 150));
        expect(curveOf(card(0, 0), card(0, 3), {...PLAIN, lane: 2}).middle.x - CARD.width).toBeGreaterThan(reach[1]);
    });

    it('leaves each card by the side that faces the other, whichever is asked for first', () => {
        const there = curveOf(card(0, 0), card(2, 4), PLAIN);
        const back = curveOf(card(2, 4), card(0, 0), PLAIN);
        expect(back.path).toBe(there.path);
        expect(there.bends[0].x).toBe(CARD.width);
        expect(there.bends[3].x).toBe(2 * GRID.columnWidth);
        // Level as it leaves and as it comes.
        expect([there.bends[1].y, there.bends[2].y]).toEqual([there.bends[0].y, there.bends[3].y]);
    });

    it('ends under the middle of a side, and over it where it leads to what is not drawn', () => {
        const [near, away] = [false, true].map((on) => curveOf(card(0, 0), card(1, 0), {...PLAIN, away: on}).bends[0].y);
        expect([near, away]).toEqual([CARD.height / 2 + 12, CARD.height / 2 - 12]);
        // In a card too low for that it stays off the corners.
        const low = {...card(0, 0), height: 24};
        expect(curveOf(low, card(1, 0), PLAIN).bends[0].y).toBe(16);
    });

    it('is mirrored in a tree that grows from right to left', () => {
        const mirror = (box: {x: number, y: number, width: number, height: number}) => ({...box, x: -box.x});
        const shape = {...PLAIN, followed: true};
        const [ltr, rtl] = [curveOf(card(1, 0), card(1, 2), shape),
            curveOf(mirror(card(1, 0)), mirror(card(1, 2)), {...shape, rtl: true})];
        // The place is a card's left corner in both, so what mirrors is what is off its side.
        expect(rtl.middle.x - -GRID.columnWidth).toBe(-(ltr.middle.x - GRID.columnWidth - CARD.width));
        expect(rtl.middle.y).toBe(ltr.middle.y);
    });

    it('is a loop at one card\'s end side when both its ends are in there', () => {
        const curve = curveOf(card(0, 1), card(0, 1), {...PLAIN, away: true});
        expect(curve.bends.map(({x}) => x)).toEqual([232, 256, 256, 232]);
        expect(curve.bends[0].y).toBeCloseTo(100 + 0.3 * CARD.height);
        expect(curve.bends[3].y).toBeCloseTo(100 + 0.7 * CARD.height);
    });

    it('is held whole by its box', () => {
        const curve = curveOf(card(0, 0), card(0, 9), PLAIN);
        const {x, y, width, height} = curve.box;
        pointsOf(curve).forEach((point) => {
            expect(point.x >= x && point.x <= x + width && point.y >= y && point.y <= y + height).toBe(true);
        });
    });

    it('is as far from a point as its nearest stretch, not its nearest sample', () => {
        // A level line of 1,000 px has a sample every so many: halfway between two of them it is still 5 px off.
        const level = {bends: [{x: 0, y: 0}, {x: 333, y: 0}, {x: 667, y: 0}, {x: 1000, y: 0}]} as Parameters<typeof distanceTo>[1];
        for (let x = 0; x <= 1000; x += 13) {
            expect(distanceTo({x, y: 5}, level)).toBeCloseTo(5);
        }
        expect(distanceTo({x: -3, y: 4}, level)).toBeCloseTo(5);
    });
});

describe('the lanes', () => {
    it('gives the shortest the nearest, and arcs beside each other different ones', () => {
        const lanes = lanesOf([{key: 'c', from: 0, to: 900}, {key: 'a', from: 300, to: 200}, {key: 'b', from: 100, to: 500}]);
        expect(Object.fromEntries(lanes)).toEqual({a: 0, b: 1, c: 2});
    });

    it('gives arcs one after the other the same one, though they meet at a card', () => {
        const lanes = lanesOf([{key: 'a', from: 0, to: 100}, {key: 'b', from: 100, to: 200}, {key: 'c', from: 300, to: 200}]);
        expect([...lanes.values()]).toEqual([0, 0, 0]);
    });

    it('has a fourth share the third', () => {
        const lanes = lanesOf([1, 2, 3, 4, 5].map((n) => ({key: String(n), from: 0, to: n * 100})));
        expect([...lanes.values()]).toEqual([0, 1, 2, 2, 2]);
    });
});
