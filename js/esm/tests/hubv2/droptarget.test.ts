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
 * Tests for where a dragged row would land, and that "Move to…" reaches every place a drag reaches.
 *
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {
    CLIMB, EDGE_PULL, EDGE_STEP, cueOf, dropTarget, edgeStep, meansEdge, opensOnRest, pointAt,
} from '../../src/hubv2/droptarget';
import type {Pointed, Target} from '../../src/hubv2/droptarget';
import {parentChoices} from '../../src/hubv2/moveparents';
import {moveAsk, runMove} from '../../src/hubv2/moves';
import type {Place} from '../../src/hubv2/movesteps';
import {outlineRows} from '../../src/hubv2/outlinerows';
import {positionControl} from '../../src/hubv2/placeoptions';
import {ROOT, createTree, failBranch, insertChildren, replaceNode, setExpanded} from '../../src/hubv2/tree';
import type {Tree} from '../../src/hubv2/tree';
import {fakeCore} from './fakecore';
import type {FakeCore, Seed} from './fakecore';

/**
 * The rows, all open but 3:
 *   0 the framework, 1 A(1), 2 A1(11), 3 A2(12), 4 A21(121), 5 A22(122), 6 B(2), 7 C(3) closed with one child, 8 D(4).
 */
const SEEDS: Seed[] = [{id: 1}, {id: 2}, {id: 3}, {id: 4}, {id: 11, parent: 1}, {id: 12, parent: 1}, {id: 121, parent: 12},
    {id: 122, parent: 12}, {id: 31, parent: 3}];

/**
 * A tree with some branches open.
 *
 * @param {object} core The copy of core.
 * @param {Array} open The open ones, each after its parent.
 * @param {number} page How many children are loaded.
 * @returns {object} The tree.
 */
const treeOf = (core: FakeCore, open: number[], page: number = 25): Tree => open.reduce((tree, id) =>
    setExpanded(insertChildren(tree, id, core.browse(id, 0, page)), id, true), createTree(core.browse(ROOT, 0, page)));

const tree = treeOf(fakeCore(SEEDS), [1, 12]);
const rows = outlineRows(tree, 'Framework');

/**
 * The target of a competency over a row.
 *
 * @param {number} source The competency.
 * @param {number} row The row.
 * @param {number} ratio How far down it.
 * @param {number} climb How far the pointer went towards the start since it reached the bottom.
 * @returns {object} The target.
 */
const over = (source: number, row: number, ratio: number, climb: number = 0): Target =>
    dropTarget(rows, tree, source, {row, ratio, climb});

const [TOP, MIDDLE, BOTTOM] = [0.1, 0.5, 0.9];

/** Before, inside and after, in short: what a target says. */
type Said = [parent: number, position: number | 'last', after: number | null, before: number | null];

/**
 * A place target in short.
 *
 * @param {Array} said The place.
 * @param {Array|null} line The line's row and level.
 * @param {number} inside The parent's row.
 * @param {number|null} total How many children the parent would have.
 * @returns {object} The target.
 */
const place = (
    [parent, position, after, before]: Said,
    line: [number, number] | null,
    inside: number,
    total: number | null,
): Target => ({
    kind: 'place', place: {parent, position, after, before}, line: line && {row: line[0], level: line[1]}, inside, total,
});

