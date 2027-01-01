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
 * Tests for where a board opens: whole from the zoom at which its rows can be told apart, else over the current domain.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {boardLayout} from '../../src/hubv2/boardlayout';
import type {BoardPlan} from '../../src/hubv2/boardlayout';
import {OVER_DOMAIN, WHOLE_FROM, boardFraming, boardOpening, boardView, isAnswered} from '../../src/hubv2/firstview';
import {wholeZoom} from '../../src/hubv2/footroom';
import {boardItems} from '../../src/hubv2/graph';
import type {Rect, Viewport} from '../../src/hubv2/keynav';
import {mapItems} from '../../src/hubv2/mapview';
import {treeOf} from './trees';
import type {Structure} from './trees';

// HUBUX's shape: five domains, 16 below them and 22 below those.
const HUBUX: Structure = {
    '0': [1, 2, 3, 4, 5], '1': [10, 11, 12, 13], '2': [20, 21, 22], '3': [30, 31, 32, 33], '4': [40, 41, 42], '5': [50, 51],
    '10': [100, 101], '11': [110, 111], '13': [130], '20': [200, 201, 202], '21': [210, 211], '22': [220], '30': [300, 301],
    '31': [310], '32': [320, 321], '40': [400, 401], '41': [410], '42': [420, 421], '50': [500],
};
const LAPTOP = {view: {width: 1300, height: 512}, obstacles: [], foot: 40, head: 0};
const planOf = (all: Structure, rtl: boolean = false): BoardPlan => {
    const tree = treeOf(all);
    return boardLayout('f', boardItems(tree, mapItems(tree, {arrangement: 'board', only: null}).items), rtl);
};
const seen = (box: Rect, {x, y, zoom}: Viewport): Rect =>
    ({x: box.x * zoom + x, y: box.y * zoom + y, width: box.width * zoom, height: box.height * zoom});
const opens = (all: Structure, current: number | null, map: typeof LAPTOP, narrow: boolean = false,
    rtl: boolean = false): Viewport | null =>
    boardView(boardOpening(planOf(all, rtl), treeOf(all), current, narrow), map, rtl);

describe('a board on a wide page', () => {
    it('opens whole where that is 55 per cent or more, as 43 competencies do on the commonest laptop', () => {
        expect(Object.keys(treeOf(HUBUX).nodes)).toHaveLength(5 + 16 + 22);
        expect(opens(HUBUX, null, LAPTOP)).toBeNull();
        expect(wholeZoom(Object.values(planOf(HUBUX).boxes), {...LAPTOP.view, foot: 40,
            heads: false})).toBeGreaterThanOrEqual(WHOLE_FROM);
    });

    it('opens over a domain at 75 per cent under that, by a pixel of the map', () => {
        const boxes = Object.values(planOf(HUBUX).boxes);
        const whole = (height: number): number => wholeZoom(boxes, {width: 1300, height, foot: 40, heads: false});
        const least = Array.from({length: 300}, (nothing, index) => 350 + index).find((height) =>
            whole(height) >= WHOLE_FROM) as number;
        expect(opens(HUBUX, null, {...LAPTOP, view: {width: 1300, height: least}})).toBeNull();
        expect(opens(HUBUX, null, {...LAPTOP, view: {width: 1300, height: least - 1}})?.zoom).toBe(OVER_DOMAIN);
    });

    it('has that domain\'s frame at the head of the map, that of the current competency or the first', () => {
        const map = {...LAPTOP, view: {width: 680, height: 500}};
        const {frames} = planOf(HUBUX);
        [[null, 0], [1, 0], [110, 0], [31, 2], [500, 4]].forEach(([current, at]) => {
            const view = opens(HUBUX, current, map) as Viewport;
            const frame = seen(frames[at as number], view);
            expect(frame.x >= 0 && frame.x + frame.width <= 680).toBe(true);
            expect(Math.abs(frame.y - 12)).toBeLessThan(1);
        });
        // In the middle there is one before it and one after; at the ends no room is left over.
        const middle = seen(frames[2], opens(HUBUX, 31, map) as Viewport);
        expect(Math.round(middle.x + middle.width / 2)).toBe(340);
        const last = seen(frames[4], opens(HUBUX, 500, map) as Viewport);
        expect(Math.round(last.x + last.width)).toBe(Math.round(680 - 32 + 14 * OVER_DOMAIN));
    });

    it('has the current row in sight where its domain is taller than the map', () => {
        const all = {'0': [1, 2, 3, 4, 5, 6], '1': Array.from({length: 24}, (nothing, index) => 100 + index)};
        const map = {...LAPTOP, view: {width: 680, height: 500}};
        const row = seen(planOf(all).boxes.c122, opens(all, 122, map) as Viewport);
        expect(row.y > 0 && row.y + row.height <= 500).toBe(true);
        const first = seen(planOf(all).boxes.c122, opens(all, 1, map) as Viewport);
        expect(first.y).toBeGreaterThan(500);
    });

    it('has no domain to open over while there is none', () => {
        expect(boardView({boxes: {}, frame: null, current: null, narrow: false}, LAPTOP, false)).toBeNull();
    });
});

describe('a board on a narrow page', () => {
    const map = {...LAPTOP, view: {width: 347, height: 440}};

    it('opens over one domain, as wide as the map has it and the next one\'s edge in sight, however small the structure is', () => {
        const [first, next] = planOf(HUBUX).frames;
        const view = opens(HUBUX, null, map, true) as Viewport;
        expect(view.zoom).toBe(1);
        expect(seen(first, view).x).toBe(16);
        expect(seen(next, view).x).toBeLessThan(347);
        // One that would be whole on a wide page at 100 per cent.
        expect(opens({'0': [1, 2]}, null, {...map, view: {width: 1300, height: 900}}, true)).not.toBeNull();
        // Narrower than a frame, and never under 75 per cent.
        expect(opens(HUBUX, null, {...map, view: {width: 272, height: 440}}, true)?.zoom).toBeCloseTo(240 / 260, 2);
        expect(opens(HUBUX, null, {...map, view: {width: 180, height: 440}}, true)?.zoom).toBe(OVER_DOMAIN);
    });

    it('begins at the right where the page is written from there', () => {
        const [first] = planOf(HUBUX, true).frames;
        const frame = seen(first, opens(HUBUX, null, map, true, true) as Viewport);
        expect(frame.x + frame.width).toBe(347 - 16);
    });
});

it('is what frames the map only where there is a board, and says how much of it is there', () => {
    const facts = {tree: treeOf(HUBUX), current: null, stacked: false, low: false, rtl: false};
    expect(boardFraming(null, facts)).toBeNull();
    const plan = planOf(HUBUX);
    expect(boardFraming(plan, facts)).toMatchObject({narrow: false, cards: 44});
    expect([boardFraming(plan, {...facts, stacked: true})?.narrow, boardFraming(plan, {...facts,
        low: true})?.narrow]).toEqual([true, true]);
    expect(boardFraming(plan, facts)?.view(LAPTOP)).toBeNull();
});

it('is framed over what is there once the legend has its answer and the board is read', () => {
    const [read, reads] = [{reading: false}, {reading: true}];
    expect([isAnswered(null, read), isAnswered({status: 'ready'}, read)]).toEqual([true, true]);
    expect([isAnswered({status: 'reading'}, read), isAnswered(null, reads)]).toEqual([false, false]);
});
