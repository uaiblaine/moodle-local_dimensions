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
 * How a pane's divider changes its width: the keys, a drag, and the bounds of both. The outline (outlinewidth.ts) and the
 * panel (panelwidth.ts) each bring their own size; the divider that sizes them is one component (Splitter.tsx).
 *
 * A pane at the start of the page widens with the right arrow and one at its end with the left, and both mirror in a page
 * written right to left. The arrows move a step, Home and End go to the limits.
 *
 * A pane may have a second, softer bound, past which its neighbour would lose something (its rows' toolbar): the arrow
 * that widens and the drag stop there, and End goes past it. A pane already wider than that keeps its width, and never
 * jumps back to the bound.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/panewidth
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/** A pane's own widths, in pixels: the first one, the limits and one key step. */
export type PaneSize = {initial: number, minimum: number, maximum: number, step: number};

/** Which side of the page a pane is at. */
export type PaneSide = 'start' | 'end';

/** The widths a pane may take now. */
export type PaneBounds = PaneSize & {
    // The most its neighbours leave it, in pixels; 0 while it is not known.
    room: number,
    // The softer bound, when there is one.
    soft?: number,
};

/** Which way a pane grows: its side, and the page's direction. */
export type PaneWay = {side: PaneSide, rtl: boolean};

/**
 * The widest a pane may be: its maximum, or less when its neighbours leave it less; never under its minimum.
 *
 * @param {object} bounds The bounds.
 * @returns {number} The upper bound.
 */
export const upperBound = ({minimum, maximum, room}: PaneBounds): number =>
    Math.max(minimum, room > 0 ? Math.min(maximum, Math.floor(room)) : maximum);

/**
 * A width held to a pane's bounds, in whole pixels; the first width for what is not a number.
 *
 * @param {object} bounds The bounds.
 * @param {number} width The width asked for.
 * @returns {number} The width used.
 */
export const clampWidth = (bounds: PaneBounds, width: number): number => {
    const value = Number.isFinite(width) ? width : bounds.initial;
    return Math.round(Math.min(Math.max(value, bounds.minimum), upperBound(bounds)));
};

/**
 * A width that grows no further than the softer bound, or than the width it grows from when that is past it.
 *
 * @param {object} bounds The bounds.
 * @param {number} width The width asked for.
 * @param {number} from The width it grows from.
 * @returns {number} The width used.
 */
const softly = (bounds: PaneBounds, width: number, from: number): number =>
    clampWidth(bounds, bounds.soft === undefined ? width : Math.min(width, Math.max(bounds.soft, from)));

/**
 * The width a pane has before anybody chooses one: its first one, or the softer bound when that is less.
 *
 * @param {object} bounds The bounds.
 * @returns {number} The width.
 */
export const firstWidth = (bounds: PaneBounds): number => softly(bounds, bounds.initial, bounds.minimum);

/**
 * The width a key on the divider asks for, or null for a key it does not use.
 *
 * @param {object} bounds The bounds.
 * @param {object} way Which way the pane grows.
 * @param {string} key The key.
 * @param {number} width The width drawn.
 * @returns {number|null} The new width, or null.
 */
export const keyWidth = (bounds: PaneBounds, way: PaneWay, key: string, width: number): number | null => {
    const grow = (way.side === 'start') === way.rtl ? 'ArrowLeft' : 'ArrowRight';
    switch (key) {
        case 'ArrowLeft':
        case 'ArrowRight':
            return softly(bounds, width + (key === grow ? bounds.step : -bounds.step), width);
        case 'Home':
            return bounds.minimum;
        case 'End':
            return upperBound(bounds);
        default:
            return null;
    }
};

/**
 * The width a drag asks for: the width at the grab plus the pointer's travel since, away from the pane's side.
 *
 * @param {object} bounds The bounds.
 * @param {object} way Which way the pane grows.
 * @param {object} grab The width and the pointer's x when the drag began.
 * @param {number} x The pointer's x now.
 * @returns {number} The width.
 */
export const dragWidth = (bounds: PaneBounds, way: PaneWay, grab: {width: number, x: number}, x: number): number => {
    const travel = (way.side === 'start') === way.rtl ? grab.x - x : x - grab.x;
    return softly(bounds, grab.width + travel, grab.width);
};
