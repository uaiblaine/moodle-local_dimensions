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
 * The network of relations: who is on it, and where each stands.
 *
 * On it are the competencies that are related to another, whatever the tree has open, and no parent. What relations join is a
 * group, and a group is laid in columns: in the middle whoever has the most relations, and everybody else as many columns away
 * as they are steps away, or fewer where a long group is folded. What the group falls into without its middle goes whole to one
 * side or the other. A relation joins two competencies that are as many steps away or one step apart, and two on different
 * sides are never related, or they would be of one part: so a line stays in its column or goes to the next one, and runs under
 * no card.
 *
 * Everybody sees the same drawing of the same relations. Whatever has no order of its own takes the structure's, never the one the
 * relations came in, and only what every engine works out alike is used: + - * /, Math.sqrt() and comparisons.
 *
 * It has no direction, so nothing of it is mirrored in a language written from right to left.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/network
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {competencyKey} from './graph';
import type {Rect} from './keynav';
import {CARD, GRID} from './layout';
import {pairName, pairOf} from './relationlines';
import type {Pair} from './relationlines';

/** How many competencies the network draws at most (get_structure_nodes::MAX_COMPETENCIES has them read in one call). */
export const NETWORK_MAX = 120;

/**
 * The network's measures, in the map's pixels: the card, which has room for its domain besides its name; from one column and
 * one row to the next; between two groups; and how much wider than tall all of them are together.
 */
export const NETWORK = {
    width: CARD.width, height: 88, column: GRID.columnWidth, row: GRID.rowHeight, across: 96, down: 72, shape: 1.6,
};

/** How many times the columns of a group are put in order. */
const PASSES = 8;

/** How many columns a group may have however few cards tall it is: that many are seen whole at half their size. */
const LONGEST = 7;

/** What decides who is on the network. */
export type NetworkFacts = {
    // The branch it is of, null for the whole structure.
    only: number | null,
    // Whom those drawn are the nearest to where not all of them are: whoever it was centred on as it was entered, whoever is
    // current since; null for nobody.
    centre: number | null,
};

/** Who is on the network. */
export type NetworkItems = {
    // Those drawn, in the structure's order; the groups they are in, by the first of each; and the relations between them.
    ids: number[],
    groups: number[][],
    pairs: Pair[],
    // Those drawn that are not of the branch it is of, and are related to one that is.
    outside: ReadonlySet<number>,
    // How many are drawn, of how many; and whom they are the nearest to, null when they are all there.
    shown: number,
    total: number,
    centre: number | null,
};

/** The network, laid: the boxes by the cards' keys; and each group's columns from left to right, each from top to bottom. */
export type NetworkPlan = {boxes: Record<string, Rect>, columns: number[][][]};

/** Whom each is related to, in the order of the cards. */
type Neighbours = ReadonlyMap<number, number[]>;

/** The columns of a group, each the steps that stand in it one under the other; and which of them is the middle one. */
type Columns = {columns: number[][][], middle: number};

/**
 * The relations each once, the lower id first whichever came first, without any of a competency to itself.
 *
 * @param {Array} pairs The relations.
 * @returns {Array} The relations.
 */
const eachOnce = (pairs: Pair[]): Pair[] =>
    [...new Map(pairs.filter(([a, b]) => a !== b).map((pair) => [pairName(...pair), pairOf(...pair)])).values()];

/**
 * Whom each of some competencies is related to among them.
 *
 * @param {Array} ids The competencies, in their order.
 * @param {Array} pairs The relations, each once.
 * @returns {Map} The others of each, in that order.
 */
const neighboursOf = (ids: number[], pairs: Pair[]): Neighbours => {
    const place = new Map(ids.map((id, index) => [id, index]));
    const others = new Map(ids.map((id): [number, number[]] => [id, []]));
    pairs.filter((pair) => pair.every((id) => place.has(id))).forEach(([a, b]) => {
        (others.get(a) as number[]).push(b);
        (others.get(b) as number[]).push(a);
    });
    others.forEach((list) => list.sort((one, other) => (place.get(one) as number) - (place.get(other) as number)));
    return others;
};

