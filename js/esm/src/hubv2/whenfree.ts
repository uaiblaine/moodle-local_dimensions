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
 * What would throw away what somebody is doing waits until they are done.
 *
 * An answer may come long after it was asked for, when the person has gone on: a save they stopped waiting for, a slow
 * service. Showing its result by drawing the tab again would close the form, the name or the dialogue they have open
 * since, and lose what they typed without a question.
 *
 * One task waits at a time, the last: each shows the server's own state, so an earlier one has nothing to add.
 *
 * @module     local_dimensions/hubv2/whenfree
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/** Runs a task now or once the person is free, and what tells it to look again. */
export type WhenFree = {run: (task: () => void) => void, settle: () => void};

/**
 * Hold tasks back while the person is busy.
 *
 * @param {Function} busy Whether something is open that a task would throw away; asked each time.
 * @returns {object} run() takes a task; settle(), called when something closed, runs the one that waits.
 */
export const whenFree = (busy: () => boolean): WhenFree => {
    let due: (() => void) | null = null;
    /**
     * Run the task that waits, unless the person is still busy.
     *
     * @returns {void}
     */
    const settle = (): void => {
        const task = due;
        if (task && !busy()) {
            due = null;
            task();
        }
    };
    /**
     * Run a task now, or once the person is free.
     *
     * @param {Function} task The task.
     * @returns {void}
     */
    const run = (task: () => void): void => {
        due = task;
        settle();
    };
    return {run, settle};
};
