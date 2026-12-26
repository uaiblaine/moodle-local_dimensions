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
 * Picking by area on the map: which press begins a rectangle, how far it goes before it is one, and which cards it touches.
 *
 * The rectangle is the plugin's. React Flow's own unselects the current card first, which here would move what the panel
 * describes, and reports each card it catches as selected.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/areapick
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {withinReach} from './gestures';
import {CARD, competencyOf} from './graph';
import type {Rect, Viewport} from './keynav';
import type {Point} from './layout';

/** A press on the map. */
export type AreaPress = {
    pointer: string,
    button: number,
    shift: boolean,
    // Ctrl, Cmd or Alt.
    other: boolean,
    // Whether the tool is on, and whether the person may pick now.
    tool: boolean,
    may: boolean,
    // Whether it is on the pane or a card, and not on a control of theirs.
    onmap: boolean,
};

/**
 * Whether a press may begin a rectangle: the main button of a mouse or a pen, with the tool on or with Shift held. A finger always
 * pans, on a machine with a mouse too.
 *
 * @param {object} press The press.
 * @returns {boolean} Whether it may.
 */
export const startsArea = ({pointer, button, shift, other, tool, may, onmap}: AreaPress): boolean =>
    may && onmap && pointer !== 'touch' && button === 0 && !other && (tool || shift);

/**
 * Whether the pointer went further than a click does.
 *
 * @param {object} from Where it was pressed.
 * @param {object} to Where it is.
 * @returns {boolean} Whether it did.
 */
export const travelled = (from: Point, to: Point): boolean => !withinReach(from, to);

/**
 * The rectangle between two corners, whichever they are.
 *
 * @param {object} from One corner.
 * @param {object} to The one across.
 * @returns {object} The rectangle.
 */
export const rectOf = (from: Point, to: Point): Rect => ({
    x: Math.min(from.x, to.x), y: Math.min(from.y, to.y), width: Math.abs(to.x - from.x), height: Math.abs(to.y - from.y),
});

/**
 * Hold a point to a box.
 *
 * @param {object} point The point.
 * @param {object} box The box.
 * @returns {object} The nearest point of the box.
 */
export const heldTo = (point: Point, box: {left: number, top: number, right: number, bottom: number}): Point => ({
    x: Math.min(Math.max(point.x, box.left), box.right), y: Math.min(Math.max(point.y, box.top), box.bottom),
});

/**
 * The competencies whose cards a rectangle touches, in the order they are drawn. The framework and the "load more" cards are none.
 *
 * @param {object} rect The rectangle, in the pixels of the map's box.
 * @param {object} positions Where each item is, in the map's own coordinates, by its key.
 * @param {object} viewport The map's view.
 * @returns {Array} The competencies.
 */
export const caught = (rect: Rect, positions: Record<string, Point>, viewport: Viewport): number[] => {
    const [left, top] = [(rect.x - viewport.x) / viewport.zoom, (rect.y - viewport.y) / viewport.zoom];
    const [right, bottom] = [left + rect.width / viewport.zoom, top + rect.height / viewport.zoom];
    return Object.entries(positions).flatMap(([key, {x, y}]) => {
        const id = competencyOf(key);
        return id !== null && x <= right && x + CARD.width >= left && y <= bottom && y + CARD.height >= top ? [id] : [];
    });
};
