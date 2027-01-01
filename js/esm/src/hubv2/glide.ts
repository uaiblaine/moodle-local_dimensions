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
 * Where the cards of the map and its view are while they go from one place to another: a card that was drawn goes from where it
 * was, and one that comes starts where the nearest card over it was. A card that is held stays where it is on the screen: the view
 * takes back what the card moves by, at every moment, whatever way the view is on besides. Where nobody pressed one it is the
 * current card, or that in the middle of what is seen: a change never leaves an empty map where cards were in sight.
 *
 * Pure: Jest pins it without a DOM. The frames are useglide.ts's.
 *
 * @module     local_dimensions/hubv2/glide
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {Rect, Viewport} from './keynav';
import type {Point} from './layout';

/** How long the cards take to their places, in ms: in another arrangement, and for a branch or a page of one. */
export const GLIDE = {arrangement: 320, branch: 200};

/** Where cards are, by key: their top left corners, in the map's coordinates. */
export type Places = Readonly<Record<string, Point>>;

/**
 * How far along something is that starts fast and arrives slowly.
 *
 * @param {number} part How much of its time is over, 0 to 1.
 * @returns {number} How much of its way is, 0 to 1.
 */
export const eased = (part: number): number => 1 - (1 - part) ** 3;

/**
 * Whether two drawings have the same cards at the same places.
 *
 * @param {object} one The places of one.
 * @param {object} other Those of the other.
 * @returns {boolean} Whether they have.
 */
export const samePlaces = (one: Places, other: Places): boolean => {
    // Nothing is made for it: it is asked at every drawing of a map of thousands.
    for (const key in one) {
        const [was, now] = [one[key], other[key]];
        if (!now || was.x !== now.x || was.y !== now.y) {
            return false;
        }
    }
    for (const key in other) {
        if (!(key in one)) {
            return false;
        }
    }
    return true;
};

/**
 * Where each card of a new drawing starts.
 *
 * @param {object} places Where the cards are now.
 * @param {object} to Where they will be.
 * @param {Function} parentOf The key of the card one hangs from, null for the first.
 * @returns {object|null} The places; null when all of them are there already.
 */
export const startsOf = (places: Places, to: Places, parentOf: (key: string) => string | null): Places | null => {
    let moves = false;
    const starts = Object.fromEntries(Object.keys(to).map((key) => {
        let over: string | null = key;
        while (over !== null && !(over in places)) {
            over = parentOf(over);
        }
        const {x, y} = over === null ? to[key] : places[over];
        moves ||= x !== to[key].x || y !== to[key].y;
        return [key, {x, y}];
    }));
    return moves ? starts : null;
};

/**
 * A point on the way between two.
 *
 * @param {object} from The one.
 * @param {object} to The other.
 * @param {number} at How much of the way is behind it.
 * @returns {object} The point.
 */
export const pointBetween = (from: Point, to: Point, at: number): Point =>
    ({x: from.x + (to.x - from.x) * at, y: from.y + (to.y - from.y) * at});

/**
 * Where the cards are on their way.
 *
 * @param {object} from Where they started.
 * @param {object} to Where they will be.
 * @param {number} at How much of the way is behind them.
 * @returns {object} The places.
 */
export const between = (from: Places, to: Places, at: number): Places =>
    Object.fromEntries(Object.keys(from).map((key) => [key, pointBetween(from[key], to[key], at)]));

/**
 * The view in which what moved on the map is where it was on the screen.
 *
 * @param {object} view The view before.
 * @param {object} from Where it was.
 * @param {object} to Where it is.
 * @returns {object} The view.
 */
export const heldView = ({x, y, zoom}: Viewport, from: Point, to: Point): Viewport =>
    ({x: x - (to.x - from.x) * zoom, y: y - (to.y - from.y) * zoom, zoom});

/** The card that is held: where it was as the view set out, where it is, and where it will be. */
export type HeldPlaces = {from: Point, now: Point, to: Point};

/**
 * The view on its way.
 *
 * @param {object} from Where it set out.
 * @param {object} to Where it will be, with the held card at its place.
 * @param {number} at How much of the way is behind it.
 * @param {object|null} held The card that is held, null for none.
 * @returns {object} The view.
 */
export const viewBetween = (from: Viewport, to: Viewport, at: number, held: HeldPlaces | null): Viewport => {
    if (at === 1 && !held) {
        // To the last bit: whether it is the whole tree's is asked by the very numbers (useframing.sameView()).
        return to;
    }
    // The way of the view alone, as if the card had not moved.
    const end = held ? heldView(to, held.to, held.from) : to;
    const view = {...pointBetween(from, end, at), zoom: from.zoom + (end.zoom - from.zoom) * at};
    return held ? heldView(view, held.from, held.now) : view;
};

