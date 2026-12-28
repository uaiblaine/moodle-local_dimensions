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
 * The line somebody draws from one card of the map to another while a press links two: which card it is over, where it leaves the
 * one it began on, and how the map moves under it near an edge; how a child is joined to the card that can be its parent; and on
 * which sides of a card what a press on it does is told.
 *
 * A card, the dots on its sides and 8 px round it are one place to aim at, for the press and for the end alike: the dots stand half
 * outside the card, and a hand that means one lands beside it.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/connector
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {CARD} from './graph';
import type {Rect, Viewport} from './keynav';
import type {Point} from './layout';
import type {MapMeasure} from './useframing';

/** How far round a card counts as the card, in the map's own pixels: the stylesheet gives the cards as much. */
export const ROUND = 8;

/**
 * The room the words by the pointer, and those under a card, ask for, in pixels: where there is less they stand on the other side,
 * or over it.
 */
export const WORDS = {wide: 304, high: 72};

/** How near an edge of what is seen the map begins to move, and how far it does at most each sixtieth of a second, in pixels. */
export const EDGE_ZONE = 40;
export const EDGE_STEP = 12;

/**
 * How long the pointer has been near an edge before the map moves, in milliseconds: a card that stands there would go from under
 * whoever means to let go on it.
 */
export const EDGE_WAIT = 300;

/** How much ground is shown past the outermost card, in pixels: the map moves for a card that is further out, and no more. */
const PAST = 48;

/** A part of the window. */
export type Sides = {left: number, right: number, top: number, bottom: number};

/**
 * How far a point is from a card, 0 inside it.
 *
 * @param {object} point The point.
 * @param {object} at The card's place.
 * @returns {number} The distance, by the side that is further.
 */
const farFrom = (point: Point, at: Point): number => Math.max(
    at.x - point.x, point.x - at.x - CARD.width, at.y - point.y, point.y - at.y - CARD.height, 0
);

/**
 * The card a point is on, or right beside.
 *
 * @param {object} point The point, in the map's own measure.
 * @param {object} positions The cards' places, by key.
 * @returns {string|null} The card's key, the nearest of two, null for none.
 */
export const cardNear = (point: Point, positions: Record<string, Point>): string | null => {
    const near = Object.keys(positions).map((key) => ({key, far: farFrom(point, positions[key])}))
        .filter(({far}) => far <= ROUND).sort((one, other) => one.far - other.far);
    return near[0]?.key ?? null;
};

/**
 * Where a line leaves a card on its way to a point: on its edge, straight from its middle.
 *
 * @param {object} card The card's box.
 * @param {object} to The point.
 * @returns {object|null} The place, null when the point is inside the card.
 */
export const edgePoint = ({x, y, width, height}: Rect, to: Point): Point | null => {
    const middle = {x: x + width / 2, y: y + height / 2};
    const [dx, dy] = [to.x - middle.x, to.y - middle.y];
    // How much of the way is inside the card.
    const inside = Math.min(width / 2 / Math.abs(dx), height / 2 / Math.abs(dy));
    return inside >= 1 ? null : {x: middle.x + dx * inside, y: middle.y + dy * inside};
};

/** How far a line of the hierarchy goes straight out of a card before it turns, and how round it turns, in the map's own pixels. */
const OUT = 20;
const TURN = 6;

/** A way through some points, and its two ends. */
export type Joint = {path: string, from: Point, to: Point};

/**
 * A way with round corners.
 *
 * @param {Array} points Its corners, the ends among them.
 * @param {number} turn How round.
 * @returns {string} The path of a drawing.
 */
const roundPath = (points: Point[], turn: number): string => points.map((at, index) => {
    const [before, after] = [points[index - 1], points[index + 1]];
    if (!before || !after) {
        return `${before ? 'L' : 'M'}${at.x} ${at.y}`;
    }
    /**
     * The place on the way from the corner to one of its neighbours where the turn begins.
     *
     * @param {object} other The neighbour.
     * @returns {string} The place.
     */
    const towards = (other: Point): string => {
        const far = Math.hypot(other.x - at.x, other.y - at.y);
        const part = far === 0 ? 0 : Math.min(turn, far / 2) / far;
        return `${at.x + (other.x - at.x) * part} ${at.y + (other.y - at.y) * part}`;
    };
    return `L${towards(before)}Q${at.x} ${at.y} ${towards(after)}`;
}).join('');

/**
 * How a child is joined to the card that would be its parent, as the hierarchy draws it: from the side a card's parent is on to the
 * side its children are on, with corners.
 *
 * @param {object} child The child's box.
 * @param {object} parent The parent's.
 * @param {boolean} rtl Whether the map grows to the left.
 * @param {number} zoom How large the map is drawn.
 * @returns {object} The way.
 */
