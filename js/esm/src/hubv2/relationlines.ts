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
 * Which relations the map draws, between which cards, and the one a press is on.
 *
 * At rest they are the current card's; under the lens, and while a press relates two, all of the structure's, but for a structure
 * with so many that the map would be slow, and on a board (drawsAll()): then those of the current card and of the one chosen. A
 * relation whose end is not drawn leads to the nearest card above it that is, so a closed branch hides none: those that then join
 * the same two cards are one line, which knows how many it stands for. A pair with both ends drawn is always a line of its own.
 *
 * What is drawn of a line depends on the cards' places too, so that comes after (placeLines()). A crowd of lines is drawn thin and
 * without dashes, which is what a browser takes long for, and as one path (crowdOf()): an element for each is what it takes longest
 * for.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/relationlines
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {EDGE, FRAMEWORK_ID, competencyKey} from './graph';
import type {CanvasEdge} from './graph';
import type {Rect} from './keynav';
import type {Point} from './layout';
import type {Drawn} from './mapview';
import {curveOf, distanceTo, endEdge, lanesOf} from './relationline';
import type {Arc, Curve, Lane} from './relationline';

/** Two related competencies, the lower id first, as core stores them. */
export type Pair = [number, number];

/** With more lines than this drawn they are a crowd. */
export const LINES_MAX = 400;

/**
 * With more relations than this in the structure, not all are drawn while a press relates two: where each lies is worked out again
 * as a branch opens. Drawn as one they cost no frame of their own, for twice as many as these too.
 */
export const LINKS_MAX = 5000;

/** How near a line a press has to be, in pixels of the screen. */
export const REACH = 12;

/** One line: the cards it joins, one card twice for a relation inside a closed branch, and the relations it stands for. */
export type RelationLine = {
    key: string,
    from: string,
    to: string,
    pairs: Pair[],
    // Whether an end of them is not drawn.
    away: boolean,
};

/** A line with its place. */
export type PlacedLine = RelationLine & {curve: Curve};

/**
 * A pair by two ids in any order.
 *
 * @param {number} one A competency.
 * @param {number} other The other.
 * @returns {Array} The pair.
 */
export const pairOf = (one: number, other: number): Pair => (one < other ? [one, other] : [other, one]);

/**
 * The two of a pair as a write asks for them: the first one's list is read with it, so that is the current competency where it is
 * one of the two.
 *
 * @param {Array} pair The pair.
 * @param {number|null} current The current competency, null for none.
 * @returns {Array} The two.
 */
export const currentFirst = (pair: Pair, current: number | null): Pair => (pair[1] === current ? [pair[1], pair[0]] : pair);

/** What decides which relations are drawn. */
export type ShownFacts = {
    // Every pair of the structure's, null while nobody read them.
    all: Pair[] | null,
    // Whether all of them are drawn (drawsAll()), and the one chosen while a press relates two, whose own are; none when not said.
    lens: boolean,
    first?: number | null,
    // The current competency and what it is related to, null while that is not read.
    current: number | null,
    related: number[] | null,
};

/**
 * The relations drawn. The current card's come from its own list, which is the freshest: what the structure's answer still says of
 * it is left out once the list was read.
 *
 * @param {object} facts What decides.
 * @returns {Array} The pairs, each once.
 */
export const pairsShown = ({all, lens, first = null, current, related}: ShownFacts): Pair[] => {
    const own = current === null || related === null ? [] : related.filter((id) => id !== current).map((id) => pairOf(current, id));
    if (all === null || (!lens && first === null)) {
        return own;
    }
    const others = current !== null && related !== null ? all.filter(([a, b]) => a !== current && b !== current) : all;
    return [...(lens ? others : others.filter((pair) => pair.includes(first as number))), ...own];
};

