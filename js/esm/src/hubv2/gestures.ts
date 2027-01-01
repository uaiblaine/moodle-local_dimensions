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
 * The pointer's gestures on an item: which presses are the item's, which two make a double click, and how far one goes before
 * it is no click any more; and what a key held down is to a button.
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
export type Press = {id: number, x: number, y: number, at: number, linking: boolean};

/** How long two presses of one double click may be apart, in milliseconds. */
export const DOUBLE_TIME = 500;

/** How far a hand that means to stay still may go, in pixels: between the two presses of a double click, and in one press. */
export const REACH = 5;

/** What has a press of its own inside an item: its controls, the row's chevron, the inline editor, the toolbar. */
const OWN_PRESS = 'button, a, input, label, select, textarea, [role="toolbar"], .local-dimensions-hubv2-otoggle-on, '
    + '.local-dimensions-hubv2-oeditor';

/** Where the browser's own menu is worth more than ours: it pastes and spells. */
const TEXT = 'textarea, [contenteditable="true"], input:not([type="checkbox"])';

/**
 * Whether the pointer is still where it was, as far as a hand can tell.
 *
 * @param {object} from Where it was.
 * @param {object} to Where it is.
 * @returns {boolean} Whether it is.
 */
export const withinReach = (from: {x: number, y: number}, to: {x: number, y: number}): boolean =>
    Math.abs(to.x - from.x) <= REACH && Math.abs(to.y - from.y) <= REACH;

/**
 * Whether a press is the second of a double click: on the same item, or, where the first linked two, on whatever lies there by now.
 * What says what to do over both panes comes, grows and goes with a press of those, and moves the rows from under the pointer.
 *
 * @param {object|null} first The press before it.
 * @param {object} next The press.
 * @returns {boolean} Whether it is.
 */
export const isSecondPress = (first: Press | null, next: Press): boolean => first !== null
    && (first.linking || first.id === next.id) && next.at - first.at <= DOUBLE_TIME && withinReach(first, next);

/**
 * Whether an item came under a pointer that is where the press before left it: the person pressed the same place again, however
 * later, and what they aimed at has gone from there. A press after that one, on the item that is there now, is meant for it.
 *
 * @param {object|null} first The press before it.
 * @param {object} next The press.
 * @param {boolean} still Whether the person did nothing between the two that brings another item there.
 * @returns {boolean} Whether it did.
 */
export const cameUnder = (first: Press | null, next: Press, still: boolean): boolean => still && first !== null && first.linking
    && first.id !== next.id && withinReach(first, next);

/**
 * The press to remember: a double click whose first press linked two stays the mode's, though the mode is over by its second,
 * as is one that was begun for a single link, and though another item lies there by then.
 *
 * @param {object|null} first The press before it.
 * @param {object} next The press.
 * @returns {object} The press to keep.
 */
export const pressAfter = (first: Press | null, next: Press): Press =>
    (first && first.linking && isSecondPress(first, next) ? {...next, linking: true} : next);

/** What decides what a press on an item is to the mode that links two: whether it is on, whether one is chosen, and the hand. */
export type LinkHand = {on: boolean, chosen: boolean, still: boolean};

/**
 * What a press on an item is to the mode that links two. The second of a double click is not another, though the mode be over by
 * then, as it is after the only link it was for; and what came under a pointer that is still is not joined to the one chosen.
 *
 * @param {object|null} first The press before it.
 * @param {object} next The press.
 * @param {object} hand What else decides.
 * @returns {string|null} A press, the echo of the one before, one meant for what is not there any more, or null for none of its.
 */
export const readLinkPress = (first: Press | null, next: Press, {on, chosen, still}: LinkHand
): 'press' | 'echo' | 'strayed' | null => {
    const second = isSecondPress(first, next);
    if (!on) {
        return second && first?.linking ? 'echo' : null;
    }
    if (second) {
        return 'echo';
    }
    return chosen && cameUnder(first, next, still) ? 'strayed' : 'press';
};

/**
 * Whether a press on an element belongs to a control inside the item, not to the item.
 *
 * @param {Element} target The element pressed.
 * @returns {boolean} Whether it does.
 */
export const ownsPress = (target: Element): boolean => target.closest(OWN_PRESS) !== null;

/**
 * Do nothing at the repeats of a key that is held: what it would press by then is another button, or another choice.
 *
 * @param {object} event The key event.
 * @returns {boolean} Whether it was one.
 */
export const heldKey = (event: Pick<KeyboardEvent, 'repeat' | 'key' | 'preventDefault'>): boolean => {
    const held = event.repeat && (event.key === 'Enter' || event.key === ' ');
    if (held) {
        event.preventDefault();
    }
    return held;
};

/**
 * Whether an element is a text field, where a right click keeps the browser's menu.
 *
 * @param {Element} target The element pressed.
 * @returns {boolean} Whether it is.
 */
export const isTextField = (target: Element): boolean => target.closest(TEXT) !== null;
