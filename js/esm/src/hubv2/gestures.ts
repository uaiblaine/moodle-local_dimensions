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
 * The pointer's gestures on an item: which presses are the item's, and which two make a double click.
 *
 * The first click of a double click selects the item, and the toolbar it pins can come up under the pointer: the
 * second click then lands on a button the person never aimed at. It is read here as the second press on the item.
 *
 * Pure but for Element.closest(): Jest pins it.
 *
 * @module     local_dimensions/hubv2/gestures
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/** A press on an item: where, when (an event's timeStamp), and whether a move was being picked. */
export type Press = {id: number, x: number, y: number, at: number, moving: boolean};

/** How long, in milliseconds, and how far, in pixels, two presses of one double click may be apart. */
const DOUBLE_TIME = 500;
const DOUBLE_REACH = 5;

/** What has a press of its own inside an item: its controls, the row's chevron, the inline editor, the toolbar. */
const OWN_PRESS = 'button, a, input, label, select, textarea, [role="toolbar"], .local-dimensions-hubv2-otoggle-on, '
    + '.local-dimensions-hubv2-oeditor';

/** Where the browser's own menu is worth more than ours: it pastes and spells. */
const TEXT = 'textarea, [contenteditable="true"], input:not([type="checkbox"])';

/**
 * Whether a press is the second of a double click on the same item.
 *
 * @param {object|null} first The press before it.
 * @param {object} next The press.
 * @returns {boolean} Whether it is.
 */
export const isSecondPress = (first: Press | null, next: Press): boolean => first !== null && first.id === next.id
    && next.at - first.at <= DOUBLE_TIME && Math.abs(next.x - first.x) <= DOUBLE_REACH
    && Math.abs(next.y - first.y) <= DOUBLE_REACH;

/**
 * The press to remember: a double click whose first press picked the new parent of a move stays the move's, though
 * the move is over by its second.
 *
 * @param {object|null} first The press before it.
 * @param {object} next The press.
 * @returns {object} The press to keep.
 */
export const pressAfter = (first: Press | null, next: Press): Press =>
    (first && first.moving && isSecondPress(first, next) ? {...next, moving: true} : next);

/**
 * Whether a press on an element belongs to a control inside the item, not to the item.
 *
 * @param {Element} target The element pressed.
 * @returns {boolean} Whether it does.
 */
export const ownsPress = (target: Element): boolean => target.closest(OWN_PRESS) !== null;

/**
 * Whether an element is a text field, where a right click keeps the browser's menu.
 *
 * @param {Element} target The element pressed.
 * @returns {boolean} Whether it is.
 */
export const isTextField = (target: Element): boolean => target.closest(TEXT) !== null;
