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
 * Tests for where the map of a narrow workspace opens: which column, at which size, and how far down.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {FRAMEWORK_ID} from '../../src/hubv2/graph';
import type {Rect, Viewport} from '../../src/hubv2/keynav';
import {layoutTree, mirrorLayout} from '../../src/hubv2/layout';
import {openingColumn, openingView, opensOnColumn} from '../../src/hubv2/openingview';
import type {Opening} from '../../src/hubv2/openingview';
import {TOOLS_ZOOM} from '../../src/hubv2/toolgroups';
import {boxesAt} from './boxes';

/** Nine competencies; the second has three children, and the ninth one. */
const PLACES = layoutTree([
    {key: FRAMEWORK_ID, parent: null},
    ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((id) => ({key: `c${id}`, parent: FRAMEWORK_ID})),
    ...[21, 22, 23].map((id) => ({key: `c${id}`, parent: 'c2'})), {key: 'c91', parent: 'c9'},
]);

/** What stands on a map: the strip of the headings, and the toolbar at its foot. */
const strip = (width: number): Rect => ({x: 0, y: 0, width, height: 32});
const tools = (height: number): Rect => ({x: 8, y: height - 68, width: 146, height: 52});

/**
 * Where a view shows a card on the screen.
 *
 * @param {object} view The view.
 * @param {object} at The card's place.
 * @returns {object} Its box, in pixels of the map.
 */
const shown = (view: Viewport, at: Rect): {left: number, right: number, top: number, bottom: number} => {
    const [left, top] = [at.x * view.zoom + view.x, at.y * view.zoom + view.y];
    return {left, right: left + at.width * view.zoom, top, bottom: top + at.height * view.zoom};
};

/**
 * Open a map.
 *
 * @param {string|null} key The current competency's key.
 * @param {number} width The map's width.
 * @param {number} height The map's height.
 * @param {object} places Where the cards are.
 * @param {boolean} rtl Whether the tree grows from right to left.
 * @returns {object} The view.
 */
const open = (key: string | null, width: number = 364, height: number = 560, places: Record<string, Rect> = PLACES,
    rtl: boolean = false): Viewport => openingView(openingColumn(places, FRAMEWORK_ID, key) as Opening,
    {view: {width, height}, obstacles: [strip(width), tools(height)]}, rtl);

describe('the column a map opens on', () => {
    it('is for a narrow workspace, a low window and a structure with nothing in it, and the whole tree for any other', () => {
        const wide = {stacked: false, low: false, empty: false};
        expect([opensOnColumn({...wide, stacked: true}), opensOnColumn({...wide, low: true}), opensOnColumn({...wide, empty: true}),
            opensOnColumn(wide)]).toEqual([true, true, true, false]);
    });

    it('is the first level while nothing is selected, and the current competency\'s own when one is', () => {
        expect(openingColumn(PLACES, FRAMEWORK_ID, null)).toEqual({top: PLACES.c1, current: null});
        expect(openingColumn(PLACES, FRAMEWORK_ID, 'c22')).toEqual({top: PLACES.c21, current: PLACES.c22});
    });

    it('is the framework\'s own with nothing under it, and none before a card is drawn', () => {
        const alone = boxesAt({[FRAMEWORK_ID]: {x: 0, y: 0}});
        expect(openingColumn(alone, FRAMEWORK_ID, null)).toEqual({top: alone[FRAMEWORK_ID], current: null});
        expect(openingColumn({}, FRAMEWORK_ID, null)).toBeNull();
        // One that is not drawn is no place to open on.
        expect(openingColumn(PLACES, FRAMEWORK_ID, 'c777')).toEqual({top: PLACES.c1, current: null});
    });
});

describe('the view a map opens with', () => {
    it.each([[364, 1], [294, 0.922], [250, TOOLS_ZOOM], [200, TOOLS_ZOOM]])(
        'has a column at a size that can be read, whole across: %s pixels of map', (width, zoom) => {
            const view = open(null, width);
            expect(view.zoom).toBeCloseTo(zoom, 3);
            const {left, right, top} = shown(view, PLACES.c1);
            // The lines from the parents are seen before it wherever there is room for them.
            expect(Math.round(left)).toBe(width > 250 ? 64 : 16);
            expect(right).toBeLessThanOrEqual(width - (width > 200 ? 15 : 9));
            // Under the headings, with the room of the toolbar that a press gives it.
            expect(Math.round(top)).toBe(32 + 8 + 48);
        });

    it('goes by how wide the column\'s cards are', () => {
        const wide = {...PLACES, ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9].map((id) =>
            [`c${id}`, {...PLACES[`c${id}`], width: 300}]))};
        const view = open(null, 364, 560, wide);
        expect(view.zoom).toBeCloseTo((364 - 80) / 300, 2);
        expect(shown(view, wide.c1).right).toBeLessThanOrEqual(364 - 15);
    });

    it('stands from the other side where the tree grows to the left', () => {
        const mirrored = mirrorLayout(PLACES);
        const {left, right} = shown(open(null, 364, 560, mirrored, true), mirrored.c1);
        expect([right, left]).toEqual([300, 68]);
    });

    it('begins at the column\'s top, and goes on by the least for a current card that is further down', () => {
        const [first, near, far] = ['c1', 'c2', 'c8'].map((key) => shown(open(key), PLACES[key]));
        // Its toolbar, 48 pixels over it, is under the headings, and it is over the map's own.
        expect(first.top - 48).toBeGreaterThanOrEqual(32);
        expect(shown(open('c2'), PLACES.c1).top).toBe(first.top);
        // A low map has nothing to spare until a card has one.
        expect(shown(open(null, 364, 250), PLACES.c1).top).toBe(40);
        expect(near.bottom).toBeLessThan(560 - 68);
        expect(far.bottom).toBeLessThanOrEqual(560 - 68);
        expect(far.bottom).toBeGreaterThan(560 - 68 - 20);
        expect(far.left).toBe(64);
    });

    it('begins under what has a line of its own at the map\'s head, and has the current card clear of it with its toolbar', () => {
        const capsule = {x: 12, y: 40, width: 340, height: 94};
        const lined = (key: string | null): Viewport => openingView(openingColumn(PLACES, FRAMEWORK_ID, key) as Opening,
            {view: {width: 364, height: 560}, obstacles: [strip(364), capsule, tools(560)], line: 134}, false);
        expect(shown(lined('c1'), PLACES.c1).top - 48).toBeGreaterThanOrEqual(134);
        // With nobody current no card is brought clear of it by its own: the column begins there by itself.
        expect(shown(lined(null), PLACES.c1).top).toBeGreaterThanOrEqual(134);
        const third = shown(lined('c3'), PLACES.c3);
        expect([third.top - 48 >= 134, third.bottom <= 560 - 68]).toEqual([true, true]);
    });

    it('lets go of the room for the toolbar first, where a low map has none for both', () => {
        const low = shown(open('c4', 294, 184), PLACES.c4);
        expect(low.top).toBeGreaterThan(32);
        expect(low.bottom).toBeLessThan(184 - 68 + 1);
    });
});
