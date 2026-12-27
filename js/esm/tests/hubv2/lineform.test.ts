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
 * The form and the place of the toolbar of a relation's line (lineform.ts).
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {Rect} from '../../src/hubv2/keynav';
import {GAP, cornerOf, largestTools, roomOf, toolsForm, toolsPlace, toolsStay} from '../../src/hubv2/lineform';

describe('the form', () => {
    // The widths were measured in Portuguese with both names cut: 486 px with undoing alone, 626 with the branches too, and 72 more
    // for the next.
    it.each([
        [1046, {branches: true, next: true}, {stacked: false, icons: false}],
        [700, {branches: true, next: true}, {stacked: true, icons: false}],
        [588, {branches: true, next: false}, {stacked: true, icons: false}],
        [588, {branches: false, next: true}, {stacked: false, icons: false}],
        [390 - 26, {branches: false, next: false}, {stacked: true, icons: true}],
        [320 - 26, {branches: true, next: false}, {stacked: true, icons: true}],
        // The one button of several is narrower than two names.
        [390 - 26, {several: true, branches: true, next: false}, {stacked: false, icons: true}],
        [390 - 26, {several: true, branches: true, next: true}, {stacked: false, icons: true}],
        [320 - 26, {several: true, branches: true, next: true}, {stacked: true, icons: true}],
        [588, {several: true, branches: true, next: true}, {stacked: false, icons: false}],
    ])('in %i px, holding %j, is %j', (room, holds, form) => {
        expect(toolsForm(room, holds)).toEqual(form);
    });

    it('is never on one line in less room than that line takes', () => {
        for (let room = 300; room < 800; room++) {
            [[false, false, 486], [true, false, 626], [false, true, 558], [true, true, 698]].forEach(([branches, next, takes]) => {
                const {stacked} = toolsForm(room, {branches: Boolean(branches), next: Boolean(next)});
                expect(stacked || room >= Number(takes)).toBe(true);
            });
        }
    });
});

describe('the form in a low window', () => {
    it('stays on one line for as long as the names can give up what is missing, and takes no more than there is', () => {
        const holds = {branches: false, next: true};
        expect([480, 479, 526].map((room) => toolsForm(room, holds, true).stacked)).toEqual([false, true, false]);
        expect(toolsForm(526, holds).stacked).toBe(true);
        expect(largestTools(526, [holds], true)).toEqual({width: 526, height: 48});
        // One of several has no names to cut.
        expect(toolsForm(315, {...holds, several: true}, true).stacked).toBe(true);
    });
});

