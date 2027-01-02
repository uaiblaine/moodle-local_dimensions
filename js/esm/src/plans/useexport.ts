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
 * Hands the export's window the templates it offers: every one the list would show, of which some pages may not be read yet.
 *
 * They are read first, and that is said in the list's head. A site with more than EXPORT_MOST exports the others by context, and
 * the message says so. Whoever goes on to something else meanwhile is not given a window, but a way to it. One template by itself
 * is offered at once, among those that are there.
 *
 * @module     local_dimensions/plans/useexport
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useMemo, useRef, useState} from 'react';
import {notifyError} from '../hubv2/amd';
import {isRefusal} from '../hubv2/moves';
import {track} from '../hubv2/pending';
import {fill} from '../hubv2/strings';
import type {Labels} from '../hubv2/strings';
import {listTemplates} from './repository';
import {PAGE_MOST, left, nextFrom, placeOf} from './store';
import type {ListState, TemplateRow} from './types';
import type {Notices} from './usenotice';
import type {Plans} from './useplans';
import type {Windows} from './usewindows';

/** The most templates the window offers. */
export const EXPORT_MOST = 1000;

/** What the hook works with. */
export type ExportHost = {labels: Labels, plans: Plans, notice: Notices, windows: Windows, say: (message: string) => void};

/** The export. */
export type Exports = {
    // Whether the templates are being read for it.
    reading: boolean,
    // Offer all that the list would show; or one, with the others that are there.
    all: () => void,
    one: (template: Offered) => void,
};

/** A template as the window offers it. */
type Offered = Pick<TemplateRow, 'id' | 'shortname' | 'idnumber' | 'contextid'>;

/**
 * Every template of a list, up to EXPORT_MOST.
 *
 * @param {object} list The list, as far as it was read.
 * @returns {Promise} Resolves with them.
 */
const readAll = async(list: ListState): Promise<Offered[]> => {
    const {asked: {scope, has, withhidden, sort}, currentid} = list;
    const found = new Map<number, Offered>(list.rows.map((row) => [row.id, row]));
    let from = nextFrom(list);
    let missing = left(list);
    while (missing > 0 && found.size < EXPORT_MOST) {
        // One after another: each begins where the one before it ended.
        const page = await listTemplates({contextid: placeOf(scope), children: scope.kind === 'locked',
            competencyids: has.map(({id}) => id).join(), showhidden: withhidden, sort, currentid, limitfrom: from,
            limitnum: PAGE_MOST});
        page.items.forEach((row) => found.set(row.id, row));
        from += page.items.length;
        // A list that became shorter meanwhile ends with an empty page.
        missing = page.items.length === 0 ? 0 : page.total - from;
    }
    return [...found.values()];
};

/**
 * The export.
 *
 * @param {object} host What the hook works with.
 * @returns {object} It; what it does is the same on every draw.
 */
export const useExport = (host: ExportHost): Exports => {
    const latest = useRef(host);
    latest.current = host;
    const [reading, setReading] = useState(false);
    const busy = useRef(false);
    const ways = useMemo((): Omit<Exports, 'reading'> => {
        /**
         * Open the window.
         *
         * @param {Array} templates What it offers.
         * @param {Array} selectedids Those chosen in it.
         * @returns {void}
         */
        const show = (templates: Offered[], selectedids: number[]): void => {
            const {plans, windows} = latest.current;
            windows.open('export', (page) => page.exportTemplates({
                // Any place the viewer reads in: the service asks for each template's own right.
                contextid: placeOf(plans.now().list.asked.scope) || (templates[0]?.contextid ?? 0),
                templates: templates.map(({id, shortname, idnumber}) => ({id, name: shortname, idnumber})), selectedids,
            })).catch(notifyError);
        };
        /**
         * Read them all, and open the window for whoever waits for it.
         *
         * @returns {Promise<void>}
         */
        const offer = async(): Promise<void> => {
            const {plans, notice, windows, labels, say} = latest.current;
            const {list} = plans.now();
            const had = document.activeElement;
            say(labels.hubplans_reading);
            const all = await readAll(list);
            /**
             * Open the window, and say what it lacks.
             *
             * @returns {void}
             */
            const go = (): void => {
                show(all.slice(0, EXPORT_MOST), []);
                if (list.total > EXPORT_MOST) {
                    notice.tell({text: fill(labels.hubplans_exportlimit, EXPORT_MOST.toLocaleString(document.documentElement.lang
                        || undefined))});
                }
            };
            if (windows.waits(had)) {
                go();
            } else {
                notice.tell({text: labels.hubplans_exportready, way: {word: labels.hubplans_exportlist, go}});
            }
        };
        return {
            /**
             * Offer all.
             *
             * @returns {void}
             */
            all: () => {
                const {plans, notice, labels} = latest.current;
                const {list} = plans.now();
                if (busy.current) {
                    return;
                }
                if (left(list) === 0) {
                    show(list.rows, []);
                    return;
                }
                busy.current = true;
                setReading(true);
                track('planexport', offer()).catch((error: unknown) => {
                    if (isRefusal(error)) {
                        notifyError(error);
                    } else {
                        notice.tell({text: labels.hubplans_failed, failed: true});
                    }
                }).finally(() => {
                    busy.current = false;
                    setReading(false);
                });
            },
            /**
             * Offer one.
             *
             * @param {object} template It.
             * @returns {void}
             */
            one: (template) => {
                const {rows} = latest.current.plans.now().list;
                show(rows.some(({id}) => id === template.id) ? rows : [template, ...rows], [template.id]);
            },
        };
    }, []);
    return useMemo(() => ({reading, ...ways}), [reading, ways]);
};
