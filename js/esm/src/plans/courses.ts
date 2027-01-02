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
 * What a competency's row says of its courses, and the rows of what is open under it.
 *
 * "No course" says something of the site, so it is said only to whom nothing can be left out. To whoever manages some courses the
 * words are of those, and are the same whether or not there are others. Whoever is told of none is told nothing, least of all a 0:
 * the word for that is of the viewer, and the panel says it once.
 *
 * A row under a competency has a key of its own, the competency's with what it is after a stroke: one course may be under two.
 *
 * Pure: Jest pins it.
 *
 * @module     local_dimensions/plans/courses
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {sameOriginHref} from '../hubv2/sections';
import type {AccessWord, Usage} from '../hubv2/types';
import type {CourseEnd, CourseList, CourseRow, TemplateCompetency} from './types';

/** The most courses an opened row names (competency_usage::MAX_LIMIT); all of them are in the window of the uses. */
export const COURSES_MOST = 100;

/** The courses of a competency of which nothing was read yet. */
export const NO_COURSES: CourseList = {status: 'reading', rows: [], total: 0};

/** What is under a competency and is no course: the way to all of them, and the one to ask again. */
export const ALL = 'all';
export const AGAIN = 'again';

/**
 * What the end of a row says.
 *
 * @param {string} access What the viewer is told of courses.
 * @param {object} competency The competency.
 * @returns {object|null} It, null for nothing.
 */
export const endOf = (access: AccessWord, {coursecount, byrule}: Pick<TemplateCompetency, 'coursecount' | 'byrule'>):
CourseEnd => {
    if (access === 'none' || coursecount === null) {
        return null;
    }
    if (coursecount > 0) {
        return {kind: 'some', count: coursecount};
    }
    if (access === 'some') {
        return {kind: 'none', words: 'hubplans_nocourse_yours', alert: false};
    }
    // One that a rule over those below completes needs no course of its own.
    return byrule ? {kind: 'none', words: 'hubplans_nocourse_rule', alert: false}
        : {kind: 'none', words: 'hubplans_nocourse', alert: true};
};

/**
 * The courses of an answer. An address that is not of this site is dropped, and the name stays.
 *
 * @param {object} answer The answer of the service.
 * @param {string} origin The page's origin.
 * @returns {Array} The courses.
 */
export const coursesIn = ({courses}: Usage, origin: string): CourseRow[] => courses.map(
    ({id, name, shortname, url, hidden = false}) => ({id, name, code: shortname, url: sameOriginHref(url, origin), hidden}),
);

/**
 * The key of a row under a competency.
 *
 * @param {number} competency The competency.
 * @param {number|string} what The course, ALL or AGAIN.
 * @returns {string} It.
 */
export const keyUnder = (competency: number, what: number | string): string => `${competency}/${what}`;

/**
 * The competency a key is of.
 *
 * @param {string} key The key of its row, or of one under it.
 * @returns {number} It.
 */
export const competencyOf = (key: string): number => Number(key.split('/')[0]);

/**
 * Whether a key is of a row under a competency.
 *
 * @param {string} key The key.
 * @returns {boolean} Whether it is.
 */
export const isUnder = (key: string): boolean => key.includes('/');

/**
 * The rows under a competency that is open.
 *
 * @param {number} competency The competency.
 * @param {object} list Its courses, undefined while nothing was asked.
 * @returns {Array} Their keys, in order; none while the first answer is waited for.
 */
export const keysUnder = (competency: number, {status, rows, total}: CourseList = NO_COURSES): string[] => [
    ...rows.map(({id}) => keyUnder(competency, id)),
    ...(status === 'failed' || status === 'again' ? [keyUnder(competency, AGAIN)] : []),
    ...(rows.length > 0 && total > rows.length ? [keyUnder(competency, ALL)] : []),
];
