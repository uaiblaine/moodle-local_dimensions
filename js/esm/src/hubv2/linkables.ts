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
 * The courses a competency can still be linked to, as the window of the links holds them: what a text found, a page at a time.
 *
 * A course that is linked from here stays where it is, so several can be linked in a row; the server's list is shorter by then. So
 * the next page leaves out what is on screen and never skips a number of rows, and how many are left counts the rows not linked.
 *
 * A course that is unlinked and is not on screen may be one that this list would never bring: a hidden one, or one the text does
 * not find. So it is not counted here: the list is known to be old (`stale`), and the server is asked how many there are now.
 *
 * Whether a course is linked is not kept here but asked (courselinks.ts), or the two tabs would each have their own answer.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/linkables
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {Step} from './courselinks';
import {sameOriginHref} from './sections';
import type {CourseChoice, CourseChoiceRow} from './types';

/** How many courses a page asks for. */
export const PAGE = 25;

/** The list. */
export type Linkables = {
    rows: CourseChoice[],
    typed: string,
    query: string,
    // What is on its way, null for nothing, and what could not be read. What is shown is not read again: the rows stay.
    reading: Step | null,
    failed: Step | null,
    // How many the server counts that can still be linked; null before the first answer.
    total: number | null,
    // Whether the last page read was the last there is.
    done: boolean,
    // Whether a course that is not on screen was unlinked since the count.
    stale: boolean,
};

/** The list before anything is read. */
export const NO_CHOICES: Linkables = {
    rows: [], typed: '', query: '', reading: null, failed: null, total: null, done: false, stale: false,
};

/**
 * A course that can be linked, from what the server gives.
 *
 * @param {object} row The row.
 * @param {string} origin The page's origin: an address of another is left out.
 * @returns {object} The course.
 */
export const courseChoice = ({id, fullname, shortname, courseurl}: CourseChoiceRow, origin: string): CourseChoice => ({
    id, name: fullname, code: shortname, url: sameOriginHref(courseurl, origin),
});

/**
 * Begin a reading.
 *
 * @param {object} list The list.
 * @param {string} step The beginning, the next page, or how many there are by now.
 * @returns {object} The next list.
 */
export const asked = (list: Linkables, step: Step): Linkables => ({
    ...list, reading: step, failed: null, ...(step === 'first' ? {rows: [], total: null, done: false} : {}),
});

/**
 * Take a page. One that was read for the count alone brings its courses only to a list that had them all, where nothing would say
 * that there is one more.
 *
 * @param {object} list The list.
 * @param {object} page Its courses and how many can be linked; `done` when it was the last.
 * @returns {object} The next list, each course once.
 */
export const paged = (list: Linkables, page: {items: CourseChoice[], total: number, done: boolean}): Linkables => {
    if (list.reading === 'again' && !list.done) {
        return {...list, reading: null, total: page.total, stale: false};
    }
    const here = new Set(list.rows.map(({id}) => id));
    return {
        ...list, rows: [...list.rows, ...page.items.filter(({id}) => !here.has(id))], reading: null, total: page.total,
        done: page.done, stale: false,
    };
};

/**
 * A reading failed: what was shown stays.
 *
 * @param {object} list The list.
 * @returns {object} The next list.
 */
export const unread = (list: Linkables): Linkables => ({...list, reading: null, failed: list.reading});

/**
 * A course was linked, or is not any more.
 *
 * @param {object} list The list.
 * @param {number} id The course.
 * @param {boolean} islinked Whether it is linked now.
 * @returns {object} The next list.
 */
export const turned = (list: Linkables, id: number, islinked: boolean): Linkables => {
    if (list.total === null) {
        return list;
    }
    const isshown = list.rows.some((row) => row.id === id);
    if (islinked) {
        return isshown ? {...list, total: Math.max(0, list.total - 1)} : list;
    }
    return isshown ? {...list, total: list.total + 1} : {...list, stale: true};
};

/**
 * How many rows there are, how many courses were found with those linked since, and how many are left to read.
 *
 * @param {object} list The list.
 * @param {Function} islinked Whether a course is linked.
 * @returns {object} The numbers.
 */
export const countsOf = (list: Linkables, islinked: (id: number) => boolean): {shown: number, total: number, left: number} => {
    const shown = list.rows.length;
    const free = list.rows.filter(({id}) => !islinked(id)).length;
    const total = Math.max(list.total ?? 0, free);
    return {shown, total: total + shown - free, left: list.done ? 0 : total - free};
};
