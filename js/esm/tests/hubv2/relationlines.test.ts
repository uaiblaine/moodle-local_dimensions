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
 * Which relations the map draws and between which cards (relationlines.ts), over trees as tree.ts makes them, and which line a
 * press is on.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {FRAMEWORK_ID, buildGraph, competencyKey} from '../../src/hubv2/graph';
import {drawnSet} from '../../src/hubv2/lenses';
import {
    LINES_MAX, LINKS_MAX, REACH, besideCards, crowdOf, drawsAll, endOf, lineEdges, linesAt, linesOf, pairName, pairsShown,
    placeLines,
    relatedOf, relationLines,
} from '../../src/hubv2/relationlines';
import type {EndFacts, Pair} from '../../src/hubv2/relationlines';
import {ancestors, createTree, insertChildren, setExpanded} from '../../src/hubv2/tree';
import type {Tree} from '../../src/hubv2/tree';
import type {Framework} from '../../src/hubv2/types';
import {boxesAt} from './boxes';
import {fakeCore} from './fakecore';

/** 1 has 11 and 12, 11 has 111; 2 has 21, and 211 under it; 3 and 4 have nothing. */
const core = fakeCore([{id: 1}, {id: 2}, {id: 3}, {id: 4}, {id: 11, parent: 1}, {id: 12, parent: 1}, {id: 111, parent: 11},
    {id: 21, parent: 2}, {id: 211, parent: 21}]);

/**
 * The tree with some branches read and open.
 *
 * @param {Array} open The branches, each after its parent.
 * @param {number} first How many of the first level were read.
 * @returns {object} The tree.
 */
const treeWith = (open: number[], first: number = 100): Tree => open.reduce((tree, id) =>
    setExpanded(insertChildren(tree, id, core.browse(id, 0, 100)), id, true), createTree(core.browse(0, 0, first)));

/**
 * What says which card stands for a competency, with the tree and then core telling those above it.
 *
 * @param {object} tree The tree.
 * @returns {object} The facts.
 */
const factsOf = (tree: Tree): EndFacts => ({
    drawn: drawnSet(tree), above: (id) => (tree.nodes[id] ? ancestors(tree, id) : core.pathOf(id)),
});

/**
 * The lines, in short: the cards, how many relations and whether an end is not drawn.
 *
 * @param {Array} pairs The relations.
 * @param {object} tree The tree.
 * @returns {Array} Them.
 */
const drawn = (pairs: Pair[], tree: Tree): string[] => relationLines(pairs, factsOf(tree))
    .map(({from, to, pairs: held, away}) => `${from}-${to} ${held.length}${away ? ' away' : ''}`);

describe('which relations are drawn', () => {
    const all: Pair[] = [[1, 2], [1, 3], [2, 3]];

    it.each([
        ['at rest, the current card\'s', {all, lens: false, current: 1, related: [2, 3]}, ['1-2', '1-3']],
        ['with nothing selected, none', {all, lens: false, current: null, related: null}, []],
        ['before its list was read, none', {all, lens: false, current: 1, related: null}, []],
        ['under the lens, all', {all, lens: true, current: null, related: null}, ['1-2', '1-3', '2-3']],
        ['under the lens before the insights were read, the current card\'s', {all: null, lens: true, current: 3, related: [2]},
            ['2-3']],
        ['under the lens, the current card\'s from its own list, which is newer', {all, lens: true, current: 1, related: [4]},
            ['2-3', '1-4']],
        ['under the lens, a current card that was left with none', {all, lens: true, current: 1, related: []}, ['2-3']],
        ['with too many for the map, those of the current card and of the one chosen',
            {all: [...all, [3, 4], [4, 5]], lens: false, first: 3, current: 1, related: [2]}, ['2-3', '3-4', '1-2']],
        ['with the one chosen current and its list not read, its own all the same',
            {all, lens: false, first: 1, current: 1, related: null}, ['1-2', '1-3']],
        ['with the one chosen current, by its list, which is newer', {all, lens: false, first: 1, current: 1, related: [4]},
            ['1-4']],
    ] as const)('%s', (name, facts, expected) => {
        const shown = pairsShown({...facts, all: facts.all as Pair[] | null, related: facts.related as number[] | null});
        expect(shown.map(([a, b]) => `${a}-${b}`)).toEqual(expected);
    });

    it('while a press relates two are all, up to as many as the map is quick with; under the lens they always are', () => {
        const many = (length: number): Pair[] => Array.from({length}, (nothing, index) => [index, index + 1]);
        expect(LINKS_MAX).toBe(5000);
        expect([many(LINKS_MAX), many(LINKS_MAX + 1), null].map((pairs) => drawsAll(pairs, false, true)))
            .toEqual([true, false, true]);
        expect([drawsAll(many(LINKS_MAX + 1), true, true), drawsAll(all, false, false)]).toEqual([true, false]);
        // On a board never: they would cross every column.
        expect([drawsAll(all, true, false, 'board'), drawsAll(all, false, true, 'board')]).toEqual([false, false]);
        // The network is all of them, with no lens and nobody relating two.
        expect(drawsAll(many(LINKS_MAX + 1), false, false, 'network')).toBe(true);
    });

    it('say whom one is related to, by the list of the current one where there is one', () => {
        const facts = {all, current: 2, related: [4]};
        expect([1, 2, 3, null].map((id) => [...relatedOf(id, facts)])).toEqual([[3], [4], [1], []]);
        expect([...relatedOf(1, {all, current: null, related: null})]).toEqual([2, 3]);
        expect([...relatedOf(1, {all: null, current: null, related: null})]).toEqual([]);
    });
});