/**
 * Those that relations lead to from one competency, by how many steps they are away: itself first, then those one step away.
 *
 * @param {number} start The competency.
 * @param {Map} neighbours Whom each is related to.
 * @param {Function} may Whether a competency is gone through; everybody when not said.
 * @returns {Array} The steps, each with those that many away.
 */
const stepsFrom = (start: number, neighbours: Neighbours, may: (id: number) => boolean = () => true): number[][] => {
    const seen = new Set([start]);
    const steps: number[][] = [];
    for (let front = [start]; front.length > 0;) {
        steps.push(front);
        const next: number[] = [];
        front.forEach((id) => neighbours.get(id)?.forEach((other) => {
            if (!seen.has(other) && may(other)) {
                seen.add(other);
                next.push(other);
            }
        }));
        front = next;
    }
    return steps;
};

/**
 * What relations join.
 *
 * @param {Array} ids The competencies, in their order.
 * @param {Map} neighbours Whom each is related to.
 * @returns {Array} The groups, by the first of each, with theirs in the same order.
 */
const groupsOf = (ids: number[], neighbours: Neighbours): number[][] => {
    const groupof = new Map<number, number[]>();
    const groups: number[][] = [];
    ids.forEach((id) => {
        if (!groupof.has(id)) {
            const group: number[] = [];
            groups.push(group);
            stepsFrom(id, neighbours).flat().forEach((other) => groupof.set(other, group));
        }
        groupof.get(id)?.push(id);
    });
    return groups;
};

/**
 * Compare two ways from the top of the structure: the one above first, then by the ids along them.
 *
 * @param {Array} one A way.
 * @param {Array} other Another.
 * @returns {number} Below 0 where the first comes first, above it where the other does.
 */
const byWay = (one: number[], other: number[]): number => {
    const at = one.findIndex((id, index) => id !== other[index]);
    return at < 0 || at >= other.length ? one.length - other.length : one[at] - other[at];
};

/**
 * Those that are drawn where not all of them can be: the group of whoever is in the middle, then the others that fit whole,
 * those that are nearest in the structure first. Of a group that does not fit by itself, those that are fewest steps away.
 *
 * @param {number} centre Who is in the middle.
 * @param {Array} groups The groups.
 * @param {Map} neighbours Whom each is related to.
 * @param {Function} wayTo The way from the top of the structure to a competency, itself the last.
 * @returns {Set} Them.
 */
const nearestTo = (centre: number, groups: number[][], neighbours: Neighbours, wayTo: (id: number) => number[]): Set<number> => {
    const way = wayTo(centre);
    // How many of those above them a group has in common with the middle, at the most.
    const common = new Map(groups.map((group) => [group, group.reduce((most, id) => {
        const other = wayTo(id);
        const parts = way.findIndex((above, index) => above !== other[index]);
        return Math.max(most, parts < 0 ? way.length : parts);
    }, 0)]));
    const own = groups.find((group) => group.includes(centre)) as number[];
    const others = groups.filter((group) => group !== own)
        .sort((one, other) => (common.get(other) as number) - (common.get(one) as number));
    const steps = new Map(stepsFrom(centre, neighbours).flatMap((step, away) => step.map((id): [number, number] => [id, away])));
    const drawn = new Set([...own].sort((one, other) => (steps.get(one) as number) - (steps.get(other) as number))
        .slice(0, NETWORK_MAX));
    others.forEach((group) => {
        if (drawn.size + group.length <= NETWORK_MAX) {
            group.forEach((id) => drawn.add(id));
        }
    });
    return drawn;
};

/**
 * Who is on the network.
 *
 * Of one branch: those of it that are related to another, and those they are related to outside it.
 *
 * @param {Array} pairs The relations.
 * @param {Map} above Those above each competency that has one, the first level first (insights.ts `paths`).
 * @param {object} facts What decides besides.
 * @returns {object} Them.
 */
