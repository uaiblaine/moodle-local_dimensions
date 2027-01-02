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
 * Copying a template. A copy cannot be undone, so its press is taken once: a second one while it is made is none.
 *
 * @module     local_dimensions/plans/usewrites
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useMemo, useRef} from 'react';
import {notifyError} from '../hubv2/amd';
import {track} from '../hubv2/pending';
import {fill} from '../hubv2/strings';
import {takeMade} from './arrival';
import type {ArrivalHost} from './arrival';
import {duplicateTemplate} from './repository';
import type {Hold} from './useworking';

/** What the hook works with. */
export type WritesHost = ArrivalHost & {
    // Counts a write until what became of it was told (useworking.ts).
    hold?: Hold,
};

/** What writes. */
export type Writes = {
    duplicate: (id: number) => void,
};

/**
 * What copies.
 *
 * @param {Function} at What it works with, as of now.
 * @returns {object} It.
 */
const createWrites = (at: () => WritesHost): Writes => {
    const copying = new Set<number>();

    /**
     * Copy a template.
     *
     * @param {number} id The template.
     * @returns {Promise<void>}
     */
    const copy = async(id: number): Promise<void> => {
        const {plans, notice, labels} = at();
        const token = plans.token();
        notice.end();
        try {
            const made = await duplicateTemplate(id);
            const nodate = made.duedatecleared ? ` ${labels.hubplans_duplicated_nodate}` : '';
            /**
             * What is said of it.
             *
             * @param {string} name What it is called.
             * @returns {string} The words.
             */
            const words = (name: string): string => fill(labels.hubplans_duplicated, name) + nodate;
            await takeMade(at(), {id: made.id, token, filtered: true, words});
        } catch (error) {
            notifyError(error);
            // With no answer there may be a copy all the same.
            plans.readList();
        }
    };

    return {
        /**
         * Copy a template, unless it is being copied.
         *
         * @param {number} id The template.
         * @returns {void}
         */
        duplicate: (id) => {
            if (copying.has(id)) {
                return;
            }
            copying.add(id);
            const {hold = (task) => task} = at();
            hold(track('plancopy', copy(id))).finally(() => copying.delete(id)).catch(notifyError);
        },
    };
};

/**
 * Copy templates.
 *
 * @param {object} host What the hook works with.
 * @returns {object} What does it, the same on every draw.
 */
export const useWrites = (host: WritesHost): Writes => {
    const latest = useRef(host);
    latest.current = host;
    return useMemo(() => createWrites(() => latest.current), []);
};
