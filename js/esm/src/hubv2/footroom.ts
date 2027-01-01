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
 * How much more of the map's foot will be covered once the whole tree is framed: the current card's toolbar comes there with a
 * small zoom (toolgroups.toolsAway()), and the tree framed without it would have its last cards under it.
 *
 * It is asked what zoom the whole comes to, or a map that never loses its cards' toolbars would be drawn smaller for one, and how
 * the foot of a wide map fills its lines with one more thing: where that finds room beside the others it takes nothing of the map.
 * To reserve a line that stays empty draws the map smaller than it can be, until it is framed once more.
 *
 * @module     local_dimensions/hubv2/footroom
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {opensOnCard, stepOf} from './cardstep';
import type {Rect} from './keynav';
import {ZOOM, farRoom, fitOptions, isTight, toolsZoom} from './toolgroups';
import {coveredFoot} from './useframing';
import {HAIR} from './viewportfeed';

/** What is known of the toolbar and of where it would stand. */
export type FarFacts = {
    // Whether the current card has one, and whether it is at the foot already.
    comes: boolean,
    away: boolean,
    // Whether that card has children to open.
    opens: boolean,
    stacked: boolean,
    // Whether the window is a low one, and whether the pointer is a finger.
    low: boolean,
    coarse: boolean,
};

/**
 * How wide it is at the most, a mouse's and a finger's, in pixels: by itself, and with the button that opens the children, which it
 * has from the zoom at which a card has none.
 */
export const FAR_WIDTH = {fine: {bare: 216, opens: 280}, coarse: {bare: 276, opens: 352}};

/** The same where it gives way to share a low window's one line with the map's own (itemtools.fewTools()), with it or without. */
export const FAR_TIGHT = {fine: 112, coarse: 164};

/** What parts two of the things at the foot, and two of its lines, in pixels. */
const GAP = 8;

/** The size of a thing at the foot, in pixels. */
type Size = {width: number, height: number};

/**
 * How tall the foot is with some things in it: they fill its lines one after another, as the stylesheet wraps them.
 *
 * @param {Array} parts The things, in the page's order.
 * @param {number} room How wide the foot is.
 * @returns {number} The height, in pixels.
 */
export const footHeight = (parts: Size[], room: number): number => {
    const lines: Size[] = [];
    parts.forEach(({width, height}) => {
        const line = lines[lines.length - 1];
        if (line && line.width + GAP + width <= room) {
            line.width += GAP + width;
            line.height = Math.max(line.height, height);
        } else {
            lines.push({width, height});
        }
    });
    return Math.max(0, lines.reduce((sum, {height}) => sum + height + GAP, -GAP));
};

/**
 * The zoom at which a map has all of its cards in sight, or a hair more: the relations' lines, which may take a little, are left
 * out.
 *
 * @param {Array} boxes The cards' boxes.
 * @param {object} map The map's size, and how much of its foot is covered; on a board, that it has no headings, the margin round it
 *     and what else stands at its head.
 * @returns {number} The zoom, 1 at the most.
 */
export const wholeZoom = (boxes: Rect[], map: {width: number, height: number, foot: number, heads?: boolean, margin?: number,
    head?: number}): number => {
    if (boxes.length === 0) {
        return 1;
    }
    const [left, top] = [Math.min(...boxes.map(({x}) => x)), Math.min(...boxes.map(({y}) => y))];
    const right = Math.max(...boxes.map(({x, width}) => x + width));
    const bottom = Math.max(...boxes.map(({y, height}) => y + height));
    const {padding} = fitOptions(map.foot, null, map.margin, map.head, map.heads);
    const sides = Object.fromEntries(Object.entries(padding as Record<string, string>)
        .map(([side, value]) => [side, parseInt(value, 10)]));
    return Math.min(1, (map.width - sides.left - sides.right) / (right - left),
        (map.height - sides.top - sides.bottom) / (bottom - top));
};

/**
 * How much of the page's foot the folded sheet takes of what is in sight. In a low window it shares the line of the map's tools
 * (styles.css), and takes none of a map; of the tree it does.
 *
 * @param {number} height How tall it is, in pixels.
 * @param {boolean} low Whether the window is a low one.
 * @param {boolean} onmap Whether the map is drawn.
 * @returns {number} The height, in pixels.
 */
export const peekRoom = (height: number, low: boolean, onmap: boolean): number => (low && onmap ? 0 : height);

/**
 * Whether a board stands at the least zoom and is larger than the map even so.
 *
 * @param {number} zoom The map's zoom.
 * @param {Array} boxes The cards' boxes.
 * @param {object} map The map's size, and how much of its foot is covered.
 * @returns {boolean} Whether it does.
 */
export const isPastMap = (zoom: number, boxes: Rect[], map: {width: number, height: number, foot: number}): boolean =>
    zoom <= ZOOM.min + HAIR && wholeZoom(boxes, {...map, heads: false}) + HAIR < ZOOM.min;

/**
 * How wide the toolbar will be.
 *
 * @param {boolean} tight Whether it gives way.
 * @param {boolean} opens Whether the button that opens the children is in it.
 * @param {boolean} coarse Whether the pointer is a finger.
 * @returns {number} The width, in pixels.
 */
const farWidth = (tight: boolean, opens: boolean, coarse: boolean): number => {
    const pointer = coarse ? 'coarse' : 'fine';
    return tight ? FAR_TIGHT[pointer] : FAR_WIDTH[pointer][opens ? 'opens' : 'bare'];
};

/**
 * How much more of the foot will be covered.
 *
 * @param {HTMLElement|null} canvas The map's box.
 * @param {object} boxes The cards' boxes, by key.
 * @param {object} facts What is known of the toolbar.
 * @returns {number} The height, in pixels.
 */
export const comingRoom = (canvas: HTMLElement | null, boxes: Record<string, Rect>, facts: FarFacts): number => {
    const {comes, away, opens, stacked, low, coarse} = facts;
    if (!comes || away || stacked) {
        return farRoom(comes && !away, low);
    }
    const foot = canvas?.querySelector<HTMLElement>('.local-dimensions-hubv2-mapfoot');
    if (!canvas || !foot) {
        return 0;
    }
    const map = {width: canvas.clientWidth, height: canvas.clientHeight, foot: coveredFoot(canvas)};
    const zoom = wholeZoom(Object.values(boxes), map);
    if (zoom >= toolsZoom(false, coarse)) {
        return 0;
    }
    const toolbar = {
        width: farWidth(isTight(low, map.width), opens && !opensOnCard(stepOf(zoom), coarse), coarse),
        height: farRoom(true, false, coarse) - GAP,
    };
    // It stands after the map's own toolbar and before the legend (MapFoot.tsx).
    const [own, ...rest] = [...foot.children].map((part) => part.getBoundingClientRect());
    return footHeight([own, toolbar, ...rest], foot.clientWidth) - footHeight([own, ...rest], foot.clientWidth);
};