describe('beside the cards', () => {
    it.each([[false], [true]])('goes the arc of the last column, as far as its middle, and no other (right to left: %s)', (rtl) => {
        const out = rtl ? -1 : 1;
        const boxes = boxesAt({f: {x: 0, y: 0}, c1: {x: 300 * out, y: 0}, c2: {x: 300 * out, y: 900}});
        const lines = placeLines(relationLines([[1, 2]], {drawn: new Set([1, 2]), above: () => []}), boxes, rtl);
        const {cards, over} = besideCards(lines, boxes, rtl);
        expect(cards).toBe(532);
        const [{curve: {middle}}] = lines;
        expect(over).toBe(rtl ? -300 - middle.x : middle.x - 532);
        expect(over).toBeGreaterThan(100);
        // Between two columns there is nothing past the last.
        const inner = placeLines(relationLines([[1, 3]], {drawn: new Set([1]), above: () => []}), boxes, rtl);
        expect(inner).toHaveLength(1);
        expect(besideCards(inner, boxes, rtl).over).toBe(0);
        expect(besideCards([], {}, rtl)).toEqual({cards: 0, over: 0});
    });

    it('are the cards as wide as each is', () => {
        expect(besideCards([], boxesAt({f: {x: 0, y: 0}, c1: {x: 300, y: 0, width: 400}}), false).cards).toBe(700);
    });
});

describe('between which cards', () => {
    it('gives a pair with both ends drawn a line of its own', () => {
        expect(drawn([[11, 12], [11, 2]], treeWith([1]))).toEqual(['c11-c12 1', 'c11-c2 1']);
    });

    it('leads a relation to the nearest card above an end that is not drawn', () => {
        expect(drawn([[3, 211]], treeWith([]))).toEqual(['c3-c2 1 away']);
        expect(drawn([[3, 211]], treeWith([2]))).toEqual(['c3-c21 1 away']);
        expect(drawn([[3, 211]], treeWith([2, 21]))).toEqual(['c3-c211 1']);
    });

    it('makes one line of those that then join the same two cards, beside a pair that does it by itself', () => {
        expect(drawn([[1, 2], [11, 21], [2, 12], [111, 211]], treeWith([]))).toEqual(['c1-c2 1', 'c1-c2 3 away']);
    });

    it('keeps a relation inside one closed branch, as a line of a card with itself', () => {
        expect(drawn([[11, 12]], treeWith([]))).toEqual(['c1-c1 1 away']);
        expect(drawn([[1, 11]], treeWith([]))).toEqual(['c1-c1 1 away']);
    });

    it('leads to the structure\'s card when nothing above it is drawn, or nobody told what is', () => {
        expect(drawn([[1, 3]], treeWith([], 2))).toEqual(['c1-f 1 away']);
        expect(endOf(211, {drawn: new Set([1]), above: () => null})).toBe(FRAMEWORK_ID);
    });

    it('asks once for each competency where it is, however many relations it has', () => {
        const facts = factsOf(treeWith([]));
        const above = jest.fn(facts.above);
        relationLines([[1, 211], [2, 211], [3, 211]], {...facts, above});
        expect(above.mock.calls).toEqual([[211]]);
    });
});

/** A structure for the graph. */
const FRAMEWORK = {id: 1, shortname: 'F', competencycount: 9} as Framework;

/**
 * The lines with their places.
 *
 * @param {Array} pairs The relations.
 * @param {object} tree The tree.
 * @param {boolean} rtl Whether it grows from right to left.
 * @returns {Array} The lines.
 */
