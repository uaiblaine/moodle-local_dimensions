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
 * The courses a competency is linked to, as the window of the links holds them: the rows in their order, the pages read of them,
 * the courses that are open with their activities, and what a change made here or by somebody else does to all that.
 *
 * A page leaves out the courses on screen and not a number of rows, since links are made and removed meanwhile
 * (get_competency_links). How many there are is the server's count, moved by what is done here until the next reading.
 *
 * A course linked in the other tab stands first, under a heading of its own, until the list is read again: it may belong to a page
 * nobody read. With a text in the search the list shows what the server finds for it, so the new ones wait there for the text to
 * go, and the list is known to be old (`stale`).
 *
 * `links` has every course known to be linked, whichever tab learnt it, so that the two say the same of one.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/courselinks
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {fold} from './paletteitems';
import {sameOriginHref} from './sections';
import type {ActivityChoice, CourseLinkRow, ModuleLinkRow} from './types';

/** How many courses a page asks for, and how many one request may give (get_competency_links::MAX_LIMIT). */
export const PAGE = 50;
export const PAGE_MAX = 100;

/** How many of a course's activities are offered at once. */
export const OFFERED = 25;

/**
 * The outcome that does nothing, of a course's link and of an activity's (course_competency::OUTCOME_NONE and its twin). The others
 * are the page's: their numbers are not those of a competency's own rule.
 */
export const NOTHING = 0;

/** A course's link. */
export type CourseLink = {
    id: number,
    name: string,
    code: string,
    hidden: boolean,
    outcome: number,
    // How many of its activities are linked that the viewer sees; null while that is not known.
    count: number | null,
    // Whether anything completes the course.
    completes: boolean,
    canmanage: boolean,
    url: string,
    completionurl: string,
    // Whether somebody removed it meanwhile: the row stays until the next reading and says so.
    gone: boolean,
};

/** An activity's link. */
export type ActivityLink = {
    id: number,
    name: string,
    type: string,
    outcome: number,
    completes: boolean,
    // How many other competencies use it.
    shared: number,
    canmanage: boolean,
    editurl: string,
    competenciesurl: string,
    gone: boolean,
};

/** A course that is open. */
export type Opened = {
    status: 'loading' | 'ready' | 'failed',
    linked: ActivityLink[],
    available: ActivityChoice[],
    canmanage: boolean,
    // Whether the last reading failed over one that had not: what is shown is of before.
    old?: boolean,
};

/** What a reading of the list is for: its beginning, its next page, or what is shown once more. */
export type Step = 'first' | 'more' | 'again';

/** The list. */
export type Linked = {
    links: Record<number, CourseLink>,
    rows: number[],
    // The ones linked here since the last reading, the newest first.
    fresh: number[],
    open: Record<number, Opened>,
    typed: string,
    query: string,
    // What is on its way, null for nothing, and what could not be read.
    reading: Step | null,
    failed: Step | null,
    // How many links the server counts for the text, and without one; null before the first answer.
    total: number,
    whole: number | null,
    // Whether the last page read was the last there is.
    done: boolean,
    stale: boolean,
    // Whether the structure lets new links be made, null before the first answer.
    canlink: boolean | null,
};

/** A page of the list, or all that is shown. */
export type Page = {courses: CourseLink[], total: number, canlink: boolean, done: boolean};

/** The list before anything is read. */
export const NO_LINKS: Linked = {
    links: {}, rows: [], fresh: [], open: {}, typed: '', query: '', reading: null, failed: null, total: 0, whole: null, done: false,
    stale: false, canlink: null,
};

/** A course that has just been opened. */
const OPENING: Opened = {status: 'loading', linked: [], available: [], canmanage: false};

/**
 * A course's link as the server gives it.
 *
 * @param {object} row The row.
 * @param {string} origin The page's origin: an address of another is left out.
 * @returns {object} The link.
 */
export const courseLink = (row: CourseLinkRow, origin: string): CourseLink => ({
    id: row.courseid, name: row.fullname, code: row.shortname, hidden: !row.visible, outcome: row.ruleoutcome,
    count: row.modulecount, completes: Boolean(row.hascompletion), canmanage: Boolean(row.canmanage),
    url: sameOriginHref(row.courseurl, origin), completionurl: sameOriginHref(row.completionurl ?? '', origin), gone: false,
});

/**
 * An activity's link as the server gives it.
 *
 * @param {object} row The row.
 * @param {string} origin The page's origin.
 * @returns {object} The link.
 */
export const activityLink = (row: ModuleLinkRow, origin: string): ActivityLink => ({
    id: row.cmid, name: row.name, type: row.modtype, outcome: row.ruleoutcome, completes: Boolean(row.hascompletion),
    shared: row.sharedcount, canmanage: Boolean(row.canmanage), editurl: sameOriginHref(row.editurl ?? '', origin),
    competenciesurl: sameOriginHref(row.competenciesurl ?? '', origin), gone: false,
});