export const networkItems = (pairs: Pair[], above: ReadonlyMap<number, number[]>, {only, centre}: NetworkFacts): NetworkItems => {
    /**
     * The way from the top of the structure to a competency.
     *
     * @param {number} id The competency.
     * @returns {Array} Those above it, and itself.
     */
    const wayTo = (id: number): number[] => [...above.get(id) ?? [], id];
    /**
     * Whether a competency is of the branch the network is of.
     *
     * @param {number} id The competency.
     * @returns {boolean} Whether it is.
     */
    const isInside = (id: number): boolean => only === null || wayTo(id).includes(only);
    const all = eachOnce(pairs);
    const ways = new Map(all.filter((pair) => pair.some(isInside)).flat().map((id) => [id, wayTo(id)]));
    const related = [...ways.keys()].sort((one, other) => byWay(ways.get(one) as number[], ways.get(other) as number[]));
    const neighbours = neighboursOf(related, all);
    const isWhole = related.length <= NETWORK_MAX;
    const middle = centre !== null && ways.has(centre) ? centre : related[0];
    const drawn = isWhole ? new Set(related) : nearestTo(middle, groupsOf(related, neighbours), neighbours, wayTo);
    const ids = related.filter((id) => drawn.has(id));
    const between = all.filter(([a, b]) => drawn.has(a) && drawn.has(b));
    return {
        ids, groups: groupsOf(ids, neighboursOf(ids, between)), pairs: between,
        outside: new Set(ids.filter((id) => !isInside(id))),
        shown: ids.length, total: related.length, centre: isWhole ? null : middle,
    };
};

/**
 * One side of a group with the steps that follow one another in one column for as long as it has room for them. The first
 * column ends where the next one begins, at the foot, and that one ends at the top: a chain goes on right beside where it left
 * off.
 *
 * @param {Array} steps The steps of the side, from the middle outwards.
 * @param {number} most How many cards a column has room for; a step that has more has one to itself.
 * @returns {Array} The columns, from the middle outwards.
 */
const foldedBy = (steps: number[][], most: number): number[][][] => {
    const columns: number[][][] = [];
    steps.forEach((step) => {
        const last = columns[columns.length - 1];
        if (last && last.flat().length + step.length <= most) {
            last.push(step);
        } else {
            columns.push([step]);
        }
    });
    return columns.map((column, index) => (index % 2 === 0 ? column : column.reverse()));
};

/**
 * The columns of a group: whoever has the most relations in the middle, and each of the parts the others fall into without them
 * whole on one side, as many columns away as steps.
 *
 * A chain of forty would be seen whole only where nothing of it can be read. A group that has more columns than its tallest one
 * has cards is folded: steps of few that follow one another share a column, of as few as it takes. Two that are related are one
 * step apart at the most, so they are still in one column or in the next.
 *
 * @param {Array} group The group, in the order of the cards.
 * @param {Map} neighbours Whom each is related to.
 * @returns {object} The columns from left to right, each step in the order of the cards; and which of them is the middle.
 */
const columnsOf = (group: number[], neighbours: Neighbours): Columns => {
    /**
     * How many relations one has.
     *
     * @param {number} id The competency.
     * @returns {number} How many.
     */
    const count = (id: number): number => (neighbours.get(id) as number[]).length;
    const middle = group.reduce((most, id) => (count(id) > count(most) ? id : most));
    const taken = new Set<number>();
    const parts: number[][] = [];
    (neighbours.get(middle) as number[]).forEach((id) => {
        if (!taken.has(id)) {
            const part = stepsFrom(id, neighbours, (other) => other !== middle).flat();
            part.forEach((other) => taken.add(other));
            parts.push(part);
        }
    });
    const [atend, atstart] = [new Set<number>(), new Set<number>()];
    parts.sort((one, other) => other.length - one.length).forEach((part) => {
        const side = atend.size <= atstart.size ? atend : atstart;
        part.forEach((id) => side.add(id));
    });
    const place = new Map(group.map((id, index) => [id, index]));
    const [end, start] = [atend, atstart].map((side) => stepsFrom(middle, neighbours, (id) => side.has(id)).slice(1)
        .map((step) => step.sort((one, other) => (place.get(one) as number) - (place.get(other) as number))));
    // With room for none each step has a column to itself.
    for (let most = 0; ; most++) {
        const [after, before] = [foldedBy(end, most), foldedBy(start, most)];
        const columns = [...before.reverse(), [[middle]], ...after];
        const tallest = columns.reduce((tall, column) => Math.max(tall, column.flat().length), 0);
        if (columns.length <= Math.max(LONGEST, tallest)) {
            return {columns, middle: before.length};
        }
    }
};

