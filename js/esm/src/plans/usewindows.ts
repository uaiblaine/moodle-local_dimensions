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
 * Opens the windows of the page's script (amd/src/central/plans_windows.js), for the Learning plans tab.
 *
 * Each is asked for once: until it is there, or ended, the same press opens no second one, as a double click would. What does not
 * open, and what the server refuses in one, is told. What a window changed comes by an event (usechanges.ts), since it may outlive
 * whoever asked for it.
 *
 * Some windows need what is known of a template that was read alone, as its own context. It is read then, and the window opens for
 * whoever still is where they asked: a person who went on is not called back.
 *
 * @module     local_dimensions/plans/usewindows
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useMemo, useRef} from 'react';
import {load, notifyError} from '../hubv2/amd';
import type {PlansWindowsModule} from '../hubv2/amd';
import {stayedPut} from '../hubv2/focusreturn';
import {PATIENCE} from '../hubv2/formphase';
import type {Labels} from '../hubv2/strings';
import type {TemplateDetail} from './types';
import type {Notices} from './usenotice';
import type {Plans} from './useplans';

/** What the hook works with. */
export type WindowsHost = {
    labels: Labels,
    plans: Plans,
    notice: Notices,
};

/** What opens a window. The same on every draw. */
export type Windows = {
    // Open one, known by what is asked of what; resolves with what it answers, and with null when it did not open or is on its
    // way already.
    open: <T>(key: string, ask: (windows: PlansWindowsModule) => T | Promise<T>) => Promise<T | null>,
    // Do something with a template as it is read, for whoever is still there; of several asked for the last one alone.
    withTemplate: (id: number, run: (detail: TemplateDetail) => void) => void,
    // Whether the person is still where they asked: whatever they chose or opened since has the focus.
    waits: (had: Element | null) => boolean,
};

/**
 * What opens windows.
 *
 * @param {Function} at What it works with, as of now.
 * @returns {object} It.
 */
const createWindows = (at: () => WindowsHost): Windows => {
    // When each window on its way was asked for. One that never comes can be asked for again.
    const asked = new Map<string, number>();
    let readings = 0;
    /**
     * Whether the person is still where they asked.
     *
     * @param {Element|null} had What had the focus as they did.
     * @returns {boolean} Whether they are.
     */
    const waits = (had: Element | null): boolean => stayedPut(had, document.activeElement);

    return {
        waits,
        /**
         * Open a window.
         *
         * @param {string} key What it is known by.
         * @param {Function} ask Asks the module for it.
         * @returns {Promise} Resolves with its answer.
         */
        open: async(key, ask) => {
            const now = performance.now();
            if (now - (asked.get(key) ?? -Infinity) < PATIENCE) {
                return null;
            }
            asked.set(key, now);
            try {
                return await ask(await load('local_dimensions/central/plans_windows'));
            } catch (error) {
                notifyError(error);
                return null;
            } finally {
                if (asked.get(key) === now) {
                    asked.delete(key);
                }
            }
        },
        /**
         * Do something with a template.
         *
         * @param {number} id The template.
         * @param {Function} run What.
         * @returns {void}
         */
        withTemplate: (id, run) => {
            const {plans, notice, labels} = at();
            const {detail} = plans.now();
            const reading = ++readings;
            if (detail.detail?.template.id === id) {
                run(detail.detail);
                return;
            }
            const had = document.activeElement;
            plans.readTemplate(id, true).then((outcome) => {
                if (reading !== readings || !waits(had)) {
                    return null;
                }
                if (outcome.kind === 'read') {
                    run(outcome.detail);
                } else if (outcome.kind === 'lost') {
                    notice.tell({text: labels.hubplans_templatefailed, failed: true});
                }
                return null;
            }).catch(notifyError);
        },
    };
};

/**
 * What opens the windows.
 *
 * @param {object} host What the hook works with.
 * @returns {object} It.
 */
export const useWindows = (host: WindowsHost): Windows => {
    const latest = useRef(host);
    latest.current = host;
    return useMemo(() => createWindows(() => latest.current), []);
};
