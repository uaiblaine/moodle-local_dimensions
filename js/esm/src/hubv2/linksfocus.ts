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
 * Where the focus goes in the window of the links from a control that is gone. It is told by the row it was in and not by the
 * element, which may be out of the page with nothing around it: from a row that left to the one after it, from an activity that was
 * linked to the next that can be, from a button whose place another took to that one.
 *
 * @module     local_dimensions/hubv2/linksfocus
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {followerOf} from './courselinks';
import {CHOSEN_TAB} from './Tabs';

/** Where the focus was: the row, by what it is of, and the control in it. */
export type Place = Record<'course' | 'activity' | 'offer' | 'choice', number | null> & {control: string | null, tab: boolean};

/** What was drawn last, by the ids in the page's order: what follows a row that is gone is told from it. */
export type Drawn = {courses: number[], activities: Record<number, number[]>, offers: Record<number, number[]>};

/**
 * The ids a list's rows carry, in the page's order.
 *
 * @param {object} box What holds them.
 * @param {string} name The attribute, after `data-`.
 * @returns {Array} The ids.
 */
export const idsIn = (box: ParentNode, name: 'course' | 'activity' | 'offer'): number[] =>
    [...box.querySelectorAll<HTMLElement>(`[data-${name}]`)].map((row) => Number(row.dataset[name]));

/**
 * What is drawn now.
 *
 * @param {HTMLElement|null} box The list of the linked courses.
 * @returns {object} The ids.
 */
export const drawnIn = (box: HTMLElement | null): Drawn => {
    const drawn: Drawn = {courses: [], activities: {}, offers: {}};
    if (box) {
        drawn.courses = idsIn(box, 'course');
        box.querySelectorAll<HTMLElement>('[data-course]').forEach((row) => {
            const course = Number(row.dataset.course);
            drawn.activities[course] = idsIn(row, 'activity');
            drawn.offers[course] = idsIn(row, 'offer');
        });
    }
    return drawn;
};

/**
 * Where an element is, by the rows it stands in.
 *
 * @param {HTMLElement} element The element.
 * @returns {object} The place.
 */
export const placeOf = (element: HTMLElement): Place => {
    /**
     * The id of the row of a kind that the element is in.
     *
     * @param {string} name The attribute, after `data-`.
     * @returns {number|null} The id, null for none.
     */
    const idOf = (name: 'course' | 'activity' | 'offer' | 'choice'): number | null => {
        const id = element.closest<HTMLElement>(`[data-${name}]`)?.dataset[name];
        return id === undefined ? null : Number(id);
    };
    return {
        course: idOf('course'), activity: idOf('activity'), offer: idOf('offer'), choice: idOf('choice'),
        control: element.dataset.control ?? null, tab: element.getAttribute('role') === 'tab',
    };
};

/** What the window has when the focus is loose. */
export type Scene = {
    // The list in sight, and the one of the linked courses.
    list: HTMLElement | null,
    linked: HTMLElement | null,
    // What was drawn before, and the courses that have something to press now, in their order.
    before: Drawn,
    courses: number[],
};

/**
 * A control in a course's row.
 *
 * @param {HTMLElement|null} linked The list of the linked courses.
 * @param {number|null} course The course, null for none.
 * @param {string} inside What is looked for in its row.
 * @returns {HTMLElement|null} It.
 */
export const inCourse = (linked: HTMLElement | null, course: number | null, inside: string): HTMLElement | null =>
    linked?.querySelector<HTMLElement>(`[data-course="${course}"] ${inside}`) ?? null;

/**
 * The first control there is of several.
 *
 * @param {object} scene The window.
 * @param {number} course The course.
 * @param {Array} inside What is looked for in its row, in order.
 * @returns {HTMLElement|null} It.
 */
const firstOf = ({linked}: Scene, course: number, ...inside: string[]): HTMLElement | null =>
    inside.reduce<HTMLElement | null>((found, one) => found ?? inCourse(linked, course, one), null);

/**
 * Where the focus goes from a control inside an open course.
 *
 * @param {object} place Where it was.
 * @param {object} scene The window.
 * @returns {HTMLElement|null} The element.
 */
const insideCourse = ({course, activity, offer}: Place, scene: Scene): HTMLElement | null => {
    const {linked, before} = scene;
    const own = course as number;
    const [kind, id] = offer === null ? ['activity' as const, activity as number] : ['offer' as const, offer];
    const control = kind === 'offer' ? 'button' : 'select';
    const row = inCourse(linked, own, '');
    const now = idsIn(row ?? document.createElement('div'), kind)
        .filter((one) => inCourse(linked, own, `[data-${kind}="${one}"] ${control}`));
    // The one it was, when only its control changed.
    const to = now.includes(id) ? id : followerOf((kind === 'offer' ? before.offers : before.activities)[own] ?? [], id, now);
    return firstOf(scene, own, `[data-${kind}="${to}"] ${control}`, ...(kind === 'offer' ? ['[data-region="offer-field"]'] : []),
        '[data-control="addactivity"]', '[data-control="course"]');
};

/**
 * Where the focus goes from a control that is gone.
 *
 * @param {object} place Where it was.
 * @param {object} scene The window.
 * @returns {HTMLElement|null} The element, null when the window has to say.
 */
export const landing = (place: Place, scene: Scene): HTMLElement | null => {
    const {course, choice, control} = place;
    const {list, linked, before, courses} = scene;
    if (place.tab) {
        return list?.closest('[role="dialog"]')?.querySelector<HTMLElement>(CHOSEN_TAB) ?? null;
    }
    if (choice !== null) {
        // Its button gave its place to the outcome, or the other way round.
        return list?.querySelector<HTMLElement>(`[data-choice="${choice}"] :is(select, button)`) ?? null;
    }
    if (course === null) {
        return control === null ? null : list?.querySelector<HTMLElement>(`[data-control="${control}"]`) ?? null;
    }
    if ((place.activity !== null || place.offer !== null) && courses.includes(course)) {
        return insideCourse(place, scene);
    }
    if (control === 'resend' && courses.includes(course)) {
        // What it sends again is the outcome's, or stands beside it.
        return inCourse(linked, course, 'select');
    }
    const next = courses.includes(course) ? course : followerOf(before.courses, course, courses);
    return inCourse(linked, next, '[data-control="course"]');
};
