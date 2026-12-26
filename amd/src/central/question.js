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
 * The one way the hub asks before a change: core's two dialogues, answered whatever happens to them, and the rule that
 * one press asks once when the server is asked first.
 *
 * Between the press and the dialogue a call is out and the button is still within reach. The workspace asks by questions of its
 * own (js/esm/src/hubv2/Question.tsx) and has the same rule in Hub.tsx (askOnce()): keep the two in step.
 *
 * @module     local_dimensions/central/question
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import ModalEvents from 'core/modal_events';
import Notification from 'core/notification';
import {inTime} from 'local_dimensions/central/errors';

/**
 * Take away a dialogue that came after it was given up: it would ask what nobody waits for.
 *
 * @param {Promise<Modal>} opened The dialogue on its way.
 * @return {Promise<void>}
 */
const dismiss = (opened) => opened.then((modal) => modal.destroy()).catch(() => null);

/**
 * Ask in a dialogue of core's, and settle however it ends.
 *
 * Not core's own promises: neither settles when the dialogue fails to load, and deleteCancelPromise() waits for ever
 * once it is closed with Escape, its cross or a click outside. The person has as long as they want; the dialogue itself has no
 * longer than a request.
 *
 * @param {Function} open Opens the dialogue with what to call on each of its two buttons; its promise gives the modal.
 * @param {String} [stay] The second button's words, Cancel when left out.
 * @return {Promise<Boolean>} Whether the dialogue was accepted, false however else it is closed. Rejects when it did
 *     not load, for the caller to say so.
 */
const ask = (open, stay) => new Promise((resolve, reject) => {
    const opened = open(() => resolve(true), () => resolve(false));
    const came = inTime(opened);
    came
        .then((modal) => {
            // Core's helpers take the words of the first button alone.
            if (stay) {
                modal.setButtonText('cancel', stay);
            }
            return modal.getRoot().on(ModalEvents.hidden, () => resolve(false));
        })
        .catch(reject);
    came.catch(() => dismiss(opened));
});

/**
 * Ask whether to delete, in core's Delete and Cancel dialogue.
 *
 * @param {String} title The dialogue's title.
 * @param {String} question The question, HTML.
 * @return {Promise<Boolean>} Whether Delete was pressed ({@see ask}).
 */
export const askDelete = (title, question) =>
    // No label: the dialogue keeps its own.
    ask((yes, no) => Notification.deleteCancel(title, question, undefined, yes, no));

/**
 * Ask whether to go on, in core's Save and Cancel dialogue.
 *
 * @param {String} title The dialogue's title.
 * @param {String} question The question, HTML.
 * @param {String} label The save button's words.
 * @param {String} [stay] The other button's words, Cancel when left out.
 * @return {Promise<Boolean>} Whether that button was pressed ({@see ask}).
 */
export const askSave = (title, question, label, stay) =>
    ask((yes, no) => Notification.saveCancel(title, question, label, yes, no), stay);

/**
 * Let a task that asks run once at a time: a press while a run of it is not over does nothing.
 *
 * A page the browser brings back from memory starts afresh: core never settles a request the page left behind, and the
 * run waiting for it would hold the button for good. Such a run, should it end after all, lets go of nothing but itself.
 *
 * @param {Function} task The task; its promise settles once it is over, whichever way.
 * @return {Function} The same task, resolving with false at once while another run of it is not over.
 */
export const oneAtATime = (task) => {
    let running = null;
    window.addEventListener('pageshow', (event) => {
        if (event.persisted) {
            running = null;
        }
    });
    return async(...args) => {
        if (running) {
            return false;
        }
        const run = {};
        running = run;
        try {
            return await task(...args);
        } finally {
            if (running === run) {
                running = null;
            }
        }
    };
};
