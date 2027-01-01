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
 * Tests for where everything stands on a board: nothing over anything else, whatever the structure; what moves as more of it is
 * read; and the measures the stylesheet counts on.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {BOARD, boardLayout} from '../../src/hubv2/boardlayout';
import type {BoardPlan} from '../../src/hubv2/boardlayout';
import {boardItems} from '../../src/hubv2/graph';
import type {Rect} from '../../src/hubv2/keynav';
import {CARD} from '../../src/hubv2/layout';
import {mapItems} from '../../src/hubv2/mapview';
import type {Tree} from '../../src/hubv2/tree';
import {levelsOf, treeOf} from './trees';
import type {Structure} from './trees';

const planOf = (tree: Tree, rtl: boolean = false): BoardPlan =>
    boardLayout('f', boardItems(tree, mapItems(tree, {arrangement: 'board', only: null}).items), rtl);
const right = ({x, width}: Rect): number => x + width;
const over = (a: Rect, b: Rect): boolean => a.x < right(b) && b.x < right(a) && a.y < b.y + b.height && b.y < a.y + a.height;
const within = (inner: Rect, outer: Rect): boolean => inner.x >= outer.x && right(inner) <= right(outer) && inner.y >= outer.y
    && inner.y + inner.height <= outer.y + outer.height;

/**
 * What stands over something else.
 *
 * @param {Array} boxes The boxes.
 * @returns {number} How many pairs do.
 */
const clashes = (boxes: Rect[]): number =>
    boxes.reduce((sum, box, index) => sum + boxes.slice(index + 1).filter((other) => over(box, other)).length, 0);

/** Domains of so many rows each, some of them a level further in. */
const domains = (counts: number[]): Structure => {
    const all: Structure = {'0': counts.map((count, index) => index + 1)};
    counts.forEach((count, index) => {
        const ids = Array.from({length: count}, (nothing, row) => (index + 1) * 1000 + row);
        all[index + 1] = ids.filter((id, row) => row % 5 === 0);
        ids.filter((id, row) => row % 5 === 0).forEach((id) => {
            all[id] = ids.filter((other) => other > id && other < id + 5);
        });
    });
    return all;
};

