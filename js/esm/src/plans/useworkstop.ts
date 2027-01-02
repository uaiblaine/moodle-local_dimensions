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
 * The Tab stop of the competencies' pane (usestop.ts), where the courses of an open one are rows too, under keys of their own
 * (courses.ts): one of a competency is the competency's number.
 *
 * Whatever changes the competencies knows those alone, and is given the same stop by their numbers.
 *
 * @module     local_dimensions/plans/useworkstop
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useMemo} from 'react';
import type {RefObject} from 'react';
import {competencyOf, endOf, isUnder, keysUnder} from './courses';
import {inDrawnOrder} from './structures';
import {drawnDetail} from './store';
import type {RowsBy, State, TemplateCompetency} from './types';
import type {Courses} from './usecourses';
import {useStop} from './usestop';
import type {Stop} from './usestop';

/** The stop, by the keys of the rows and by the competencies' numbers. */
export type WorkStop = {keys: Stop<string>, competencies: Stop};

/** No competency. */
const NOTHING: TemplateCompetency[] = [];

/**
 * The stop by the numbers of the competencies.
 *
 * @param {object} keys The stop by the rows' keys.
 * @returns {object} It.
 */
const byNumber = (keys: Stop<string>): Stop => ({
    ...keys,
    active: keys.active === null ? null : competencyOf(keys.active),
    /**
     * Give a competency's row the focus.
     *
     * @param {number} id The competency.
     * @returns {boolean} Whether it is there.
     */
    focus: (id) => keys.focus(String(id)),
    /**
     * Bring a competency's row into sight, with the focus of who is where they were.
     *
     * @param {number} id The competency.
     * @param {Element|null} had Where they were.
     * @returns {void}
     */
    bring: (id, had) => keys.bring(String(id), had),
    /**
     * Follow a competency's row to where it is drawn next.
     *
     * @param {number} id The competency.
     * @returns {void}
     */
    follow: (id) => keys.follow(String(id)),
});

/**
 * The stop.
 *
 * @param {object} state The store.
 * @param {object} pane The element around the rows.
 * @param {string} by How they are drawn.
 * @param {object} courses What is open under them.
 * @returns {object} It.
 */
export const useWorkStop = (state: State, pane: RefObject<HTMLElement | null>, by: RowsBy,
    {opened, lists}: Pick<Courses, 'opened' | 'lists'>): WorkStop => {
    const detail = drawnDetail(state)?.detail;
    const competencies = detail?.competencies ?? NOTHING;
    const access = detail?.courseaccess ?? 'none';
    const ids = useMemo(() => inDrawnOrder(competencies, by).flatMap((one) => [String(one.id),
        ...(opened.includes(one.id) && endOf(access, one)?.kind === 'some' ? keysUnder(one.id, lists[one.id]) : [])]),
    [competencies, by, access, opened, lists]);
    const keys = useStop<string>({
        ids, pane, selected: state.competency === null ? null : String(state.competency),
        /**
         * What a row is called.
         *
         * @param {string} key Its key.
         * @returns {string} Its name, empty for what has none.
         */
        nameOf: (key) => {
            const id = competencyOf(key);
            return isUnder(key) ? lists[id]?.rows.find((row) => key.endsWith(`/${row.id}`))?.name ?? ''
                : competencies.find((one) => one.id === id)?.shortname ?? '';
        },
        /**
         * The competency a course is under.
         *
         * @param {string} key The key of its row.
         * @returns {string|null} The competency's, null for one itself.
         */
        above: (key) => (isUnder(key) ? String(competencyOf(key)) : null),
    }, String);
    return useMemo(() => ({keys, competencies: byNumber(keys)}), [keys]);
};