describe('where a drop lands', () => {
    it('knows its rows', () => {
        expect(rows.map((row) => row.id)).toEqual([0, 1, 11, 12, 121, 122, 2, 3, 4]);
    });

    it.each<[string, number, number, number, Target]>([
        ['the top of a row: before it, under its parent', 2, 3, TOP, place([1, 1, 11, 12], [2, 3], 1, 3)],
        ['the top of a first child: the start of its parent', 2, 2, TOP, place([1, 0, null, 11], [1, 3], 1, 3)],
        ['the middle: inside, last', 11, 6, MIDDLE, place([2, 'last', null, null], null, 6, 1)],
        ['the middle of an open parent: after its children', 2, 3, MIDDLE, place([12, 'last', 122, null], null, 3, 3)],
        ['the middle of a closed parent never read: its own number says how many it has', 11, 7, MIDDLE,
            place([3, 'last', null, null], null, 7, 2)],
        ['the bottom of an open parent: its first child', 2, 3, BOTTOM, place([12, 0, null, 121], [3, 4], 3, 3)],
        ['the bottom of any other row: after it', 2, 2, BOTTOM, place([1, 1, 11, 12], [2, 3], 1, 3)],
        ['the bottom of a last child: after it, at its own level', 2, 5, BOTTOM, place([12, 2, 122, null], [5, 4], 3, 3)],
        ['the framework\'s row, top: the first level, last', 11, 0, TOP, place([0, 'last', 4, null], null, 0, 5)],
        ['the framework\'s row, middle: the same', 11, 0, MIDDLE, place([0, 'last', 4, null], null, 0, 5)],
        ['the framework\'s row, bottom: the first level, first', 11, 0, BOTTOM, place([0, 0, null, 1], [0, 2], 0, 5)],
        ['the bottom of the last row: after it', 11, 8, BOTTOM, place([0, 4, 4, null], [8, 2], 0, 5)],
    ])('%s', (name, source, row, ratio, target) => {
        expect(over(source, row, ratio)).toEqual(target);
    });

    it('takes thirty, forty and thirty hundredths of a row', () => {
        expect([0, 0.29, 0.3, 0.69, 0.7, 1].map((ratio) => (over(2, 2, ratio) as {place: Place}).place)).toEqual([
            ...[0, 1].map(() => ({parent: 1, position: 0, after: null, before: 11})),
            ...[0, 1].map(() => ({parent: 11, position: 'last', after: null, before: null})),
            ...[0, 1].map(() => ({parent: 1, position: 1, after: 11, before: 12})),
        ]);
    });

    it('under the last row is the first level, last, and outside the list is nothing', () => {
        expect(dropTarget(rows, tree, 11, 'below')).toEqual(place([0, 'last', 4, null], null, 0, 5));
        expect(dropTarget(rows, tree, 11, null)).toEqual({kind: 'none'});
        expect(over(11, 99, MIDDLE)).toEqual({kind: 'none'});
    });

    it('is refused inside itself, on every row below it, and its own row is never red', () => {
        for (const [row, ratio] of [[4, TOP], [4, MIDDLE], [4, BOTTOM], [5, TOP], [5, MIDDLE], [5, BOTTOM]]) {
            expect(over(12, row, ratio)).toEqual({kind: 'refused'});
        }
        for (const ratio of [TOP, MIDDLE, BOTTOM]) {
            expect(over(12, 3, ratio)).toEqual({kind: 'same'});
            expect(over(11, 2, ratio)).toEqual({kind: 'same'});
        }
        // The same rows take another competency.
        expect(over(2, 4, MIDDLE).kind).toBe('place');
    });

    it('is the same place on the near side of both neighbours, and inside its parent when it is the last', () => {
        expect(over(11, 3, TOP)).toEqual({kind: 'same'});
        expect(over(121, 5, TOP)).toEqual({kind: 'same'});
        expect(over(122, 4, BOTTOM)).toEqual({kind: 'same'});
        expect(over(122, 3, MIDDLE)).toEqual({kind: 'same'});
        expect(over(4, 0, MIDDLE)).toEqual({kind: 'same'});
        expect(dropTarget(rows, tree, 4, 'below')).toEqual({kind: 'same'});
        expect(over(121, 3, MIDDLE)).toEqual(place([12, 'last', 122, null], null, 3, 2));
    });

    it('counts the place without the competency itself', () => {
        expect(over(1, 7, BOTTOM)).toEqual(place([0, 2, 3, 4], [7, 2], 0, 4));
        expect(over(4, 6, TOP)).toEqual(place([0, 1, 1, 2], [5, 2], 0, 4));
    });
});