/**
 * Whether all of the structure's relations are drawn.
 *
 * @param {Array|null} all Every pair, null while nobody read them.
 * @param {boolean} lens Whether the lens of the relations is on, which is asked for by its name.
 * @param {boolean} linking Whether a press relates two.
 * @param {string} way How the map is drawn: a board has none of them, since they would cross its every column, and a network all.
 * @returns {boolean} Whether they are.
 */
export const drawsAll = (all: Pair[] | null, lens: boolean, linking: boolean, way: Drawn = 'columns'): boolean =>
    way === 'network' || (way === 'columns' && (lens || (linking && (all?.length ?? 0) <= LINKS_MAX)));

/**
 * Whom a competency is related to, as far as the page knows: what its lines are drawn from.
 *
 * @param {number|null} id The competency, null for none.
 * @param {object} facts What decides which relations are drawn.
 * @returns {Set} The others.
 */
export const relatedOf = (id: number | null, facts: Omit<ShownFacts, 'lens' | 'first'>): Set<number> => (id === null ? new Set()
    : new Set(pairsShown({...facts, lens: true}).filter((pair) => pair.includes(id)).map(([a, b]) => (a === id ? b : a))));

/** What says which card stands for a competency. */
export type EndFacts = {
    // The competencies drawn.
    drawn: Set<number>,
    // Those above one, the first level first; null when nobody told.
    above: (id: number) => number[] | null,
};

/**
 * The card that stands for a competency: its own, or the nearest drawn above it, or the structure's.
 *
 * @param {number} id The competency.
 * @param {object} facts What says it.
 * @returns {string} The card's key.
 */
export const endOf = (id: number, {drawn, above}: EndFacts): string => {
    if (drawn.has(id)) {
        return competencyKey(id);
    }
    const near = [...above(id) ?? []].reverse().find((other) => drawn.has(other));
    return near === undefined ? FRAMEWORK_ID : competencyKey(near);
};

/**
 * The lines of the relations drawn.
 *
 * @param {Array} pairs The relations.
 * @param {object} facts What says which card stands for each end.
 * @returns {Array} The lines, in the relations' order.
 */
export const relationLines = (pairs: Pair[], facts: EndFacts): RelationLine[] => {
    const lines = new Map<string, RelationLine>();
    const ends = new Map<number, string>();
    /**
     * The card of an end, worked out once.
     *
     * @param {number} id The competency.
     * @returns {string} The card's key.
     */
    const cardOf = (id: number): string => {
        const known = ends.get(id) ?? endOf(id, facts);
        ends.set(id, known);
        return known;
    };
    pairs.forEach((pair) => {
        const [a, b] = pair;
        const [from, to] = [cardOf(a), cardOf(b)];
        const away = !facts.drawn.has(a) || !facts.drawn.has(b);
        const key = away ? [from, to].sort().join('~') : `${a}-${b}`;
        const line = lines.get(key);
        if (line) {
            line.pairs.push(pair);
        } else {
            lines.set(key, {key, from, to, pairs: [pair], away});
        }
    });
    return [...lines.values()];
};

/**
 * The lanes of the lines between two cards of one column, column by column.
 *
 * @param {Array} lines The lines.
 * @param {object} boxes The cards' boxes, by key.
 * @param {boolean} rtl Whether the tree grows from right to left.
 * @returns {Map} The lanes, by the line's key.
 */
const lanesIn = (lines: RelationLine[], boxes: Record<string, Rect>, rtl: boolean): Map<string, Lane> => {
    const columns = new Map<number, Arc[]>();
    lines.forEach(({key, from, to}) => {
        const [a, b] = [boxes[from], boxes[to]];
        const edge = endEdge(a, rtl);
        if (from !== to && edge === endEdge(b, rtl)) {
            columns.set(edge, [...columns.get(edge) ?? [], {key, from: a.y, to: b.y}]);
        }
    });
    return new Map([...columns.values()].flatMap((arcs) => [...lanesOf(arcs)]));
};