const placed = (pairs: Pair[], tree: Tree, rtl: boolean = false) => placeLines(relationLines(pairs, factsOf(tree)), buildGraph({
    tree, framework: FRAMEWORK, selected: null, related: [], rtl,
    labels: {roledescription: '', more: () => ''},
}).boxes, rtl);

describe('the lines\' places', () => {
    it.each([false, true])('has an arc clear of the next column when there is one, right to left %s', (rtl) => {
        const out = (tree: Tree): number => {
            const [{curve}] = placed([[3, 4]], tree, rtl);
            return Math.abs(curve.middle.x - curve.bends[0].x);
        };
        expect(out(treeWith([]))).toBeGreaterThan(24);
        expect(out(treeWith([1]))).toBe(12);
    });

    it.each([false, true])('goes beside the cards that end at one edge, wherever each begins, right to left %s', (rtl) => {
        // A card with two under it that are indented, as a board has them, and one of the next column.
        const row = (y: number, by: number, column = 0) =>
            ({x: rtl ? 0 - column : column + by, y, width: 232 - by, height: 48});
        const boxes = {c1: row(0, 18), c2: row(54, 36), c3: row(108, 54), c4: row(0, 0, 500)};
        const lines = placeLines(relationLines([[1, 2], [1, 3], [1, 4]], {drawn: new Set([1, 2, 3, 4]), above: () => []}),
            boxes, rtl);
        const [near, far, across] = lines.map(({curve}) => curve);
        const side = rtl ? 0 : 232;
        // An arc: both its ends are on that edge. The next column is after it, so it stays short of it, each in a lane of its own.
        expect([near.bends[0].x, near.bends[3].x, far.bends[3].x]).toEqual([side, side, side]);
        expect([near, far].map(({middle}) => Math.abs(middle.x - side))).toEqual([12, 18]);
        expect([across.bends[0].x, across.bends[3].x].sort((a, b) => a - b)).toEqual(rtl ? [-268, 0] : [232, 500]);
    });

    it('leaves out a line whose card has no place', () => {
        expect(placeLines(relationLines([[3, 4]], factsOf(treeWith([]))), boxesAt({c3: {x: 0, y: 0}}), false)).toEqual([]);
    });

    it('takes the lanes in turn for a crowd, without comparing each with every other', () => {
        const boxes = boxesAt(Object.fromEntries(Array.from({length: LINES_MAX + 2}, (nothing, id) =>
            [competencyKey(id), {x: 0, y: id * 100}])));
        const lines = Array.from({length: LINES_MAX + 1}, (nothing, id) =>
            ({key: String(id), from: competencyKey(id), to: competencyKey(id + 1), pairs: [[id, id + 1]] as Pair[], away: false}));
        const reach = (some: typeof lines): number[] =>
            placeLines(some, boxes, false).map(({curve}) => Math.round(curve.middle.x));
        // One after the other they take one lane; in a crowd, three.
        expect(new Set(reach(lines.slice(0, 10))).size).toBe(1);
        expect(new Set(reach(lines)).size).toBe(3);
    });
});

describe('the line a press is on', () => {
    const lines = placed([[1, 2], [3, 4]], treeWith([]));
    const [first, second] = lines;

    it('is the nearest of those within reach', () => {
        const wide = Math.abs(first.curve.middle.y - second.curve.middle.y);
        const between = {x: first.curve.middle.x, y: (first.curve.middle.y + second.curve.middle.y) / 2 - 1};
        expect(linesAt(between, lines, wide)).toEqual([first.key, second.key]);
        expect(linesAt({...between, y: between.y + 2}, lines, wide)).toEqual([second.key, first.key]);
    });

    it.each([1, 0.5])('is within 12 px of the screen at %f', (zoom) => {
        const {x, y} = first.curve.middle;
        const at = (off: number) => linesAt({x: x + off / zoom, y}, lines, REACH / zoom);
        expect(at(11.9)).toEqual([first.key]);
        expect(at(12.1)).toEqual([]);
        expect(REACH).toBe(12);
    });

    it('is none on the tree\'s own lines', () => {
        const tree = treeWith([1]);
        const {boxes} = buildGraph({tree, framework: FRAMEWORK, selected: null, related: [],
            labels: {roledescription: '', more: () => ''}});
        // Half way across the gap, where the tree's line runs down beside the arc from 11 to 12.
        const trunk = {x: boxes.c1.x + 232 + 34, y: boxes.c1.y + 36};
        expect(linesAt(trunk, placed([[11, 12]], tree), REACH)).toEqual([]);
    });

    it('lists a competency\'s from the top down', () => {
        const some = placed([[1, 4], [1, 2], [2, 3], [1, 3]], treeWith([]));
        expect(linesOf(1, some)).toEqual(['1-2', '1-3', '1-4']);
        expect(linesOf(4, some)).toEqual(['1-4']);
    });
});