describe('the level under the last row of a branch', () => {
    it('climbs one for each sixteen pixels towards the start, held between the next row\'s level and its own', () => {
        const levels = [-40, 0, CLIMB - 1, CLIMB, 2 * CLIMB - 1, 2 * CLIMB, 9 * CLIMB].map((climb) =>
            (over(4, 5, BOTTOM, climb) as {line: {level: number}}).line.level);
        expect(levels).toEqual([4, 4, 4, 3, 3, 2, 2]);
        expect(over(4, 5, BOTTOM, CLIMB)).toEqual(place([1, 2, 12, null], [5, 3], 1, 3));
        expect(over(4, 5, BOTTOM, 2 * CLIMB)).toEqual(place([0, 1, 1, 2], [5, 2], 0, 4));
        // Its next sibling is drawn under it: there is no other level.
        expect(over(4, 4, BOTTOM, 9 * CLIMB)).toEqual(place([12, 1, 121, 122], [4, 4], 3, 3));
    });

    it('lets the last child leave its branch from its own row, and the last row under an open one', () => {
        expect(over(122, 5, BOTTOM)).toEqual({kind: 'same'});
        expect(over(122, 5, BOTTOM, CLIMB)).toEqual(place([1, 2, 12, null], [5, 3], 1, 3));
        expect(over(12, 5, BOTTOM, CLIMB)).toEqual({kind: 'same'});
        expect(over(12, 5, BOTTOM, 2 * CLIMB)).toEqual(place([0, 1, 1, 2], [5, 2], 0, 5));
    });

    it('is counted from where the pointer reached the bottom, wherever that was', () => {
        const entered = pointAt(null, 5, BOTTOM, 220);
        expect(entered.pointed).toEqual({row: 5, ratio: BOTTOM, climb: 0});
        const gone = pointAt(entered.gap, 5, 0.8, 200);
        expect(gone.pointed).toEqual({row: 5, ratio: 0.8, climb: 20});
        // Another row, or the middle of this one, begins again.
        expect(pointAt(gone.gap, 4, BOTTOM, 200).pointed).toMatchObject({climb: 0});
        const left = pointAt(gone.gap, 5, MIDDLE, 180);
        expect(left).toEqual({gap: null, pointed: {row: 5, ratio: MIDDLE, climb: 0}});
        expect(pointAt(left.gap, 5, BOTTOM, 180).pointed).toMatchObject({climb: 0});
    });
});

describe('a branch loaded in part', () => {
    const core = fakeCore([{id: 1}, {id: 2}, ...Array.from({length: 300}, (none, index) => ({id: 1000 + index, parent: 1}))]);
    const part = treeOf(core, [1]);
    const partrows = outlineRows(part, 'Framework');
    const more = partrows.findIndex((row) => row.kind === 'more');

    it('counts with the branch\'s total, and "load more" is after the last one loaded', () => {
        const target = place([1, 25, 1024, null], [more - 1, 3], 1, 301);
        for (const ratio of [TOP, MIDDLE, BOTTOM]) {
            expect(dropTarget(partrows, part, 2, {row: more, ratio, climb: 0})).toEqual(target);
        }
        expect(dropTarget(partrows, part, 2, {row: more - 1, ratio: BOTTOM, climb: 90})).toEqual(target);
        expect(dropTarget(partrows, part, 1024, {row: more, ratio: MIDDLE, climb: 0})).toEqual({kind: 'same'});
        // Inside, last: the last one is not known, and it is not where the last one loaded is.
        expect(dropTarget(partrows, part, 1024, {row: 1, ratio: MIDDLE, climb: 0})).toEqual(
            place([1, 'last', null, null], null, 1, 300));
    });

    it('is no place on the row of a branch that was lost, whose parent takes a drop all the same', () => {
        const lost = failBranch(createTree(fakeCore(SEEDS).browse(ROOT, 0, 25)), 3);
        const lostrows = outlineRows(lost, 'Framework');
        const at = lostrows.findIndex((row) => row.key === 'm3');
        [TOP, MIDDLE, BOTTOM].forEach((ratio) =>
            expect(dropTarget(lostrows, lost, 2, {row: at, ratio, climb: 0})).toEqual({kind: 'none'}));
        expect(dropTarget(lostrows, lost, 2, {row: at - 1, ratio: MIDDLE, climb: 0}))
            .toMatchObject({kind: 'place', place: {parent: 3, position: 'last'}});
        // The branch is not read, and its own number says how many it would have.
        const inside = {row: at - 1, ratio: BOTTOM, climb: 0};
        expect(dropTarget(lostrows, lost, 2, inside))
            .toMatchObject({kind: 'place', place: {parent: 3, position: 0}, total: 2});
        const untold = replaceNode(lost, {...lost.nodes[3], childcount: undefined});
        expect(dropTarget(lostrows, untold, 2, inside))
            .toMatchObject({kind: 'place', place: {parent: 3, position: 0}, total: null});
    });

    it('is refused at the "load more" of the competency itself', () => {
        expect(dropTarget(partrows, part, 1, {row: more, ratio: MIDDLE, climb: 0})).toEqual({kind: 'refused'});
    });

    it('goes on under a pointer that rests on "load more"', () => {
        expect(opensOnRest(partrows, part, 2, {row: more, ratio: TOP, climb: 0})).toEqual({kind: 'more', parent: 1});
        expect(opensOnRest(partrows, part, 1, {row: more, ratio: TOP, climb: 0})).toBeNull();
    });
});

