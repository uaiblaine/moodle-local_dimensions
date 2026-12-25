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
 * Where the copy that follows the pointer stands while a row is dragged.
 *
 * It keeps off the pointer, on the side the text runs to, so the row under it stays readable; near an edge of the window it
 * turns to the other side, or above.
 *
 * Pure: Jest pins it.
 *
 * @module     local_dimensions/hubv2/ghostplace
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/** How far from the pointer it stands, beside it and below or above it, in pixels. */
export const GHOST_BESIDE = 14;
export const GHOST_BELOW = 10;

/** A width and a height, in pixels. */
export type Size = {width: number, height: number};

/**
 * One axis: past the pointer when it fits there, else before it when it fits there, else as near as the window allows.
 *
 * @param {number} pointer The pointer.
 * @param {number} gap How far from it.
 * @param {number} length How long the copy is.
 * @param {number} view How long the window is.
 * @param {boolean} backwards Whether before the pointer is the side to try first.
 * @returns {number} Where the copy starts.
 */
const along = (pointer: number, gap: number, length: number, view: number, backwards: boolean): number => {
    const sides = [pointer + gap, pointer - gap - length];
    const fitting = (backwards ? sides.reverse() : sides).find((start) => start >= 0 && start + length <= view);
    return fitting ?? Math.max(0, Math.min(sides[0], view - length));
};

/**
 * Where the copy and the words under it stand, together.
 *
 * @param {object} pointer The pointer, from the window's top left corner.
 * @param {object} size The two, as they are drawn.
 * @param {object} view The window.
 * @param {boolean} rtl Whether the text runs from right to left.
 * @returns {object} The left and the top, in pixels.
 */
export const ghostPlace = (pointer: {x: number, y: number}, size: Size, view: Size, rtl: boolean): {left: number, top: number} => ({
    left: along(pointer.x, GHOST_BESIDE, size.width, view.width, rtl),
    top: along(pointer.y, GHOST_BELOW, size.height, view.height, false),
});