/**
 * Whether an outcome can never happen: it does something, and nothing completes what it waits for.
 *
 * @param {object} link The link.
 * @param {number} outcome The outcome its select shows.
 * @returns {boolean} Whether it is so.
 */
export const neverHappens = ({completes}: Pick<CourseLink, 'completes'>, outcome: number): boolean =>
    outcome !== NOTHING && !completes;

/**
 * Whether a course is linked, as far as it is known.
 *
 * @param {object} linked The list.
 * @param {number} id The course.
 * @returns {boolean} Whether it is.
 */
export const isLinked = ({links}: Linked, id: number): boolean => links[id] !== undefined && !links[id].gone;

/**
 * The new ones, while the list shows them apart.
 *
 * @param {object} linked The list.
 * @returns {Array} The courses.
 */
export const freshShown = ({fresh, query}: Linked): number[] => (query === '' ? fresh : []);

/**
 * The rows shown, in their order.
 *
 * @param {object} linked The list.
 * @returns {Array} The courses.
 */
export const shownCourses = (linked: Linked): number[] => [...freshShown(linked), ...linked.rows];

/**
 * How many rows there are, how many links in all, and how many are left to read.
 *
 * @param {object} linked The list.
 * @returns {object} The numbers.
 */
export const countsOf = (linked: Linked): {shown: number, total: number, left: number} => {
    const shown = shownCourses(linked).filter((id) => isLinked(linked, id)).length;
    // Somebody may have removed one that is still shown.
    const total = Math.max(linked.total, shown);
    return {shown, total, left: linked.done ? 0 : total - shown};
};

/**
 * Change one course's link, when there is one.
 *
 * @param {object} linked The list.
 * @param {number} id The course.
 * @param {object} change What changes.
 * @returns {object} The next list.
 */
export const withLink = (linked: Linked, id: number, change: Partial<CourseLink>): Linked => (linked.links[id]
    ? {...linked, links: {...linked.links, [id]: {...linked.links[id], ...change}}} : linked);

/**
 * The courses of a reading beside those that were known. One that is being written, or was since the reading was asked for, keeps
 * the outcome it has here: the reading may be of before.
 *
 * @param {object} links The known ones.
 * @param {Array} courses The ones read.
 * @param {Function} isnewer Whether what is known of a course is newer.
 * @returns {object} The links.
 */
const merged = (links: Linked['links'], courses: CourseLink[], isnewer: (id: number) => boolean): Linked['links'] => ({
    ...links,
    ...Object.fromEntries(courses.map((course) => [
        course.id, links[course.id] && isnewer(course.id) ? {...course, outcome: links[course.id].outcome} : course,
    ])),
});

/**
 * Begin a reading.
 *
 * @param {object} linked The list.
 * @param {string} step What for.
 * @returns {object} The next list. The beginning of a list takes the rows of the one before.
 */
export const asked = (linked: Linked, step: Step): Linked => ({
    ...linked, reading: step, failed: null, ...(step === 'first' ? {rows: [], done: false} : {}),
});

/**
 * A reading failed: what was shown stays.
 *
 * @param {object} linked The list.
 * @returns {object} The next list.
 */
export const unread = (linked: Linked): Linked => ({...linked, reading: null, failed: linked.reading});

/**
 * Look for a text. The new ones go into their places, unless the whole list comes.
 *
 * @param {object} linked The list.
 * @param {string} query The text.
 * @returns {object} The next list, whose beginning is to be read.
 */
export const searched = (linked: Linked, query: string): Linked =>
    asked({...linked, query, fresh: query === '' ? linked.fresh : [], stale: false}, 'first');

/**
 * Whether a page ends the whole list, which then says of a course that is in none of its pages that it is not linked.
 *
 * @param {object} linked The list.
 * @param {object} page The page.
 * @returns {boolean} Whether it does.
 */
export const isWhole = ({query}: Linked, {done}: Pick<Page, 'done'>): boolean => done && query === '';

/**
 * Take a page. Once the last one of the whole list is here, a course that is in none was unlinked by somebody else, and what was
 * open of it is of a link that is no more.
 *
 * @param {object} linked The list.
 * @param {object} page The page.
 * @param {Function} isnewer Whether what is known of a course is newer than it.
 * @returns {object} The next list.
 */