describe('resting on a row', () => {
    it.each<[string, number, Pointed, unknown]>([
        ['opens a closed branch', 11, {row: 7, ratio: MIDDLE, climb: 0}, {kind: 'open', parent: 3}],
        ['not by its edge', 11, {row: 7, ratio: BOTTOM, climb: 0}, null],
        ['nor one that is open', 11, {row: 3, ratio: MIDDLE, climb: 0}, null],
        ['nor a row without children', 11, {row: 6, ratio: MIDDLE, climb: 0}, null],
        ['nor the one that is dragged', 3, {row: 7, ratio: MIDDLE, climb: 0}, null],
        ['nor the framework', 11, {row: 0, ratio: MIDDLE, climb: 0}, null],
        ['nor the room under the rows', 11, 'below', null],
        ['nor outside', 11, null, null],
    ])('%s', (name, source, pointed, opened) => {
        expect(opensOnRest(rows, tree, source, pointed)).toEqual(opened);
    });

    it('scrolls near an edge and past it, and not between them', () => {
        expect([60, 100, 131, 132, 300, 468, 469, 500, 540].map((y) => Math.sign(edgeStep(y, 100, 500)))).toEqual(
            [-1, -1, -1, 0, 0, 0, 1, 1, 1]);
        expect(edgeStep(480, 100, 500)).toBe(EDGE_STEP);
        // A list lower than both zones goes to the nearer edge.
        expect([105, 135].map((y) => edgeStep(y, 100, 140))).toEqual([-EDGE_STEP, EDGE_STEP]);
    });

    it('means to scroll only once it has gone towards the edge, wherever it was pressed', () => {
        /**
         * Whether a pointer pressed at one height and now at another means it.
         *
         * @param {number} from Where it was pressed.
         * @param {number} y Where it is.
         * @returns {boolean} Whether it does.
         */
        const means = (from: number, y: number): boolean =>
            meansEdge({high: Math.min(from, y), low: Math.max(from, y)}, y, 100, 500);
        expect([300, 480].map((y) => means(300, y))).toEqual([false, true]);
        // Pressed 14 pixels above the foot: a hand that trembles, one that goes up, one that pulls down.
        expect([492, 470, 486 + EDGE_PULL - 1, 486 + EDGE_PULL].map((y) => means(486, y))).toEqual([false, false, false, true]);
        expect([110, 130, 114 - EDGE_PULL].map((y) => means(114, y))).toEqual([false, false, true]);
        // Pressed just outside the zone, a tremble takes it in.
        expect([[466, 472], [466, 466 + EDGE_PULL], [134, 128], [134, 134 - EDGE_PULL]].map(([from, y]) => means(from, y)))
            .toEqual([false, true, false, true]);
        // From the farthest it was from the edge since, not from the press.
        expect(meansEdge({high: 460, low: 490}, 478, 100, 500)).toBe(true);
        expect(meansEdge({high: 110, low: 140}, 122, 100, 500)).toBe(true);
    });
});