describe('the place', () => {
    const room = {width: 1000, from: 0, to: 700, head: 32, foot: 640};
    const size = {width: 400, height: 40};

    it('is the line\'s middle, held in the map, under its headings and over its foot', () => {
        expect(toolsPlace({x: 500, y: 300}, size, room)).toEqual({x: 300, y: 280});
        expect(toolsPlace({x: 10, y: -500}, size, room)).toEqual({x: GAP, y: 32 + GAP});
        expect(toolsPlace({x: 5000, y: 5000}, size, room)).toEqual({x: 1000 - GAP - 400, y: 640 - GAP - 40});
    });

    it('is over the foot and never over the headings, in a map too low for both', () => {
        const low = {...room, to: 120, foot: 60};
        expect(toolsPlace({x: 500, y: 300}, size, low).y).toBe(120 - GAP - 40);
        expect(toolsPlace({x: 500, y: 300}, size, {...low, to: 60}).y).toBe(32 + GAP);
    });

    it('covers neither of its cards when a side of the line has the room', () => {
        const card = {x: 200, y: 260, width: 200, height: 70};
        expect(toolsPlace({x: 420, y: 300}, size, room, [card])).toEqual({x: 404, y: 280});
        expect(toolsPlace({x: 180, y: 300}, {...size, width: 150}, room, [card])).toEqual({x: 46, y: 280});
        // Beside the cards, where the line goes out less than what of the toolbar lies over it.
        expect(toolsPlace({x: 404, y: 300}, size, room, [card])).toEqual({x: 408, y: 280});
    });

    /**
     * How much of its cards a toolbar covers.
     *
     * @param {object} at Its corner.
     * @param {object} box Its size.
     * @param {Array} cards The cards.
     * @returns {number} The area.
     */
    const over = (at: {x: number, y: number}, box: {width: number, height: number}, cards: Rect[]): number =>
        cards.reduce((sum, card) => sum
            + Math.max(0, Math.min(at.x + box.width, card.x + card.width) - Math.max(at.x, card.x))
            * Math.max(0, Math.min(at.y + box.height, card.y + card.height) - Math.max(at.y, card.y)), 0);

    // Two neighbours of a column with the arc between them, as they were measured: the map, its zoom, where the upper card is, and
    // the toolbar's size.
    it.each([
        ['1280 by 800', {width: 518, from: 0, to: 576, head: 32, foot: 464}, 0.64, [281, 56], {width: 502, height: 91}],
        ['1024 by 768', {width: 312, from: 0, to: 544, head: 32, foot: 440}, 0.466, [172, 132], {width: 296, height: 91}],
        ['1366 by 640', {width: 604, from: 0, to: 417, head: 32, foot: 360}, 0.36, [314, 56], {width: 558, height: 47}],
        ['1440 by 900', {width: 678, from: 0, to: 676, head: 32, foot: 570}, 0.829, [367, 56], {width: 558, height: 47}],
    ])('covers neither of two neighbours of a column at %s', (name, map, zoom, [x, y], box) => {
        const upper = {x, y, width: 232 * zoom, height: 72 * zoom};
        const cards = [upper, {...upper, y: y + 100 * zoom}];
        const middle = {x: x + (232 + 40) * zoom, y: y + 86 * zoom};
        const at = toolsPlace(middle, box, map, cards);
        expect(over(at, box, cards)).toBe(0);
        // The control: the line's middle, where it would be centred.
        expect(over({x: middle.x - box.width / 2, y: middle.y - box.height / 2}, box, cards)).toBeGreaterThan(0);
        expect([at.x >= GAP, at.y >= 32 + GAP, at.x + box.width <= map.width - GAP, at.y + box.height <= map.foot - GAP])
            .toEqual([true, true, true, true]);
    });

    it('is over the upper card, else under the lower, else where it covers the least', () => {
        const card = {x: 200, y: 260, width: 200, height: 70};
        const both = [card, {...card, x: 500, width: 400}];
        expect(toolsPlace({x: 450, y: 300}, size, room, both)).toEqual({x: 250, y: 260 - GAP - 40});
        const high = both.map((one) => ({...one, y: 40}));
        expect(toolsPlace({x: 450, y: 80}, size, room, high)).toEqual({x: 250, y: 110 + GAP});
        const all = [{x: 0, y: 0, width: 1000, height: 610}];
        expect(toolsPlace({x: 450, y: 300}, size, room, all)).toEqual({x: 250, y: 592});
    });

    it('leaves the room of the largest toolbar there is to go on to, before the end that stays', () => {
        const need = {largest: {width: 640, height: 92}, rtl: false};
        expect(toolsPlace({x: 100, y: 40}, size, room, [], need)).toEqual({x: GAP + 240, y: 32 + GAP + 52});
        expect(toolsPlace({x: 900, y: 40}, size, room, [], {...need, rtl: true})).toEqual({x: 1000 - GAP - 640, y: 92});
        // No more than the map has.
        expect(toolsPlace({x: 100, y: 300}, size, {...room, width: 500}, [], need).x).toBe(500 - GAP - 400);
        expect(toolsPlace({x: 100, y: 300}, size, room, [], {...need, largest: {width: 300, height: 40}}))
            .toEqual({x: GAP, y: 280});
    });

    it('of the next line leaves the lower corner at its end where it was, whichever its size', () => {
        const [at, next] = [{x: 300, y: 280}, {width: 250, height: 92}];
        const end = cornerOf(at, size, false);
        expect(cornerOf(toolsStay(end, next, room, false), next, false)).toEqual(end);
        const start = cornerOf(at, size, true);
        expect(cornerOf(toolsStay(start, next, room, true), next, true)).toEqual(start);
        expect([end, start]).toEqual([{x: 700, y: 320}, {x: 300, y: 320}]);
        // Held in the map all the same.
        expect(toolsStay({x: 100, y: 60}, next, room, false)).toEqual({x: GAP, y: 32 + GAP});
    });

    it('knows how large the toolbars of several lines get: on one line, or the whole room with the names over the buttons', () => {
        const [plain, away, several] = [{branches: false, next: true}, {branches: true, next: true},
            {several: true, branches: true, next: true}];
        expect(largestTools(1000, [plain, away])).toEqual({width: 720, height: 48});
        expect(largestTools(1000, [several])).toEqual({width: 460, height: 48});
        expect(largestTools(600, [plain, away])).toEqual({width: 600, height: 92});
        expect(largestTools(600, [])).toEqual({width: 0, height: 48});
    });

    it('is worked out from what stands on the map: the strip along its top, and whatever is at its foot', () => {
        const strip = {x: 0, y: 0, width: 900, height: 32};
        const measure = {view: {width: 900, height: 600, from: 10, to: 560}, obstacles: [strip,
            {x: 16, y: 500, width: 300, height: 40}, {x: 500, y: 440, width: 380, height: 100}, {x: 0, y: 0, width: 0, height: 0}]};
        expect(roomOf(measure)).toEqual({width: 900, from: 10, to: 560, head: 32, foot: 440});
        // What stands under the headings is at the head too; an open legend that reaches far up is not.
        const capsule = {x: 200, y: 40, width: 500, height: 50};
        const legend = {x: 0, y: 150, width: 400, height: 430};
        expect(roomOf({view: {width: 900, height: 600}, obstacles: [strip, capsule, legend]})).toMatchObject({head: 90, foot: 150});
        expect(roomOf({view: {width: 900, height: 600}, obstacles: []}))
            .toEqual({width: 900, from: 0, to: 600, head: 0, foot: 600});
    });
});
