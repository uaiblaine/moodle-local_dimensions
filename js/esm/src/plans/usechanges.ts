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
 * Hears what the windows of the page's script changed, and reads it again.
 *
 * A window outlives the workspace that opened it, so none is given anything of this one: each ends by an event of the document,
 * which whatever workspace is there by then hears. Reading again draws no pane, so an open form, menu or question is safe, and
 * nothing waits for it to close.
 *
 * @module     local_dimensions/plans/usechanges
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useRef} from 'react';
import {notifyError} from '../hubv2/amd';
import {fill} from '../hubv2/strings';
import {takeMade} from './arrival';
import type {ArrivalHost} from './arrival';
import type {PlansChange} from './types';
import type {Stop} from './usestop';

/** The document's event (plans_windows.js CHANGED_EVENT). */
export const PLANS_CHANGED = 'local_dimensions:plans-changed';

/** What the hook works with: the list's stop, and the competencies'. */
export type ChangesHost = ArrivalHost & {competencies: Stop};

/**
 * Take a change.
 *
 * @param {object} host The workspace.
 * @param {object} change The change.
 * @returns {void}
 */
const take = (host: ChangesHost, {what, templateid, created, token}: PlansChange): void => {
    const {labels, plans, notice, list, competencies} = host;
    const open = plans.now().detail.id;
    notice.end();
    switch (what) {
        case 'saved':
            if (created) {
                takeMade(host, {
                    id: templateid, token: token ?? -1, filtered: false,
                    /**
                     * What is said of it.
                     *
                     * @param {string} name What it is called.
                     * @returns {string} The words.
                     */
                    words: (name) => fill(labels.hubplans_created, name),
                }).catch(notifyError);
                return;
            }
            plans.readList();
            if (templateid === open) {
                plans.readTemplate(open).catch(notifyError);
            }
            return;
        case 'deleted':
            // The window gave the focus back to what may have been drawn again since. The row's going takes it to the nearest.
            list.rescue();
            plans.remove(templateid);
            return;
        case 'imported':
            plans.refresh();
            return;
        case 'competencies':
        case 'competency':
            competencies.rescue();
            plans.readTemplate(templateid).catch(notifyError);
            return;
        case 'people':
            plans.readTemplate(templateid).catch(notifyError);
    }
};

/**
 * Hear the changes for as long as the workspace is on the page.
 *
 * @param {object} host The workspace.
 * @returns {void}
 */
export const useChanges = (host: ChangesHost): void => {
    const latest = useRef(host);
    latest.current = host;
    useEffect(() => {
        /**
         * Hear one.
         *
         * @param {object} event The event.
         * @returns {void}
         */
        const hear = (event: Event): void => take(latest.current, (event as CustomEvent<PlansChange>).detail);
        document.addEventListener(PLANS_CHANGED, hear);
        return () => document.removeEventListener(PLANS_CHANGED, hear);
    }, []);
};
