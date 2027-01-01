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
import {
    NETWORK_FROM, OVER_DOMAIN, WHOLE_FROM, apartFraming, boardFraming, boardOpening, boardView, isAnswered, lateView,
    mostRelated,
} from '../../src/hubv2/firstview';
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
        expect(boardView({boxes: {}, frame: null, current: null, narrow: false, lone: null}, LAPTOP, false)).toBeNull();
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

describe('a board of one domain, whose columns are its competencies', () => {
    const ONE: Structure = {'0': [1], '1': Array.from({length: 12}, (_, index) => 10 + index), '10': [100, 101], '14': [140]};
    const map = {...LAPTOP, view: {width: 900, height: 500}};
    const inside = (box: Rect, view: {width: number, height: number}): boolean =>
        box.x >= 0 && box.y >= 0 && box.x + box.width <= view.width && box.y + box.height <= view.height;

    it('has that domain\'s card in sight over them as it opens, on either side', () => {
        [false, true].forEach((rtl) => {
            const plan = planOf(ONE, rtl);
            expect(plan.onedomain).toBe('c1');
            const view = opens(ONE, null, map, false, rtl) as Viewport;
            expect([view.zoom, inside(seen(plan.boxes.c1, view), map.view)]).toEqual([OVER_DOMAIN, true]);
            expect(Math.round(seen(plan.boxes.c1, view).y)).toBe(12);
        });
        // Control: where each column is a domain its frame is what stands there.
        const [first] = planOf(HUBUX).frames;
        const other = opens(HUBUX, null, {...map, view: {width: 680, height: 500}}) as Viewport;
        expect(Math.abs(seen(first, other).y - 12)).toBeLessThan(1);
    });

    it('has it beside the first column on a phone, as long as both can be told apart so', () => {
        const [phone, small] = [364, 294].map((width) => ({...map, view: {width, height: 459}}));
        const {boxes, frames} = planOf(ONE);
        const view = opens(ONE, null, phone, true) as Viewport;
        expect(view.zoom).toBeGreaterThanOrEqual(WHOLE_FROM);
        expect([boxes.c1, boxes[frames[0].key]].map((card) => inside(seen(card, view), phone.view))).toEqual([true, true]);
        // On the smallest it is the column alone, as wide as the map has it.
        expect(opens(ONE, null, small, true)?.zoom).toBe(1);
    });
});

describe('what tells of one branch alone, in a line of its own at the map\'s head', () => {
    // As it stands on a board: 12 px in and down, 260 by 40.
    const capsule = {x: 12, y: 12, width: 260, height: 40};
    const map = {...LAPTOP, view: {width: 604, height: 544, from: 0, to: 518}, foot: 110, obstacles: [capsule], head: 40, line: 52};
    const branch = (only: number, current: number, over: typeof map): {view: Viewport, plan: BoardPlan} => {
        const tree = treeOf(HUBUX);
        const items = mapItems(tree, {arrangement: 'board', only}).items;
        const plan = boardLayout(`c${only}`, boardItems(tree, items), false, {key: `c${only}`, depth: 1});
        const facts = {tree, current, only, stacked: false, low: false, rtl: false};
        return {plan, view: boardFraming(plan, facts)?.view(over) as Viewport};
    };

    it('has the branch\'s card under it, and the columns from the map\'s start', () => {
        const {view, plan} = branch(1, 1, map);
        const [card, first] = [seen(plan.boxes.c1, view), seen(plan.frames[0], view)];
        expect([view.zoom, Math.round(card.y)]).toEqual([OVER_DOMAIN, 64]);
        expect(Math.round(first.x)).toBe(Math.round(32 - 14 * OVER_DOMAIN));
    });

    it('has the heads of the domains under it where the whole comes back', () => {
        const {frames, boxes} = planOf(HUBUX);
        const view = opens(HUBUX, 2, map) as Viewport;
        expect(frames.every((frame) => Math.round(seen(frame, view).y) >= 64)).toBe(true);
        expect(Math.round(seen(boxes.c2, view).y)).toBeGreaterThanOrEqual(64);
    });

    it('is gone round where there is no height for both', () => {
        const low = {...map, view: {width: 604, height: 200}, foot: 0};
        const card = seen(planOf(HUBUX).boxes.c1, opens(HUBUX, 1, low) as Viewport);
        expect(card.x).toBeGreaterThanOrEqual(272);
    });

    it('has the current card under it on the network and by columns', () => {
        const row = Array.from({length: 12}, (_, index): Rect => ({x: index * 300, y: 0, width: 232, height: 88}));
        const card = seen(row[0], lateView(row, row[0], map, false) as Viewport);
        expect([Math.round(card.x), card.y >= 56]).toEqual([32, true]);
        // As on the smallest phone: 78 px between it and the tools, for a card of 66.
        const phone = {view: {width: 294, height: 400, from: 0, to: 189}, obstacles: [capsule], foot: 250, head: 44, line: 56};
        const small = seen(row[0], lateView(row, row[0], phone, false) as Viewport);
        expect([small.y >= 60, small.y + small.height <= 134]).toEqual([true, true]);
    });
});

