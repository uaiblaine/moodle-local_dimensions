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
 * Who is on the network of relations, and where each stands.
 *
 * @module     local_dimensions/hubv2/tests/network
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {NETWORK, NETWORK_MAX, networkItems, networkLayout} from '../../src/hubv2/network';
import type {NetworkItems, NetworkPlan} from '../../src/hubv2/network';
import type {Pair} from '../../src/hubv2/relationlines';
import {chanceOf, graphOf, shuffled} from './graphs';

/**
 * Relations that join each to the next.
 *
 * @param {Array} ids The competencies.
 * @returns {Array} The relations.
 */
const chain = (ids: number[]): Pair[] => ids.slice(1).map((id, index) => [ids[index], id]);

/**
 * Some numbers in a row.
 *
 * @param {number} from The first.
 * @param {number} many How many.
 * @returns {Array} They.
 */
const row = (from: number, many: number): number[] => Array.from({length: many}, (nothing, index) => from + index);

/** The same relations, in another order and each told from the other end. */
const turned = (pairs: Pair[], seed: number): Pair[] => shuffled(pairs, chanceOf(seed)).map(([a, b]) => [b, a]);

/** Two hundred graphs, each of its own seed. */
const GRAPHS = row(1, 200).map((seed) => ({seed, ...graphOf(chanceOf(seed))}));

/**
 * The column each stands in, by the group and by its place in it.
 *
 * @param {object} plan The network.
 * @returns {Map} The group's number and the column's.
 */
const placesOf = ({columns}: NetworkPlan): Map<number, [number, number]> => new Map(columns.flatMap((group, at) =>
    group.flatMap((column, across) => column.map((id): [number, [number, number]] => [id, [at, across]]))));

describe('the layout of the network', () => {
    it('has a box for each of two hundred graphs\' competencies, and no two that touch', () => {
        const touching = GRAPHS.flatMap(({seed, ids, pairs}) => {
            const boxes = Object.values(networkLayout(ids, pairs).boxes);
            expect([seed, boxes.length]).toEqual([seed, ids.length]);
            return boxes.flatMap((one, index) => boxes.slice(index + 1).filter((other) =>
                Math.abs(one.x - other.x) < NETWORK.width && Math.abs(one.y - other.y) < NETWORK.height).map(() => seed));
        });
        expect(touching).toEqual([]);
    });

    it('has every line of them stay in its column or go to the next, by the columns and by the boxes', () => {
        let lines = 0;
        const far = GRAPHS.flatMap(({seed, ids, pairs}) => {
            const plan = networkLayout(ids, pairs);
            const places = placesOf(plan);
            return pairs.filter(([a, b]) => {
                lines++;
                const [[one, from], [other, to]] = [places.get(a) as [number, number], places.get(b) as [number, number]];
                const gap = Math.abs(plan.boxes[`c${a}`].x - plan.boxes[`c${b}`].x);
                return one !== other || Math.abs(from - to) > 1 || (gap !== 0 && gap !== NETWORK.column);
            }).map((pair) => [seed, ...pair]);
        });
        expect(far).toEqual([]);
        // The control: there are lines to tell of, and groups of more than three columns, where one could go further.
        expect(lines).toBeGreaterThan(5000);
        expect(GRAPHS.filter(({ids, pairs}) => networkLayout(ids, pairs).columns.some((group) => group.length > 3)).length)
            .toBeGreaterThan(100);
    });

    it('is the same whatever order the relations come in, and whichever of the two is told first', () => {
        GRAPHS.forEach(({seed, ids, pairs}) => {
            expect([seed, networkLayout(ids, turned(pairs, seed + 1000))]).toEqual([seed, networkLayout(ids, pairs)]);
        });
        // The control: the order of the cards does count, so that something could have been told apart.
        expect(GRAPHS.some(({ids, pairs}) => JSON.stringify(networkLayout([...ids].reverse(), pairs))
            !== JSON.stringify(networkLayout(ids, pairs)))).toBe(true);
    });

    it('works with what every engine works out alike', () => {
        const spies = (['random', 'sin', 'cos', 'tan', 'atan2', 'pow', 'hypot', 'exp', 'log', 'cbrt'] as const).map((name) =>
            jest.spyOn(Math, name).mockImplementation(() => {
                throw new Error(name);
            }));
        try {
            const ids = row(1000, 300);
            const cut = networkItems(chain(ids), new Map(ids.map((id) => [id, [id % 7]])), {only: null, centre: 1150});
            expect(() => networkLayout(cut.ids, cut.pairs)).not.toThrow();
        } finally {
            spies.forEach((spy) => spy.mockRestore());
        }
    });

    it('puts whoever has the most relations in the middle, and each part whole on one side, the larger at the end', () => {
        // Without 5 there are 1-2-3, 4, and 6-7; 6 is as far from 5 as 1 is.
        const pairs: Pair[] = [[5, 1], [1, 2], [2, 3], [5, 4], [5, 6], [6, 7]];
        expect(networkLayout(row(1, 7), pairs).columns).toEqual([[[7], [4, 6], [5], [1], [2], [3]]]);
        // Of two with as many, the first of the structure.
        expect(networkLayout([4, 3, 2, 1], chain([1, 2, 3, 4])).columns).toEqual([[[4], [3], [2], [1]]]);
    });

    it('stands each beside those it is related to, so that no two lines of a ladder cross', () => {
        // The order of the cards alone would cross them all.
        const pairs: Pair[] = [[1, 2], [1, 3], [1, 4], [2, 13], [3, 12], [4, 11], [1, 5]];
        expect(networkLayout([1, 2, 3, 4, 5, 11, 12, 13], pairs).columns[0].slice(-2)).toEqual([[4, 2], [11, 13]]);
    });

    it('lays each group apart, by the first of each, in lines, and a pair as two cards side by side', () => {
        const {boxes, columns} = networkLayout([1, 2, 3, 4, 5, 6, 7, 8], [[7, 8], [3, 4], [1, 2], [5, 6]]);
        expect(columns).toEqual([[[1], [2]], [[3], [4]], [[5], [6]], [[7], [8]]]);
        const {width, height, column, across, down} = NETWORK;
        expect(boxes.c1).toEqual({x: 0, y: 0, width, height});
        expect(boxes.c2).toEqual({x: column, y: 0, width, height});
        // The next group in the same line, or under it: never closer than the gaps.
        expect([boxes.c3.x, boxes.c3.y]).toEqual([0, height + down]);
        expect(across).toBeGreaterThan(column - width);
    });

    it('folds a chain of forty, one after another all the way, and leaves one of seven as it is', () => {
        const ids = row(1, 40);
        const {columns: [group]} = networkLayout(ids, chain(ids));
        expect(group.length).toBeLessThanOrEqual(7);
        // Down one column and up the next, from the middle's on.
        const middle = group.findIndex((column) => column.length === 1 && column[0] === 2);
        const after = group.slice(middle + 1).flatMap((column, index) => (index % 2 === 0 ? column : [...column].reverse()));
        expect([...group[middle - 1], ...group[middle], ...after]).toEqual(ids);
        expect(networkLayout(row(1, 7), chain(row(1, 7))).columns[0]).toHaveLength(7);
    });

    it('has nothing for nobody', () => {
        expect(networkLayout([], [])).toEqual({boxes: {}, columns: []});
    });
});