export const jointOf = (child: Rect, parent: Rect, rtl: boolean, zoom: number): Joint => {
    const way = rtl ? -1 : 1;
    const from = {x: rtl ? child.x + child.width : child.x, y: child.y + child.height / 2};
    const to = {x: rtl ? parent.x : parent.x + parent.width, y: parent.y + parent.height / 2};
    const out = OUT * zoom;
    const [leaves, comes] = [from.x - out * way, to.x + out * way];
    const middle = (from.x + to.x) / 2;
    // Where the parent is not on the child's near side the way goes round, between the two or, side by side, under both.
    const between = Math.abs(from.y - to.y) > child.height ? (from.y + to.y) / 2
        : Math.max(child.y + child.height, parent.y + parent.height) + out / 2;
    const corners = (leaves - comes) * way >= 0 ? [{x: middle, y: from.y}, {x: middle, y: to.y}]
        : [{x: leaves, y: from.y}, {x: leaves, y: between}, {x: comes, y: between}, {x: comes, y: to.y}];
    return {path: roundPath([from, ...corners, to], TURN * zoom), from, to};
};

/**
 * How far the map moves along one direction.
 *
 * @param {number} at The pointer.
 * @param {number} from Where what is seen begins.
 * @param {number} to Where it ends.
 * @param {Array} cards Where the cards begin and end, together.
 * @returns {number} The step.
 */
const stepAlong = (at: number, from: number, to: number, [first, last]: [number, number]): number => {
    if (at < from || at > to) {
        return 0;
    }
    const [before, after] = [EDGE_ZONE - (at - from), EDGE_ZONE - (to - at)];
    if (before > 0 && before >= after) {
        return Math.min(EDGE_STEP * before / EDGE_ZONE, Math.max(0, from + PAST - first));
    }
    return after > 0 ? 0 - Math.min(EDGE_STEP * after / EDGE_ZONE, Math.max(0, last - (to - PAST))) : 0;
};

/**
 * How the map moves while the pointer is near an edge of what is seen of it, the faster the nearer, for as long as there are cards
 * further that way. A pointer that left the map moves it no more.
 *
 * @param {object} pointer The pointer, in the window.
 * @param {object} seen What is seen of the map.
 * @param {object} cards What the cards take together, in the window too.
 * @returns {object} The step.
 */
export const edgeStep = (pointer: Point, seen: Sides, cards: Sides): Point => {
    const inside = pointer.x >= seen.left && pointer.x <= seen.right && pointer.y >= seen.top && pointer.y <= seen.bottom;
    return inside ? {
        x: stepAlong(pointer.x, seen.left, seen.right, [cards.left, cards.right]),
        y: stepAlong(pointer.y, seen.top, seen.bottom, [cards.top, cards.bottom]),
    } : {x: 0, y: 0};
};

/**
 * What the cards take together in the window.
 *
 * @param {object} positions The cards' places, by key.
 * @param {object} view The map's view.
 * @param {object} origin The map's own corner, in the window.
 * @returns {object} The sides.
 */
export const spreadOf = (positions: Record<string, Point>, {x, y, zoom}: Viewport, origin: Point): Sides => {
    // One by one: a map may have thousands, and a call takes only so many arguments.
    const all = Object.values(positions).reduce(({left, right, top, bottom}, at) => ({
        left: Math.min(left, at.x), right: Math.max(right, at.x + CARD.width),
        top: Math.min(top, at.y), bottom: Math.max(bottom, at.y + CARD.height),
    }), {left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity});
    return {
        left: origin.x + x + all.left * zoom, right: origin.x + x + all.right * zoom,
        top: origin.y + y + all.top * zoom, bottom: origin.y + y + all.bottom * zoom,
    };
};

/**
 * Whether what a press on a card does ends at the card's far side, and does not begin at its near one: from there the map ends
 * before the words may, and there is more room the other way.
 *
 * @param {object} card The card's box, in the map's own box.
 * @param {number} width How wide the map is.
 * @param {boolean} rtl Whether the page is written right to left: the near side is the right one.
 * @returns {boolean} Whether it does.
 */
export const wordsBack = ({x, width: wide}: Rect, width: number, rtl: boolean): boolean => {
    const [toright, toleft] = [width - x, x + wide];
    const [on, back] = rtl ? [toleft, toright] : [toright, toleft];
    return on < WORDS.wide && back > on;
};

/**
 * Whether what a press on a card does is told over the card, and not under it: under it there is no room before the end of what is
 * seen of the map, or before what stands on it there, and there is more over it.
 *
 * @param {object} card The card's box, in the map's own box.
 * @param {object} measure What is seen of the map and what stands on it (useframing.measureMap()).
 * @param {boolean} rtl Whether the page is written right to left: the words begin at that side of the card, or end there.
 * @returns {boolean} Whether it is.
 */
export const wordsOver = (card: Rect, {view, obstacles}: Pick<MapMeasure, 'view' | 'obstacles'>, rtl: boolean): boolean => {
    const left = rtl === wordsBack(card, view.width, rtl) ? card.x : card.x + card.width - WORDS.wide;
    const near = obstacles.filter(({x, width, height}) => height > 0 && x < left + WORDS.wide && x + width > left);
    const [head, foot] = [card.y, card.y + card.height];
    const under = Math.min(view.to ?? view.height, ...near.filter(({y, height}) => y + height > foot).map(({y}) => y)) - foot;
    const over = head - Math.max(view.from ?? 0, ...near.filter(({y}) => y < head).map(({y, height}) => y + height));
    return under < WORDS.high && over > under;
};