/**
 * The lines with their places. One whose card has no place yet is left out.
 *
 * @param {Array} lines The lines.
 * @param {object} boxes The cards' boxes, by key.
 * @param {boolean} rtl Whether the tree grows from right to left.
 * @returns {Array} The lines.
 */
export const placeLines = (lines: RelationLine[], boxes: Record<string, Rect>, rtl: boolean): PlacedLine[] => {
    const known = lines.filter(({from, to}) => boxes[from] && boxes[to]);
    // Where the last column ends: past any other there is one more.
    const last = Object.values(boxes).map((box) => endEdge(box, rtl))
        .reduce((most, edge) => (rtl ? Math.min(most, edge) : Math.max(most, edge)), rtl ? Infinity : -Infinity);
    const lanes = known.length > LINES_MAX ? null : lanesIn(known, boxes, rtl);
    return known.map((line, index) => ({
        ...line,
        curve: curveOf(boxes[line.from], boxes[line.to], {
            rtl, away: line.away,
            followed: endEdge(boxes[line.from], rtl) !== last,
            lane: lanes ? lanes.get(line.key) ?? 0 : (index % 3) as Lane,
        }),
    }));
};

/**
 * What the lines take past the last column, and how wide the cards are together: what frames the whole tree counts the cards alone.
 * Only an arc goes there, and its middle is the furthest it goes.
 *
 * @param {Array} lines The lines.
 * @param {object} boxes The cards' boxes, by key.
 * @param {boolean} rtl Whether the tree grows from right to left.
 * @returns {object} How wide the cards are, and how far the widest line goes past them, 0 for none.
 */
export const besideCards = (lines: PlacedLine[], boxes: Record<string, Rect>, rtl: boolean): {cards: number, over: number} => {
    // One by one: a map may have thousands of either, and a call takes only so many arguments.
    const [from, to] = Object.values(boxes).reduce(([least, most], {x, width}) => [Math.min(least, x), Math.max(most, x + width)],
        [Infinity, -Infinity]);
    const over = lines.reduce((most, {curve: {middle}}) => Math.max(most, rtl ? from - middle.x : middle.x - to), 0);
    return {cards: Math.max(0, to - from), over};
};

/**
 * The lines a point is on, the nearest first.
 *
 * @param {object} point The point, in the map's own measure.
 * @param {Array} lines The lines.
 * @param {number} reach How far off a line still counts, in the same measure.
 * @returns {Array} The lines' keys.
 */
export const linesAt = (point: Point, lines: PlacedLine[], reach: number): string[] => lines
    .filter(({curve: {box}}) => point.x >= box.x - reach && point.x <= box.x + box.width + reach
        && point.y >= box.y - reach && point.y <= box.y + box.height + reach)
    .map(({key, curve}) => ({key, far: distanceTo(point, curve)}))
    .filter(({far}) => far <= reach)
    .sort((one, other) => one.far - other.far)
    .map(({key}) => key);

/**
 * The line of a pair that no map draws, for the toolbar that undoes it: where it stands, it has no place of its own.
 *
 * @param {Array} pair The pair.
 * @returns {object} The line.
 */
export const loneLine = (pair: Pair): PlacedLine => ({
    key: pairName(...pair), from: competencyKey(pair[0]), to: competencyKey(pair[1]), pairs: [pair], away: false,
    curve: {path: '', middle: {x: 0, y: 0}, bends: [{x: 0, y: 0}, {x: 0, y: 0}, {x: 0, y: 0}, {x: 0, y: 0}],
        box: {x: 0, y: 0, width: 0, height: 0}},
});

/**
 * The lines of one competency's relations, from the top of the map down.
 *
 * @param {number} id The competency.
 * @param {Array} lines The lines.
 * @returns {Array} The lines' keys.
 */
export const linesOf = (id: number, lines: PlacedLine[]): string[] => lines
    .filter(({pairs}) => pairs.some((pair) => pair.includes(id)))
    .sort((one, other) => one.curve.middle.y - other.curve.middle.y)
    .map(({key}) => key);