describe('a board', () => {
    it('has nothing over anything else, and each card in the frame of its domain, either way the page is written', () => {
        const shapes: Structure[] = [
            domains([0]), domains([3]), domains([1, 0, 7, 12, 4]), domains(Array.from({length: 9}, (nothing, index) => index)),
            domains(Array.from({length: 20}, (nothing, index) => (index * 7) % 13)), domains([4, 120, 4, 4, 4, 4, 4, 4]),
            levelsOf([2, 2, 2, 2, 2, 2]), levelsOf([1, 60]), levelsOf([1, 6, 3]),
        ];
        shapes.forEach((all) => [false, true].forEach((rtl) => {
            const tree = treeOf(all);
            const {boxes, frames, rows, heads} = planOf(tree, rtl);
            expect(Object.keys(boxes)).toHaveLength(Object.keys(tree.nodes).length + 1);
            expect([clashes(Object.values(boxes)), clashes(frames)]).toEqual([0, 0]);
            // Every row is in one frame, and no card without one is.
            const inside = (key: string): number => frames.filter((frame) => within(boxes[key], frame)).length;
            expect([...rows, ...heads].map(inside).every((count) => count === 1)).toBe(true);
            expect(inside('f')).toBe(0);
        }));
    });

    it('stands as the pictures have it: the structure over the first domain, a row 32 under a card, 54 from the next', () => {
        const {boxes, frames, heads} = planOf(treeOf({'0': [1, 2], '1': [11, 12], '11': [111]}));
        expect(boxes.f).toEqual({x: 0, y: -108, ...CARD});
        expect([boxes.c1, boxes.c11, boxes.c111, boxes.c12, boxes.c2]).toEqual([
            {x: 0, y: 0, width: 232, height: 72}, {x: 0, y: 104, width: 232, height: 48}, {x: 18, y: 158, width: 214, height: 48},
            {x: 0, y: 212, width: 232, height: 48}, {x: 296, y: 0, width: 232, height: 72},
        ]);
        expect(frames).toEqual([{key: 'c1', x: -14, y: -14, width: 260, height: 288}, {key: 'c2', x: 282, y: -14, width: 260,
            height: 100}]);
        expect([...heads]).toEqual(['c1', 'c2']);
    });

    it('is mirrored about the structure\'s card, what is further in from the right', () => {
        const all = {'0': [1, 2], '1': [11], '11': [111]};
        const [one, other] = [planOf(treeOf(all)), planOf(treeOf(all), true)];
        Object.entries(one.boxes).forEach(([key, box]) => expect(other.boxes[key]).toEqual({...box, x: CARD.width - right(box)}));
        one.frames.forEach((frame, index) => expect(other.frames[index]).toEqual({...frame, x: CARD.width - right(frame)}));
        expect(other.boxes.c111.x).toBe(other.boxes.c11.x);
        expect(right(other.boxes.c111)).toBe(right(other.boxes.c11) - BOARD.indent);
    });

    it('goes no further in after the fifth level of rows', () => {
        const {boxes} = planOf(treeOf(levelsOf([2, 1, 1, 1, 1, 1, 1])));
        const widths = [...new Set(Object.values(boxes).map(({width}) => width))];
        expect(widths).toEqual([232, 214, 196, 178, 160]);
    });

    it('has one line of eight domains, and lines by their number alone from there on, whatever is read of them', () => {
        const lines = (plan: BoardPlan): number[] => {
            const tops = plan.frames.map(({y}) => y);
            return [...new Set(tops)].map((y) => tops.filter((top) => top === y).length);
        };
        expect([1, 5, 8, 9, 12, 20, 30].map((count) => lines(planOf(treeOf({'0': levelsOf([count])[0]})))))
            .toEqual([[1], [5], [8], [6, 3], [6, 6], [8, 8, 4], [10, 10, 10]]);
        const all = domains(Array.from({length: 20}, () => 12));
        expect(lines(planOf(treeOf(all)))).toEqual(lines(planOf(treeOf(all, []))));
    });

    it('moves no other domain as a branch is read, unless that one passes the rows of a column', () => {
        const all = {...levelsOf([4, 6]), '7': [100, 101, 102], '8': Array.from({length: 24}, (nothing, index) => 200 + index)};
        const at = (read: number[]): (Rect | undefined)[] => [1, 2, 3, 4].map((id) => planOf(treeOf(all, [1, 2, 3, 4,
            ...read])).boxes[`c${id}`]);
        expect(at([7])).toEqual(at([]));
        // One of 30 rows has two columns: those after it stand one of those further.
        expect(at([8]).map((box, index) => (box as Rect).x - (at([])[index] as Rect).x)).toEqual([0, BOARD.sub, BOARD.sub,
            BOARD.sub]);
    });
});

describe('a domain of many rows', () => {
    it('flows in columns of twenty-five inside its frame', () => {
        const {boxes, frames} = planOf(treeOf({'0': [1, 2], '1': Array.from({length: 60}, (nothing, index) => 100 + index)}));
        const xs = Array.from({length: 60}, (nothing, index) => boxes[`c${100 + index}`].x);
        expect([0, BOARD.sub, 2 * BOARD.sub].map((x) => xs.filter((one) => one === x).length)).toEqual([25, 25, 10]);
        expect(frames[0].width).toBe(CARD.width + 2 * BOARD.sub + 2 * BOARD.pad);
    });

    it('never ends a column on a row whose children would begin the next: it goes with them, and so do those above it', () => {
        // Row 25 is a parent, and so is the one before it, of that one.
        const flat = Array.from({length: 23}, (nothing, index) => 100 + index);
        const {boxes} = planOf(treeOf({'0': [1, 2], '1': [...flat, 200], '200': [201], '201': [202, 203]}));
        expect(flat.map((id) => boxes[`c${id}`].x).every((x) => x === 0)).toBe(true);
        expect([200, 201, 202, 203].map((id) => boxes[`c${id}`].x - BOARD.sub)).toEqual([0, 18, 36, 36]);
        expect(boxes.c200.y).toBe(boxes.c100.y);
        // The control: with no child there it ends where it is full.
        const plain = planOf(treeOf({'0': [1, 2], '1': [...flat, 200, 201, 202]})).boxes;
        expect([200, 201, 202].map((id) => plain[`c${id}`].x)).toEqual([0, 0, BOARD.sub]);
    });

    it('is whole at a fifth of its size at the least, with 200 flat or one long among eight', () => {
        const zoom = (plan: BoardPlan): number => {
            const all = [...Object.values(plan.boxes), ...plan.frames];
            const [width, height] = [Math.max(...all.map(right)) - Math.min(...all.map(({x}) => x)),
                Math.max(...all.map(({y, height: tall}) => y + tall)) - Math.min(...all.map(({y}) => y))];
            return Math.min((1010 - 64) / width, (620 - 120) / height);
        };
        const long = planOf(treeOf(domains([4, 120, 4, 4, 4, 4, 4, 4])));
        const flat = planOf(treeOf(levelsOf([1, 200])));
        expect([zoom(long), zoom(flat)].every((one) => one > 0.2)).toBe(true);
        expect(Math.max(...[...flat.rows].map((key) => flat.boxes[key].x)) / BOARD.sub).toBe(9);
    });
});

