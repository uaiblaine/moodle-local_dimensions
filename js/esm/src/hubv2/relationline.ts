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
 * The shape of a relation's line between two cards of the map.
 *
 * It knows boxes and nothing of the tree, so whatever places the cards can hand it theirs. The line passes under the cards, as the
 * tree's lines do; between two cards of one column, which are those that end at one edge, it is an arc beside them. Where another
 * column follows, the arc stays short of the middle of the gap, on which the tree's own lines run down: a cubic goes out three
 * quarters of its handles.
 *
 * Its points are worked out only for who asks, which is a press or the pointer over a line that may be near: a map may draw
 * thousands of lines.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/relationline
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {Rect} from './keynav';
import type {Point} from './layout';

/** Which of the places side by side an arc has, the nearest to the cards first. */
export type Lane = 0 | 1 | 2;

/** The line: what draws it, its middle, its four points as a cubic has them, and the least box that holds them. */
export type Curve = {path: string, middle: Point, bends: [Point, Point, Point, Point], box: Rect};

/** How the line goes, besides its two cards. */
export type CurveFacts = {
    rtl: boolean,
    // Whether a card is drawn in the column after the one both cards are in.
    followed: boolean,
    lane: Lane,
    // Whether an end of it is not drawn, so that it leads to a card above that one.
    away: boolean,
};

/** How far the ends are off the middle of a card's side, where the tree's line ends, in pixels; and off the card's corners. */
const OFF_MIDDLE = 12;
const OFF_CORNER = 8;

/** The handles of an arc in the gap, by lane, in pixels: it goes out 12, 18 and 24 of the 34 to the tree's own line. */
const GAP_HANDLES = [16, 24, 32];

/** The handles of an arc with nothing beside it: the least, what the height between the ends adds at most, and what a lane does. */
const WIDE = {least: 34, share: 0.22, most: 150, lane: 8};

/** The handles of the line of a card with itself, and where on the card's side it begins and ends. */
const LOOP = {handle: 24, from: 0.3, to: 0.7};

/** How many pieces a line is looked at in. */
const PIECES = 24;

/**
 * A point of a cubic.
 *
 * @param {Array} bends Its four points.
 * @param {number} at How far along it, from 0 to 1.
 * @returns {object} The point.
 */
const pointOf = ([a, b, c, d]: Curve['bends'], at: number): Point => {
    const left = 1 - at;
    const [wa, wb, wc, wd] = [left ** 3, 3 * left * left * at, 3 * left * at * at, at ** 3];
    return {x: wa * a.x + wb * b.x + wc * c.x + wd * d.x, y: wa * a.y + wb * b.y + wc * c.y + wd * d.y};
};

/**
 * The points of a line, from one end to the other.
 *
 * @param {object} curve The line.
 * @returns {Array} The points.
 */
export const pointsOf = ({bends}: Pick<Curve, 'bends'>): Point[] =>
    Array.from({length: PIECES + 1}, (nothing, index) => pointOf(bends, index / PIECES));

/**
 * A line by its four points.
 *
 * @param {Array} bends The points.
 * @returns {object} The line.
 */
const curveBy = (bends: Curve['bends']): Curve => {
    const [a, b, c, d] = bends;
    const xs = bends.map(({x}) => x);
    const ys = bends.map(({y}) => y);
    const [x, y] = [Math.min(...xs), Math.min(...ys)];
    return {
        path: `M${a.x},${a.y} C${b.x},${b.y} ${c.x},${c.y} ${d.x},${d.y}`,
        middle: pointOf(bends, 0.5), bends,
        // A cubic never leaves what its four points span.
        box: {x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y},
    };
};

/**
 * The height at which a line ends on a card's side: under the middle, or over it for one that leads to what is not drawn, so that
 * it lies neither on the tree's line nor on the other kind.
 *
 * @param {object} box The card.
 * @param {boolean} away Whether it leads to what is not drawn.
 * @returns {number} The height.
 */
const endOn = ({y, height}: Rect, away: boolean): number => {
    const middle = y + height / 2 + (away ? -OFF_MIDDLE : OFF_MIDDLE);
    return Math.min(Math.max(middle, y + OFF_CORNER), y + height - OFF_CORNER);
};