describe('who is on the network', () => {
    const all = {only: null, centre: null};
    /** Those above each: 1 and 2 are domains. */
    const above = new Map([[1, []], [2, []], [11, [1]], [12, [1]], [111, [1, 11]], [21, [2]], [22, [2]], [9, [2]]]);

    it('is everybody with a relation, in the structure\'s order, whatever the relations came in', () => {
        const pairs: Pair[] = [[9, 22], [12, 111], [2, 11], [11, 111]];
        const items = networkItems(pairs, above, all);
        expect(items.ids).toEqual([11, 111, 12, 2, 9, 22]);
        expect(items.groups).toEqual([[11, 111, 12, 2], [9, 22]]);
        expect([items.shown, items.total, items.centre, items.outside.size]).toEqual([6, 6, null, 0]);
        const other = networkItems(turned([...pairs, [22, 9], [11, 11]], 3), above, all);
        expect([other.ids, other.groups, other.pairs.length]).toEqual([items.ids, items.groups, 4]);
        expect(networkItems([], above, all)).toEqual({ids: [], groups: [], pairs: [], outside: new Set(), shown: 0, total: 0,
            centre: null});
    });

    it('is, of one branch, those of it and whom they are related to outside, who are told apart', () => {
        // 21 and 22 are of the other branch; 9 is related to nobody of this one.
        const items = networkItems([[111, 21], [11, 22], [21, 22], [9, 22], [12, 111]], above, {only: 1, centre: null});
        expect(items.ids).toEqual([11, 111, 12, 21, 22]);
        expect([...items.outside]).toEqual([21, 22]);
        // The relation of the two outside is there as well, since both are.
        expect(items.pairs).toHaveLength(4);
        expect(items.total).toBe(5);
    });

    /** What is told of a cut. */
    const told = ({shown, total, centre}: NetworkItems) => [shown, total, centre];

    it('is a hundred and twenty at most, of one group those that are the fewest steps away', () => {
        // A chain, whose order is its own: 60 steps to the one side of the centre, 59 to the other, by the order.
        const ids = row(1000, 300);
        const items = networkItems(turned(chain(ids), 5), new Map(), {only: null, centre: 1150});
        expect(items.ids).toEqual(row(1090, 120));
        expect([told(items), items.groups.length, items.pairs.length]).toEqual([[120, 300, 1150], 1, 119]);
        // One fewer than too many is not cut, and the centre says nothing then.
        expect(told(networkItems(chain(row(1, NETWORK_MAX)), new Map(), {only: null, centre: 50}))).toEqual([120, 120, null]);
    });

    it('is the centre\'s group and the others that fit whole, those nearest in the structure first', () => {
        // The order is A, B, C, D, E; the centre is of C, which is of domain 2 with D; E is of the same part of it.
        const groups = {A: row(100, 70), B: row(200, 30), C: row(300, 50), D: row(400, 60), E: row(500, 12)};
        const ways = {A: [1], B: [1], C: [2, 7], D: [2, 8], E: [2, 7]};
        const paths = new Map(Object.entries(groups).flatMap(([name, ids]) =>
            ids.map((id): [number, number[]] => [id, ways[name as keyof typeof ways]])));
        const pairs = Object.values(groups).flatMap(chain);
        const items = networkItems(turned(pairs, 7), paths, {only: null, centre: 320});
        // E, of the same part, then D, which fails to fit by two, then the others in their order: A does not fit, and B does.
        expect(items.groups.map(([first, ...rest]) => [first, rest.length + 1])).toEqual([[200, 30], [300, 50], [500, 12]]);
        expect(told(items)).toEqual([92, 222, 320]);
        // Whoever has no relation any more is nobody's centre: the first of the structure is, and is told.
        expect(told(networkItems(pairs, paths, {only: null, centre: 9999}))).toEqual([112, 222, 100]);
        expect(told(networkItems(pairs, paths, all))[2]).toBe(100);
    });
});