/**
 * Put the cards of each step in the order that has the fewest lines cross: each at the mean height of those it is related to
 * outside its step, over and over, one way and the other.
 *
 * @param {object} group The columns.
 * @param {Map} neighbours Whom each is related to.
 * @returns {Array} The columns, each from top to bottom.
 */
const inOrder = ({columns, middle}: Columns, neighbours: Neighbours): number[][] => {
    const laid = columns.map((column) => column.map((step) => [...step]));
    const stepof = new Map(laid.flat().flatMap((step) => step.map((id): [number, number[]] => [id, step])));
    const height = new Map<number, number>();
    /**
     * Note how high each of a column stands, with the column's middle at 0.
     *
     * @param {Array} column The column.
     * @returns {void}
     */
    const settle = (column: number[][]): void => {
        const ids = column.flat();
        ids.forEach((id, row) => height.set(id, row - (ids.length - 1) / 2));
    };
    laid.forEach(settle);
    const order = laid.map((column, index) => index).sort((one, other) => Math.abs(one - middle) - Math.abs(other - middle));
    for (let pass = 0; pass < PASSES; pass++) {
        (pass % 2 === 0 ? order : [...order].reverse()).forEach((index) => laid[index].forEach((step) => {
            const mean = new Map(step.map((id) => {
                const others = (neighbours.get(id) as number[]).filter((other) => stepof.get(other) !== step);
                const sum = others.reduce((total, other) => total + (height.get(other) as number), 0);
                return [id, others.length > 0 ? sum / others.length : height.get(id) as number];
            }));
            step.sort((one, other) => (mean.get(one) as number) - (mean.get(other) as number));
            settle(laid[index]);
        }));
    }
    return laid.map((column) => column.flat());
};

/**
 * Lay the network.
 *
 * @param {Array} ids Those on it, in the structure's order.
 * @param {Array} pairs The relations; those of anybody else count for nothing.
 * @returns {object} The network.
 */
export const networkLayout = (ids: number[], pairs: Pair[]): NetworkPlan => {
    const neighbours = neighboursOf(ids, eachOnce(pairs));
    const groups = groupsOf(ids, neighbours).map((group) => {
        const columns = inOrder(columnsOf(group, neighbours), neighbours);
        const tallest = columns.reduce((most, column) => Math.max(most, column.length), 0);
        return {columns, tallest, width: (columns.length - 1) * NETWORK.column + NETWORK.width,
            height: (tallest - 1) * NETWORK.row + NETWORK.height};
    });
    const area = groups.reduce((sum, {width, height}) => sum + (width + NETWORK.across) * (height + NETWORK.down), 0);
    const wide = groups.reduce((most, {width}) => Math.max(most, width), Math.sqrt(area * NETWORK.shape));
    const boxes: Record<string, Rect> = {};
    let [x, y, tall] = [0, 0, 0];
    groups.forEach(({columns, tallest, width, height}) => {
        if (x > 0 && x + width > wide) {
            [x, y, tall] = [0, y + tall + NETWORK.down, 0];
        }
        columns.forEach((column, across) => column.forEach((id, row) => {
            boxes[competencyKey(id)] = {
                x: x + across * NETWORK.column, y: y + (row + (tallest - column.length) / 2) * NETWORK.row,
                width: NETWORK.width, height: NETWORK.height,
            };
        }));
        x += width + NETWORK.across;
        tall = Math.max(tall, height);
    });
    return {boxes, columns: groups.map(({columns}) => columns)};
};