describe('a drag and "Move to…"', () => {
    /** The branches read whole, as the dialogue reads the one that is chosen. */
    const open = treeOf(fakeCore(SEEDS), [1, 12, 3]);
    const openrows = outlineRows(open, 'Framework');

    /**
     * Every place a drag of a competency reaches: each row, each part of it, each level.
     *
     * @param {number} source The competency.
     * @returns {Array} The places.
     */
    const dragged = (source: number): Place[] => {
        const spots: Pointed[] = ['below', ...openrows.flatMap((none, row) => [TOP, MIDDLE, BOTTOM].flatMap((ratio) =>
            [0, 1, 2, 3].map((steps) => ({row, ratio, climb: steps * CLIMB}))))];
        return spots.flatMap((spot) => {
            const target = dropTarget(openrows, open, source, spot);
            return target.kind === 'place' ? [target.place] : [];
        });
    };

    /**
     * Every place the dialogue offers a competency, but the one it has.
     *
     * @param {number} source The competency.
     * @returns {Array} The places.
     */
    const offered = (source: number): Place[] => parentChoices(open, [1, 12, 3], source, 'Top')
        .filter((choice) => choice.current || !choice.disabled).flatMap((choice) => {
            const ids = open.branches[choice.id]?.ids ?? [];
            const children = {items: ids.map((id) => ({id, name: `C${id}`})), total: ids.length};
            const control = positionControl(choice.id, children, [source], ids.includes(source) ? [ids.indexOf(source)] : []);
            return control.kind !== 'list' ? [] : control.options
                .filter((option) => !(choice.current && option.number === control.chosen)).map((option) => option.place);
        });

    /**
     * The order core has after each of some moves, each on a tree of its own.
     *
     * @param {number} source The competency.
     * @param {Array} places The places.
     * @returns {Promise} Resolves with the distinct ends, sorted.
     */
    const ends = async(source: number, places: Place[]): Promise<string[]> => {
        const found = new Set<string>();
        for (const where of places) {
            const core = fakeCore(SEEDS);
            const outcome = await runMove(moveAsk(open, source, where), core.deps);
            expect(outcome.kind).toBe('moved');
            const parent = core.parentOf(source) as number;
            found.add(`${parent}: ${core.order(parent).join(' ')}`);
        }
        return [...found].sort();
    };

    it.each([1, 2, 3, 4, 11, 12, 121, 122, 31])('reach the same places with %i, and leave core in one order', async(source) => {
        const bydrag = await ends(source, dragged(source));
        expect(bydrag.length).toBeGreaterThan(3);
        expect(await ends(source, offered(source))).toEqual(bydrag);
    });
});

describe('what stays drawn of a drop while its move is out', () => {
    it('is what the drag showed, for every place it reaches', () => {
        const spots = rows.flatMap((row, index) => [[TOP, 0], [MIDDLE, 0], [BOTTOM, 0], [BOTTOM, CLIMB], [BOTTOM, CLIMB * 2]]
            .map(([ratio, climb]) => [index, ratio, climb]));
        const places = [1, 11, 12, 121, 2, 3, 4].flatMap((source) => spots.map((spot) => over(source, spot[0], spot[1], spot[2])))
            .flatMap((target) => (target.kind === 'place' ? [target] : []));
        expect(places.length).toBeGreaterThan(200);
        places.forEach(({place: asked, line, inside}) => expect(cueOf(rows, asked)).toEqual({line, inside}));
    });

    it('is nothing of a sibling or a parent that is not drawn', () => {
        expect(cueOf(rows, {parent: 1, position: 7, after: 999, before: null})).toEqual({line: null, inside: 1});
        expect(cueOf(rows, {parent: 31, position: 0, after: null, before: null})).toEqual({line: null, inside: null});
    });
});
