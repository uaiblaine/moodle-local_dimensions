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
 * A template that was just made, by the form or as a copy: it is the open one, in sight and with the focus, for whoever still
 * waits for it where they asked. Somebody who chose something else meanwhile is told, with a way to it, and loses nothing.
 *
 * @module     local_dimensions/plans/arrival
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {notifyError} from '../hubv2/amd';
import type {Labels} from '../hubv2/strings';
import type {Notices} from './usenotice';
import type {Plans} from './useplans';
import type {Stop} from './usestop';

/** Where it arrives. */
export type ArrivalHost = {labels: Labels, plans: Plans, notice: Notices, list: Stop};

/** What was made. */
export type Made = {
    id: number,
    // The number of choices as it was asked for (Plans.token()).
    token: number,
    // Whether the list's filter is kept: the template has the same competencies as one that it lists.
    filtered: boolean,
    words: (name: string) => string,
};

/**
 * Open a template and go to its row.
 *
 * @param {object} host Where.
 * @param {number} id The template.
 * @returns {Promise<void>}
 */
const showIt = async({plans, list}: ArrivalHost, id: number): Promise<void> => {
    plans.select(id);
    const token = plans.token();
    await plans.arrive(id, token, plans.now().list.rows.some((row) => row.id === id));
    await plans.listed();
    if (plans.now().serial === token) {
        list.bring(id, plans.askedAt(token));
    }
};

/**
 * Take a template that was made.
 *
 * @param {object} host Where it arrives.
 * @param {object} made What was made.
 * @returns {Promise<void>}
 */
export const takeMade = async(host: ArrivalHost, {id, token, filtered, words}: Made): Promise<void> => {
    const {labels, plans, notice, list} = host;
    const had = plans.askedAt(token);
    const {chosen, outcome} = await plans.arrive(id, token, filtered);
    /**
     * Whether the person chose nothing since they asked for it.
     *
     * @returns {boolean} Whether it is theirs still.
     */
    const waits = (): boolean => chosen && plans.now().serial === token;
    /**
     * Go to it.
     *
     * @returns {void}
     */
    const go = (): void => {
        showIt(host, id).catch(notifyError);
    };
    /**
     * Give its row the focus.
     *
     * @returns {boolean} Whether it is there.
     */
    const back = (): boolean => list.focus(id);
    if (outcome.kind === 'read') {
        notice.tell({
            text: words(outcome.detail.template.shortname), back, ...(waits() ? {} : {way: {word: labels.hubplans_showit, go}}),
        });
    }
    await plans.listed();
    if (outcome.kind !== 'gone' && waits()) {
        list.bring(id, had);
    }
};