describe('a map by columns that comes later than the page did', () => {
    const map = {...LAPTOP, view: {width: 900, height: 500}};
    // Sixty cards down the second of three columns, the structure's in the middle of its own.
    const column = Array.from({length: 60}, (_, index): Rect => ({x: 300, y: index * 100, width: 232, height: 72}));
    const boxes = [{x: 0, y: 2950, width: 232, height: 72}, ...column, {x: 600, y: 2950, width: 232, height: 72}];

    it('is the whole where that can be read, by the measure of a board, and else over the current card at 75 per cent', () => {
        const least = (height: number): Rect[] => [boxes[0], {...boxes[0], y: 2950 + height - 72}];
        // 32 px round it, 24 for the headings, 40 of foot: 372 are left.
        expect(lateView(least(Math.floor(372 / WHOLE_FROM)), boxes[0], map, false)).toBeNull();
        expect(lateView(least(Math.ceil(372 / WHOLE_FROM) + 1), boxes[0], map, false)?.zoom).toBe(OVER_DOMAIN);
        expect(lateView(boxes, null, map, false)).toBeNull();
    });

    it('has that card in the middle, or as near to it as leaves no room where there is nothing', () => {
        const at = (card: Rect): Rect => seen(card, lateView(boxes, card, map, false) as Viewport);
        const middle = at(column[30]);
        // Of the 444 px over the foot.
        expect(Math.abs(middle.y + middle.height / 2 - 230)).toBeLessThan(2);
        const [first, last] = [at(column[0]), at(column[59])];
        expect(Math.round(first.y)).toBe(16);
        expect(Math.round(last.y + last.height)).toBe(500 - 40 - 16);
        // Three columns are narrower than the map: they stand at its start.
        expect(Math.round(seen(boxes[0], lateView(boxes, column[30], map, false) as Viewport).x)).toBe(32);
    });

    it('has it clear of what stands on the map', () => {
        const over = {x: 0, y: 380, width: 900, height: 80};
        const card = seen(column[59], lateView(boxes, column[59], {...map, foot: 0, obstacles: [over]}, false) as Viewport);
        expect(card.y + card.height).toBeLessThanOrEqual(380);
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

describe('where a network opens', () => {
    const facts = {tree: treeOf(HUBUX), current: null, stacked: false, low: false, rtl: false};
    const MAP = {view: {width: 1000, height: 600}, obstacles: [], foot: 40, head: 0};
    // Ten columns of five, 2,932 by 488.
    const wide = Object.fromEntries(Array.from({length: 50}, (nothing, index) =>
        [`c${index + 1}`, {x: Math.floor(index / 5) * 300, y: (index % 5) * 100, width: 232, height: 88}]));
    const at = (boxes: Record<string, Rect>, extra: object = {}): Viewport | null =>
        apartFraming(null, true, boxes, {...facts, ...extra})?.view(MAP) ?? null;

    it('is the whole of it from half its size, where a card still has its words', () => {
        const columns = (count: number): Record<string, Rect> => Object.fromEntries(Object.entries(wide).slice(0, count * 5));
        const [six, seven] = [columns(6), columns(7)];
        expect([six, seven].map((boxes) => wholeZoom(Object.values(boxes), {...MAP.view, foot: 40, head: 0, heads: false})
            >= NETWORK_FROM)).toEqual([true, false]);
        expect([at(six), at(seven)?.zoom]).toEqual([null, OVER_DOMAIN]);
    });

    it('is else over the current one, or whom it is drawn round where that has no card, or the first', () => {
        const middle = (view: Viewport | null, key: string): boolean => {
            const card = seen(wide[key], view as Viewport);
            return card.x >= 0 && card.x + card.width <= 1000;
        };
        expect(middle(at(wide, {current: 26, centre: 50}), 'c26')).toBe(true);
        expect(middle(at(wide, {current: 99, centre: 50}), 'c50')).toBe(true);
        expect(middle(at(wide, {current: null, centre: null}), 'c1')).toBe(true);
    });

    it('is over who is related to most where nobody is current, whom the group is laid out from', () => {
        const star = [30, 31, 32, 50].map((id): [number, number] => [28, id]);
        const view = at(wide, {pairs: [[1, 2], ...star]}) as Viewport;
        const card = seen(wide.c28, view);
        expect([card.x >= 0 && card.x + card.width <= 1000, seen(wide.c1, view).x < 0]).toEqual([true, true]);
        expect([mostRelated([[1, 2], ...star]), mostRelated([[3, 4]]), mostRelated([])]).toEqual([28, 3, null]);
        // Whoever is current comes first all the same.
        expect(seen(wide.c1, at(wide, {current: 1, pairs: star}) as Viewport).x).toBeGreaterThanOrEqual(0);
    });

    it('is nowhere while it has no card, and is no part of another map', () => {
        expect(at({})).toEqual({x: 0, y: 0, zoom: 1});
        expect(apartFraming(null, true, wide, {...facts, stacked: true})).toMatchObject({narrow: true, cards: 50});
        expect(apartFraming(null, false, wide, facts)).toBeNull();
        expect(apartFraming(planOf(HUBUX), false, {}, facts)?.cards).toBe(44);
    });
});

it('owes its first view for as long as the network is read', () => {
    expect([isAnswered(null, {reading: false}, true), isAnswered(null, {reading: false}, false)]).toEqual([false, true]);
});