export const paged = (linked: Linked, page: Page, isnewer: (id: number) => boolean): Linked => {
    const here = new Set(shownCourses(linked));
    const rows = [...linked.rows, ...page.courses.map(({id}) => id).filter((id) => !here.has(id))];
    const links = merged(linked.links, page.courses, isnewer);
    const known = isWhole(linked, page) ? [...linked.fresh, ...rows] : null;
    return {
        ...linked,
        links: known ? Object.fromEntries(known.map((id) => [id, links[id]])) : links,
        open: known ? Object.fromEntries(known.filter((id) => linked.open[id]).map((id) => [id, linked.open[id]])) : linked.open,
        rows, reading: null, total: page.total, whole: linked.query === '' ? page.total : linked.whole, done: page.done,
        canlink: page.canlink,
    };
};

/**
 * Take what is shown, read once more: the rows in the server's order, those that are gone left out, what was open still open.
 *
 * @param {object} linked The list.
 * @param {object} page All of it.
 * @param {Function} isnewer Whether what is known of a course is newer than it.
 * @returns {object} The next list.
 */
export const reread = (linked: Linked, page: Page, isnewer: (id: number) => boolean): Linked => {
    const rows = page.courses.map(({id}) => id);
    const here = new Set(rows);
    const known = Object.fromEntries(Object.entries(linked.links).filter(([, link]) => !link.gone || here.has(link.id)));
    const open = Object.fromEntries(Object.entries(linked.open).filter(([id]) => here.has(Number(id))));
    return paged({...linked, links: known, open, rows: [], fresh: [], stale: false}, page, isnewer);
};

/**
 * A course was linked here. One whose row says that it was gone has it again, in its place. It is a new link: what was open of one
 * before it is not its own.
 *
 * @param {object} linked The list.
 * @param {object} course The course.
 * @returns {object} The next list.
 */
export const joined = (linked: Linked, course: CourseLink): Linked => {
    const links = {...linked.links, [course.id]: course};
    if (isLinked(linked, course.id)) {
        return {...linked, links};
    }
    const isshown = shownCourses(linked).includes(course.id);
    const open = {...linked.open};
    delete open[course.id];
    return {
        ...linked, links, open,
        fresh: isshown || linked.fresh.includes(course.id) ? linked.fresh : [course.id, ...linked.fresh],
        total: linked.query === '' || isshown ? linked.total + 1 : linked.total,
        whole: linked.whole === null ? null : linked.whole + 1,
        stale: linked.stale || linked.query !== '',
    };
};

/**
 * A course is linked no more: removed here, or by somebody else, whose row stays and says so.
 *
 * @param {object} linked The list.
 * @param {number} id The course.
 * @param {boolean} stays Whether its row does.
 * @returns {object} The next list.
 */
export const parted = (linked: Linked, id: number, stays: boolean): Linked => {
    if (!linked.links[id]) {
        return linked;
    }
    const waslinked = isLinked(linked, id);
    const {[id]: link, ...links} = linked.links;
    const open = {...linked.open};
    delete open[id];
    const isshown = shownCourses(linked).includes(id);
    return {
        ...linked, open,
        links: stays && isshown ? {...links, [id]: {...link, gone: true}} : links,
        rows: stays ? linked.rows : linked.rows.filter((row) => row !== id),
        fresh: stays ? linked.fresh : linked.fresh.filter((row) => row !== id),
        total: waslinked && isshown ? Math.max(0, linked.total - 1) : linked.total,
        whole: linked.whole === null || !waslinked ? linked.whole : Math.max(0, linked.whole - 1),
    };
};

/**
 * Open a course, whose activities are to be read, or close it.
 *
 * @param {object} linked The list.
 * @param {number} id The course.
 * @returns {object} The next list.
 */
export const toggled = (linked: Linked, id: number): Linked => {
    const {[id]: was, ...open} = linked.open;
    return {...linked, open: was ? open : {...open, [id]: OPENING}};
};

/**
 * Lead to a course that was just linked: with no text left, first in the list when it is not in it, and open.
 *
 * @param {object} linked The list.
 * @param {number} id The course.
 * @returns {object} The next list, whose beginning is to be read when it has another text than before.
 */
export const led = (linked: Linked, id: number): Linked => {
    const bare = {...linked, typed: ''};
    const whole = linked.query === '' ? bare : searched(bare, '');
    return {
        ...whole,
        fresh: shownCourses(whole).includes(id) ? whole.fresh : [id, ...whole.fresh],
        open: {...whole.open, [id]: whole.open[id] ?? OPENING},
    };
};

/**
 * Change a course that is open. One that was closed meanwhile has its row alone to tell how many are linked.
 *
 * @param {object} linked The list.
 * @param {number} id The course.
 * @param {Function} change From what it holds to the next.
 * @param {number|null} count How many are linked, for one that is closed: null for not known, left out for no other than before.
 * @returns {object} The next list.
 */