/**
 * What makes a line look other than the rest: the current competency, the one chosen while a press relates two, and the pairs whose
 * write is out.
 */
export type EdgeFacts = {current: number | null, first?: number | null, out: ReadonlySet<string>};

/**
 * What names a pair whichever way round it is asked for.
 *
 * @param {number} one A competency.
 * @param {number} other The other.
 * @returns {string} The name.
 */
export const pairName = (one: number, other: number): string => pairOf(one, other).join('-');

/**
 * Whether a line is of one of some competencies.
 *
 * @param {object} line The line.
 * @param {Array} ids The competencies, null for none.
 * @returns {boolean} Whether it is.
 */
const isOf = ({pairs}: RelationLine, ids: (number | null)[]): boolean =>
    ids.some((id) => id !== null && pairs.some((pair) => pair.includes(id)));

/**
 * Whether the write of a line's relation is out.
 *
 * @param {object} line The line.
 * @param {Set} out The pairs whose write is.
 * @returns {boolean} Whether it is.
 */
const isOut = ({pairs}: RelationLine, out: ReadonlySet<string>): boolean => pairs.length === 1 && out.has(pairName(...pairs[0]));

/** The lines of a crowd as the path that draws them, and that of those which lead to what is not drawn; '' for none. */
export type Crowd = {drawn: string, away: string};

/**
 * Which lines keep a look of their own among so many: those of the current competency and of the one chosen, and those whose write
 * is out. With fewer they all do.
 *
 * @param {Array} lines The lines.
 * @param {object} facts What makes one look other than the rest.
 * @returns {Array} The lines.
 */
const ownLines = (lines: PlacedLine[], {current, first = null, out}: EdgeFacts): PlacedLine[] => (lines.length > LINES_MAX
    ? lines.filter((line) => isOf(line, [current, first]) || isOut(line, out)) : lines);

/**
 * The rest of a crowd, drawn together.
 *
 * @param {Array} lines The lines.
 * @param {object} facts What makes one look other than the rest.
 * @returns {object|null} The crowd, null where the lines are none.
 */
export const crowdOf = (lines: PlacedLine[], facts: EdgeFacts): Crowd | null => {
    if (lines.length <= LINES_MAX) {
        return null;
    }
    const own = new Set(ownLines(lines, facts));
    const rest = lines.filter((line) => !own.has(line));
    /**
     * One path for some of them.
     *
     * @param {boolean} away Whether they are those that lead to what is not drawn.
     * @returns {string} The path.
     */
    const pathOf = (away: boolean): string => rest.filter((line) => line.away === away).map(({curve}) => curve.path).join('');
    return {drawn: pathOf(false), away: pathOf(true)};
};

/**
 * The lines as React Flow takes them, after the tree's: all of them, or of a crowd those that keep their own look.
 *
 * @param {Array} lines The lines.
 * @param {object} facts What makes one look other than the rest.
 * @returns {Array} The edges.
 */
export const lineEdges = (lines: PlacedLine[], facts: EdgeFacts): CanvasEdge[] => ownLines(lines, facts).map((line) => {
    const {key, from, to, away, curve} = line;
    // Each written whole, as the stylesheet has it.
    const looks: [boolean, string][] = [
        [true, 'local-dimensions-hubv2-edge-relation'],
        [away, 'local-dimensions-hubv2-edge-relation--away'],
        // In a crowd the lines of the current card, and of the one chosen, keep their look.
        [isOf(line, [facts.current, facts.first ?? null]), 'local-dimensions-hubv2-edge-relation--own'],
        [isOut(line, facts.out), 'local-dimensions-hubv2-edge-relation--out'],
    ];
    return {
        id: `l-${key}`, source: from, target: to, type: 'relation', data: {path: curve.path},
        className: looks.filter(([on]) => on).map(([, look]) => look).join(' '),
        ...EDGE,
    };
});