describe('a crowd', () => {
    // Each with the next, but for the last, which leads to what is not drawn.
    const crowd = (count: number) => {
        const drawnones = new Set(Array.from({length: count}, (nothing, id) => id + 1));
        const boxes = boxesAt(Object.fromEntries([...drawnones].map((id) => [competencyKey(id), {x: 0, y: id * 100}])));
        return placeLines(relationLines(Array.from({length: count}, (nothing, id) => [id + 1, id + 2] as Pair),
            {drawn: drawnones, above: () => [1]}), boxes, false);
    };
    const REST = {current: null, out: new Set<string>()};
    const ids = (lines: ReturnType<typeof crowd>, facts: Parameters<typeof lineEdges>[1]) =>
        lineEdges(lines, facts).map(({id}) => id);
    const parts = (path: string | undefined): string[] => path?.match(/M[^M]+/g) ?? [];

    it('is none up to four hundred lines, each of which is an element of its own', () => {
        const lines = crowd(LINES_MAX);
        expect(crowdOf(lines, REST)).toBeNull();
        expect(ids(lines, REST)).toHaveLength(LINES_MAX);
    });

    it('of one more is every line together, apart those that lead to what is not drawn', () => {
        const lines = crowd(LINES_MAX + 1);
        expect(ids(lines, REST)).toEqual([]);
        const all = crowdOf(lines, REST);
        expect(parts(all?.drawn)).toEqual(lines.slice(0, -1).map(({curve}) => curve.path));
        expect(parts(all?.away)).toEqual([lines[LINES_MAX].curve.path]);
    });

    it.each([
        ['the current one\'s', {...REST, current: 5}, ['l-4-5', 'l-5-6']],
        ['the one\'s chosen first', {...REST, first: 9}, ['l-8-9', 'l-9-10']],
        ['the one whose write is out', {...REST, out: new Set(['7-8'])}, ['l-7-8']],
    ])('leaves %s an element, drawn once', (name, facts, own) => {
        const lines = crowd(LINES_MAX + 1);
        expect(ids(lines, facts)).toEqual(own);
        const rest = parts(crowdOf(lines, facts)?.drawn);
        expect(rest).toHaveLength(LINES_MAX - own.length);
        const paths = lines.filter(({key}) => own.includes(`l-${key}`)).map(({curve}) => curve.path);
        expect(paths.filter((path) => rest.includes(path))).toEqual([]);
    });
});

describe('the lines as edges', () => {
    it('end at the cards\' own handles, under the cards, hear no pointer and are left out of the accessibility tree', () => {
        const [edge] = lineEdges(placed([[1, 2]], treeWith([])), {current: null, out: new Set()});
        expect(edge).toMatchObject({id: 'l-1-2', source: 'c1', target: 'c2', type: 'relation', interactionWidth: 0,
            ariaRole: 'presentation', ariaLabel: null, domAttributes: {'aria-hidden': true}});
        // On the tree's own layer: over the cards a line crosses out the names it passes.
        expect(edge.zIndex).toBeUndefined();
        expect((edge.data as {path: string}).path).toMatch(/^M532,48 C/);
    });

    it('say which lead elsewhere, which are the current card\'s and which are being written', () => {
        const lines = placed([[1, 2], [2, 3], [3, 211]], treeWith([]));
        const looks = (current: number | null, out: string[]) => lineEdges(lines, {current, out: new Set(out)})
            .map(({className}) => [...(className ?? '').matchAll(/--(\w+)/g)].map(([, look]) => look).join());
        expect(looks(null, [])).toEqual(['', '', 'away']);
        expect(looks(2, [pairName(3, 2)])).toEqual(['own', 'own,out', 'away']);
        expect(looks(211, [pairName(3, 211)])).toEqual(['', '', 'away,own,out']);
        // The one chosen while a press relates two keeps its own in a crowd as well.
        expect(lineEdges(lines, {current: 1, first: 3, out: new Set()}).map(({className}) => className?.includes('--own')))
            .toEqual([true, true, true]);
        expect(lineEdges(lines, {current: null, first: null, out: new Set()}).some(({className}) => className?.includes('--own')))
            .toBe(false);
    });
});