/**
 * Where a card ends, on the side the children are at. Two that end at one edge are of one column, wherever each begins.
 *
 * @param {object} box The card.
 * @param {boolean} rtl Whether the tree grows from right to left.
 * @returns {number} The edge.
 */
export const endEdge = ({x, width}: Rect, rtl: boolean): number => (rtl ? x : x + width);

/**
 * The line between two cards, or of one with itself.
 *
 * @param {object} a A card.
 * @param {object} b The other, or the same.
 * @param {object} how How it goes.
 * @returns {object} The line.
 */
export const curveOf = (a: Rect, b: Rect, {rtl, followed, lane, away}: CurveFacts): Curve => {
    const out = rtl ? -1 : 1;
    // The side the children are at: the right one, the left in a tree that grows from right to left.
    const side = endEdge(a, rtl);
    if (a.x === b.x && a.y === b.y) {
        const [from, to] = [a.y + a.height * LOOP.from, a.y + a.height * LOOP.to];
        const bend = side + out * LOOP.handle;
        return curveBy([{x: side, y: from}, {x: bend, y: from}, {x: bend, y: to}, {x: side, y: to}]);
    }
    const [ya, yb] = [endOn(a, away), endOn(b, away)];
    if (side === endEdge(b, rtl)) {
        const wide = WIDE.least + Math.min(WIDE.most, Math.abs(yb - ya) * WIDE.share) + WIDE.lane * lane;
        const bend = side + out * (followed ? GAP_HANDLES[lane] : wide);
        return curveBy([{x: side, y: ya}, {x: bend, y: ya}, {x: bend, y: yb}, {x: side, y: yb}]);
    }
    const [first, second] = a.x < b.x ? [a, b] : [b, a];
    const [from, to] = [first.x + first.width, second.x];
    const [yfrom, yto] = [endOn(first, away), endOn(second, away)];
    const handle = Math.max(WIDE.least, (to - from) / 2);
    return curveBy([{x: from, y: yfrom}, {x: from + handle, y: yfrom}, {x: to - handle, y: yto}, {x: to, y: yto}]);
};

/** An arc of one column: its two ends' heights, whichever comes first. */
export type Arc = {key: string, from: number, to: number};

/**
 * The lane of each arc of one column: the shortest first, each in the first lane where none lies beside it. A fourth one shares
 * the third lane, since the gap has no more.
 *
 * @param {Array} arcs The arcs.
 * @returns {Map} The lanes, by key.
 */
export const lanesOf = (arcs: Arc[]): Map<string, Lane> => {
    const lanes = new Map<string, Lane>();
    const taken: [number, number][][] = [[], [], []];
    arcs.map(({key, from, to}) => ({key, top: Math.min(from, to), foot: Math.max(from, to)}))
        .sort((one, other) => (one.foot - one.top) - (other.foot - other.top) || one.top - other.top)
        .forEach(({key, top, foot}) => {
            const free = taken.findIndex((held) => held.every(([begin, end]) => foot <= begin || top >= end));
            const lane = (free < 0 ? 2 : free) as Lane;
            taken[lane].push([top, foot]);
            lanes.set(key, lane);
        });
    return lanes;
};

/**
 * How far a point is from a line.
 *
 * @param {object} point The point.
 * @param {object} curve The line.
 * @returns {number} The distance.
 */
export const distanceTo = (point: Point, curve: Pick<Curve, 'bends'>): number => {
    const points = pointsOf(curve);
    let least = Infinity;
    for (let index = 1; index < points.length; index++) {
        const [a, b] = [points[index - 1], points[index]];
        const [dx, dy] = [b.x - a.x, b.y - a.y];
        const length = dx * dx + dy * dy;
        const along = length === 0 ? 0 : Math.min(1, Math.max(0, ((point.x - a.x) * dx + (point.y - a.y) * dy) / length));
        least = Math.min(least, Math.hypot(point.x - a.x - along * dx, point.y - a.y - along * dy));
    }
    return least;
};