/** The boxes of cards, by key. */
export type Boxes = Readonly<Record<string, Rect>>;

/**
 * The middle of a box.
 *
 * @param {object} box The box.
 * @returns {object} The point.
 */
const middleOf = ({x, y, width, height}: Rect): Point => ({x: x + width / 2, y: y + height / 2});

/**
 * Whether the middle of a card is in sight.
 *
 * @param {object} box The card.
 * @param {object} sight What is seen of the map, in its coordinates.
 * @returns {boolean} Whether it is.
 */
export const isSeen = (box: Rect, sight: Rect): boolean => {
    const {x, y} = middleOf(box);
    return x >= sight.x && x <= sight.x + sight.width && y >= sight.y && y <= sight.y + sight.height;
};

/** What each card of a drawing hangs from, by its key and in the order they are drawn; null for the first. */
export type Hung = ReadonlyMap<string, string | null>;

/**
 * Whose place in the tree a change moves: another parent, or another place among those that were and are beside it. What is under
 * a card goes along with it.
 *
 * @param {Map} was What each card hung from.
 * @param {Map} is What each hangs from after the change.
 * @returns {Function} Whether that of a card is; not of one that goes.
 */
export const movedBetween = (was: Hung, is: Hung): (key: string) => boolean => {
    /**
     * The place of each card beside those that hang from the same one in both.
     *
     * @param {Map} one The drawing.
     * @param {Map} other The other one.
     * @returns {Map} The places, by key.
     */
    const placesIn = (one: Hung, other: Hung): Map<string, number> => {
        const [places, counts] = [new Map<string, number>(), new Map<string | null, number>()];
        one.forEach((over, key) => {
            if (other.get(key) === over) {
                places.set(key, counts.get(over) ?? 0);
                counts.set(over, (counts.get(over) ?? 0) + 1);
            }
        });
        return places;
    };
    const [before, after] = [placesIn(was, is), placesIn(is, was)];
    return (key) => {
        for (let over: string | null = key; over !== null; over = was.get(over) ?? null) {
            if (is.has(over) && (!after.has(over) || before.get(over) !== after.get(over))) {
                return true;
            }
        }
        return false;
    };
};

/**
 * The card that is held through a change nobody pressed a card for: the current one where it is in sight, else the nearest to the
 * middle of what is seen. One that is moved in the tree is not it: held, it would take all the others along instead.
 *
 * @param {object} boxes The cards as they are now.
 * @param {object} sight What is seen of the map, in its coordinates.
 * @param {string|null} current The current card.
 * @param {Function} moved Whether the change moves a card in the tree.
 * @returns {string|null} Its key, null where none is in sight.
 */
export const anchorOf = (boxes: Boxes, sight: Rect, current: string | null, moved: (key: string) => boolean): string | null => {
    if (current !== null && !moved(current) && boxes[current] && isSeen(boxes[current], sight)) {
        return current;
    }
    const middle = middleOf(sight);
    let [nearest, least]: [string | null, number] = [null, Infinity];
    for (const key in boxes) {
        const box = boxes[key];
        const touches = box.x < sight.x + sight.width && box.x + box.width > sight.x
            && box.y < sight.y + sight.height && box.y + box.height > sight.y && !moved(key);
        const {x, y} = middleOf(box);
        const far = touches ? Math.hypot(x - middle.x, y - middle.y) : Infinity;
        if (far < least) {
            [nearest, least] = [key, far];
        }
    }
    return nearest;
};

/**
 * What goes on being held for a card that is held: itself, and once it is there no more the nearest card over it that is still
 * drawn, where that stands when it is in sight, and else in the place of the one that went.
 *
 * @param {string} key The card that was held.
 * @param {object} boxes The cards as they are now.
 * @param {object} to Where they will be.
 * @param {Function} parentOf The key of the card one hung from, null for the first.
 * @param {object|null} sight What is seen of the map, null where that is not known.
 * @returns {object|null} The card, and the place that is held; null for none.
 */
export const heirOf = (key: string, boxes: Boxes, to: Places, parentOf: (key: string) => string | null, sight: Rect | null):
    {key: string, start: Point} | null => {
    const place = boxes[key];
    let over: string | null = key;
    while (over !== null && !(over in to)) {
        over = parentOf(over);
    }
    if (over === null || !place) {
        return null;
    }
    const own = boxes[over];
    const {x, y} = own && sight && isSeen(own, sight) ? own : place;
    return {key: over, start: {x, y}};
};
