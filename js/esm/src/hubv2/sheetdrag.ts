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
 * What a finger's drag on the peek, or on the head of the panel's sheet, comes to: the sheet rises, goes down, or stays.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/sheetdrag
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/** How far a finger goes before it drags and no longer presses, in pixels. */
export const SLOP = 8;

/** How far up the peek is dragged for the sheet to rise, and how far down the sheet is for it to go down, in pixels. */
const UP = 24;
const DOWN = 64;

/** A flick: a shorter way down, faster than this many pixels a millisecond. */
const FLICK = {way: 16, speed: 0.5};

/** A drag that ended: what it was on, how far down the finger went (less than 0 is up), in pixels, and how long it took, in ms. */
export type Dragged = {from: 'peek' | 'sheet', dy: number, dt: number};

/**
 * What a drag comes to.
 *
 * @param {object} drag The drag.
 * @returns {string} Whether the sheet rises, goes down, or all stays as it was.
 */
export const endOf = ({from, dy, dt}: Dragged): 'rises' | 'falls' | 'stays' => {
    if (from === 'peek') {
        return dy <= -UP ? 'rises' : 'stays';
    }
    return dy >= DOWN || (dy >= FLICK.way && dy > FLICK.speed * dt) ? 'falls' : 'stays';
};
