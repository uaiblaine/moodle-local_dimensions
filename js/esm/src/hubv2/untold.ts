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
/**
 * What the page says once the person has stopped waiting for something: held back until no window is open and the tab is not being
 * drawn again.
 *
 * Said before, it would be said in vain. A message goes to the last region there is for one, which is the window's, and goes with
 * the window; one in the workspace would stand behind the window, in what nothing reaches; and a tab that is drawn again takes its
 * workspace's message with it. They are told in the order they came in.
 *
 * @module     local_dimensions/hubv2/untold
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {isAnyOpen, onLastClosed} from './dialogstack';

/** A drawing of the tab, from the moment it is asked for. */
type Drawing = {
    // Whether it has begun: what is still open may hold it back.
    begun: boolean,
    // Whether what asked for it is on the page: one that waits goes with its workspace, and never begins.
    asked: () => boolean,
};

/** What is still to be told, the first that came first. */
const due: (() => void)[] = [];

/** The last drawing that was asked for, until it is over: those asked for before it and not begun never are. */
let drawing: Drawing | null = null;

/**
 * Whether the tab is being drawn again, or is about to be.
 *
 * @returns {boolean} Whether it is.
 */
const isDrawing = (): boolean => drawing !== null && (drawing.begun || drawing.asked());

/**
 * Tell what waits, unless it would be lost.
 *
 * @returns {void}
 */
const settle = (): void => {
    while (due.length > 0 && !isAnyOpen() && !isDrawing()) {
        due.shift()?.();
    }
};
onLastClosed(settle);

/**
 * Tell something now, or once it can be seen and stays.
 *
 * @param {Function} tell Tells it.
 * @returns {void}
 */
export const tellOnceFree = (tell: () => void): void => {
    due.push(tell);
    settle();
};

/**
 * The tab is about to be drawn again.
 *
 * @param {Function} asked Whether what asked for it is still on the page.
 * @returns {object} begin() as it is drawn, end() once it is or cannot be.
 */
export const announceDrawing = (asked: () => boolean): {begin: () => void, end: () => void} => {
    const mine: Drawing = {begun: false, asked};
    drawing = mine;
    return {
        /**
         * It is being drawn.
         *
         * @returns {void}
         */
        begin: () => {
            mine.begun = true;
        },
        /**
         * It is over.
         *
         * @returns {void}
         */
        end: () => {
            if (drawing === mine) {
                drawing = null;
            }
            settle();
        },
    };
};
