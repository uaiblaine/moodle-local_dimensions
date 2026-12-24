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
 * A question that asks the server first: the rule that one press asks it once, and the dialogue of a deletion.
 *
 * Between the press and the dialogue a call is out and the button is still within reach. The workspace reaches the
 * deletion's dialogue through js/esm/src/hubv2/amd.ts and has the same rule in Hub.tsx (askOnce()): keep the two in step.
 *
 * @module     local_dimensions/central/question
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import ModalEvents from 'core/modal_events';
import Notification from 'core/notification';

/**
 * Ask whether to delete, in core's Delete and Cancel dialogue.
 *
 * Not core's deleteCancelPromise(): that one settles on the two buttons alone, and waits for ever once the dialogue is
 * closed with Escape, its cross or a click outside.
 *
 * @param {String} title The dialogue's title.
 * @param {String} question The question, HTML.
 * @return {Promise<Boolean>} Whether Delete was pressed: false however else the dialogue is closed.
 */
export const askDelete = (title, question) => new Promise((resolve, reject) => {
    // No label: the dialogue keeps its own.
    Notification.deleteCancel(title, question, undefined, () => resolve(true), () => resolve(false))
        .then((modal) => modal.getRoot().on(ModalEvents.hidden, () => resolve(false)))
        .catch(reject);
});

/**
 * Let a task that asks run once at a time: a press while a run of it is not over does nothing.
 *
 * @param {Function} task The task; its promise settles once it is over, whichever way.
 * @return {Function} The same task, resolving with false at once while another run of it is not over.
 */
export const oneAtATime = (task) => {
    let running = false;
    return async(...args) => {
        if (running) {
            return false;
        }
        running = true;
        try {
            return await task(...args);
        } finally {
            running = false;
        }
    };
};