const withOpen = (linked: Linked, id: number, change: (opened: Opened) => Opened, count?: number | null): Linked => {
    const opened = linked.open[id];
    if (!opened) {
        return count === undefined ? linked : withLink(linked, id, {count});
    }
    const next = change(opened);
    const live = next.linked.filter(({gone}) => !gone).length;
    return {...(next.status === 'ready' ? withLink(linked, id, {count: live}) : linked), open: {...linked.open, [id]: next}};
};

/**
 * Take a course's activities.
 *
 * @param {object} linked The list.
 * @param {number} id The course.
 * @param {object} answer Them; null when they could not be read, which leaves those that were.
 * @param {Function} isnewer Whether what is known of an activity is newer than it.
 * @returns {object} The next list.
 */
export const withActivities = (linked: Linked, id: number, answer: Omit<Opened, 'status'> | null,
    isnewer: (activity: number) => boolean): Linked => withOpen(linked, id, (opened) => {
    if (!answer) {
        return opened.status === 'ready' ? {...opened, old: true} : {...opened, status: 'failed'};
    }
    const known = new Map(opened.linked.map((activity) => [activity.id, activity.outcome]));
    return {
        ...answer, status: 'ready',
        linked: answer.linked.map((activity) => (isnewer(activity.id)
            ? {...activity, outcome: known.get(activity.id) ?? activity.outcome} : activity)),
    };
}, answer?.linked.length);

/**
 * Ask for a course's activities again after they could not be read.
 *
 * @param {object} linked The list.
 * @param {number} id The course.
 * @returns {object} The next list.
 */
export const reopened = (linked: Linked, id: number): Linked =>
    withOpen(linked, id, (opened) => (opened.status === 'failed' ? OPENING : {...opened, old: false}));

/**
 * An activity was linked. What the service says of it is little: the rest comes as the course's are read again.
 *
 * @param {object} linked The list.
 * @param {number} id The course.
 * @param {number} activity The activity.
 * @param {number} outcome What completing it does.
 * @returns {object} The next list.
 */
export const activityJoined = (linked: Linked, id: number, activity: number, outcome: number): Linked =>
    withOpen(linked, id, (opened) => {
        const choice = opened.available.find((one) => one.id === activity);
        const others = opened.linked.filter((one) => one.id !== activity);
        const before = opened.linked.find((one) => one.id === activity);
        if (!choice && !before) {
            return opened;
        }
        const {name, type} = choice ?? before as ActivityLink;
        return {
            ...opened,
            linked: [...others, {
                // That nothing completes it is not said before it is known.
                id: activity, name, type, outcome, completes: true, shared: 0, canmanage: true, editurl: '', competenciesurl: '',
                gone: false,
            }],
            available: opened.available.filter((one) => one.id !== activity),
        };
    }, null);

/**
 * An activity is linked no more: removed here, or by somebody else, whose row stays and says so.
 *
 * @param {object} linked The list.
 * @param {number} id The course.
 * @param {number} activity The activity.
 * @param {boolean} stays Whether its row does.
 * @returns {object} The next list.
 */
export const activityParted = (linked: Linked, id: number, activity: number, stays: boolean): Linked =>
    withOpen(linked, id, (opened) => ({
        ...opened,
        linked: stays ? opened.linked.map((one) => (one.id === activity ? {...one, gone: true} : one))
            : opened.linked.filter((one) => one.id !== activity),
    }), null);

/**
 * Another outcome of an activity is stored.
 *
 * @param {object} linked The list.
 * @param {number} id The course.
 * @param {number} activity The activity.
 * @param {number} outcome The outcome.
 * @returns {object} The next list.
 */
export const activityOutcome = (linked: Linked, id: number, activity: number, outcome: number): Linked =>
    withOpen(linked, id, (opened) => ({
        ...opened, linked: opened.linked.map((one) => (one.id === activity ? {...one, outcome} : one)),
    }));

/**
 * The activities offered for a text, and how many more there are.
 *
 * @param {Array} available The ones that are not linked.
 * @param {string} text The text.
 * @returns {object} Them.
 */
export const offered = (available: ActivityChoice[], text: string): {shown: ActivityChoice[], more: number} => {
    const wanted = fold(text.trim());
    const found = available.filter(({name}) => fold(name).includes(wanted));
    return {shown: found.slice(0, OFFERED), more: Math.max(0, found.length - OFFERED)};
};

/**
 * What follows one that left a list: the next that is still there, else the nearest before it.
 *
 * @param {Array} before The list with it.
 * @param {number} id The one that left.
 * @param {Array} now The list without it.
 * @returns {number|null} The one, null for none.
 */
export const followerOf = (before: number[], id: number, now: number[]): number | null => {
    const at = before.indexOf(id);
    const here = new Set(now);
    return [...before.slice(at + 1), ...before.slice(0, Math.max(0, at)).reverse()].find((one) => here.has(one)) ?? null;
};