describe('a structure of one domain', () => {
    it('has its competencies for columns, its own card beside the structure\'s, before their children are read too', () => {
        const all = {'0': [1], '1': [11, 12, 13], '11': [111]};
        const before = planOf(treeOf(all, [1]));
        expect([before.onedomain, [...before.heads]]).toEqual(['c1', ['c11', 'c12', 'c13']]);
        expect(before.boxes.c1).toEqual({x: BOARD.column, y: -BOARD.above, ...CARD});
        const after = planOf(treeOf(all));
        expect(['c1', 'c11', 'c12', 'c13'].map((key) => after.boxes[key])).toEqual(['c1', 'c11', 'c12',
            'c13'].map((key) => before.boxes[key]));
        expect(after.boxes.c111).toEqual({x: 0, y: 104, width: 232, height: 48});
    });

    it('has one frame headed by that domain where those have nothing below, and where nothing is read', () => {
        const flat = planOf(treeOf({'0': [1], '1': [11, 12]}));
        expect([flat.onedomain, [...flat.heads], [...flat.rows]]).toEqual([null, ['c1'], ['c11', 'c12']]);
        const unread = planOf(treeOf({'0': [1], '1': [11, 12], '11': [111]}, []));
        expect([unread.onedomain, [...unread.heads]]).toEqual([null, ['c1']]);
    });

    it('has what is not read of the first level as a card of its own column, in no frame', () => {
        const tree = treeOf({'0': [1, 2]});
        tree.branches[0] = {...tree.branches[0], total: 40};
        const plan = planOf(tree);
        expect(plan.boxes.m0).toEqual({x: 2 * BOARD.column, y: 0, ...CARD});
        expect([plan.rows.has('m0'), plan.heads.has('m0'), plan.frames.length]).toEqual([false, false, 2]);
    });
});

describe('one branch alone', () => {
    const planFrom = (tree: Tree, only: number): BoardPlan => {
        const shown = mapItems(tree, {arrangement: 'board', only});
        return boardLayout(shown.root, boardItems(tree, shown.items), false, {key: shown.root, depth: 1});
    };

    it('has its children for columns, its own card where the structure has it', () => {
        const {frames, boxes, onedomain} = planFrom(treeOf({'0': [1, 2], '1': [11, 12], '11': [111], '2': []}), 1);
        expect([frames.map(({key}) => key), onedomain]).toEqual([['c11', 'c12'], null]);
        expect([boxes.c1.y, boxes.c11.y, boxes.c12.x - boxes.c11.x]).toEqual([-BOARD.above, 0, BOARD.column]);
        // An only child is a column too, and never the heading of its own children's.
        const one = planFrom(treeOf({'0': [1], '1': [11], '11': [111, 112], '111': [5]}), 1);
        expect([one.frames.map(({key}) => key), one.onedomain]).toEqual([['c11'], null]);
    });

    it('is one frame headed by its card where none of them has any of its own, as tall as it is wide', () => {
        const many = Array.from({length: 98}, (nothing, index) => index + 10);
        const plan = planFrom(treeOf({'0': [1], '1': many}), 1);
        expect([plan.frames.map(({key}) => key), plan.rows.size, plan.heads.has('c1')]).toEqual([['c1'], 98, true]);
        expect(plan.boxes.c1).toMatchObject({x: 0, y: 0});
        // 98 come to fourteen rows a column, each as far in as the first.
        expect(new Set(Object.values(plan.boxes).filter(({height}) => height === BOARD.row).map(({x}) => x)).size).toBe(7);
        // Before one of them is known to be a parent nothing tells; with one they are columns.
        expect(planFrom(treeOf({'0': [1], '1': [11, 12], '12': [121]}, [1]), 1).frames).toHaveLength(2);
    });
});
