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
 * What a reader on a keyboard or a screen reader needs when a learner page changes under them.
 *
 * An action that removes, hides or disables the control that was pressed leaves the focus on the page's body:
 * the next Tab starts from nowhere and a dialogue no longer hears Escape. Each such action names here where the
 * focus goes next. The two other cues are spoken lines: how many rows the filters leave, and the position a
 * dialogue's pager reached, each in a region that outlives what it describes.
 *
 * @module     local_dimensions/learner_cues
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import Log from 'core/log';
import Pending from 'core/pending';
import {getString} from 'core/str';

/** @type {Object} The spoken lines: the filters' count (in the page's template) and a dialogue's status. */
const SELECTORS = {
    count: '[data-region="local-dimensions-line-count"]',
    dialogue: '[data-region="local-dimensions-dialogue-status"]',
};

/** @type {Number} How long the list must stay as it is before its count is spoken, in milliseconds. */
const COUNT_DELAY = 500;

/** @type {Object} The count waiting to be spoken: its timer and its pending token. */
const waiting = {timer: null, pending: null};

/**
 * Whether an element is drawn at all.
 *
 * @param {Element} element The element.
 * @return {Boolean}
 */
const drawn = (element) => element.getClientRects().length > 0;

/**
 * Focus the first of some elements that can hold the focus: drawn and not disabled.
 *
 * An element that takes no focus of its own (a sentence, a card) is made focusable by code only.
 *
 * @param {...(HTMLElement|null|undefined)} candidates The elements, in order of preference.
 * @return {HTMLElement|null} The element focused, null when none can be.
 */
export const focusFirst = (...candidates) => {
    const target = candidates.find((candidate) => candidate && drawn(candidate) && !candidate.disabled);
    if (!target) {
        return null;
    }
    if (target.tabIndex < 0) {
        target.setAttribute('tabindex', '-1');
    }
    target.focus();
    return target;
};

/**
 * Whether the focus is nowhere useful, so moving it takes nothing from the reader.
 *
 * Asked by what answers later than the press: a reader who moved on meanwhile keeps their place.
 *
 * @return {Boolean}
 */
export const focusWasLost = () => {
    const active = document.activeElement;
    return !active || active === document.body || active.disabled === true || !drawn(active);
};

/**
 * Speak how many rows the filters leave, once the list has settled.
 *
 * @param {Object} strings The local_dimensions strings to use: one, for a single row, and many, which takes the count.
 * @param {Number|null} count The rows on screen; null when a "no results" message speaks for the list.
 * @return {void}
 */
export const announceCount = (strings, count) => {
    window.clearTimeout(waiting.timer);
    waiting.pending = waiting.pending || new Pending('local_dimensions/learner_cues:count');
    const timer = window.setTimeout(async() => {
        const line = document.querySelector(SELECTORS.count);
        try {
            const text = count === null ? '' : await getString(count === 1 ? strings.one : strings.many, 'local_dimensions', count);
            if (line && waiting.timer === timer) {
                line.textContent = text;
            }
        } catch (error) {
            Log.debug('local_dimensions/learner_cues: count not spoken: ' + (error && error.message));
        } finally {
            if (waiting.timer === timer) {
                waiting.pending.resolve();
                waiting.pending = null;
            }
        }
    }, COUNT_DELAY);
    waiting.timer = timer;
};

/**
 * A dialogue's spoken line, outside its body, which its pager replaces at every step.
 *
 * @param {HTMLElement} root The dialogue's root.
 * @return {HTMLElement}
 */
export const dialogueStatus = (root) => {
    const existing = root.querySelector(SELECTORS.dialogue);
    if (existing) {
        return existing;
    }
    const line = document.createElement('div');
    line.className = 'visually-hidden';
    line.setAttribute('role', 'status');
    line.dataset.region = 'local-dimensions-dialogue-status';
    (root.querySelector('.modal-content') || root).appendChild(line);
    return line;
};
